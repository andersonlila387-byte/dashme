import { count, desc, eq, ilike, isNotNull, or, sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { getDb, type DB } from "@/db";
import { giftDetails, gifts, greetings, profiles, reports, users, wishOpens } from "@/db/schema";
import { cleanText } from "./content";

/* What administrators can watch. Private message text, notes and full account numbers stay out of here on purpose. Callers must have checked requireAdmin first. */
export const RANGES = { "7": "7 days", "30": "30 days", "90": "90 days" } as const;
export type Range = keyof typeof RANGES;
export const parseRange = (v: unknown): Range => (typeof v === "string" && Object.hasOwn(RANGES, v) ? (v as Range) : "30");
const DAY = 86_400_000, PAGE = 25;
const ago = (days: number) => sql`${new Date(Date.now() - days * DAY).toISOString()}::timestamptz`;

/** This period beside the one before it. */
export async function periodStats(range: Range) {
  const db = await getDb(), d = Number(range);
  const now = (col: AnyPgColumn) => sql`${col} >= ${ago(d)}`, before = (col: AnyPgColumn) => sql`${col} >= ${ago(2 * d)} and ${col} < ${ago(d)}`;
  const both = (col: AnyPgColumn) => ({ now: sql<number>`(count(*) filter (where ${now(col)}))::int`, before: sql<number>`(count(*) filter (where ${before(col)}))::int` });
  const naira = (when: SQL) => sql<number>`coalesce(sum(${gifts.amount}) filter (where ${gifts.status} = 'received' and ${when}), 0)::float`;
  const [[people], [opens], [messages], [all], [value], byKind, byStatus] = await Promise.all([
    db.select(both(users.createdAt)).from(users), db.select(both(wishOpens.createdAt)).from(wishOpens), db.select(both(greetings.createdAt)).from(greetings), db.select(both(gifts.createdAt)).from(gifts),
    db.select({ now: naira(now(gifts.createdAt)), before: naira(before(gifts.createdAt)) }).from(gifts),
    db.select({ kind: gifts.kind, n: count() }).from(gifts).where(now(gifts.createdAt)).groupBy(gifts.kind),
    db.select({ status: gifts.status, n: count() }).from(gifts).where(now(gifts.createdAt)).groupBy(gifts.status)]);
  return { people, opens, messages, gifts: all, value,
    kinds: { money: 0, airtime: 0, data: 0, ...Object.fromEntries(byKind.map((r) => [r.kind, r.n])) }, statuses: { sent: 0, received: 0, missing: 0, ...Object.fromEntries(byStatus.map((r) => [r.status, r.n])) } };
}
/** Gifts per day in Nigerian time, with the empty days filled in. */
export async function giftsPerDay(range: Range) {
  const day = sql<string>`to_char(${gifts.createdAt} at time zone 'Africa/Lagos', 'YYYY-MM-DD')`, days = Number(range);
  const rows = await (await getDb()).select({ day, n: count(), received: sql<number>`(count(*) filter (where ${gifts.status} = 'received'))::int` }).from(gifts).where(sql`${gifts.createdAt} >= ${ago(days)}`).groupBy(sql`1`);
  return Array.from({ length: days }, (_, i) => {
    const key = new Date(Date.now() + 3_600_000 - (days - 1 - i) * DAY).toISOString().slice(0, 10), r = rows.find((x) => x.day === key); // Lagos is UTC+1 all year
    return { day: key, n: r?.n ?? 0, received: r?.received ?? 0 };
  });
}
export async function openReportCount() {
  const [r] = await (await getDb()).select({ n: count() }).from(reports).where(eq(reports.status, "open"));
  return r.n;
}
export const GIFT_STATUS = { sent: "Waiting", received: "Received", missing: "Not received" } as const;
export type GiftStatus = keyof typeof GIFT_STATUS;
export const parsePage = (v: unknown) => Math.min(1000, Math.max(1, Math.floor(Number(v)) || 1));
/** One extra row is read, to know whether there's a next page. */
const paged = <T,>(rows: T[]) => ({ rows: rows.slice(0, PAGE), more: rows.length > PAGE });
const giftRows = (db: DB) => db.select({ id: gifts.id, from: gifts.senderName, to: profiles.username, kind: gifts.kind, amount: gifts.amount, plan: gifts.plan, status: gifts.status, createdAt: gifts.createdAt })
  .from(gifts).innerJoin(profiles, eq(profiles.userId, gifts.recipientId));
export async function giftPage(status: GiftStatus | undefined, page: number) {
  return paged(await giftRows(await getDb()).where(status ? eq(gifts.status, status) : undefined).orderBy(desc(gifts.createdAt)).limit(PAGE + 1).offset((page - 1) * PAGE));
}
export async function recentGifts(take = 6) {
  return giftRows(await getDb()).orderBy(desc(gifts.createdAt)).limit(take);
}
export async function activity() {
  const db = await getDb();
  const [joined, opened, sent, given] = await Promise.all([
    db.select({ at: profiles.createdAt, who: profiles.username }).from(profiles).orderBy(desc(profiles.createdAt)).limit(30),
    db.select({ at: wishOpens.createdAt, name: wishOpens.name, who: profiles.username, wish: wishOpens.wish }).from(wishOpens).innerJoin(profiles, eq(profiles.userId, wishOpens.userId)).orderBy(desc(wishOpens.createdAt)).limit(30),
    db.select({ at: greetings.createdAt, who: profiles.username }).from(greetings).innerJoin(profiles, eq(profiles.userId, greetings.recipientId)).where(isNotNull(greetings.recipientId)).orderBy(desc(greetings.createdAt)).limit(30),
    recentGifts(30)]);
  return [...joined.map((x) => ({ at: x.at, kind: "joined" as const, text: `@${x.who} got a link` })),
    ...opened.map((x) => ({ at: x.at, kind: "opened" as const, text: `${x.name} opened a wish from @${x.who}` })),
    ...sent.map((x) => ({ at: x.at, kind: "message" as const, text: `Someone sent @${x.who} a message` })),
    ...given.map((x) => ({ at: x.createdAt, kind: "gift" as const, text: `${x.from} says they sent @${x.to} ${x.kind}` }))]
    .sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 10);
}
export async function people(search: unknown, page = 1) {
  const q = cleanText(search).toLowerCase().replace(/^@/, "").replace(/[\\%_]/g, "\\$&").slice(0, 60);
  const n = (t: typeof wishOpens | typeof gifts, col: typeof wishOpens.userId | typeof gifts.recipientId) => sql<number>`(select count(*)::int from ${t} where ${col} = ${users.id})`;
  return paged(await (await getDb()).select({ id: users.id, username: profiles.username, displayName: profiles.displayName, email: users.email, joined: users.createdAt, suspendedAt: users.suspendedAt,
    opens: n(wishOpens, wishOpens.userId), gifts: n(gifts, gifts.recipientId), bank: giftDetails.bank, network: giftDetails.network })
    .from(users).innerJoin(profiles, eq(profiles.userId, users.id)).leftJoin(giftDetails, eq(giftDetails.userId, users.id))
    .where(q ? or(ilike(profiles.username, `%${q}%`), ilike(users.email, `%${q}%`)) : undefined).orderBy(desc(users.createdAt)).limit(PAGE + 1).offset((page - 1) * PAGE));
}
