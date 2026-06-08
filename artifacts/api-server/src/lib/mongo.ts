import { MongoClient, type Collection, type Document } from "mongodb";
import { logger } from "./logger.js";

let client: MongoClient | null = null;
let usersCol: Collection<Document> | null = null;

async function getCollection(): Promise<Collection<Document> | null> {
  const uri = process.env["MONGODB_URI"];
  if (!uri) return null;

  if (usersCol) return usersCol;

  try {
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    const db = client.db("glamour");
    usersCol = db.collection("users");
    await usersCol.createIndex({ email: 1 }, { unique: true });
    logger.info("MongoDB connected — glamour.users");
  } catch (err) {
    logger.error({ err }, "MongoDB connection failed");
    client = null;
    usersCol = null;
  }

  return usersCol;
}

export async function mongoUpsertUser(user: Record<string, unknown>): Promise<void> {
  try {
    const col = await getCollection();
    if (!col) return;
    const { id, ...rest } = user;
    await col.updateOne(
      { _id: id as any },
      { $set: { _id: id, ...rest, _syncedAt: new Date() } },
      { upsert: true },
    );
  } catch (err) {
    logger.error({ err }, "MongoDB upsert failed");
  }
}

export async function mongoDeleteUser(id: string): Promise<void> {
  try {
    const col = await getCollection();
    if (!col) return;
    await col.deleteOne({ _id: id as any });
  } catch (err) {
    logger.error({ err }, "MongoDB delete failed");
  }
}

export async function mongoSyncAll(users: Record<string, unknown>[]): Promise<void> {
  try {
    const col = await getCollection();
    if (!col || users.length === 0) return;
    const ops = users.map((u) => {
      const { id, ...rest } = u;
      return {
        updateOne: {
          filter: { _id: id as any },
          update: { $set: { _id: id, ...rest, _syncedAt: new Date() } },
          upsert: true,
        },
      };
    });
    await col.bulkWrite(ops);
    logger.info({ count: users.length }, "MongoDB bulk sync complete");
  } catch (err) {
    logger.error({ err }, "MongoDB bulk sync failed");
  }
}

export interface MongoStats {
  total: number;
  paid: number;
  pending: number;
  today: number;
  mongoConnected: boolean;
}

export async function getMongoStats(): Promise<MongoStats | null> {
  try {
    const col = await getCollection();
    if (!col) return null;

    const total = await col.countDocuments();
    const paid = await col.countDocuments({ paymentStatus: "Paid" });
    const pending = await col.countDocuments({ paymentStatus: "Pending" });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const today = await col.countDocuments({
      createdAt: { $gte: todayStart },
    });

    return { total, paid, pending, today, mongoConnected: true };
  } catch (err) {
    logger.error({ err }, "MongoDB stats failed");
    return null;
  }
}

export async function getMongoUsers(): Promise<any[]> {
  try {
    const col = await getCollection();
    if (!col) return [];
    return await col.find().sort({ createdAt: -1 }).toArray();
  } catch (err) {
    logger.error({ err }, "MongoDB get users failed");
    return [];
  }
}
