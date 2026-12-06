const replyTranslationCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 1500;

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
const TUNISIAN_LATIN_RE =
  /\b(salam|aslema|aslama|marhba|marhaba|kifech|kifeh|chhal|soum|nkhalles|nechri|chokran|wa9tech|baddelt|moshkla|famma|njarreb)\b/i;
const FRENCH_HINT_RE =
  /[àâçéèêëîïôûùüÿœæ]|\b(bonjour|salut|bonsoir|merci|comment|combien|payer|paiement|abonnement|abonnements|compte|commande|prix|tarif|pourquoi|quand|avec|pour|dans|mon|ma|mes|votre|vous|je|suis|est|sont|pas|plus|preuve|code|chaine|chaines)\b/i;
const ENGLISH_HINT_RE =
  /\b(hello|hi|hey|good|morning|evening|thanks|thank|please|how|what|when|where|why|can|could|pay|payment|price|cost|much|buy|order|account|device|devices|support|help|work|working|channel|channels|smart|tv|renew|refund)\b/i;
const SPANISH_HINT_RE =
  /[ñ¿¡]|\b(hola|gracias|como|cuanto|pagar|precio|cuenta|ayuda|suscripcion|comprar)\b/i;
const ITALIAN_HINT_RE =
  /\b(ciao|grazie|come|quanto|pagare|prezzo|abbonamento|conto|aiuto|acquistare)\b/i;
const GERMAN_HINT_RE =
  /[ßäöü]|\b(hallo|danke|wie|viel|bezahlen|preis|abonnement|konto|hilfe|kaufen)\b/i;

export function hasArabicScript(text: string): boolean {
  return ARABIC_SCRIPT_RE.test(text);
}

async function fetchMyMemoryTranslate(
  text: string,
  targetLang: string,
  sourceLang: string
): Promise<string | null> {
  if (!sourceLang || sourceLang === 'auto') return null;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text
    )}&langpair=${encodeURIComponent(sourceLang)}|${encodeURIComponent(
      targetLang
    )}`;
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    const translated = data?.responseData?.translatedText?.trim();
    if (
      translated &&
      data?.responseStatus === 200 &&
      !translated.toUpperCase().includes('MYMEMORY WARNING')
    ) {
      return translated;
    }
    return null;
  } catch {
    return null;
  }
}

export async function translateTextGoogle(
  text: string,
  targetLang: string,
  sourceLang = 'auto'
): Promise<{ translated: string; detectedLang: string | null }> {
  const cacheKey = `${sourceLang}:${targetLang}:${text}`;
  const cached = replyTranslationCache.get(cacheKey);
  if (cached && sourceLang !== 'auto') {
    return { translated: cached, detectedLang: sourceLang };
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sourceLang
    )}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json, text/plain, */*',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(3500),
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('json')) {
      const data = (await res.json()) as [
        Array<[string, ...unknown[]]>?,
        unknown?,
        string?,
      ];
      const segments = Array.isArray(data?.[0]) ? data[0] : [];
      const translated = segments
        .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
        .join('')
        .trim();
      const detectedLang =
        typeof data?.[2] === 'string' && data[2].trim() ? data[2].trim() : null;

      if (translated) {
        if (sourceLang !== 'auto') {
          if (replyTranslationCache.size >= MAX_CACHE_ENTRIES) {
            const oldest = replyTranslationCache.keys().next().value;
            if (oldest !== undefined) replyTranslationCache.delete(oldest);
          }
          replyTranslationCache.set(cacheKey, translated);
        }
        return { translated, detectedLang };
      }
    }
  } catch {
    // Fall through to MyMemory
  }

  const mmSource =
    sourceLang !== 'auto'
      ? sourceLang
      : hasArabicScript(text)
        ? 'ar'
        : FRENCH_HINT_RE.test(text)
          ? 'fr'
          : 'en';
  const mmTranslated = await fetchMyMemoryTranslate(text, targetLang, mmSource);
  if (mmTranslated) {
    if (sourceLang !== 'auto') {
      replyTranslationCache.set(cacheKey, mmTranslated);
    }
    return { translated: mmTranslated, detectedLang: mmSource };
  }

  return { translated: text, detectedLang: null };
}

export async function detectVisitorLanguage(
  userText: string,
  fallbackLocale?: string
): Promise<string> {
  if (hasArabicScript(userText)) return 'ar';
  if (TUNISIAN_LATIN_RE.test(userText)) return 'ar';
  if (FRENCH_HINT_RE.test(userText)) return 'fr';
  if (ENGLISH_HINT_RE.test(userText)) return 'en';
  if (SPANISH_HINT_RE.test(userText)) return 'es';
  if (ITALIAN_HINT_RE.test(userText)) return 'it';
  if (GERMAN_HINT_RE.test(userText)) return 'de';

  const fb = (fallbackLocale || 'fr').toLowerCase().split('-')[0];
  return fb || 'fr';
}

export async function translateFaqAnswer(
  templateWithPlaceholders: string,
  targetLang: string,
  vars: { siteName: string; telegram: string }
): Promise<string> {
  const cleanLang = targetLang.toLowerCase().split('-')[0];
  const sourceAnswerLang = hasArabicScript(templateWithPlaceholders)
    ? 'ar'
    : 'fr';

  const render = (tpl: string) =>
    tpl
      .replace(/\{brand\}/gi, vars.siteName)
      .replace(/\{telegram\}/gi, vars.telegram);

  if (!cleanLang || cleanLang === sourceAnswerLang) {
    return render(templateWithPlaceholders);
  }

  const masked = templateWithPlaceholders
    .replace(/\{brand\}/gi, '[[NX_BRAND]]')
    .replace(/\{telegram\}/gi, '[[NX_TG]]');

  const { translated } = await translateTextGoogle(
    masked,
    cleanLang,
    sourceAnswerLang
  );
  return translated
    .replace(/\[\[\s*NX_BRAND\s*\]\]/gi, vars.siteName)
    .replace(/\[\[\s*NX_TG\s*\]\]/gi, vars.telegram)
    .replace(/\{brand\}/gi, vars.siteName)
    .replace(/\{telegram\}/gi, vars.telegram);
}
