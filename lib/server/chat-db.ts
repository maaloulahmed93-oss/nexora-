import { Collection } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import type {
  ChatbotMessage,
  ChatbotThread,
  ChatbotThreadStatus,
} from '@/lib/data';

interface ChatbotThreadDoc extends ChatbotThread {
  updatedAtMs: number;
  expiresAt: Date;
}

const CHAT_COLLECTION = 'chatbot_threads';
const CHAT_TTL_SECONDS = 2 * 60 * 60; // 2 hours
const CHAT_TTL_MS = CHAT_TTL_SECONDS * 1000;
const PURGE_INTERVAL_MS = 60 * 1000;
let indexesEnsured = false;
let lastChatPurgeMs = 0;

async function getChatCollection(): Promise<Collection<ChatbotThreadDoc>> {
  const db = await getDb();
  const col = db.collection<ChatbotThreadDoc>(CHAT_COLLECTION);
  if (!indexesEnsured) {
    await Promise.all([
      col.createIndex({ id: 1 }, { unique: true }),
      col.createIndex({ updatedAtMs: -1 }),
      col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]);
    indexesEnsured = true;
  }
  return col;
}

async function purgeExpiredThreadsNow(
  col: Collection<ChatbotThreadDoc>
): Promise<void> {
  const now = Date.now();
  if (now - lastChatPurgeMs < PURGE_INTERVAL_MS) return;
  lastChatPurgeMs = now;
  const cutoffMs = now - CHAT_TTL_MS;
  await col.deleteMany({
    $or: [
      { expiresAt: { $lte: new Date() } },
      { updatedAtMs: { $lte: cutoffMs } },
    ],
  });
}

function stripMongoFields(
  doc: ChatbotThreadDoc & { _id?: unknown }
): ChatbotThread {
  const { _id, updatedAtMs, expiresAt, ...thread } = doc;
  void _id;
  void updatedAtMs;
  void expiresAt;
  return thread;
}

export async function getChatbotThreadByIdFromDb(
  threadId: string
): Promise<ChatbotThread | null> {
  const col = await getChatCollection();
  await purgeExpiredThreadsNow(col);
  const doc = await col.findOne({ id: threadId });
  return doc ? stripMongoFields(doc) : null;
}

export async function getAllChatbotThreadsFromDb(): Promise<ChatbotThread[]> {
  const col = await getChatCollection();
  await purgeExpiredThreadsNow(col);
  const docs = await col.find({}).sort({ updatedAtMs: -1 }).toArray();
  return docs.map(stripMongoFields);
}

export async function appendVisitorMessageInDb(input: {
  threadId: string;
  visitorName: string;
  visitorContact?: string;
  nowStamp: string;
  message: ChatbotMessage;
}): Promise<ChatbotThread | null> {
  const col = await getChatCollection();
  const nowMs = Date.now();

  const setFields: Record<string, unknown> = {
    visitorName: input.visitorName,
    status: 'Nouveau' as ChatbotThreadStatus,
    updatedAt: input.nowStamp,
    updatedAtMs: nowMs,
    expiresAt: new Date(nowMs + CHAT_TTL_MS),
    unreadForAdmin: true,
    unreadForVisitor: false,
  };

  if (input.visitorContact) {
    setFields.visitorContact = input.visitorContact;
  }

  const updated = await col.findOneAndUpdate(
    { id: input.threadId },
    {
      $set: setFields,
      $setOnInsert: {
        id: input.threadId,
        createdAt: input.nowStamp,
      },
      $push: {
        messages: input.message,
      },
    },
    { upsert: true, returnDocument: 'after' }
  );

  return updated ? stripMongoFields(updated) : null;
}

export async function appendAdminReplyInDb(input: {
  threadId: string;
  nowStamp: string;
  message: ChatbotMessage;
}): Promise<ChatbotThread | null> {
  const col = await getChatCollection();
  const nowMs = Date.now();
  const updated = await col.findOneAndUpdate(
    { id: input.threadId },
    {
      $set: {
        status: 'Répondu' as ChatbotThreadStatus,
        updatedAt: input.nowStamp,
        updatedAtMs: nowMs,
        expiresAt: new Date(nowMs + CHAT_TTL_MS),
        unreadForAdmin: false,
        unreadForVisitor: true,
      },
      $push: {
        messages: input.message,
      },
    },
    { returnDocument: 'after' }
  );

  return updated ? stripMongoFields(updated) : null;
}

export async function markVisitorChatReadInDb(
  threadId: string
): Promise<boolean> {
  const col = await getChatCollection();
  const result = await col.updateOne(
    { id: threadId },
    { $set: { unreadForVisitor: false } }
  );
  return result.matchedCount > 0;
}

export async function updateChatbotThreadStatusInDb(
  threadId: string,
  status: ChatbotThreadStatus
): Promise<ChatbotThread | null> {
  const col = await getChatCollection();
  const setFields: Record<string, unknown> = { status };
  if (status !== 'Nouveau') {
    setFields.unreadForAdmin = false;
  }

  const updated = await col.findOneAndUpdate(
    { id: threadId },
    { $set: setFields },
    { returnDocument: 'after' }
  );

  return updated ? stripMongoFields(updated) : null;
}

export async function deleteChatbotThreadInDb(
  threadId: string
): Promise<boolean> {
  const col = await getChatCollection();
  const result = await col.deleteOne({ id: threadId });
  return result.deletedCount > 0;
}
