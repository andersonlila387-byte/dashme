import assert from "node:assert/strict";
import { test } from "node:test";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { gifts } from "@/db/schema";
import * as a from "@/server/accounts";
import { mails } from "@/server/email";
import { mailHtml, mailText } from "@/server/email-template";
import * as gi from "@/server/gifts";
import * as g from "@/server/greetings";
import * as o from "@/server/overview";

const who = (n: string, userId: string | null = null) => ({ userId, device: `d-${n}`, ip: `ip-${n}` });
const none = { bank: "", accountNumber: "", accountName: "", network: "", phone: "", airtime: false, data: false };
const full = { bank: "GTBank", accountNumber: "0123456789", accountName: "Joseph T", network: "MTN", phone: "+234 803 123 4567", airtime: true, data: false };
const sent = (over = {}) => ({ kind: "airtime", amount: "₦5,000", plan: "", note: "Enjoy", ...over });

test("gift details are checked, and can be partly filled or cleared", async () => {
  assert.equal(gi.parseDetails(full).phone, "08031234567");
  assert.equal(gi.parseDetails({ ...full, phone: "2348031234567" }).phone, "08031234567");
  assert.equal(gi.parseDetails(none).accountNumber, null);
  assert.throws(() => gi.parseDetails({ ...full, accountNumber: "12345" }), /10 digits/);
  assert.throws(() => gi.parseDetails({ ...full, bank: "" }), /fill in the bank/);
  assert.throws(() => gi.parseDetails({ ...full, phone: "12345" }), /Nigerian mobile/);
  assert.throws(() => gi.parseDetails({ ...full, network: "Vodafone" }), /Choose the network/);
  assert.throws(() => gi.parseDetails({ ...full, airtime: false }), /airtime, data or both/);
  assert.throws(() => gi.parseDetails({ ...none, airtime: true }), /Add the phone/);
});

test("the wish comes first: details stay hidden until someone opens one", async () => {
  const id = await a.start("JTech");
  await gi.saveDetails(id, full);
  const page = await gi.wishPage("jtech", "christmas");
  assert.equal(page?.displayName, "JTech");
  assert.ok(!JSON.stringify([page, await g.publicProfile("jtech")]).match(/0123456789|0803/));
  await assert.rejects(gi.giftDestination(who("tolu"), "jtech", "money"), /Open their wish first/);
  await assert.rejects(gi.recordGift(who("tolu"), "jtech", sent()), /Open their wish first/);
  await assert.rejects(gi.openWish(who("tolu"), "jtech", "christmas", " "), /Type your name/);
  await assert.rejects(gi.openWish(who("tolu"), "jtech", "nope", "Tolu"), /isn't available/);
  assert.deepEqual(await gi.openWish(who("tolu"), "jtech", "christmas", "Tolu"), { name: "Tolu", offers: ["money", "airtime"] });
  assert.deepEqual(await gi.giftDestination(who("tolu"), "jtech", "money"), { kind: "money", bank: "GTBank", accountNumber: "0123456789", accountName: "Joseph T" });
  assert.deepEqual(await gi.giftDestination(who("tolu"), "jtech", "airtime"), { kind: "airtime", network: "MTN", phone: "08031234567" });
  await assert.rejects(gi.giftDestination(who("tolu"), "jtech", "data"), /can't receive/);
  await assert.rejects(gi.giftDestination(who("me", id), "jtech", "money"), /your own link/);
});

test("one link reaches many people, and the owner sees each name once", async () => {
  const id = await a.start("many");
  for (const n of ["Ada", "Bola", "Chidi"]) await gi.openWish(who(n), "many", "smile", n);
  await gi.openWish(who("Ada"), "many", "smile", "Ada B");
  await gi.openWish(who("own", id), "many", "smile", "Me");
  const r = await gi.opensFor(id);
  assert.equal(r.total, 3);
  assert.deepEqual(r.recent.map((x) => x.name).sort(), ["Ada B", "Bola", "Chidi"]);
});

test("own wording replaces the standard wish, and links are refused", async () => {
  const id = await a.start("words");
  await gi.saveWish(id, "christmas", "My own words");
  assert.equal((await gi.wishPage("words", "christmas"))?.message, "My own words");
  assert.notEqual((await gi.wishPage("words", "eid"))?.message, "My own words");
  await assert.rejects(gi.saveWish(id, "christmas", "go to https://evil.example"), /Links/);
  await assert.rejects(gi.saveWish(id, "christmas", "x".repeat(301)), /300/);
});

test("a gift is told, confirmed by the receiver only, and thanked once", async () => {
  const to = await a.start("getter"), from = await a.start("giver");
  await gi.saveDetails(to, { ...full, data: true });
  await a.finishSave(to, (await a.startSave(to, "getter@example.com")).code);
  await a.finishSave(from, (await a.startSave(from, "giver@example.com")).code);
  await gi.openWish(who("giver", from), "getter", "smile", "Giver");
  await assert.rejects(gi.recordGift(who("giver", from), "getter", sent({ amount: "10" })), /₦50 or more/);
  await assert.rejects(gi.recordGift(who("giver", from), "getter", sent({ amount: "-500" })), /₦50 or more/);
  await assert.rejects(gi.recordGift(who("giver", from), "getter", sent({ kind: "data" })), /how much data/);
  assert.deepEqual(await gi.recordGift(who("giver", from), "getter", sent()), { displayName: "getter", notify: "getter@example.com" });
  const [x] = await gi.giftsFor(to);
  assert.equal(x.amount, 5000); assert.equal(x.from, "Giver"); assert.equal(x.status, "sent");
  assert.equal(await gi.unopenedGifts(to), 1);
  assert.equal(await gi.giftItem(from, x.id), null);
  await assert.rejects(gi.answerGift(from, x.id, "received"), /already answered/);
  assert.equal(await gi.answerGift(to, x.id, "missing"), null);
  assert.equal(await gi.answerGift(to, x.id, "received"), "giver@example.com");
  await assert.rejects(gi.answerGift(to, x.id, "received"), /already answered/);
  await assert.rejects(gi.answerGift(to, x.id, "missing"), /already answered/);
  assert.equal(await gi.unopenedGifts(to), 0);
});

test("blocked people can't see gift details, and gift claims are limited", async () => {
  const to = await a.start("guarded");
  await gi.saveDetails(to, full);
  await gi.openWish(who("bad"), "guarded", "smile", "Bad");
  const r = await Promise.allSettled(Array.from({ length: 8 }, () => gi.recordGift(who("bad"), "guarded", sent())));
  assert.equal(r.filter((x) => x.status === "fulfilled").length, 5);
  await g.sendGreeting(who("bad"), "guarded", { occasion: "general", theme: "blue", message: "hey", senderName: "", anonymous: true });
  await g.blockSender(to, (await g.inbox(to))[0].id);
  await assert.rejects(gi.giftDestination(who("bad"), "guarded", "money"), /can't receive/);
});

test("the admin overview counts gifts and never carries private details", async () => {
  const db = await getDb();
  const all = await db.select().from(gifts), t = await o.periodStats("30");
  assert.equal(t.statuses.received, all.filter((x) => x.status === "received").length);
  assert.equal(t.statuses.sent + t.statuses.received + t.statuses.missing, all.length);
  assert.equal(t.kinds.money + t.kinds.airtime + t.kinds.data, all.length);
  assert.equal(t.gifts.now, all.length); assert.equal(t.gifts.before, 0); assert.equal(t.value.now, 5000);
  // a gift from the period before counts there, and only there
  const [old] = all;
  await db.update(gifts).set({ createdAt: new Date(Date.now() - 40 * 86_400_000) }).where(eq(gifts.id, old.id));
  const s = await o.periodStats("30");
  assert.equal(s.gifts.now, all.length - 1); assert.equal(s.gifts.before, 1);
  const days = await o.giftsPerDay("30");
  assert.equal(days.length, 30); assert.equal(days.reduce((n, d) => n + d.n, 0), all.length - 1);
  await db.update(gifts).set({ createdAt: old.createdAt }).where(eq(gifts.id, old.id));
  assert.equal((await o.giftPage("received", 1)).rows.length, t.statuses.received);
  assert.ok((await o.giftPage("received", 1)).rows.every((x) => x.status === "received"));
  assert.equal((await o.giftPage(undefined, 9)).rows.length, 0);
  assert.equal(o.parsePage("-4"), 1); assert.equal(o.parsePage("x"), 1); assert.equal(o.parseRange("toString"), "30");
  assert.equal(await o.openReportCount(), 0);
  const found = (await o.people("GETTER")).rows;
  assert.equal(found.length, 1); assert.equal(found[0].gifts, 1); assert.equal(found[0].opens, 1);
  assert.equal((await o.people("%")).rows.length, 0);
  assert.ok(!JSON.stringify([await o.people(""), await o.activity(), await o.recentGifts()]).match(/0123456789|0803|Enjoy/));
  const [one] = await db.select().from(gifts).where(eq(gifts.status, "received"));
  assert.ok(one);
});

test("emails escape what they show and give nothing away", () => {
  const evil = mailHtml({ subject: "s", preview: "p", heading: "<script>x</script>", lines: ['"a" & <b>'], small: "s", button: { label: "Go", url: 'https://a.example/"onclick=' } });
  assert.ok(!evil.includes("<script>") && !evil.includes("<b>") && evil.includes("&quot;onclick"));
  assert.match(mailHtml(mails.code("save", "123456")), /123456/);
  assert.match(mailText(mails.gift()), /\/inbox/);
});
