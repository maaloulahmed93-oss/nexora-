import { Db, MongoClient, MongoClientOptions } from 'mongodb';

const DEFAULT_DB_NAME = 'nexora';

const options: MongoClientOptions = {
  maxPoolSize: 10,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 15000,
};

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'Missing MONGODB_URI environment variable. Add it to .env.local and your Vercel project settings.'
    );
  }

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect().catch((err) => {
      global._mongoClientPromise = undefined;
      throw err;
    });
  }
  return global._mongoClientPromise;
}

export async function getMongoClient(): Promise<MongoClient> {
  return getMongoClientPromise();
}

export async function getDb(dbName?: string): Promise<Db> {
  const client = await getMongoClientPromise();
  const explicitName = dbName || process.env.MONGODB_DB_NAME;
  if (explicitName) {
    return client.db(explicitName);
  }
  // If the URI already specifies a database path, client.db() uses it; otherwise fallback to DEFAULT_DB_NAME.
  const db = client.db();
  return db.databaseName && db.databaseName !== 'test'
    ? db
    : client.db(DEFAULT_DB_NAME);
}
