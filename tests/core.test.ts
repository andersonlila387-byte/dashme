import assert from "node:assert/strict";
import { test } from "node:test";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { greetings, sessions, users } from "@/db/schema";
import * as a from "@/server/accounts";
import * as ad from "@/server/admin";
import { sha256 } from "@/server/crypto";
import * as g from "@/server/greetings";

const sender = (n: string, userId: string | null = null) => ({ userId, device: `d-${n}`, ip: `ip-${n}` });
const hello = (over = {}) => ({ occasion: "birthday", theme: "coral", message: "Happy birthday!", senderName: "", anonymous: true, ...over });
async function member(name: string) {
  const id = await a.start(name);
  await a.saveProfile(id, { username: name, displayName: name.toUpperCase(), bio: "hi", occasion: "birthday", avatar: "sky" });
  return id;
}
async function saveTo(id: string, email: string) {
  await a.finishSave(id, (await a.startSave(id, email)).code);
}
const privacy = { published: true, acceptGreetings: true, anonymousPolicy: "everyone" as const, showBio: true, showOccasion: true, emailOnGreeting: true };

test("a username is enough to join, and the session is the key", async () => {
  const id = await a.start("Ada_1");
  const s = await a.createSession(id);
  const v = await a.sessionUser(s.token);
  assert.equal(v?.profile.username, "ada_1"); assert.equal(v?.user.email, null); assert.equal(v?.privacy.published, true);
  assert.equal(await a.sessionUser("someone-elses-guess"), null);
  assert.ok(await g.publicProfile("ada_1"));
  await a.endSession(s.token);
  assert.equal(await a.sessionUser(s.token), null);
});

test("using the app renews an ageing session, and an expired one stays dead", async () => {
  const s = await a.createSession(await a.start("ager"));
  const db = await getDb(), row = eq(sessions.tokenHash, sha256(s.token));
  await db.update(sessions).set({ expiresAt: new Date(Date.now() + 86_400_000) }).where(row);
  assert.ok(await a.sessionUser(s.token));
  assert.ok((await db.select().from(sessions).where(row))[0].expiresAt.getTime() > Date.now() + 390 * 86_400_000);
  await db.update(sessions).set({ expiresAt: new Date(Date.now() - 1000) }).where(row);
  assert.equal(await a.sessionUser(s.token), null);
});

test("saving to an email opens the same inbox elsewhere", async () => {
  const id = await a.start("saver"), other = await a.start("other");
  assert.equal(await a.startRestore("saver@example.com"), null);
  const r = await a.startSave(id, " Saver@Example.com ");
  assert.equal(await a.startRestore("saver@example.com"), null); // not saved until confirmed
  await assert.rejects(a.finishSave(other, r.code), /wrong or has expired/);
  await assert.rejects(a.finishSave(id, r.code === "000000" ? "000001" : "000000"), /wrong or has expired/);
  await a.finishSave(id, r.code);
  await assert.rejects(a.finishSave(id, r.code), /wrong or has expired/);
  await assert.rejects(saveTo(other, "saver@example.com"), /already saves another/);
  await assert.rejects(saveTo(id, "second@example.com"), /already saved/);
  const back = await a.startRestore("SAVER@example.com");
  await assert.rejects(a.finishRestore("nobody@example.com", back!.code), /wrong or has expired/);
  assert.equal(await a.finishRestore("saver@example.com", back!.code), id);
  await assert.rejects(a.finishRestore("saver@example.com", back!.code), /wrong or has expired/);
});

test("five wrong codes lock out even the right one", async () => {
  const id = await a.start("guess");
  await saveTo(id, "guess@example.com");
  const r = await a.startRestore("guess@example.com");
  const wrong = r!.code === "111111" ? "222222" : "111111";
  await Promise.allSettled(Array.from({ length: 5 }, () => a.finishRestore("guess@example.com", wrong)));
  await assert.rejects(a.finishRestore("guess@example.com", r!.code), /wrong or has expired/);
});

test("usernames are unique, whatever the case, and some are reserved", async () => {
  await member("taken");
  await assert.rejects(a.start("TAKEN"), /is taken/);
  await assert.rejects(a.start("admin"), /isn't available/);
  await assert.rejects(a.start("no spaces"), /3 to 20/);
  const same = await Promise.allSettled([a.start("racer"), a.start("racer")]);
  assert.equal(same.filter((x) => x.status === "fulfilled").length, 1);
  await assert.rejects(a.saveProfile(await a.start("mover"), { username: "Taken", displayName: "X", bio: "", occasion: "", avatar: "" }), /is taken/);
});

test("a visitor's greeting arrives, and an anonymous member is never exposed", async () => {
  const to = await member("rita"), from = await member("sam");
  await g.sendGreeting(sender("guest"), "Rita", hello({ anonymous: false, senderName: "Tolu" }));
  await g.sendGreeting(sender("sam", from), "rita", hello({ message: "secret admirer" }));
  await g.sendGreeting(sender("sam", from), "rita", hello({ message: "signed", anonymous: false }));
  const box = await g.inbox(to);
  assert.deepEqual(box.map((i) => i.from).sort(), ["Anonymous", "SAM", "Tolu"]);
  const anon = box.find((i) => i.message === "secret admirer")!;
  assert.ok(!/sam/i.test(JSON.stringify(anon)));
  assert.equal(await g.unreadCount(to), 3);
  await g.markOpened(from, anon.id); // not the recipient
  assert.equal(await g.unreadCount(to), 3);
  assert.equal(await g.inboxItem(from, anon.id), null);
  await g.markOpened(to, anon.id);
  assert.equal(await g.unreadCount(to), 2);
  await g.deleteGreeting(to, anon.id);
  assert.equal(await g.inboxItem(to, anon.id), null);
  await g.blockSender(to, box.find((i) => i.from === "SAM")!.id);
  assert.ok((await g.listBlocks(to)).every((b) => Object.keys(b).join() === "id,label"));
});

test("privacy settings are enforced on the server", async () => {
  const id = await member("priv"), other = await member("mem");
  await a.savePrivacy(id, { ...privacy, anonymousPolicy: "off", showBio: false, showOccasion: false });
  const p = await g.publicProfile("priv");
  assert.equal(p!.bio, ""); assert.equal(p!.occasion, null); assert.ok(!("email" in p!));
  await assert.rejects(g.sendGreeting(sender("p1"), "priv", hello()), /with a name/);
  await a.savePrivacy(id, { ...privacy, anonymousPolicy: "members" });
  await assert.rejects(g.sendGreeting(sender("p1"), "priv", hello()), /your own link/);
  await g.sendGreeting(sender("p2", other), "priv", hello());
  await a.savePrivacy(id, { ...privacy, acceptGreetings: false });
  await assert.rejects(g.sendGreeting(sender("p1"), "priv", hello()), /isn't accepting/);
  await a.savePrivacy(id, { ...privacy, published: false });
  assert.equal(await g.publicProfile("priv"), null);
  await assert.rejects(g.sendGreeting(sender("p1"), "priv", hello()), /isn't available/);
});

test("blocking stops the browser and the account, and can be undone", async () => {
  const to = await member("blocker"), from = await member("pest");
  await g.sendGreeting(sender("pest", from), "blocker", hello());
  await g.blockSender(to, (await g.inbox(to))[0].id);
  await assert.rejects(g.sendGreeting(sender("pest"), "blocker", hello()), /can't be delivered/);
  await assert.rejects(g.sendGreeting(sender("new-phone", from), "blocker", hello()), /can't be delivered/);
  const [b] = await g.listBlocks(to);
  assert.match(b.label, /^Anonymous/);
  await g.unblock(from, b.id); // someone else's block
  assert.equal((await g.listBlocks(to)).length, 1);
  await g.unblock(to, b.id);
  await g.sendGreeting(sender("pest", from), "blocker", hello());
});

test("links, threats, empty and oversized messages are refused", async () => {
  await member("calm");
  const send = (message: string) => g.sendGreeting(sender("c"), "calm", hello({ message }));
  await assert.rejects(send("see https://evil.example"), /Links/);
  await assert.rejects(send("win at freecash.xyz now"), /Links/);
  await assert.rejects(send("I will kill you"), /threat/);
  await assert.rejects(send(" \u200b "), /Write a message/);
  await assert.rejects(send("x".repeat(501)), /500/);
  await send("You killed it today. Well done!");
});

test("one browser can't flood an inbox, even in parallel", async () => {
  const to = await member("flooded");
  const r = await Promise.allSettled(Array.from({ length: 12 }, () => g.sendGreeting(sender("flood"), "flooded", hello())));
  assert.equal(r.filter((x) => x.status === "fulfilled").length, 5);
  assert.equal((await g.inbox(to)).length, 5);
});

test("shared cards open by token, and moderation removes them", async () => {
  const from = await member("maker");
  await saveTo(from, "maker@example.com");
  const back = await a.startRestore("maker@example.com");
  const token = await g.createCard(sender("maker", from), hello({ senderName: "Maker", anonymous: false }));
  assert.equal((await g.sharedCard(token))?.from, "Maker");
  assert.equal(await g.sharedCard("nope"), null);
  await g.report(sender("reader"), { kind: "card", id: token }, "spam", "");
  const mine = (await g.openReports()).find((x) => x.message === "Happy birthday!")!;
  const session = await a.createSession(from);
  await g.resolveReport("mod@example.com", mine.id, "suspend");
  assert.equal(await g.sharedCard(token), null);
  assert.equal(await a.sessionUser(session.token), null);
  assert.equal(await g.publicProfile("maker"), null);
  await assert.rejects(a.finishRestore("maker@example.com", back!.code), /suspended/);
  await assert.rejects(g.resolveReport("mod@example.com", mine.id, "dismiss"), /already handled/);
  assert.equal((await g.auditLog())[0].action, "suspend");
});

test("only the recipient can report an inbox greeting", async () => {
  const to = await member("rep");
  await g.sendGreeting(sender("r"), "rep", hello());
  const [i] = await g.inbox(to);
  await assert.rejects(g.report(sender("x"), { kind: "greeting", id: i.id }, "spam", ""), /isn't available/);
  await g.report(sender("y", to), { kind: "greeting", id: i.id }, "spam", "");
});

test("deleting an account removes its inbox but keeps greetings it sent", async () => {
  const gone = await member("leaver"), stays = await member("stayer");
  await g.sendGreeting(sender("l", gone), "stayer", hello({ anonymous: false }));
  await g.sendGreeting(sender("s", stays), "leaver", hello());
  await assert.rejects(a.deleteAccount(gone, "stayer"), /exactly/);
  await a.deleteAccount(gone, "@Leaver");
  const db = await getDb();
  assert.equal((await db.select().from(users).where(eq(users.id, gone))).length, 0);
  assert.equal((await db.select().from(greetings).where(eq(greetings.recipientId, gone))).length, 0);
  assert.equal((await g.inbox(stays))[0].from, "A former member");
});

test("only listed emails can sign in to admin, and losing the listing ends it", async () => {
  assert.equal(await ad.startAdmin("stranger@example.com"), null);
  const r = await ad.startAdmin(" Mod@Example.com ");
  assert.equal(r?.email, "mod@example.com");
  const wrong = r!.code === "000000" ? "111111" : "000000";
  await assert.rejects(ad.finishAdmin("mod@example.com", wrong), /wrong or has expired/);
  await assert.rejects(ad.finishAdmin("stranger@example.com", r!.code), /wrong or has expired/);
  const s = await ad.finishAdmin("mod@example.com", r!.code);
  assert.equal(await ad.adminFor(s.token), "mod@example.com");
  await assert.rejects(ad.finishAdmin("mod@example.com", r!.code), /wrong or has expired/); // codes work once
  // a member's session is no way in, even when they saved their inbox with an admin's email
  const id = await member("sneaky"); await saveTo(id, "mod@example.com");
  assert.equal(await ad.adminFor((await a.createSession(id)).token), null);
  const list = process.env.ADMIN_EMAILS; process.env.ADMIN_EMAILS = "other@example.com";
  assert.equal(await ad.adminFor(s.token), null);
  process.env.ADMIN_EMAILS = list;
  assert.equal(await ad.adminFor(s.token), "mod@example.com");
  await ad.endAdmin(s.token);
  assert.equal(await ad.adminFor(s.token), null);
  const g2 = await ad.startAdmin("mod@example.com"), bad = g2!.code === "000000" ? "111111" : "000000";
  await Promise.allSettled(Array.from({ length: 5 }, () => ad.finishAdmin("mod@example.com", bad)));
  await assert.rejects(ad.finishAdmin("mod@example.com", g2!.code));
});
