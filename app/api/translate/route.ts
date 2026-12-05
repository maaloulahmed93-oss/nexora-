import { NextRequest, NextResponse } from 'next/server';

const SEPARATOR = '\n[[[NX_TR_SEP]]]\n';
const MAX_SERVER_CACHE = 4000;

// In-memory server cache across requests: key = `${sourceLang}:${targetLang}:${src}`
const serverTranslationCache = new Map<string, string>();

function setServerCache(key: string, val: string) {
  if (serverTranslationCache.size >= MAX_SERVER_CACHE) {
    const oldestKey = serverTranslationCache.keys().next().value;
    if (oldestKey !== undefined) {
      serverTranslationCache.delete(oldestKey);
    }
  }
  serverTranslationCache.set(key, val);
}

function protectPlaceholders(text: string): { masked: string; vars: string[] } {
  const vars: string[] = [];
  const masked = text.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, name: string) => {
    const idx = vars.length;
    vars.push(name);
    return `⟦${idx}⟧`;
  });
  return { masked, vars };
}

function restorePlaceholders(text: string, vars: string[]): string {
  let restored = text;
  if (vars.length > 0) {
    restored = restored.replace(/⟦\s*(\d+)\s*⟧/g, (match, numStr: string) => {
      const idx = Number(numStr);
      if (Number.isInteger(idx) && idx >= 0 && idx < vars.length) {
        return `{${vars[idx]}}`;
      }
      return match;
    });
  }
  return restored.replace(/\{\s*([a-zA-Z0-9_]+)\s*\}/g, '{$1}');
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (true) {
      const current = nextIndex++;
      if (current >= items.length) break;
      results[current] = await worker(items[current], current);
    }
  }

  const workers = Array.from(
    { length: Math.min(limit, Math.max(1, items.length)) },
    () => runWorker()
  );
  await Promise.all(workers);
  return results;
}

async function fetchGoogleTranslate(
  text: string,
  targetLang: string,
  sourceLang: 'en' | 'auto'
): Promise<{ text: string; ok: boolean }> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
    sourceLang
  )}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json, text/plain, */*',
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });

      if (res.status === 429 || res.status >= 500) {
        if (attempt < 2) {
          await sleep(250 * (attempt + 1) + Math.floor(Math.random() * 120));
          continue;
        }
        return { text, ok: false };
      }

      if (!res.ok) {
        return { text, ok: false };
      }

      const data = (await res.json()) as unknown;
      if (!Array.isArray(data) || !Array.isArray(data[0])) {
        return { text, ok: false };
      }

      const joined = (data[0] as unknown[])
        .map((part) => (Array.isArray(part) && typeof part[0] === 'string' ? part[0] : ''))
        .join('');

      if (!joined) {
        return { text, ok: false };
      }

      return { text: joined, ok: true };
    } catch {
      if (attempt < 2) {
        await sleep(250 * (attempt + 1));
        continue;
      }
      return { text, ok: false };
    }
  }

  return { text, ok: false };
}

async function fetchMyMemoryFallback(
  text: string,
  targetLang: string
): Promise<{ text: string; ok: boolean }> {
  if (text.length > 450) return { text, ok: false };
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text
    )}&langpair=en|${encodeURIComponent(targetLang)}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { text, ok: false };
    const data = (await res.json()) as {
      responseStatus?: number;
      quotaFinished?: boolean;
      responseData?: { translatedText?: string };
    };
    if (data.quotaFinished || data.responseStatus !== 200) {
      return { text, ok: false };
    }
    const translated = data.responseData?.translatedText?.trim();
    if (!translated || translated.toUpperCase().includes('MYMEMORY WARNING')) {
      return { text, ok: false };
    }
    return { text: translated, ok: true };
  } catch {
    return { text, ok: false };
  }
}

async function translateSingleItem(
  src: string,
  targetLang: string,
  sourceLang: 'en' | 'auto'
): Promise<{ text: string; ok: boolean }> {
  if (!src.trim()) return { text: src, ok: true };

  const { masked, vars } = protectPlaceholders(src);
  let res = await fetchGoogleTranslate(masked, targetLang, sourceLang);

  if (!res.ok && sourceLang === 'en') {
    res = await fetchMyMemoryFallback(masked, targetLang);
  }

  if (!res.ok) {
    return { text: src, ok: false };
  }

  return {
    text: restorePlaceholders(res.text, vars),
    ok: true,
  };
}

async function translateBatchChunk(
  texts: string[],
  targetLang: string,
  sourceLang: 'en' | 'auto'
): Promise<{ translations: Record<string, string>; failed: string[] }> {
  const translations: Record<string, string> = {};
  const failed: string[] = [];

  if (texts.length === 0) return { translations, failed };

  if (texts.length === 1) {
    const res = await translateSingleItem(texts[0], targetLang, sourceLang);
    if (res.ok) {
      translations[texts[0]] = res.text;
    } else {
      failed.push(texts[0]);
    }
    return { translations, failed };
  }

  const protectedItems = texts.map((src) => ({
    src,
    ...protectPlaceholders(src),
  }));
  const combined = protectedItems.map((item) => item.masked).join(SEPARATOR);

  if (combined.length <= 2800) {
    const batchRes = await fetchGoogleTranslate(combined, targetLang, sourceLang);
    if (batchRes.ok) {
      const splitParts = batchRes.text.split(/\s*\[\[\[NX_TR_SEP\]\]\]\s*/g);
      if (splitParts.length === texts.length) {
        protectedItems.forEach((item, idx) => {
          const part = splitParts[idx]?.trim();
          const finalVal = part ? restorePlaceholders(part, item.vars) : item.src;
          translations[item.src] = finalVal;
        });
        return { translations, failed };
      }
    }
  }

  // Controlled fallback (max 2 concurrent requests to avoid 429 bursts)
  const itemResults = await mapWithConcurrency(texts, 2, async (src, idx) => {
    if (idx > 0) await sleep(60);
    const res = await translateSingleItem(src, targetLang, sourceLang);
    return { src, res };
  });

  for (const { src, res } of itemResults) {
    if (res.ok) {
      translations[src] = res.text;
    } else {
      failed.push(src);
    }
  }

  return { translations, failed };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      targetLang?: string;
      sourceLang?: string;
      texts?: unknown;
    };

    const targetLang =
      typeof body.targetLang === 'string' ? body.targetLang.trim() : '';
    const sourceLang: 'en' | 'auto' = body.sourceLang === 'en' ? 'en' : 'auto';
    const rawTexts = Array.isArray(body.texts) ? body.texts : [];

    if (
      !targetLang ||
      targetLang.length > 15 ||
      !/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(targetLang)
    ) {
      return NextResponse.json({ translations: {}, failedCount: 0 });
    }

    const uniqueTexts = Array.from(
      new Set(
        rawTexts
          .filter((item): item is string => typeof item === 'string')
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && s.length <= 2500)
      )
    ).slice(0, 80);

    if (uniqueTexts.length === 0) {
      return NextResponse.json({ translations: {}, failedCount: 0 });
    }

    const translations: Record<string, string> = {};
    const uncachedTexts: string[] = [];

    for (const src of uniqueTexts) {
      const cacheKey = `${sourceLang}:${targetLang}:${src}`;
      const hit = serverTranslationCache.get(cacheKey);
      if (hit !== undefined) {
        translations[src] = hit;
      } else {
        uncachedTexts.push(src);
      }
    }

    let failedCount = 0;

    if (uncachedTexts.length > 0) {
      const chunks: string[][] = [];
      let current: string[] = [];
      let currentChars = 0;

      for (const item of uncachedTexts) {
        if (
          current.length >= 12 ||
          currentChars + item.length + SEPARATOR.length > 2600
        ) {
          if (current.length > 0) chunks.push(current);
          current = [item];
          currentChars = item.length;
        } else {
          current.push(item);
          currentChars += item.length + SEPARATOR.length;
        }
      }
      if (current.length > 0) chunks.push(current);

      const chunkResults = await mapWithConcurrency(chunks, 2, async (chunk, idx) => {
        if (idx > 0) await sleep(80);
        return translateBatchChunk(chunk, targetLang, sourceLang);
      });

      for (const chunkRes of chunkResults) {
        for (const [src, val] of Object.entries(chunkRes.translations)) {
          translations[src] = val;
          setServerCache(`${sourceLang}:${targetLang}:${src}`, val);
        }
        failedCount += chunkRes.failed.length;
      }
    }

    if (Object.keys(translations).length === 0 && failedCount > 0) {
      return NextResponse.json(
        { translations: {}, failedCount, error: 'Upstream translation temporarily unavailable' },
        { status: 503 }
      );
    }

    return NextResponse.json({ translations, failedCount });
  } catch {
    return NextResponse.json(
      { translations: {}, failedCount: 0 },
      { status: 400 }
    );
  }
}
