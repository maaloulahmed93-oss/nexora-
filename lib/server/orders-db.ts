import { Collection } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import type { DemoOrder, OrderChatMessage } from '@/lib/data';
import {
  decryptSecretText,
  encryptSecretText,
  hashPassword,
} from '@/lib/server/auth';

interface OrderDoc extends DemoOrder {
  createdAtMs: number;
  updatedAtMs: number;
}

const ORDERS_COLLECTION = 'orders';
const ORDER_MESSAGES_TTL_MS = 30 * 60 * 60 * 1000; // 30 hours
const PURGE_INTERVAL_MS = 60 * 1000; // Run DB cleanup at most once per minute
let indexesEnsured = false;
let lastOrderPurgeMs = 0;

async function getOrdersCollection(): Promise<Collection<OrderDoc>> {
  const db = await getDb();
  const col = db.collection<OrderDoc>(ORDERS_COLLECTION);
  if (!indexesEnsured) {
    await Promise.all([
      col.createIndex({ id: 1 }, { unique: true }),
      col.createIndex({ customerEmail: 1 }),
      col.createIndex({ createdAtMs: -1 }),
    ]);
    indexesEnsured = true;
  }
  return col;
}

function encryptChatMessage(msg: OrderChatMessage): OrderChatMessage {
  return {
    ...msg,
    text: encryptSecretText(msg.text) ?? '',
    guides: msg.guides?.map((g) => ({
      ...g,
      guideText: encryptSecretText(g.guideText) ?? '',
      deliveredLogin: encryptSecretText(g.deliveredLogin),
      deliveredSecret: encryptSecretText(g.deliveredSecret),
    })),
  };
}

function decryptChatMessage(msg: OrderChatMessage): OrderChatMessage {
  return {
    ...msg,
    text: decryptSecretText(msg.text) ?? '',
    guides: msg.guides?.map((g) => ({
      ...g,
      guideText: decryptSecretText(g.guideText) ?? '',
      deliveredLogin: decryptSecretText(g.deliveredLogin),
      deliveredSecret: decryptSecretText(g.deliveredSecret),
    })),
  };
}

function stripMongoFields(doc: OrderDoc & { _id?: unknown }): DemoOrder {
  const { _id, createdAtMs, updatedAtMs, customerPassword, ...order } = doc;
  void _id;
  void createdAtMs;
  void updatedAtMs;
  void customerPassword;
  return {
    ...order,
    chatMessages: (order.chatMessages ?? []).map(decryptChatMessage),
  };
}

async function purgeExpiredOrderMessagesInDb(
  col: Collection<OrderDoc>
): Promise<void> {
  const now = Date.now();
  if (now - lastOrderPurgeMs < PURGE_INTERVAL_MS) return;
  lastOrderPurgeMs = now;
  const cutoffMs = now - ORDER_MESSAGES_TTL_MS;
  await Promise.all([
    col.updateMany(
      { 'chatMessages.createdAtMs': { $lte: cutoffMs } },
      { $pull: { chatMessages: { createdAtMs: { $lte: cutoffMs } } } }
    ),
    // Backfill cleanup for any legacy messages without createdAtMs when order is >30h old
    col.updateMany(
      {
        updatedAtMs: { $lte: cutoffMs },
        'chatMessages.0': { $exists: true },
        'chatMessages.createdAtMs': { $exists: false },
      },
      { $set: { chatMessages: [] } }
    ),
  ]);
}

export async function getAllOrdersFromDb(): Promise<DemoOrder[]> {
  const col = await getOrdersCollection();
  await purgeExpiredOrderMessagesInDb(col);
  const docs = await col.find({}).sort({ createdAtMs: -1 }).toArray();
  return docs.map(stripMongoFields);
}

export async function getOrderByIdFromDb(id: string): Promise<DemoOrder | null> {
  const col = await getOrdersCollection();
  await purgeExpiredOrderMessagesInDb(col);
  const doc = await col.findOne({ id });
  return doc ? stripMongoFields(doc) : null;
}

export async function getOrdersByEmailFromDb(
  email: string
): Promise<DemoOrder[]> {
  const col = await getOrdersCollection();
  await purgeExpiredOrderMessagesInDb(col);
  const cleanEmail = email.trim().toLowerCase();
  const escaped = cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const docs = await col
    .find({ customerEmail: { $regex: `^${escaped}$`, $options: 'i' } })
    .sort({ createdAtMs: -1 })
    .toArray();
  return docs.map(stripMongoFields);
}

export async function createOrderInDb(order: DemoOrder): Promise<DemoOrder> {
  const col = await getOrdersCollection();
  const now = Date.now();
  const doc: OrderDoc = {
    ...order,
    customerEmail: order.customerEmail?.trim().toLowerCase(),
    customerPassword: order.customerPassword
      ? hashPassword(order.customerPassword)
      : undefined,
    chatMessages: (order.chatMessages ?? []).map(encryptChatMessage),
    createdAtMs: now,
    updatedAtMs: now,
  };
  await col.updateOne(
    { id: order.id },
    { $setOnInsert: doc },
    { upsert: true }
  );
  const saved = await col.findOne({ id: order.id });
  return saved ? stripMongoFields(saved) : stripMongoFields(doc);
}

export async function updateOrderInDb(
  id: string,
  updates: Partial<DemoOrder>,
  pushMessages?: OrderChatMessage[]
): Promise<DemoOrder | null> {
  const col = await getOrdersCollection();
  const setFields: Record<string, unknown> = {
    updatedAtMs: Date.now(),
  };

  for (const [key, value] of Object.entries(
    updates as Record<string, unknown>
  )) {
    if (key === '_id' || key === 'id' || key === 'chatMessages') continue;
    if (value !== undefined) {
      setFields[key] =
        key === 'customerEmail' && typeof value === 'string'
          ? value.trim().toLowerCase()
          : value;
    }
  }

  const updateQuery: Record<string, unknown> = { $set: setFields };
  if (Array.isArray(pushMessages) && pushMessages.length > 0) {
    const nowMs = Date.now();
    const stampedMessages = pushMessages.map((msg) =>
      encryptChatMessage({
        ...msg,
        createdAtMs: msg.createdAtMs ?? nowMs,
      })
    );
    updateQuery.$push = {
      chatMessages: { $each: stampedMessages },
    };
  }

  const updated = await col.findOneAndUpdate({ id }, updateQuery, {
    returnDocument: 'after',
  });

  return updated ? stripMongoFields(updated) : null;
}

export async function deleteOrderInDb(id: string): Promise<boolean> {
  const col = await getOrdersCollection();
  const res = await col.deleteOne({ id });
  return res.deletedCount > 0;
}
