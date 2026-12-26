export const SESSION_COOKIE = "session";
export const cookieBase = { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" && !!process.env.VERCEL } as const;
