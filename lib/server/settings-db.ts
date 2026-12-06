import { getDb } from '@/lib/mongodb';

export interface SiteSettingsPromoRule {
  code: string;
  discountPercent: number;
  active: boolean;
}

export interface SiteSettingsPayload {
  siteName?: string;
  siteTagline?: string;
  siteLogoUrl?: string;
  binancePayId?: string;
  binanceAccountName?: string;
  trc20Address?: string;
  binanceQrImageUrl?: string;
  trc20QrImageUrl?: string;
  telegramSupportInput?: string;
  heroShowcaseImageUrl?: string;
  heroShowcaseFit?: 'cover' | 'contain';
  promoCodes?: SiteSettingsPromoRule[];
}

interface SiteSettingsDoc extends SiteSettingsPayload {
  _id: string;
  updatedAt: string;
}

const SETTINGS_COLLECTION = 'site_settings';
const SETTINGS_DOC_ID = 'payment_config_v1';

export async function getSiteSettingsFromDb(): Promise<SiteSettingsPayload | null> {
  const db = await getDb();
  const col = db.collection<SiteSettingsDoc>(SETTINGS_COLLECTION);
  const doc = await col.findOne({ _id: SETTINGS_DOC_ID });
  if (!doc) return null;

  const { _id, updatedAt, ...settings } = doc;
  void _id;
  void updatedAt;
  return settings;
}

export async function updateSiteSettingsInDb(
  updates: Partial<SiteSettingsPayload>
): Promise<SiteSettingsPayload> {
  const db = await getDb();
  const col = db.collection<SiteSettingsDoc>(SETTINGS_COLLECTION);

  const setFields: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };
  const unsetFields: Record<string, ''> = {};

  for (const [key, value] of Object.entries(
    updates as Record<string, unknown>
  )) {
    if (key === '_id' || key === 'updatedAt') continue;
    if (
      value === null ||
      value === undefined ||
      ((key === 'heroShowcaseImageUrl' ||
        key === 'siteLogoUrl' ||
        key === 'binanceQrImageUrl' ||
        key === 'trc20QrImageUrl') &&
        value === '')
    ) {
      unsetFields[key] = '';
    } else {
      setFields[key] = value;
    }
  }

  const updateQuery: Record<string, unknown> = { $set: setFields };
  if (Object.keys(unsetFields).length > 0) {
    updateQuery.$unset = unsetFields;
  }

  const updated = await col.findOneAndUpdate(
    { _id: SETTINGS_DOC_ID },
    updateQuery,
    { upsert: true, returnDocument: 'after' }
  );

  if (!updated) {
    return updates;
  }

  const { _id, updatedAt, ...settings } = updated;
  void _id;
  void updatedAt;
  return settings;
}

export async function resetSiteSettingsInDb(): Promise<void> {
  const db = await getDb();
  const col = db.collection<SiteSettingsDoc>(SETTINGS_COLLECTION);
  await col.deleteOne({ _id: SETTINGS_DOC_ID });
}
