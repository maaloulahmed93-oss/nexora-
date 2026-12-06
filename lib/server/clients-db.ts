import { Collection } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import type { ClientAccount, ClientSubscription } from '@/lib/data';
import {
  decryptSecretText,
  encryptSecretText,
  hashPassword,
} from '@/lib/server/auth';

interface ClientAccountDoc extends ClientAccount {
  emailLower: string;
  updatedAtMs: number;
}

const CLIENTS_COLLECTION = 'client_accounts';
let indexesEnsured = false;

async function getClientsCollection(): Promise<Collection<ClientAccountDoc>> {
  const db = await getDb();
  const col = db.collection<ClientAccountDoc>(CLIENTS_COLLECTION);
  if (!indexesEnsured) {
    await Promise.all([
      col.createIndex({ emailLower: 1 }, { unique: true }),
      col.createIndex({ updatedAtMs: -1 }),
    ]);
    indexesEnsured = true;
  }
  return col;
}

function encryptSubscription(sub: ClientSubscription): ClientSubscription {
  return {
    ...sub,
    deliveredLogin: encryptSecretText(sub.deliveredLogin),
    deliveredSecret: encryptSecretText(sub.deliveredSecret),
    activationGuide: encryptSecretText(sub.activationGuide),
  };
}

function decryptSubscription(sub: ClientSubscription): ClientSubscription {
  return {
    ...sub,
    deliveredLogin: decryptSecretText(sub.deliveredLogin),
    deliveredSecret: decryptSecretText(sub.deliveredSecret),
    activationGuide: decryptSecretText(sub.activationGuide),
  };
}

function stripMongoFields(
  doc: ClientAccountDoc & { _id?: unknown }
): ClientAccount {
  const { _id, emailLower, updatedAtMs, password, ...account } = doc;
  void _id;
  void emailLower;
  void updatedAtMs;
  void password;
  return {
    ...account,
    password: '',
    subscriptions: (account.subscriptions ?? []).map(decryptSubscription),
  };
}

export async function getClientAuthRecordFromDb(
  email: string
): Promise<{ account: ClientAccount; passwordHash: string } | null> {
  const col = await getClientsCollection();
  const emailLower = email.trim().toLowerCase();
  if (!emailLower) return null;
  const doc = await col.findOne({ emailLower });
  if (!doc) return null;
  return {
    account: stripMongoFields(doc),
    passwordHash: doc.password || '',
  };
}

export async function upgradeClientPasswordHashInDb(
  email: string,
  plainPassword: string
): Promise<void> {
  const col = await getClientsCollection();
  const emailLower = email.trim().toLowerCase();
  await col.updateOne(
    { emailLower },
    { $set: { password: hashPassword(plainPassword), updatedAtMs: Date.now() } }
  );
}

export async function getAllClientsFromDb(): Promise<ClientAccount[]> {
  const col = await getClientsCollection();
  const docs = await col.find({}).sort({ updatedAtMs: -1 }).toArray();
  return docs.map(stripMongoFields);
}

export async function getClientByEmailFromDb(
  email: string
): Promise<ClientAccount | null> {
  const col = await getClientsCollection();
  const emailLower = email.trim().toLowerCase();
  if (!emailLower) return null;
  const doc = await col.findOne({ emailLower });
  return doc ? stripMongoFields(doc) : null;
}

export async function upsertClientAccountInDb(
  account: ClientAccount
): Promise<ClientAccount> {
  const col = await getClientsCollection();
  const emailLower = account.email.trim().toLowerCase();
  const existing = await col.findOne({ emailLower });
  const nowMs = Date.now();

  if (!existing) {
    const doc: ClientAccountDoc = {
      ...account,
      email: emailLower,
      emailLower,
      password: hashPassword(account.password || ''),
      subscriptions: (account.subscriptions ?? []).map(encryptSubscription),
      updatedAtMs: nowMs,
    };
    await col.insertOne(doc);
    return stripMongoFields(doc);
  }

  // Merge subscriptions cleanly by subscription id
  const mergedMap = new Map<string, ClientSubscription>();
  for (const sub of account.subscriptions) {
    mergedMap.set(sub.id, encryptSubscription(sub));
  }
  for (const sub of existing.subscriptions ?? []) {
    if (!mergedMap.has(sub.id)) {
      mergedMap.set(sub.id, sub);
    }
  }

  const nextAccount = {
    email: emailLower,
    name: account.name || existing.name,
    password: account.password
      ? hashPassword(account.password)
      : existing.password,
    telegram: account.telegram || existing.telegram,
    preferredNetwork: account.preferredNetwork || existing.preferredNetwork,
    createdAt: existing.createdAt || account.createdAt,
    subscriptions: Array.from(mergedMap.values()),
  };

  await col.updateOne(
    { emailLower },
    { $set: { ...nextAccount, emailLower, updatedAtMs: nowMs } }
  );

  return stripMongoFields({ ...nextAccount, emailLower, updatedAtMs: nowMs });
}

export async function updateClientProfileInDb(
  email: string,
  updates: Partial<
    Pick<ClientAccount, 'name' | 'telegram' | 'preferredNetwork'>
  >
): Promise<ClientAccount | null> {
  const col = await getClientsCollection();
  const emailLower = email.trim().toLowerCase();
  const setFields: Record<string, unknown> = { updatedAtMs: Date.now() };
  if (updates.name !== undefined) setFields.name = updates.name;
  if (updates.telegram !== undefined) setFields.telegram = updates.telegram;
  if (updates.preferredNetwork !== undefined) {
    setFields.preferredNetwork = updates.preferredNetwork;
  }

  const updated = await col.findOneAndUpdate(
    { emailLower },
    { $set: setFields },
    { returnDocument: 'after' }
  );
  return updated ? stripMongoFields(updated) : null;
}

export async function updateClientSubscriptionDeliveryInDb(
  email: string,
  subscriptionId: string,
  delivery: {
    deliveredLogin?: string;
    deliveredSecret?: string;
    activationGuide?: string;
  }
): Promise<ClientAccount | null> {
  const col = await getClientsCollection();
  const emailLower = email.trim().toLowerCase();
  const existing = await col.findOne({ emailLower });
  if (!existing) return null;

  const updatedSubs = (existing.subscriptions ?? []).map((sub) => {
    if (sub.id !== subscriptionId) return sub;
    const dec = decryptSubscription(sub);
    return encryptSubscription({
      ...dec,
      ...(delivery.deliveredLogin !== undefined
        ? { deliveredLogin: delivery.deliveredLogin.trim() || undefined }
        : {}),
      ...(delivery.deliveredSecret !== undefined
        ? { deliveredSecret: delivery.deliveredSecret.trim() || undefined }
        : {}),
      ...(delivery.activationGuide !== undefined
        ? { activationGuide: delivery.activationGuide.trim() || undefined }
        : {}),
    });
  });

  const updated = await col.findOneAndUpdate(
    { emailLower },
    { $set: { subscriptions: updatedSubs, updatedAtMs: Date.now() } },
    { returnDocument: 'after' }
  );

  return updated ? stripMongoFields(updated) : null;
}

export async function deleteClientAccountInDb(
  email: string
): Promise<boolean> {
  const col = await getClientsCollection();
  const emailLower = email.trim().toLowerCase();
  const res = await col.deleteOne({ emailLower });
  return res.deletedCount > 0;
}

export async function deleteClientSubscriptionInDb(
  email: string,
  subscriptionId: string
): Promise<ClientAccount | null> {
  const col = await getClientsCollection();
  const emailLower = email.trim().toLowerCase();
  const existing = await col.findOne({ emailLower });
  if (!existing) return null;

  const nextSubs = (existing.subscriptions ?? []).filter(
    (sub) => sub.id !== subscriptionId
  );

  const updated = await col.findOneAndUpdate(
    { emailLower },
    { $set: { subscriptions: nextSubs, updatedAtMs: Date.now() } },
    { returnDocument: 'after' }
  );

  return updated ? stripMongoFields(updated) : null;
}
