import mongoose from "mongoose";

/**
 * Mongoose connection singleton.
 *
 * Next.js dev mode re-evaluates modules on every hot reload, so the connection
 * promise is cached on globalThis to avoid opening a new pool per reload.
 */
type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalCache = globalThis as unknown as {
  __bytespaceMongoose?: MongooseCache;
};

const cache: MongooseCache = (globalCache.__bytespaceMongoose ??= {
  conn: null,
  promise: null,
});

export function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Copy .env.example to .env.local and configure your MongoDB connection string.",
    );
  }
  return uri;
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    cache.promise = mongoose.connect(getMongoUri(), {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000,
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.conn;
}

export async function disconnectDB(): Promise<void> {
  if (cache.conn || cache.promise) {
    await mongoose.disconnect();
    cache.conn = null;
    cache.promise = null;
  }
}
