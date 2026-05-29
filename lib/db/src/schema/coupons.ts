import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const couponOrdersTable = pgTable("coupon_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  receiptUrl: text("receipt_url"),
  status: text("status").notNull().default("pending"),
  couponCode: text("coupon_code"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  deliveredAt: timestamp("delivered_at"),
});

export type CouponOrder = typeof couponOrdersTable.$inferSelect;
