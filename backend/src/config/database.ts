import mongoose from 'mongoose';
import { env } from './env.js';

export type DatabaseStatus = 'connected' | 'connecting' | 'disconnected' | 'not_configured';

let connectPromise: Promise<typeof mongoose> | null = null;

export function getDatabaseStatus(): DatabaseStatus {
  if (!env.mongoUri) {
    return 'not_configured';
  }
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    default:
      return 'disconnected';
  }
}

/**
 * Connects to MongoDB Atlas with duplicate-connection prevention and timeouts.
 * Never logs or exposes MONGODB_URI credentials.
 */
export async function connectDatabase(): Promise<boolean> {
  if (!env.mongoUri) {
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    return true;
  }

  if (!connectPromise) {
    connectPromise = mongoose
      .connect(env.mongoUri, {
        dbName: env.mongoDbName,
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
      })
      .catch((err) => {
        connectPromise = null;
        throw err;
      });
  }

  await connectPromise;
  return getDatabaseStatus() === 'connected';
}

export async function pingDatabase(): Promise<boolean> {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return false;
  }
  const result = await mongoose.connection.db.admin().ping();
  return result?.ok === 1;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    connectPromise = null;
  }
}
