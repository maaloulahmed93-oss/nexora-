import { Collection } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import type { ClientComplaint, ComplaintStatus } from '@/lib/data';

interface ComplaintDoc extends ClientComplaint {
  clientEmailLower: string;
  createdAtMs: number;
}

const COMPLAINTS_COLLECTION = 'complaints';
let indexesEnsured = false;

async function getComplaintsCollection(): Promise<Collection<ComplaintDoc>> {
  const db = await getDb();
  const col = db.collection<ComplaintDoc>(COMPLAINTS_COLLECTION);
  if (!indexesEnsured) {
    await Promise.all([
      col.createIndex({ id: 1 }, { unique: true }),
      col.createIndex({ clientEmailLower: 1 }),
      col.createIndex({ createdAtMs: -1 }),
    ]);
    indexesEnsured = true;
  }
  return col;
}

function stripMongoFields(
  doc: ComplaintDoc & { _id?: unknown }
): ClientComplaint {
  const { _id, clientEmailLower, createdAtMs, ...complaint } = doc;
  void _id;
  void clientEmailLower;
  void createdAtMs;
  return complaint;
}

export async function getAllComplaintsFromDb(): Promise<ClientComplaint[]> {
  const col = await getComplaintsCollection();
  const docs = await col.find({}).sort({ createdAtMs: -1 }).toArray();
  return docs.map(stripMongoFields);
}

export async function getComplaintsByEmailFromDb(
  email: string
): Promise<ClientComplaint[]> {
  const col = await getComplaintsCollection();
  const clientEmailLower = email.trim().toLowerCase();
  const docs = await col
    .find({ clientEmailLower })
    .sort({ createdAtMs: -1 })
    .toArray();
  return docs.map(stripMongoFields);
}

export async function createComplaintInDb(
  complaint: ClientComplaint
): Promise<ClientComplaint> {
  const col = await getComplaintsCollection();
  const doc: ComplaintDoc = {
    ...complaint,
    clientEmailLower: complaint.clientEmail.trim().toLowerCase(),
    createdAtMs: Date.now(),
  };
  await col.insertOne(doc);
  return stripMongoFields(doc);
}

export async function updateComplaintInDb(
  id: string,
  updates: {
    status?: ComplaintStatus;
    adminReply?: string;
    repliedAt?: string;
  }
): Promise<ClientComplaint | null> {
  const col = await getComplaintsCollection();
  const setFields: Record<string, unknown> = {};
  if (updates.status !== undefined) setFields.status = updates.status;
  if (updates.adminReply !== undefined) setFields.adminReply = updates.adminReply;
  if (updates.repliedAt !== undefined) setFields.repliedAt = updates.repliedAt;

  const updated = await col.findOneAndUpdate(
    { id },
    { $set: setFields },
    { returnDocument: 'after' }
  );
  return updated ? stripMongoFields(updated) : null;
}

export async function deleteComplaintInDb(id: string): Promise<boolean> {
  const col = await getComplaintsCollection();
  const res = await col.deleteOne({ id });
  return res.deletedCount > 0;
}
