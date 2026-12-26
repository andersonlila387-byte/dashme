import { and, eq, gt, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { adminCodes, adminSessions } from "@/db/schema";
import { parseEmail } from "./accounts";
import { cleanText } from "./content";
import { keyed, newCode, newToken, sha256 } from "./crypto";
import { UserError } from "./errors";
import { limit } from "./rate-limit";

/** Being listed in ADMIN_EMAILS is what makes an administrator. It's checked on every request, so removing someone locks them out at once. */
export const isAdminEmail = (email: string) => (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean).includes(email);
const DAYS = 7, BAD = "That code is wrong or has expired. Check it, or ask for a new one.";

/** Returns a code to email, or null when the address isn't an administrator's (the caller must not say which). */
export async function startAdmin(emailIn: unknown) {
  const email = parseEmail(emailIn);
  await limit("admin-code", email, 5, 60);
  if (!isAdminEmail(email)) return null;
  const code = newCode(), row = { codeHash: keyed("admin-code", `${email}:${code}`), attempts: 0, expiresAt: new Date(Date.now() + 15 * 60_000) };
  await (await getDb()).insert(adminCodes).values({ email, ...row }).onConflictDoUpdate({ target: adminCodes.email, set: row });
  return { email, code };
}
export async function finishAdmin(emailIn: unknown, codeIn: unknown) {
  const email = parseEmail(emailIn), db = await getDb();
  await limit("admin-finish", email, 10, 60);
  // Count the attempt before comparing, so parallel guesses can't exceed the limit.
  const [row] = await db.update(adminCodes).set({ attempts: sql`${adminCodes.attempts} + 1` })
    .where(and(eq(adminCodes.email, email), gt(adminCodes.expiresAt, new Date()), lt(adminCodes.attempts, 5))).returning();
  if (!row || !isAdminEmail(email) || row.codeHash !== keyed("admin-code", `${email}:${cleanText(codeIn).replace(/\D/g, "")}`)) throw new UserError(BAD);
  const gone = await db.delete(adminCodes).where(and(eq(adminCodes.email, email), eq(adminCodes.codeHash, row.codeHash))).returning();
  if (!gone.length) throw new UserError("That code has already been used.");
  const token = newToken(), expiresAt = new Date(Date.now() + DAYS * 86_400_000);
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()));
  await db.insert(adminSessions).values({ tokenHash: sha256(token), email, expiresAt });
  return { token, expiresAt };
}
/** The signed-in administrator's email, or null. */
export async function adminFor(token: string) {
  const [row] = await (await getDb()).select({ email: adminSessions.email }).from(adminSessions).where(and(eq(adminSessions.tokenHash, sha256(token)), gt(adminSessions.expiresAt, new Date())));
  return row && isAdminEmail(row.email) ? row.email : null;
}
export async function endAdmin(token: string) {
  await (await getDb()).delete(adminSessions).where(eq(adminSessions.tokenHash, sha256(token)));
}
