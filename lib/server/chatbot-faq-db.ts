import { Collection } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import type { ChatbotFaqItem } from '@/lib/chatbot-matcher';
import { DEFAULT_CHATBOT_FAQS } from '@/lib/chatbot-default-faqs';

interface ChatbotFaqDoc extends ChatbotFaqItem {
  createdAt?: string;
  updatedAt?: string;
}

const FAQ_COLLECTION = 'chatbot_faqs';
const META_COLLECTION = 'store_meta';
const SEED_FLAG_ID = 'chatbot_faqs_seeded_v6';

let indexesEnsured = false;
let faqsSeededCache = false;

async function getFaqCollection(): Promise<Collection<ChatbotFaqDoc>> {
  const db = await getDb();
  const col = db.collection<ChatbotFaqDoc>(FAQ_COLLECTION);
  if (!indexesEnsured) {
    await Promise.all([
      col.createIndex({ id: 1 }, { unique: true }),
      col.createIndex({ sortOrder: 1 }),
    ]);
    indexesEnsured = true;
  }
  return col;
}

function stripMongoFields(doc: ChatbotFaqDoc & { _id?: unknown }): ChatbotFaqItem {
  const { _id, createdAt, updatedAt, ...faq } = doc;
  void _id;
  void createdAt;
  void updatedAt;
  return faq;
}

export async function ensureChatbotFaqsSeeded(): Promise<void> {
  if (faqsSeededCache) return;
  const db = await getDb();
  const metaCol = db.collection<{ _id: string; seededAt: string }>(
    META_COLLECTION
  );
  const alreadySeeded = await metaCol.findOne({ _id: SEED_FLAG_ID });
  if (alreadySeeded) {
    faqsSeededCache = true;
    return;
  }

  const col = await getFaqCollection();
  const count = await col.countDocuments();
  const now = new Date().toISOString();

  if (count === 0 && DEFAULT_CHATBOT_FAQS.length > 0) {
    const docs: ChatbotFaqDoc[] = DEFAULT_CHATBOT_FAQS.map((item) => ({
      ...item,
      createdAt: now,
      updatedAt: now,
    }));
    await col.insertMany(docs, { ordered: false }).catch(() => undefined);
  } else if (DEFAULT_CHATBOT_FAQS.length > 0) {
    // Upsert any newly added default FAQs (101-140) and sync updated greeting/purchase keywords
    const existingIds = new Set(
      (await col.find({}, { projection: { id: 1 } }).toArray()).map((d) => d.id)
    );
    const missingDocs: ChatbotFaqDoc[] = DEFAULT_CHATBOT_FAQS.filter(
      (f) => !existingIds.has(f.id)
    ).map((item) => ({
      ...item,
      createdAt: now,
      updatedAt: now,
    }));
    if (missingDocs.length > 0) {
      await col.insertMany(missingDocs, { ordered: false }).catch(() => undefined);
    }

    for (const seedId of ['faq-001', 'faq-091', 'faq-097']) {
      const seedItem = DEFAULT_CHATBOT_FAQS.find((f) => f.id === seedId);
      if (seedItem) {
        await col
          .updateOne(
            { id: seedId },
            {
              $set: {
                question: seedItem.question,
                keywords: seedItem.keywords,
                questionVariants: seedItem.questionVariants,
                updatedAt: now,
              },
            }
          )
          .catch(() => undefined);
      }
    }

    // Backfill 10 questionVariants per FAQ across all 200 seeded items if missing
    const bulkOps = DEFAULT_CHATBOT_FAQS.map((item) => ({
      updateOne: {
        filter: {
          id: item.id,
          $or: [
            { questionVariants: { $exists: false } },
            { questionVariants: { $size: 0 } },
          ],
        },
        update: {
          $set: {
            questionVariants: item.questionVariants ?? [],
            updatedAt: now,
          },
        },
      },
    }));
    if (bulkOps.length > 0) {
      await col.bulkWrite(bulkOps, { ordered: false }).catch(() => undefined);
    }
  }

  await metaCol.updateOne(
    { _id: SEED_FLAG_ID },
    { $setOnInsert: { seededAt: new Date().toISOString() } },
    { upsert: true }
  );
  faqsSeededCache = true;
}

export async function getAllChatbotFaqsFromDb(): Promise<ChatbotFaqItem[]> {
  await ensureChatbotFaqsSeeded();
  const col = await getFaqCollection();
  const docs = await col
    .find({})
    .sort({ sortOrder: 1, createdAt: -1 })
    .toArray();
  return docs.map(stripMongoFields);
}

export async function createChatbotFaqInDb(
  input: Omit<ChatbotFaqItem, 'sortOrder'>
): Promise<ChatbotFaqItem> {
  await ensureChatbotFaqsSeeded();
  const col = await getFaqCollection();
  const minSortDoc = await col
    .find({}, { projection: { sortOrder: 1 } })
    .sort({ sortOrder: 1 })
    .limit(1)
    .toArray();
  const minSort =
    minSortDoc.length > 0 && typeof minSortDoc[0].sortOrder === 'number'
      ? minSortDoc[0].sortOrder
      : 0;

  const now = new Date().toISOString();
  const doc: ChatbotFaqDoc = {
    ...input,
    sortOrder: minSort - 10,
    createdAt: now,
    updatedAt: now,
  };
  await col.insertOne(doc);
  return stripMongoFields(doc);
}

export async function updateChatbotFaqInDb(
  id: string,
  updates: Partial<ChatbotFaqItem>
): Promise<ChatbotFaqItem | null> {
  await ensureChatbotFaqsSeeded();
  const col = await getFaqCollection();
  const sanitized = { ...updates } as Record<string, unknown>;
  delete sanitized._id;
  delete sanitized.id;

  const updated = await col.findOneAndUpdate(
    { id },
    {
      $set: {
        ...sanitized,
        updatedAt: new Date().toISOString(),
      },
    },
    { returnDocument: 'after' }
  );
  return updated ? stripMongoFields(updated) : null;
}

export async function deleteChatbotFaqInDb(id: string): Promise<boolean> {
  await ensureChatbotFaqsSeeded();
  const col = await getFaqCollection();
  const res = await col.deleteOne({ id });
  return res.deletedCount > 0;
}
