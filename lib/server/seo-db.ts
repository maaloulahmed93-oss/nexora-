import { getDb } from '@/lib/mongodb';
import { SEO_DEFAULTS } from '@/lib/seo';

export interface SeoConfigPayload {
  defaultTitle: string;
  defaultDescription: string;
  keywords: string[];
  geoSummary: string;
  googleSiteVerification?: string;
  bingSiteVerification?: string;
}

interface SeoConfigDoc extends SeoConfigPayload {
  _id: string;
  updatedAt: string;
}

const SEO_COLLECTION = 'seo_config';
const SEO_DOC_ID = 'seo_geo_aeo_v1';
const SEO_CACHE_TTL_MS = 60 * 1000;
let seoCache: { data: SeoConfigPayload; fetchedAt: number } | null = null;

export const DEFAULT_GEO_SUMMARY =
  'Official digital storefront for annual 12-month IPTV and 4K UHD streaming subscriptions (MovieTop IPTV, Shark IPTV 4K, Alpha ACs, Sonic TV, SmartX2 4K Ultra HD, Matador Pro, Xstream IPTV, MMTV, and Mi Star IPTV) with direct account renewal, 24/7 support, and zero-fee $ payments via Binance Pay and BEP20 (BSC).';

export function getDefaultSeoConfig(): SeoConfigPayload {
  return {
    defaultTitle: SEO_DEFAULTS.defaultTitle,
    defaultDescription: SEO_DEFAULTS.defaultDescription,
    keywords: [...SEO_DEFAULTS.keywords],
    geoSummary: DEFAULT_GEO_SUMMARY,
    googleSiteVerification: '',
    bingSiteVerification: '',
  };
}

export async function getSeoConfigFromDb(): Promise<SeoConfigPayload> {
  if (seoCache && Date.now() - seoCache.fetchedAt < SEO_CACHE_TTL_MS) {
    return seoCache.data;
  }
  const defaults = getDefaultSeoConfig();
  try {
    const db = await getDb();
    const col = db.collection<SeoConfigDoc>(SEO_COLLECTION);
    const doc = await col.findOne({ _id: SEO_DOC_ID });

    if (!doc) {
      const now = new Date().toISOString();
      await col
        .updateOne(
          { _id: SEO_DOC_ID },
          { $setOnInsert: { ...defaults, updatedAt: now } },
          { upsert: true }
        )
        .catch(() => undefined);
      seoCache = { data: defaults, fetchedAt: Date.now() };
      return defaults;
    }

    const result: SeoConfigPayload = {
      defaultTitle: doc.defaultTitle || defaults.defaultTitle,
      defaultDescription: doc.defaultDescription || defaults.defaultDescription,
      keywords:
        Array.isArray(doc.keywords) && doc.keywords.length > 0
          ? doc.keywords
          : defaults.keywords,
      geoSummary: doc.geoSummary || defaults.geoSummary,
      googleSiteVerification: doc.googleSiteVerification || '',
      bingSiteVerification: doc.bingSiteVerification || '',
    };
    seoCache = { data: result, fetchedAt: Date.now() };
    return result;
  } catch {
    return defaults;
  }
}

export async function updateSeoConfigInDb(
  updates: Partial<SeoConfigPayload>
): Promise<SeoConfigPayload> {
  const db = await getDb();
  const col = db.collection<SeoConfigDoc>(SEO_COLLECTION);
  const current = await getSeoConfigFromDb();

  const next: SeoConfigPayload = {
    defaultTitle:
      typeof updates.defaultTitle === 'string' && updates.defaultTitle.trim()
        ? updates.defaultTitle.trim()
        : current.defaultTitle,
    defaultDescription:
      typeof updates.defaultDescription === 'string' &&
      updates.defaultDescription.trim()
        ? updates.defaultDescription.trim()
        : current.defaultDescription,
    keywords: Array.isArray(updates.keywords)
      ? updates.keywords.map((k) => k.trim()).filter(Boolean)
      : current.keywords,
    geoSummary:
      typeof updates.geoSummary === 'string' && updates.geoSummary.trim()
        ? updates.geoSummary.trim()
        : current.geoSummary,
    googleSiteVerification:
      typeof updates.googleSiteVerification === 'string'
        ? updates.googleSiteVerification.trim()
        : current.googleSiteVerification,
    bingSiteVerification:
      typeof updates.bingSiteVerification === 'string'
        ? updates.bingSiteVerification.trim()
        : current.bingSiteVerification,
  };

  await col.updateOne(
    { _id: SEO_DOC_ID },
    { $set: { ...next, updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
  seoCache = { data: next, fetchedAt: Date.now() };

  return next;
}
