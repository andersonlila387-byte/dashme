import { and, count, desc, eq, isNull, or } from "drizzle-orm";
import { getDb } from "@/db";
import { adminAuditLogs, blocks, greetings, privacySettings, profiles, reports, sessions, users } from "@/db/schema";
import { isOccasion, isReason, isTheme, MESSAGE_MAX, OCCASIONS, type Occasion, type Theme } from "@/lib/brand";
import { checkContent, cleanText } from "./content";
import { newToken } from "./crypto";
import { UserError } from "./errors";
import { limit } from "./rate-limit";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Who is sending: `device` and `ip` are keyed hashes, never raw values. */
export type Sender = { userId: string | null; device: string; ip: string };

/** Only what a visitor may see. Returns null for hidden, suspended and unknown pages alike. */
export async function publicProfile(username: string) {
  const db = await getDb();
  const [row] = await db.select({ userId: profiles.userId, username: profiles.username, displayName: profiles.displayName, avatar: profiles.avatar,
    bio: profiles.bio, occasion: profiles.occasion, p: privacySettings })
    .from(profiles).innerJoin(privacySettings, eq(privacySettings.userId, profiles.userId)).innerJoin(users, eq(users.id, profiles.userId))
    .where(and(eq(profiles.username, username.toLowerCase()), eq(privacySettings.published, true), isNull(users.suspendedAt)));
  if (!row) return null;
  const { p, bio, occasion, ...rest } = row;
  return { ...rest, bio: p.showBio ? bio : "", occasion: p.showOccasion && isOccasion(occasion) ? occasion : null,
    acceptGreetings: p.acceptGreetings, anonymousPolicy: p.anonymousPolicy };
}

export type GreetingInput = { occasion: unknown; theme: unknown; message: unknown; senderName: unknown; anonymous: boolean };
function parseGreeting(input: GreetingInput) {
  if (!isOccasion(input.occasion)) throw new UserError("Choose an occasion.");
  const message = cleanText(input.message, true);
  if (!message) throw new UserError("Write a message first.");
  if (message.length > MESSAGE_MAX) throw new UserError(`Keep your message to ${MESSAGE_MAX} characters.`);
  const senderName = cleanText(input.senderName);
  if (senderName.length > 40) throw new UserError("Keep your name to 40 characters.");
  checkContent(`${senderName}\n${message}`);
  return { occasion: input.occasion, theme: isTheme(input.theme) ? input.theme : OCCASIONS[input.occasion].theme, message, senderName };
}

export async function sendGreeting(sender: Sender, username: string, input: GreetingInput) {
  const g = parseGreeting(input);
  const to = await publicProfile(username);
  if (!to) throw new UserError("This page isn't available any more.");
  if (!to.acceptGreetings) throw new UserError(`${to.displayName} isn't accepting greetings right now.`);
  if (sender.userId === to.userId) throw new UserError("This is your own page. Share the link so others can write to you.");
  if (input.anonymous && to.anonymousPolicy === "off") throw new UserError(`${to.displayName} only accepts greetings with a name.`);
  if (input.anonymous && to.anonymousPolicy === "members" && !sender.userId) throw new UserError("Get your own link to send this anonymously, or add your name.");
  if (!input.anonymous && !sender.userId && !g.senderName) throw new UserError("Add your name, or choose to send anonymously.");

  const db = await getDb();
  const [blocked] = await db.select({ id: blocks.id }).from(blocks).where(and(eq(blocks.userId, to.userId),
    or(eq(blocks.senderDevice, sender.device), sender.userId ? eq(blocks.senderUserId, sender.userId) : undefined))).limit(1);
  if (blocked) throw new UserError("This greeting can't be delivered.");

  await limit("send-device", sender.device, 15, 60);
  await limit("send-pair", `${sender.device}:${to.userId}`, 5, 60);
  await limit("send-ip", sender.ip, 60, 60); // generous: mobile networks share addresses
  await limit("receive", to.userId, 300, 60);

  await db.insert(greetings).values({ recipientId: to.userId, senderUserId: sender.userId, senderDevice: sender.device,
    senderName: input.anonymous || sender.userId ? null : g.senderName, anonymous: input.anonymous, occasion: g.occasion, theme: g.theme, message: g.message });
  const [r] = await db.select({ email: users.email, on: privacySettings.emailOnGreeting }).from(users)
    .innerJoin(privacySettings, eq(privacySettings.userId, users.id)).where(eq(users.id, to.userId));
  // At most a few emails an hour, however many greetings arrive.
  const notify = r?.on ? await limit("notify", to.userId, 3, 60).then(() => r.email, () => null) : null;
  return { displayName: to.displayName, notify };
}

export async function createCard(sender: Sender, input: GreetingInput) {
  const g = parseGreeting(input);
  await limit("card-device", sender.device, 15, 60);
  await limit("card-ip", sender.ip, 60, 60);
  const shareToken = newToken();
  await (await getDb()).insert(greetings).values({ shareToken, senderUserId: sender.userId, senderDevice: sender.device,
    senderName: g.senderName || null, anonymous: !g.senderName, occasion: g.occasion, theme: g.theme, message: g.message });
  return shareToken;
}

const cardColumns = { id: greetings.id, occasion: greetings.occasion, theme: greetings.theme, message: greetings.message, openedAt: greetings.openedAt,
  createdAt: greetings.createdAt, anonymous: greetings.anonymous, senderName: greetings.senderName, memberName: profiles.displayName, memberUsername: profiles.username };
type CardRow = { id: string; occasion: string; theme: string; message: string; openedAt: Date | null; createdAt: Date; anonymous: boolean;
  senderName: string | null; memberName: string | null; memberUsername: string | null };

/** The one place that turns a row into what a reader sees. An anonymous sender's identity stops here. */
function present(r: CardRow) {
  const member = !r.anonymous && !r.senderName && r.memberName;
  return {
    id: r.id, message: r.message, createdAt: r.createdAt, opened: !!r.openedAt,
    occasion: (isOccasion(r.occasion) ? r.occasion : "general") as Occasion, theme: (isTheme(r.theme) ? r.theme : "blue") as Theme,
    from: r.anonymous ? "Anonymous" : r.senderName || r.memberName || "A former member",
    username: member ? r.memberUsername : null,
    unverifiedName: !r.anonymous && !!r.senderName,
  };
}
export type InboxItem = ReturnType<typeof present>;

const inInbox = (userId: string) => and(eq(greetings.recipientId, userId), isNull(greetings.deletedAt), isNull(greetings.removedAt));
const owned = (userId: string, id: string) => and(eq(greetings.id, id), inInbox(userId));

export async function inbox(userId: string, take = 100) {
  const rows = await (await getDb()).select(cardColumns).from(greetings).leftJoin(profiles, eq(profiles.userId, greetings.senderUserId))
    .where(inInbox(userId)).orderBy(desc(greetings.createdAt)).limit(take);
  return rows.map(present);
}
export async function unreadCount(userId: string) {
  const [r] = await (await getDb()).select({ n: count() }).from(greetings).where(and(inInbox(userId), isNull(greetings.openedAt)));
  return r.n;
}
export async function inboxItem(userId: string, id: string) {
  if (!UUID.test(id)) return null;
  const [r] = await (await getDb()).select(cardColumns).from(greetings).leftJoin(profiles, eq(profiles.userId, greetings.senderUserId)).where(owned(userId, id));
  return r ? present(r) : null;
}
export async function markOpened(userId: string, id: string) {
  if (!UUID.test(id)) return;
  await (await getDb()).update(greetings).set({ openedAt: new Date() }).where(and(owned(userId, id), isNull(greetings.openedAt)));
}
export async function deleteGreeting(userId: string, id: string) {
  if (!UUID.test(id)) return;
  await (await getDb()).update(greetings).set({ deletedAt: new Date() }).where(owned(userId, id));
}
export async function sharedCard(token: string) {
  const [r] = await (await getDb()).select(cardColumns).from(greetings).leftJoin(profiles, eq(profiles.userId, greetings.senderUserId))
    .where(and(eq(greetings.shareToken, token), isNull(greetings.removedAt)));
  return r ? present(r) : null;
}

export async function blockSender(userId: string, greetingId: string) {
  if (!UUID.test(greetingId)) return;
  const item = await inboxItem(userId, greetingId);
  if (!item) return;
  const db = await getDb();
  const [g] = await db.select().from(greetings).where(eq(greetings.id, greetingId));
  const label = `${item.from}, ${item.createdAt.toISOString().slice(0, 10)}`;
  await db.insert(blocks).values({ userId, senderUserId: g.senderUserId, senderDevice: g.senderDevice, label }).onConflictDoNothing();
}
export async function listBlocks(userId: string) {
  return (await getDb()).select({ id: blocks.id, label: blocks.label }).from(blocks).where(eq(blocks.userId, userId)).orderBy(desc(blocks.createdAt));
}
export async function unblock(userId: string, id: string) {
  if (UUID.test(id)) await (await getDb()).delete(blocks).where(and(eq(blocks.id, id), eq(blocks.userId, userId)));
}

export type ReportTarget = { kind: "greeting" | "card" | "profile"; id: string };
export async function report(sender: Sender, target: ReportTarget, reason: unknown, detailsIn: unknown) {
  if (!isReason(reason)) throw new UserError("Choose what's wrong.");
  const details = cleanText(detailsIn, true).slice(0, 500);
  await limit("report", sender.device, 10, 60);
  await limit("report-ip", sender.ip, 40, 60);
  const db = await getDb();
  const values = { reporterUserId: sender.userId, reason, details };
  if (target.kind === "profile") {
    const p = await publicProfile(target.id);
    if (!p) throw new UserError("This page isn't available any more.");
    await db.insert(reports).values({ ...values, profileUserId: p.userId });
    return;
  }
  const item = target.kind === "card" ? await sharedCard(target.id) : sender.userId ? await inboxItem(sender.userId, target.id) : null;
  if (!item) throw new UserError("This greeting isn't available any more.");
  await db.insert(reports).values({ ...values, greetingId: item.id });
}

/* Moderation. Callers must have checked getAdmin or requireAdmin first. */
export async function openReports() {
  return (await getDb()).select({ id: reports.id, reason: reports.reason, details: reports.details, createdAt: reports.createdAt,
    greetingId: reports.greetingId, message: greetings.message, senderName: greetings.senderName, hasSender: greetings.senderUserId, removedAt: greetings.removedAt,
    username: profiles.username, displayName: profiles.displayName, bio: profiles.bio })
    .from(reports).leftJoin(greetings, eq(greetings.id, reports.greetingId)).leftJoin(profiles, eq(profiles.userId, reports.profileUserId))
    .where(eq(reports.status, "open")).orderBy(reports.createdAt).limit(100);
}
export async function auditLog() {
  return (await getDb()).select().from(adminAuditLogs).orderBy(desc(adminAuditLogs.createdAt)).limit(30);
}

export async function resolveReport(actorEmail: string, reportId: string, action: "dismiss" | "remove" | "suspend") {
  if (!UUID.test(reportId)) return;
  const db = await getDb();
  await db.transaction(async (tx) => {
    const [r] = await tx.update(reports).set({ status: action === "dismiss" ? "dismissed" : "actioned" })
      .where(and(eq(reports.id, reportId), eq(reports.status, "open"))).returning();
    if (!r) throw new UserError("Someone has already handled this report.");
    const [g] = r.greetingId ? await tx.select().from(greetings).where(eq(greetings.id, r.greetingId)) : [];
    let targetId = r.greetingId ?? r.profileUserId ?? r.id;
    if (action !== "dismiss" && g) await tx.update(greetings).set({ removedAt: new Date() }).where(eq(greetings.id, g.id));
    if (action === "suspend") {
      const target = r.profileUserId ?? g?.senderUserId;
      if (!target) throw new UserError("This sender has no page, so there's nothing to suspend. Remove the greeting instead.");
      await tx.update(users).set({ suspendedAt: new Date() }).where(eq(users.id, target));
      await tx.delete(sessions).where(eq(sessions.userId, target));
      targetId = target;
    }
    if (action === "remove" && !g) throw new UserError("There's no greeting on this report to remove.");
    await tx.insert(adminAuditLogs).values({ actorEmail, action, targetId, reportId });
  });
}
