import { Collection } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import type { DemoOrder, OrderChatMessage } from '@/lib/data';

interface OrderDoc extends DemoOrder {
  createdAtMs: number;
  updatedAtMs: number;
}

const ORDERS_COLLECTION = 'orders';
let indexesEnsured = false;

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

function stripMongoFields(doc: OrderDoc & { _id?: unknown }): DemoOrder {
  const { _id, createdAtMs, updatedAtMs, ...order } = doc;
  void _id;
  void createdAtMs;
  void updatedAtMs;
  return order;
}

export async function getAllOrdersFromDb(): Promise<DemoOrder[]> {
  const col = await getOrdersCollection();
  const docs = await col.find({}).sort({ createdAtMs: -1 }).toArray();
  return docs.map(stripMongoFields);
}

export async function getOrderByIdFromDb(id: string): Promise<DemoOrder | null> {
  const col = await getOrdersCollection();
  const doc = await col.findOne({ id });
  return doc ? stripMongoFields(doc) : null;
}

export async function getOrdersByEmailFromDb(
  email: string
): Promise<DemoOrder[]> {
  const col = await getOrdersCollection();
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
    createdAtMs: now,
    updatedAtMs: now,
  };
  await col.updateOne(
    { id: order.id },
    { $setOnInsert: doc },
    { upsert: true }
  );
  const saved = await col.findOne({ id: order.id });
  return saved ? stripMongoFields(saved) : order;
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
    updateQuery.$push = {
      chatMessages: { $each: pushMessages },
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
