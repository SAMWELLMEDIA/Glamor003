import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.log("Usage: npx tsx ./src/reset-password.ts <email> <newPassword>");
  process.exit(1);
}

async function main() {
  const hash = await bcrypt.hash(newPassword, 10);
  const [user] = await db
    .update(usersTable)
    .set({ passwordHash: hash, updatedAt: new Date() })
    .where(eq(usersTable.email, email.toLowerCase()))
    .returning();
  if (!user) {
    console.log("User not found:", email);
    process.exit(1);
  }
  console.log("Password reset for", user.fullName, "(" + user.email + ")");
  console.log("New password:", newPassword);
}

main().catch(console.error);
