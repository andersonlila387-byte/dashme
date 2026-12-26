"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import * as accounts from "@/server/accounts";
import * as admin from "@/server/admin";
import { codeEmail, giftEmail, greetingEmail, thanksEmail } from "@/server/email";
import { UserError } from "@/server/errors";
import * as gifts from "@/server/gifts";
import * as g from "@/server/greetings";
import { limit } from "@/server/rate-limit";
import { clientIp, getAdmin, getSender, getViewer, requireMember, setAdminSession, setSession, takeAdminSession, takeSession } from "@/server/session";

import type { GiftKind } from "@/lib/brand";

export type State = { error?: string; ok?: string; url?: string };

/** Runs an action, turning expected problems into a message beside the form. */
async function attempt(fn: () => Promise<State | void>): Promise<State> {
  try {
    return (await fn()) ?? {};
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    if (e && typeof e === "object" && "digest" in e) throw e; // Next.js redirect
    console.error(e);
    return { error: "Something went wrong on our side. Please try again." };
  }
}
const ipLimit = async (name: string, max: number) => limit(`${name}-ip`, await clientIp(), max, 60);

export async function start(_: State, f: FormData) {
  return attempt(async () => {
    if (await getViewer()) redirect("/home"); // never replace a key this phone already holds
    const sender = await getSender();
    await limit("start-device", sender.device, 10, 60);
    await ipLimit("start", 60); // generous: mobile networks share addresses
    await setSession(await accounts.createSession(await accounts.start(f.get("username"))));
    redirect("/home?new=1");
  });
}
export async function startSave(_: State, f: FormData) {
  return attempt(async () => {
    const { user } = await requireMember();
    await ipLimit("save", 40);
    const r = await accounts.startSave(user.id, f.get("email"));
    await codeEmail(r.email, "save", r.code);
    return { ok: `We sent a code to ${r.email}.` };
  });
}
export async function finishSave(_: State, f: FormData) {
  return attempt(async () => {
    const { user } = await requireMember();
    await accounts.finishSave(user.id, f.get("code"));
    revalidatePath("/", "layout");
    return { ok: "Saved." };
  });
}
export async function startRestore(_: State, f: FormData) {
  return attempt(async () => {
    await ipLimit("restore", 40);
    const r = await accounts.startRestore(f.get("email"));
    // Sent after the response, so timing doesn't reveal whether anything is saved to it.
    if (r) after(() => codeEmail(r.email, "restore", r.code).catch((e) => console.error("code email failed", e)));
    return { ok: "If an inbox is saved to that email, a code is on its way." };
  });
}
export async function finishRestore(_: State, f: FormData) {
  return attempt(async () => {
    if (await getViewer()) redirect("/restore");
    await ipLimit("restore-finish", 60);
    await setSession(await accounts.createSession(await accounts.finishRestore(f.get("email"), f.get("code"))));
    redirect("/home");
  });
}
export async function signOut() {
  const { user } = await requireMember();
  if (!user.email) redirect("/profile#save"); // nothing could ever open this inbox again
  const token = await takeSession();
  if (token) await accounts.endSession(token);
  redirect("/");
}

export async function saveProfile(_: State, f: FormData) {
  return attempt(async () => {
    const { user } = await requireMember();
    await accounts.saveProfile(user.id, { username: f.get("username"), displayName: f.get("displayName"), bio: f.get("bio"), occasion: f.get("occasion"), avatar: f.get("avatar") });
    revalidatePath("/", "layout");
    return { ok: "Profile saved." };
  });
}
export async function savePrivacy(_: State, f: FormData) {
  return attempt(async () => {
    const { user } = await requireMember();
    const policy = f.get("anonymousPolicy");
    await accounts.savePrivacy(user.id, {
      published: f.has("published"), acceptGreetings: f.has("acceptGreetings"), showBio: f.has("showBio"), showOccasion: f.has("showOccasion"),
      emailOnGreeting: f.has("emailOnGreeting"), anonymousPolicy: policy === "everyone" || policy === "members" ? policy : "off",
    });
    revalidatePath("/", "layout");
    return { ok: "Privacy settings saved." };
  });
}
export async function deleteAccount(_: State, f: FormData) {
  return attempt(async () => {
    const { user } = await requireMember();
    await accounts.deleteAccount(user.id, f.get("username"));
    await takeSession();
    redirect("/");
  });
}

const greetingInput = (f: FormData) => ({ occasion: f.get("occasion"), theme: f.get("theme"), message: f.get("message"), senderName: f.get("senderName"), anonymous: f.get("as") === "anonymous" });
export async function sendGreeting(_: State, f: FormData) {
  return attempt(async () => {
    const r = await g.sendGreeting(await getSender(), String(f.get("to")), greetingInput(f));
    const to = r.notify;
    if (to) after(() => greetingEmail(to).catch((e) => console.error("greeting email failed", e)));
    return { ok: r.displayName };
  });
}
export async function createCard(_: State, f: FormData) {
  return attempt(async () => ({ url: `/g/${await g.createCard(await getSender(), greetingInput(f))}` }));
}
export async function findPerson(_: State, f: FormData) {
  return attempt(async () => {
    const name = accounts.parseUsername(String(f.get("username") ?? "").replace(/^.*[/@]/, ""));
    await ipLimit("find", 120);
    if (!(await g.publicProfile(name))) return { error: `There's no public page for @${name}. Check the spelling with them.` };
    redirect(`/@${name}`);
  });
}

export async function saveGiftDetails(_: State, f: FormData) {
  return attempt(async () => {
    const { user } = await requireMember();
    await gifts.saveDetails(user.id, { bank: f.get("bank"), accountNumber: f.get("accountNumber"), accountName: f.get("accountName"), network: f.get("network"), phone: f.get("phone"), airtime: f.has("airtime"), data: f.has("data") });
    revalidatePath("/", "layout");
    return { ok: "Gift details saved." };
  });
}
export async function saveWish(_: State, f: FormData) {
  return attempt(async () => {
    const { user } = await requireMember();
    await gifts.saveWish(user.id, f.get("wish"), f.get("message"));
    revalidatePath("/home");
    return { ok: "Saved. Your link now shows this." };
  });
}
export async function openWish(username: string, wish: string, name: string): Promise<{ error: string } | { name: string; offers: GiftKind[] }> {
  let out: { name: string; offers: GiftKind[] } | undefined;
  const r = await attempt(async () => { out = await gifts.openWish(await getSender(), String(username), wish, name); });
  return out ?? { error: r.error ?? "Please try again." };
}
export async function giftDestination(username: string, kind: string): Promise<{ error: string } | gifts.Destination> {
  let out: gifts.Destination | undefined;
  const r = await attempt(async () => { out = await gifts.giftDestination(await getSender(), String(username), kind); });
  return out ?? { error: r.error ?? "Please try again." };
}
export async function recordGift(_: State, f: FormData) {
  return attempt(async () => {
    const r = await gifts.recordGift(await getSender(), String(f.get("to")), { kind: f.get("kind"), amount: f.get("amount"), plan: f.get("plan"), note: f.get("note") });
    const to = r.notify;
    if (to) after(() => giftEmail(to).catch((e) => console.error("gift email failed", e)));
    return { ok: r.displayName };
  });
}
export async function markGiftOpened(id: string) {
  const { user } = await requireMember();
  await gifts.markGiftOpened(user.id, String(id));
  revalidatePath("/", "layout");
}
export async function answerGift(_: State, f: FormData) {
  return attempt(async () => {
    const { user } = await requireMember();
    const status = f.get("status") === "received" ? "received" : "missing";
    const to = await gifts.answerGift(user.id, String(f.get("id")), status);
    if (to) after(() => thanksEmail(to).catch((e) => console.error("thanks email failed", e)));
    revalidatePath("/", "layout");
    return { ok: status === "received" ? "Lovely! We've marked it as received." : "Noted. Transfers can be slow, so check again later." };
  });
}

export async function markOpened(id: string) {
  const { user } = await requireMember();
  await g.markOpened(user.id, String(id));
  revalidatePath("/", "layout"); // updates the unopened count
}
export async function deleteGreeting(f: FormData) {
  const { user } = await requireMember();
  await g.deleteGreeting(user.id, String(f.get("id")));
  redirect("/inbox?done=deleted");
}
export async function blockSender(f: FormData) {
  const { user } = await requireMember();
  const id = String(f.get("id"));
  await g.blockSender(user.id, id);
  await g.deleteGreeting(user.id, id);
  redirect("/inbox?done=blocked");
}
export async function unblock(f: FormData) {
  const { user } = await requireMember();
  await g.unblock(user.id, String(f.get("id")));
  revalidatePath("/profile");
}
export async function sendReport(_: State, f: FormData) {
  return attempt(async () => {
    const kind = f.get("kind");
    if (kind !== "greeting" && kind !== "card" && kind !== "profile") return { error: "Nothing to report." };
    await g.report(await getSender(), { kind, id: String(f.get("id")) }, f.get("reason"), f.get("details"));
    return { ok: "Thank you. A moderator will look at this." };
  });
}
export async function startAdmin(_: State, f: FormData) {
  return attempt(async () => {
    await ipLimit("admin", 20);
    const r = await admin.startAdmin(f.get("email"));
    if (r) after(() => codeEmail(r.email, "admin", r.code).catch((e) => console.error("admin code email failed", e)));
    return { ok: "If that email belongs to an admin, a code is on its way." };
  });
}
export async function finishAdmin(_: State, f: FormData) {
  return attempt(async () => {
    await ipLimit("admin-finish", 30);
    await setAdminSession(await admin.finishAdmin(f.get("email"), f.get("code")));
    redirect("/admin");
  });
}
export async function signOutAdmin() {
  const token = await takeAdminSession();
  if (token) await admin.endAdmin(token);
  redirect("/admin/signin");
}

export async function resolveReport(_: State, f: FormData) {
  return attempt(async () => {
    const who = await getAdmin();
    if (!who) return { error: "Your admin sign-in has ended. Sign in again." };
    const action = f.get("action");
    if (action !== "dismiss" && action !== "remove" && action !== "suspend") return { error: "Unknown action." };
    await g.resolveReport(who, String(f.get("id")), action);
    revalidatePath("/admin", "layout");
    return { ok: "Done." };
  });
}
