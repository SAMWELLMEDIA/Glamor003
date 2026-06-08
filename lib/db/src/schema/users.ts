import { pgTable, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const paymentStatusEnum = pgEnum("payment_status", ["Pending", "Paid"]);

export const usersTable = pgTable("affiliate_users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  country: text("country").notNull(),
  countryCode: text("country_code").notNull().default(""),
  currency: text("currency").notNull().default("NGN"),
  amount: integer("amount").notNull().default(14000),
  package: text("package").notNull().default("Standard"),
  paymentStatus: paymentStatusEnum("payment_status").notNull().default("Pending"),
  userKey: text("user_key"),
  receiptUrl: text("receipt_url"),
  receiptNote: text("receipt_note"),
  senderName: text("sender_name"),
  receiptSubmittedAt: timestamp("receipt_submitted_at"),
  verificationStatus: text("verification_status"),
  passwordHash: text("password_hash"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({
  id: true,
  paymentStatus: true,
  userKey: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
