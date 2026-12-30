import dns from 'dns';
import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _cacaoMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis._cacaoMongooseCache ?? {
  conn: null,
  promise: null,
};
globalThis._cacaoMongooseCache = cached;

async function connectWithDnsFallback(uri: string): Promise<typeof mongoose> {
  const options: mongoose.ConnectOptions = {
    bufferCommands: false,
    serverSelectionTimeoutMS: 8000,
  };

  try {
    return await mongoose.connect(uri, options);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    // On Windows/ISP networks that refuse DNS SRV queries (mongodb+srv://),
    // retry once using public DNS servers for Node's c-ares SRV lookup.
    if (msg.includes('querySrv')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      return await mongoose.connect(uri, options);
    }
    throw err;
  }
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is missing in .env.local');
  }

  if (!cached.promise) {
    cached.promise = connectWithDnsFallback(uri).catch((err) => {
      cached.promise = null;
      throw err;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
