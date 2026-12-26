import { and, count, desc, eq, isNull, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { blocks, giftDetails, gifts, users, wishes, wishOpens } from "@/db/schema";
import { isGiftKind, isWish, NETWORKS, type GiftKind, type Wish, WISHES } from "@/lib/brand";
import { checkContent, cleanText } from "./content";
import { UserError } from "./errors";
import { publicProfile, type Sender } from "./greetings";
import { limit } from "./rate-limit";

export const WISH_MAX = 300;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/* Where gifts go */
export type GiftDetailsInput = { bank: unknown; accountNumber: unknown; accountName: unknown; network: unknown; phone: unknown; airtime: boolean; data: boolean };
export function parseDetails(i: GiftDetailsInput) {
  const bank = cleanText(i.bank), accountName = cleanText(i.accountName), accountNumber = cleanText(i.accountNumber).replace(/[\s-]/g, "");
  let phone = cleanText(i.phone).replace(/[\s()-]/g, "");
  phone = phone.replace(/^\+?234(0)?(?=\d{10}$)/, "0");
  const network = NETWORKS.find((n) => n === i.network) ?? null;
  const anyBank = !!(bank || accountNumber || accountName);
  if (anyBank) {
    if (!bank || !accountNumber || !accountName) throw new UserError("To receive money, fill in the bank, account number and account name.");
    if (!/^\d{10}$/.test(accountNumber)) throw new UserError("An account number has 10 digits. Check it and try again.");
    if (bank.length > 40 || accountName.length > 60) throw new UserError("That bank or account name is too long.");
    checkContent(`${bank} ${accountName}`);
  }
  if (phone && !/^0[789][01]\d{8}$/.test(phone)) throw new UserError("Enter a Nigerian mobile number, like 0803 123 4567.");
  if (phone && !network) throw new UserError("Choose the network for your phone number.");
  if (phone && !i.airtime && !i.data) throw new UserError("Choose airtime, data or both for your phone number.");
  if (!phone && (i.airtime || i.data)) throw new UserError("Add the phone number that should get airtime or data.");
  return { bank: anyBank ? bank : null, accountNumber: anyBank ? accountNumber : null, accountName: anyBank ? accountName : null,
    phone: phone || null, network: phone ? network : null, airtime: !!phone && i.airtime, data: !!phone && i.data };
}
export async function saveDetails(userId: string, input: GiftDetailsInput) {
  const values = { ...parseDetails(input), updatedAt: new Date() };
  await (await getDb()).insert(giftDetails).values({ userId, ...values }).onConflictDoUpdate({ target: giftDetails.userId, set: values });
}
export async function myDetails(userId: string) {
  const [d] = await (await getDb()).select().from(giftDetails).where(eq(giftDetails.userId, userId));
  return d ?? null;
}
type Details = NonNullable<Awaited<ReturnType<typeof myDetails>>>;
const offers = (d: Details | null): GiftKind[] => !d ? [] : [...(d.accountNumber ? ["money" as const] : []), ...(d.airtime ? ["airtime" as const] : []), ...(d.data ? ["data" as const] : [])];

/* Wishes */
export async function wishText(userId: string, wish: Wish) {
  const [w] = await (await getDb()).select().from(wishes).where(and(eq(wishes.userId, userId), eq(wishes.wish, wish)));
  return w?.message ?? WISHES[wish].text;
}
export async function myWishes(userId: string) {
  const rows = await (await getDb()).select().from(wishes).where(eq(wishes.userId, userId));
  return Object.fromEntries((Object.keys(WISHES) as Wish[]).map((k) => [k, rows.find((r) => r.wish === k)?.message ?? WISHES[k].text])) as Record<Wish, string>;
}
export async function saveWish(userId: string, wish: unknown, messageIn: unknown) {
  if (!isWish(wish)) throw new UserError("Choose a wish.");
  const message = cleanText(messageIn, true);
  if (!message) throw new UserError("Write your wish first.");
  if (message.length > WISH_MAX) throw new UserError(`Keep your wish to ${WISH_MAX} characters.`);
  checkContent(message);
  await (await getDb()).insert(wishes).values({ userId, wish, message }).onConflictDoUpdate({ target: [wishes.userId, wishes.wish], set: { message } });
}
/** What the wish page may show before the visitor gives a name: never the gift details themselves. */
export async function wishPage(username: string, wish: unknown) {
  if (!isWish(wish)) return null;
  const p = await publicProfile(username);
  return p && { ...p, wish, message: await wishText(p.userId, wish) };
}
const parseName = (v: unknown) => {
  const name = cleanText(v);
  if (!name) throw new UserError("Type your name first.");
  if (name.length > 40) throw new UserError("Keep your name to 40 characters.");
  checkContent(name);
  return name;
};
export async function openWish(sender: Sender, username: string, wish: unknown, nameIn: unknown) {
  const name = parseName(nameIn);
  const p = await wishPage(username, wish);
  if (!p) throw new UserError("This wish isn't available any more.");
  await limit("open-device", sender.device, 60, 60);
  await limit("open-ip", sender.ip, 300, 60); // one link can go to a whole group on the same network
  if (sender.userId !== p.userId)
    await (await getDb()).insert(wishOpens).values({ userId: p.userId, wish: p.wish, device: sender.device, name })
      .onConflictDoUpdate({ target: [wishOpens.userId, wishOpens.wish, wishOpens.device], set: { name } });
  return { name, offers: offers(await myDetails(p.userId)) };
}
export async function opensFor(userId: string) {
  const db = await getDb(), mine = eq(wishOpens.userId, userId);
  const [recent, [total]] = await Promise.all([
    db.select({ name: wishOpens.name, wish: wishOpens.wish }).from(wishOpens).where(mine).orderBy(desc(wishOpens.createdAt)).limit(12),
    db.select({ n: count() }).from(wishOpens).where(mine)]);
  return { recent, total: total.n };
}

/* Giving */
/** A wish comes first: only a browser that has opened one from this member can see where gifts go. */
async function giving(sender: Sender, username: string, kind: unknown) {
  if (!isGiftKind(kind)) throw new UserError("Choose a gift.");
  const p = await publicProfile(username);
  if (!p) throw new UserError("This page isn't available any more.");
  if (sender.userId === p.userId) throw new UserError("This is your own link. Share it so others can gift you.");
  const db = await getDb();
  const [opened] = await db.select({ name: wishOpens.name }).from(wishOpens).where(and(eq(wishOpens.userId, p.userId), eq(wishOpens.device, sender.device)))
    .orderBy(desc(wishOpens.createdAt)).limit(1);
  if (!opened) throw new UserError("Open their wish first, then you can send a gift.");
  const [blocked] = await db.select({ id: blocks.id }).from(blocks).where(and(eq(blocks.userId, p.userId),
    or(eq(blocks.senderDevice, sender.device), sender.userId ? eq(blocks.senderUserId, sender.userId) : undefined))).limit(1);
  const d = blocked ? null : await myDetails(p.userId);
  if (!d || !offers(d).includes(kind)) throw new UserError(`${p.displayName} can't receive this kind of gift right now.`);
  return { p, d, kind, name: opened.name };
}
export type Destination = { kind: "money"; bank: string; accountNumber: string; accountName: string } | { kind: "airtime" | "data"; network: string; phone: string };
export async function giftDestination(sender: Sender, username: string, kindIn: unknown): Promise<Destination> {
  await limit("details-device", sender.device, 40, 60);
  await limit("details-ip", sender.ip, 200, 60);
  const { d, kind } = await giving(sender, username, kindIn);
  return kind === "money" ? { kind, bank: d.bank!, accountNumber: d.accountNumber!, accountName: d.accountName! } : { kind, network: d.network!, phone: d.phone! };
}
export async function recordGift(sender: Sender, username: string, input: { kind: unknown; amount: unknown; plan: unknown; note: unknown }) {
  const { p, kind, name } = await giving(sender, username, input.kind);
  const digits = cleanText(input.amount).replace(/[₦,\s]/g, "");
  const amount = kind === "data" ? null : /^\d{1,8}$/.test(digits) ? Number(digits) : 0;
  if (amount !== null && amount < 50) throw new UserError("Enter the amount you sent in naira, ₦50 or more.");
  const plan = kind === "data" ? cleanText(input.plan) : null;
  if (plan !== null && (!plan || plan.length > 20)) throw new UserError("Say how much data you sent, like 2GB.");
  const note = cleanText(input.note, true);
  if (note.length > 200) throw new UserError("Keep your note to 200 characters.");
  checkContent(`${plan ?? ""}\n${note}`);
  await limit("gift-pair", `${sender.device}:${p.userId}`, 5, 60);
  await limit("gift-ip", sender.ip, 60, 60);
  const db = await getDb();
  await db.insert(gifts).values({ recipientId: p.userId, senderUserId: sender.userId, senderDevice: sender.device, senderName: name, kind, amount, plan, note });
  const [r] = await db.select({ email: users.email }).from(users).where(eq(users.id, p.userId));
  const notify = r?.email ? await limit("notify-gift", p.userId, 10, 60).then(() => r.email, () => null) : null;
  return { displayName: p.displayName, notify };
}

/* Receiving */
const seen = { id: gifts.id, kind: gifts.kind, amount: gifts.amount, plan: gifts.plan, note: gifts.note, status: gifts.status, from: gifts.senderName, openedAt: gifts.openedAt, createdAt: gifts.createdAt };
export async function giftsFor(userId: string) {
  return (await getDb()).select(seen).from(gifts).where(eq(gifts.recipientId, userId)).orderBy(desc(gifts.createdAt)).limit(100);
}
export type GiftItem = Awaited<ReturnType<typeof giftsFor>>[number];
export async function giftItem(userId: string, id: string) {
  if (!UUID.test(id)) return null;
  const [g] = await (await getDb()).select(seen).from(gifts).where(and(eq(gifts.id, id), eq(gifts.recipientId, userId)));
  return g ?? null;
}
export async function unopenedGifts(userId: string) {
  const [r] = await (await getDb()).select({ n: count() }).from(gifts).where(and(eq(gifts.recipientId, userId), isNull(gifts.openedAt)));
  return r.n;
}
export async function markGiftOpened(userId: string, id: string) {
  if (UUID.test(id)) await (await getDb()).update(gifts).set({ openedAt: new Date() }).where(and(eq(gifts.id, id), eq(gifts.recipientId, userId), isNull(gifts.openedAt)));
}
/** The receiver says whether it arrived. Returns the giver's email when there's someone to thank. */
export async function answerGift(userId: string, id: string, status: "received" | "missing") {
  if (!UUID.test(id)) throw new UserError("This gift isn't available any more.");
  const db = await getDb();
  // "Missing" can later become "received", because transfers can be slow. "Received" is final, so a giver is thanked once.
  const [g] = await db.update(gifts).set({ status, openedAt: sql`coalesce(${gifts.openedAt}, now())` })
    .where(and(eq(gifts.id, id), eq(gifts.recipientId, userId), status === "received" ? sql`${gifts.status} <> 'received'` : eq(gifts.status, "sent"))).returning();
  if (!g) throw new UserError("You've already answered for this gift.");
  if (status !== "received" || !g.senderUserId) return null;
  const [s] = await db.select({ email: users.email }).from(users).where(eq(users.id, g.senderUserId));
  return s?.email ?? null;
}
