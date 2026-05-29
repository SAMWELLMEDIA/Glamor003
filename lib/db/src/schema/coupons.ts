import { pgTable, text, timestamp, uuid, integer } from "drizzle-orm/pg-core";

export const couponOrdersTable = pgTable("coupon_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  whatsapp: text("whatsapp").notNull().default(""),
  quantity: integer("quantity").notNull().default(1),
  email: text("email"),
  phone: text("phone"),
  receiptUrl: text("receipt_url"),
  status: text("status").notNull().default("pending"),
  couponCode: text("coupon_code"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  deliveredAt: timestamp("delivered_at"),
});

export type CouponOrder = typeof couponOrdersTable.$inferSelect;
