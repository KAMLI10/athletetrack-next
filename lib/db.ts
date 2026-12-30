import mongoose from 'mongoose';

// Cached so that hot reloading does not open a new connection every time.
const cache = globalThis as unknown as { db?: Promise<typeof mongoose> };

export function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is missing. Add it to .env.local');
  cache.db ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 }).catch(e => { cache.db = undefined; throw e; });
  return cache.db;
}
