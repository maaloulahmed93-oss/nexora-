export interface ChatbotFaqItem {
  id: string;
  category: string;
  question: string;
  questionVariants?: string[];
  keywords: string[];
  answer: string;
  active: boolean;
  sortOrder?: number;
}

export function normalizeChatText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripArabicPrefix(token: string): string {
  if (!/[\u0600-\u06FF]/.test(token)) return token;
  let t = token;
  if (t.length >= 4 && /^[وبفلك]ال/.test(t)) {
    t = t.slice(3);
  } else if (t.length >= 4 && t.startsWith('ال')) {
    t = t.slice(2);
  } else if (t.length >= 4 && /^[وبفلك]/.test(t)) {
    t = t.slice(1);
  }
  return t;
}

function tokensMatch(a: string, b: string): boolean {
  if (a === b) return true;
  const sa = stripArabicPrefix(a);
  const sb = stripArabicPrefix(b);
  if (sa === sb) return true;
  if (sa.length >= 3 && sb.length >= 3 && (sa.includes(sb) || sb.includes(sa))) {
    return true;
  }
  return false;
}

const STOP_WORDS = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'et', 'ou', 'est', 'ce',
  'que', 'qui', 'quoi', 'comment', 'pour', 'avec', 'dans', 'sur', 'par', 'pas',
  'je', 'tu', 'il', 'elle', 'nous', 'vous', 'mon', 'ma', 'mes', 'votre', 'vos',
  'the', 'is', 'are', 'can', 'how', 'what', 'when', 'where', 'why', 'for', 'with',
  'and', 'or', 'you', 'your', 'this', 'that', 'from', 'have', 'has', 'please',
  'في', 'من', 'على', 'الى', 'عن', 'هل', 'ما', 'كيف', 'كم', 'انا', 'نحب', 'عندي',
]);

export function findBestChatbotFaqMatch(
  userMessage: string,
  faqs: ChatbotFaqItem[]
): ChatbotFaqItem | null {
  const normalizedMsg = normalizeChatText(userMessage);
  if (!normalizedMsg || normalizedMsg.length < 2) return null;

  const msgTokens = normalizedMsg
    .split(' ')
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  let bestMatch: ChatbotFaqItem | null = null;
  let bestScore = 0;

  for (const faq of faqs) {
    if (!faq.active) continue;
    let score = 0;

    // 1. Check keyword phrases & individual keywords
    for (const rawKw of faq.keywords) {
      const kw = normalizeChatText(rawKw);
      if (!kw) continue;

      if (normalizedMsg === kw) {
        score += 18;
      } else if (normalizedMsg.includes(kw)) {
        score += kw.includes(' ') ? 12 : 6;
      } else {
        const kwTokens = kw.split(' ').filter((w) => w.length >= 3);
        let tokenHits = 0;
        for (const kt of kwTokens) {
          if (msgTokens.some((mt) => tokensMatch(mt, kt))) {
            tokenHits++;
          }
        }
        if (kwTokens.length > 0 && tokenHits === kwTokens.length) {
          score += 7;
        } else if (tokenHits > 0) {
          score += tokenHits * 3;
        }
      }
    }

    // 2. Check overlap with the canonical question & all 10 questionVariants
    const allQuestionPhrases = [
      faq.question,
      ...(Array.isArray(faq.questionVariants) ? faq.questionVariants : []),
    ];
    let bestQuestionVariantScore = 0;

    for (const qText of allQuestionPhrases) {
      const normQ = normalizeChatText(qText);
      if (!normQ) continue;

      let vScore = 0;
      if (normalizedMsg === normQ) {
        vScore = 22;
      } else if (normalizedMsg.includes(normQ) || (normalizedMsg.length >= 4 && normQ.includes(normalizedMsg))) {
        vScore = 12;
      } else {
        const qTokens = normQ
          .split(' ')
          .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
        let qHits = 0;
        for (const qt of qTokens) {
          if (msgTokens.some((mt) => tokensMatch(mt, qt))) qHits++;
        }
        vScore = qHits * 2.5;
      }

      if (vScore > bestQuestionVariantScore) {
        bestQuestionVariantScore = vScore;
      }
    }
    score += bestQuestionVariantScore;

    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  }

  // Lightened threshold (3.5) so short 1-2 word questions and Arabic/Darja variations match reliably
  return bestScore >= 3.5 ? bestMatch : null;
}

export function renderFaqAnswer(
  template: string,
  vars?: { siteName?: string; telegram?: string }
): string {
  const brand = (vars?.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const telegram = (vars?.telegram || 'https://t.me/Maxstram').trim();
  return template
    .replace(/\{brand\}/gi, brand)
    .replace(/\{telegram\}/gi, telegram);
}
