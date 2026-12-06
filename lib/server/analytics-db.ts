import { promises as fs } from 'fs';
import path from 'path';
import { getDb } from '@/lib/mongodb';

export interface DayBucket {
  visitors: string[];
  visits: number;
}

export interface RecentVisitEntry {
  id: string;
  path: string;
  timestamp: string;
  dayKey: string;
  isNewDailyVisitor: boolean;
}

export interface AnalyticsStoreSnapshot {
  days: Record<string, DayBucket>;
  recentEntries: RecentVisitEntry[];
}

interface AnalyticsDayDoc {
  _id: string;
  visitors: string[];
  visits: number;
}

interface AnalyticsRecentDoc extends RecentVisitEntry {
  createdAtMs: number;
}

const DAYS_COLLECTION = 'analytics_days';
const RECENT_COLLECTION = 'analytics_recent';
const META_COLLECTION = 'store_meta';
const MIGRATED_FLAG_ID = 'analytics_migrated_v1';
const LOCAL_DATA_FILE = path.join(
  process.cwd(),
  '.data',
  'visitor-analytics.json'
);

let indexesEnsured = false;
let analyticsMigratedCache = false;

async function ensureAnalyticsIndexes(): Promise<void> {
  if (indexesEnsured) return;
  const db = await getDb();
  await db
    .collection<AnalyticsRecentDoc>(RECENT_COLLECTION)
    .createIndex({ createdAtMs: -1 });
  indexesEnsured = true;
}

async function migrateLocalFileOnceIfEmpty(): Promise<void> {
  if (analyticsMigratedCache) return;
  const db = await getDb();
  const metaCol = db.collection<{ _id: string; migratedAt: string }>(
    META_COLLECTION
  );
  const already = await metaCol.findOne({ _id: MIGRATED_FLAG_ID });
  if (already) {
    analyticsMigratedCache = true;
    return;
  }

  const daysCol = db.collection<AnalyticsDayDoc>(DAYS_COLLECTION);
  const existingCount = await daysCol.countDocuments();

  if (existingCount === 0) {
    try {
      const raw = await fs.readFile(LOCAL_DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AnalyticsStoreSnapshot>;

      if (parsed.days && typeof parsed.days === 'object') {
        const dayDocs: AnalyticsDayDoc[] = [];
        for (const [dayKey, bucket] of Object.entries(parsed.days)) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey) || !bucket) continue;
          const visitors = Array.isArray(bucket.visitors)
            ? Array.from(
                new Set(
                  bucket.visitors.filter(
                    (v): v is string => typeof v === 'string' && v.length > 0
                  )
                )
              )
            : [];
          const visits =
            typeof bucket.visits === 'number' && Number.isFinite(bucket.visits)
              ? Math.max(Math.floor(bucket.visits), visitors.length)
              : visitors.length;
          dayDocs.push({ _id: dayKey, visitors, visits });
        }
        if (dayDocs.length > 0) {
          await daysCol.insertMany(dayDocs, { ordered: false }).catch(() => undefined);
        }
      }

      if (Array.isArray(parsed.recentEntries) && parsed.recentEntries.length > 0) {
        const recentCol = db.collection<AnalyticsRecentDoc>(RECENT_COLLECTION);
        const recentDocs: AnalyticsRecentDoc[] = parsed.recentEntries
          .slice(0, 60)
          .map((item, idx) => ({
            ...item,
            createdAtMs:
              Date.parse(item.timestamp) || Date.now() - idx * 1000,
          }));
        await recentCol
          .insertMany(recentDocs, { ordered: false })
          .catch(() => undefined);
      }
    } catch {
      // No local file or unreadable — start clean in MongoDB
    }
  }

  await metaCol.updateOne(
    { _id: MIGRATED_FLAG_ID },
    { $setOnInsert: { migratedAt: new Date().toISOString() } },
    { upsert: true }
  );
  analyticsMigratedCache = true;
}

export async function readAnalyticsStoreFromDb(): Promise<AnalyticsStoreSnapshot> {
  await ensureAnalyticsIndexes();
  await migrateLocalFileOnceIfEmpty();

  const db = await getDb();
  const [dayDocs, recentDocs] = await Promise.all([
    db.collection<AnalyticsDayDoc>(DAYS_COLLECTION).find({}).toArray(),
    db
      .collection<AnalyticsRecentDoc>(RECENT_COLLECTION)
      .find({})
      .sort({ createdAtMs: -1 })
      .limit(50)
      .toArray(),
  ]);

  const days: Record<string, DayBucket> = {};
  for (const doc of dayDocs) {
    if (!doc._id || !/^\d{4}-\d{2}-\d{2}$/.test(doc._id)) continue;
    days[doc._id] = {
      visitors: Array.isArray(doc.visitors) ? doc.visitors : [],
      visits: typeof doc.visits === 'number' ? doc.visits : 0,
    };
  }

  const recentEntries: RecentVisitEntry[] = recentDocs.map((doc) => ({
    id: doc.id,
    path: doc.path,
    timestamp: doc.timestamp,
    dayKey: doc.dayKey,
    isNewDailyVisitor: Boolean(doc.isNewDailyVisitor),
  }));

  return { days, recentEntries };
}

export async function recordVisitInDb(params: {
  dayKey: string;
  visitorId: string;
  path: string;
}): Promise<{ isNewDailyVisitor: boolean; dayKey: string }> {
  await ensureAnalyticsIndexes();
  await migrateLocalFileOnceIfEmpty();

  const db = await getDb();
  const daysCol = db.collection<AnalyticsDayDoc>(DAYS_COLLECTION);
  const recentCol = db.collection<AnalyticsRecentDoc>(RECENT_COLLECTION);

  const existingDay = await daysCol.findOne(
    { _id: params.dayKey },
    { projection: { visitors: 1 } }
  );

  const existingVisitors = existingDay?.visitors ?? [];
  const isNewDailyVisitor =
    params.visitorId.length > 0 &&
    existingVisitors.length < 50000 &&
    !existingVisitors.includes(params.visitorId);

  const updateOps: Record<string, unknown> = {
    $inc: { visits: 1 },
  };
  if (isNewDailyVisitor) {
    updateOps.$addToSet = { visitors: params.visitorId };
  } else if (!existingDay) {
    updateOps.$setOnInsert = { visitors: [] };
  }

  await daysCol.updateOne({ _id: params.dayKey }, updateOps, { upsert: true });

  const nowIso = new Date().toISOString();
  const entry: AnalyticsRecentDoc = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    path: params.path,
    timestamp: nowIso,
    dayKey: params.dayKey,
    isNewDailyVisitor,
    createdAtMs: Date.now(),
  };

  await recentCol.insertOne(entry);

  // Keep recent collection compact (latest 50 entries)
  const staleDocs = await recentCol
    .find({}, { projection: { _id: 1 } })
    .sort({ createdAtMs: -1 })
    .skip(50)
    .toArray();
  if (staleDocs.length > 0) {
    await recentCol.deleteMany({
      _id: { $in: staleDocs.map((d) => d._id) },
    });
  }

  return { isNewDailyVisitor, dayKey: params.dayKey };
}
