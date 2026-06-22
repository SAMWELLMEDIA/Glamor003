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
    try {
      await usersCol.createIndex({ email: 1 }, { background: true });
    } catch (idxErr: any) {
      logger.warn({ idxErr }, "MongoDB email index creation failed, skipping");
    }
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

/* ════════════════ Import MongoDB → PostgreSQL ════════════════ */
export async function importMongoToPostgres(
  insertFn: (users: any[]) => Promise<{ inserted: number; skipped: number }>
): Promise<{ imported: number; skipped: number }> {
  try {
    const col = await getCollection();
    if (!col) return { imported: 0, skipped: 0 };

    const mongoUsers = await col.find().toArray();
    if (mongoUsers.length === 0) return { imported: 0, skipped: 0 };

    const mapped = mongoUsers.map((u) => {
      const amountVal = u.amount || u.amount === 0 ? u.amount : 9000;
      const parsedAmount = typeof amountVal === "string" ? parseInt(amountVal, 10) || 9000 : (typeof amountVal === "number" ? amountVal : 9000);
      const created = u.createdAt || u.created_at || new Date().toISOString();
      const updated = u.updatedAt || u.updated_at || new Date().toISOString();
      return {
        id: u.id || u._id,
        fullName: u.fullName || u.full_name || "",
        email: u.email || "",
        phone: u.phone || "",
        country: u.country || "",
        countryCode: u.countryCode || u.country_code || "NG",
        currency: u.currency || "NGN",
        amount: parsedAmount,
        package: u.package || "Velora Platinum",
        paymentStatus: u.paymentStatus || u.payment_status || "Pending",
        userKey: u.userKey || u.user_key || null,
        receiptUrl: u.receiptUrl || u.receipt_url || null,
        receiptNote: u.receiptNote || u.receipt_note || null,
        senderName: u.senderName || u.sender_name || null,
        receiptSubmittedAt: u.receiptSubmittedAt || u.receipt_submitted_at || null,
        verificationStatus: u.verificationStatus || u.verification_status || null,
        passwordHash: u.passwordHash || u.password_hash || null,
        createdAt: typeof created === "string" ? new Date(created) : (created instanceof Date ? created : new Date()),
        updatedAt: typeof updated === "string" ? new Date(updated) : (updated instanceof Date ? updated : new Date()),
      };
    });

    // Deduplicate by email (keep first valid), assign new IDs where missing
    const seen = new Set<string>();
    const deduped: any[] = [];
    let dupCount = 0;
    let nullIdCount = 0;
    for (const u of mapped) {
      if (!u.email || !u.phone || !u.country) {
        dupCount++;
        continue;
      }
      const email = u.email.toLowerCase().trim();
      if (seen.has(email)) {
        dupCount++;
        continue;
      }
      seen.add(email);
      if (!u.id || u.id === null || u.id === "") {
        u.id = crypto.randomUUID();
        nullIdCount++;
      }
      deduped.push(u);
    }
    if (nullIdCount > 0) {
      logger.info({ nullIdCount }, "Generated new IDs for MongoDB users without id");
    }

    const result = await insertFn(deduped);
    return { imported: result.inserted, skipped: result.skipped + dupCount };
  } catch (err) {
    logger.error({ err }, "MongoDB → PostgreSQL import failed");
    return { imported: 0, skipped: 0 };
  }
}
