import "server-only";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sessionUser } from "./accounts";
import { adminFor } from "./admin";
import { keyed } from "./crypto";
import { cookieBase as base, SESSION_COOKIE } from "./cookie";
import type { Sender } from "./greetings";

const SESSION = SESSION_COOKIE, DEVICE = "device";

export const getViewer = cache(async () => {
  const token = (await cookies()).get(SESSION)?.value;
  return token ? sessionUser(token) : null;
});

/** For screens that need a page of your own. */
export async function requireMember() {
  const v = await getViewer();
  if (!v) redirect("/start");
  return v;
}

const ADMIN = "admin_session", adminBase = { ...base, sameSite: "strict", path: "/admin" } as const;
export const getAdmin = cache(async () => {
  const token = (await cookies()).get(ADMIN)?.value;
  return token ? adminFor(token) : null;
});
/** Every admin page calls this itself: a layout alone doesn't protect the pages inside it. Returns their email. */
export async function requireAdmin() {
  const email = await getAdmin();
  if (!email) redirect("/admin/signin");
  return email;
}
export async function setAdminSession(s: { token: string; expiresAt: Date }) {
  (await cookies()).set(ADMIN, s.token, { ...adminBase, expires: s.expiresAt });
}
export async function takeAdminSession() {
  const jar = await cookies(), token = jar.get(ADMIN)?.value;
  jar.delete({ name: ADMIN, path: adminBase.path });
  return token;
}

export async function setSession(s: { token: string; expiresAt: Date }) {
  (await cookies()).set(SESSION, s.token, { ...base, expires: s.expiresAt });
}
export async function takeSession() {
  const jar = await cookies();
  const token = jar.get(SESSION)?.value;
  jar.delete(SESSION);
  return token;
}

export async function clientIp() {
  const h = await headers();
  // Vercel sets x-real-ip itself, so a visitor can't forge it there.
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

/** Only call from an action: it may set the browser id cookie. */
export async function getSender(): Promise<Sender> {
  const jar = await cookies();
  let id = jar.get(DEVICE)?.value;
  if (!id || id.length > 60) {
    id = randomUUID();
    jar.set(DEVICE, id, { ...base, maxAge: 365 * 86_400 });
  }
  const v = await getViewer();
  return { userId: v?.user.id ?? null, device: keyed("device", id), ip: keyed("ip", await clientIp()) };
}
