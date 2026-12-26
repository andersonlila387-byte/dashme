import { NextResponse, type NextRequest } from "next/server";
import { cookieBase, SESSION_COOKIE } from "@/server/cookie";

/** Browsers drop a cookie after 400 days at most, so opening the app puts that date back. */
export function proxy(req: NextRequest) {
  const res = NextResponse.next();
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  // Only page views: signing out is a POST, and must not have its cookie put back.
  if (token && req.method === "GET") res.cookies.set(SESSION_COOKIE, token, { ...cookieBase, maxAge: 400 * 86_400 });
  return res;
}
export const config = { matcher: ["/home", "/inbox"] };
