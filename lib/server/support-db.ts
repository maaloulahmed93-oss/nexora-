import { Collection } from 'mongodb';
import { getDb } from '@/lib/mongodb';

export interface SupportMessageRecord {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  status: 'Nouveau' | 'Traité';
}

interface SupportMessageDoc extends SupportMessageRecord {
  sortTimestamp?: number;
}

const SUPPORT_COLLECTION = 'support_messages';
let indexesEnsured = false;

async function getSupportCollection(): Promise<Collection<SupportMessageDoc>> {
  const db = await getDb();
  const col = db.collection<SupportMessageDoc>(SUPPORT_COLLECTION);
  if (!indexesEnsured) {
    await Promise.all([
      col.createIndex({ id: 1 }, { unique: true }),
      col.createIndex({ sortTimestamp: -1 }),
    ]);
    indexesEnsured = true;
  }
  return col;
}

function stripMongoFields(
  doc: SupportMessageDoc & { _id?: unknown }
): SupportMessageRecord {
  const { _id, sortTimestamp, ...msg } = doc;
  void _id;
  void sortTimestamp;
  return msg;
}

export async function getAllSupportMessagesFromDb(): Promise<
  SupportMessageRecord[]
> {
  const col = await getSupportCollection();
  const docs = await col
    .find({})
    .sort({ sortTimestamp: -1, createdAt: -1 })
    .toArray();
  return docs.map(stripMongoFields);
}

export async function createSupportMessageInDb(
  msg: SupportMessageRecord
): Promise<SupportMessageRecord> {
  const col = await getSupportCollection();
  const doc: SupportMessageDoc = {
    ...msg,
    sortTimestamp: Date.now(),
  };
  await col.insertOne(doc);
  return stripMongoFields(doc);
}

export async function markSupportMessageReadInDb(
  id: string
): Promise<SupportMessageRecord | null> {
  const col = await getSupportCollection();
  const updated = await col.findOneAndUpdate(
    { id },
    { $set: { status: 'Traité' } },
    { returnDocument: 'after' }
  );
  return updated ? stripMongoFields(updated) : null;
}

export async function deleteSupportMessageInDb(id: string): Promise<boolean> {
  const col = await getSupportCollection();
  const result = await col.deleteOne({ id });
  return result.deletedCount > 0;
}
