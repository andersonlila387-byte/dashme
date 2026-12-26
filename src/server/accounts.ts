import { and, eq, gt, isNull, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { emailCodes, privacySettings, profiles, sessions, users } from "@/db/schema";
import { BIO_MAX, isOccasion, isTheme } from "@/lib/brand";
import { checkContent, cleanText } from "./content";
import { keyed, newCode, newToken, sha256 } from "./crypto";
import { UserError } from "./errors";
import { limit } from "./rate-limit";

// The phone's key is the only way in for most people, so it lasts as long as browsers allow and renews with use.
export const SESSION_DAYS = 400;
const RESERVED = new Set("admin administrator api app help support about terms privacy login signin signup logout home inbox give wishlist profile settings start restore create explore checkout claim gift gifts greeting greetings moderator official security root system dashme anonymous".split(" "));

export function parseEmail(v: unknown) {
  const email = cleanText(v).toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UserError("Enter a valid email address.");
  return email;
}
export function parseUsername(v: unknown) {
  const name = cleanText(v).toLowerCase().replace(/^@/, "");
  if (!/^[a-z0-9_]{3,20}$/.test(name)) throw new UserError("Usernames are 3 to 20 letters, numbers or underscores.");
  if (RESERVED.has(name)) throw new UserError("That username isn't available. Try another.");
  return name;
}
const isDuplicate = (e: unknown): boolean => {
  const x = e as { code?: string; cause?: unknown } | undefined;
  return !!x && (x.code === "23505" || isDuplicate(x.cause));
};

type Purpose = "save" | "restore";
async function issueCode(userId: string, purpose: Purpose, email: string) {
  const db = await getDb();
  const code = newCode();
  const row = { email, codeHash: keyed("code", `${userId}:${purpose}:${code}`), attempts: 0, expiresAt: new Date(Date.now() + 15 * 60_000) };
  await db.insert(emailCodes).values({ userId, purpose, ...row })
    .onConflictDoUpdate({ target: [emailCodes.userId, emailCodes.purpose], set: row });
  return code;
}

/** Spends a code and returns the address it was sent to. */
async function useCode(userId: string, purpose: Purpose, code: unknown) {
  const db = await getDb();
  // Count the attempt before comparing, so parallel guesses can't exceed the limit.
  const [row] = await db.update(emailCodes).set({ attempts: sql`${emailCodes.attempts} + 1` })
    .where(and(eq(emailCodes.userId, userId), eq(emailCodes.purpose, purpose), gt(emailCodes.expiresAt, new Date()), lt(emailCodes.attempts, 5)))
    .returning();
  const given = cleanText(code).replace(/\D/g, "");
  if (!row || row.codeHash !== keyed("code", `${userId}:${purpose}:${given}`)) throw new UserError(BAD_CODE);
  const gone = await db.delete(emailCodes)
    .where(and(eq(emailCodes.userId, userId), eq(emailCodes.purpose, purpose), eq(emailCodes.codeHash, row.codeHash))).returning();
  if (!gone.length) throw new UserError("That code has already been used.");
  return row.email;
}
const BAD_CODE = "That code is wrong or has expired. Check it, or ask for a new one.";

/** Picking a username is all it takes to join. The caller gives the browser a session, which is its key. */
export async function start(usernameIn: unknown) {
  const username = parseUsername(usernameIn);
  checkContent(username);
  const db = await getDb();
  try {
    return await db.transaction(async (tx) => {
      const [user] = await tx.insert(users).values({}).returning({ id: users.id });
      await tx.insert(profiles).values({ userId: user.id, username, displayName: cleanText(usernameIn).replace(/^@/, "") });
      await tx.insert(privacySettings).values({ userId: user.id });
      return user.id;
    });
  } catch (e) {
    if (isDuplicate(e)) throw new UserError("That username is taken. Try another.");
    throw e;
  }
}

/** Optional: links an email, so the inbox can be opened again from another phone. */
export async function startSave(userId: string, emailIn: unknown) {
  const email = parseEmail(emailIn);
  await limit("code", email, 5, 60);
  await limit("save", userId, 10, 60);
  return { email, code: await issueCode(userId, "save", email) };
}
export async function finishSave(userId: string, code: unknown) {
  const email = await useCode(userId, "save", code);
  try {
    const [done] = await (await getDb()).update(users).set({ email }).where(and(eq(users.id, userId), isNull(users.email))).returning();
    if (!done) throw new UserError("This inbox is already saved to an email.");
  } catch (e) {
    if (isDuplicate(e)) throw new UserError("That email already saves another inbox. Use a different one.");
    throw e;
  }
  return email;
}

/** Returns a code to email, or null when nothing is saved to it (the caller must not say which). */
export async function startRestore(emailIn: unknown) {
  const email = parseEmail(emailIn);
  await limit("code", email, 5, 60);
  const [user] = await (await getDb()).select({ id: users.id }).from(users).where(eq(users.email, email));
  return user ? { email, code: await issueCode(user.id, "restore", email) } : null;
}
export async function finishRestore(emailIn: unknown, code: unknown) {
  const email = parseEmail(emailIn);
  await limit("restore", email, 10, 60);
  const [user] = await (await getDb()).select().from(users).where(eq(users.email, email));
  if (!user) throw new UserError(BAD_CODE);
  await useCode(user.id, "restore", code);
  if (user.suspendedAt) {
    const contact = process.env.SUPPORT_EMAIL;
    throw new UserError(`This page is suspended.${contact ? ` To appeal, write to ${contact}.` : ""}`);
  }
  return user.id;
}

const lasting = () => new Date(Date.now() + SESSION_DAYS * 86_400_000);
export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = lasting();
  await (await getDb()).insert(sessions).values({ tokenHash: sha256(token), userId, expiresAt });
  return { token, expiresAt };
}
export async function endSession(token: string) {
  await (await getDb()).delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
}

export async function sessionUser(token: string) {
  const db = await getDb();
  const tokenHash = sha256(token);
  const [row] = await db.select({ user: { id: users.id, email: users.email }, profile: profiles, privacy: privacySettings, expiresAt: sessions.expiresAt })
    .from(sessions).innerJoin(users, eq(users.id, sessions.userId))
    .innerJoin(profiles, eq(profiles.userId, users.id)).innerJoin(privacySettings, eq(privacySettings.userId, users.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date()), isNull(users.suspendedAt)));
  if (!row) return null;
  const { expiresAt, ...viewer } = row;
  // Renew about weekly rather than on every visit. src/proxy.ts renews the browser's side.
  if (expiresAt.getTime() < Date.now() + (SESSION_DAYS - 7) * 86_400_000)
    await db.update(sessions).set({ expiresAt: lasting() }).where(eq(sessions.tokenHash, tokenHash));
  return viewer;
}

export type ProfileInput = { username: unknown; displayName: unknown; bio: unknown; occasion: unknown; avatar: unknown };
export async function saveProfile(userId: string, input: ProfileInput) {
  const username = parseUsername(input.username);
  const displayName = cleanText(input.displayName);
  if (!displayName || displayName.length > 40) throw new UserError("Add a display name of up to 40 characters.");
  const bio = cleanText(input.bio);
  if (bio.length > BIO_MAX) throw new UserError(`Keep your bio to ${BIO_MAX} characters.`);
  checkContent(`${displayName} ${bio}`);
  const values = { username, displayName, bio, occasion: isOccasion(input.occasion) ? input.occasion : null, avatar: isTheme(input.avatar) ? input.avatar : "blue" };
  const db = await getDb();
  try {
    await db.update(profiles).set(values).where(eq(profiles.userId, userId));
  } catch (e) {
    if (isDuplicate(e)) throw new UserError("That username is taken. Try another.");
    throw e;
  }
}

export async function savePrivacy(userId: string, v: Omit<typeof privacySettings.$inferInsert, "userId">) {
  await (await getDb()).update(privacySettings).set(v).where(eq(privacySettings.userId, userId));
}

/** Asks for the username, so a stray tap can't delete everything. */
export async function deleteAccount(userId: string, typed: unknown) {
  const db = await getDb();
  const [p] = await db.select({ username: profiles.username }).from(profiles).where(eq(profiles.userId, userId));
  if (!p || cleanText(typed).toLowerCase().replace(/^@/, "") !== p.username) throw new UserError("Type your username exactly to confirm.");
  await db.delete(users).where(eq(users.id, userId));
}
