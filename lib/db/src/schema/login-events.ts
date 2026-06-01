import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const loginEventsTable = pgTable("login_events", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  email: text("email").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type LoginEvent = typeof loginEventsTable.$inferSelect;
