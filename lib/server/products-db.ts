import { Collection } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import { PRODUCTS, Product } from '@/lib/data';

export interface ProductDocument extends Product {
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

const PRODUCTS_COLLECTION = 'products';
const META_COLLECTION = 'store_meta';
const SEED_FLAG_ID = 'products_seeded_v1';

let indexesEnsured = false;
let productsSeededCache = false;

async function getProductsCollection(): Promise<Collection<ProductDocument>> {
  const db = await getDb();
  const collection = db.collection<ProductDocument>(PRODUCTS_COLLECTION);

  if (!indexesEnsured) {
    await Promise.all([
      collection.createIndex({ id: 1 }, { unique: true }),
      collection.createIndex({ slug: 1 }, { unique: true }),
      collection.createIndex({ sortOrder: 1 }),
    ]);
    indexesEnsured = true;
  }

  return collection;
}

function stripMongoId(doc: ProductDocument & { _id?: unknown }): Product {
  const { _id, sortOrder, createdAt, updatedAt, ...product } = doc;
  void _id;
  void sortOrder;
  void createdAt;
  void updatedAt;
  return product;
}

/**
 * Seeds the MongoDB `products` collection from `PRODUCTS` only once
 * (tracked in `store_meta`) so admin deletions persist across reloads.
 */
export async function ensureProductsSeeded(): Promise<void> {
  if (productsSeededCache) return;
  const db = await getDb();
  const metaCol = db.collection<{ _id: string; seededAt: string }>(
    META_COLLECTION
  );
  const alreadySeeded = await metaCol.findOne({ _id: SEED_FLAG_ID });
  if (alreadySeeded) {
    productsSeededCache = true;
    return;
  }

  const col = await getProductsCollection();
  const existingCount = await col.countDocuments();

  if (existingCount === 0 && PRODUCTS.length > 0) {
    const now = new Date().toISOString();
    const docs: ProductDocument[] = PRODUCTS.map((product, index) => ({
      ...product,
      sortOrder: index * 10,
      createdAt: now,
      updatedAt: now,
    }));
    await col.insertMany(docs, { ordered: false }).catch(() => undefined);
  }

  await metaCol.updateOne(
    { _id: SEED_FLAG_ID },
    { $setOnInsert: { seededAt: new Date().toISOString() } },
    { upsert: true }
  );
  productsSeededCache = true;
}

export async function getAllProductsFromDb(): Promise<Product[]> {
  await ensureProductsSeeded();
  const col = await getProductsCollection();
  const docs = await col
    .find({})
    .sort({ sortOrder: 1, createdAt: -1 })
    .toArray();
  return docs.map(stripMongoId);
}

export async function getProductBySlugFromDb(
  slug: string
): Promise<Product | null> {
  await ensureProductsSeeded();
  const col = await getProductsCollection();
  const doc = await col.findOne({ slug });
  return doc ? stripMongoId(doc) : null;
}

export async function createProductInDb(product: Product): Promise<Product> {
  await ensureProductsSeeded();
  const col = await getProductsCollection();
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
  const doc: ProductDocument = {
    ...product,
    sortOrder: minSort - 10,
    createdAt: now,
    updatedAt: now,
  };

  await col.insertOne(doc);
  return stripMongoId(doc);
}

export async function updateProductInDb(
  productId: string,
  updates: Partial<Product>
): Promise<Product | null> {
  await ensureProductsSeeded();
  const col = await getProductsCollection();
  const setFields: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };
  const unsetFields: Record<string, ''> = {};

  for (const [key, value] of Object.entries(
    updates as Record<string, unknown>
  )) {
    if (key === '_id' || key === 'id') continue;
    if (
      value === null ||
      value === undefined ||
      ((key === 'imageUrl' || key === 'badge' || key === 'activationGuide') &&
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

  const result = await col.findOneAndUpdate({ id: productId }, updateQuery, {
    returnDocument: 'after',
  });

  return result ? stripMongoId(result) : null;
}

export async function deleteProductInDb(productId: string): Promise<boolean> {
  await ensureProductsSeeded();
  const col = await getProductsCollection();
  const result = await col.deleteOne({ id: productId });
  return result.deletedCount > 0;
}
