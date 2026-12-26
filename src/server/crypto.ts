import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";

function secret() {
  const s = process.env.APP_SECRET;
  if (s) return s;
  if (process.env.VERCEL) throw new Error("APP_SECRET is not set for this deployment.");
  return "local-development-only";
}

export const newToken = () => randomBytes(24).toString("base64url");
export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");
export const sha256 = (v: string) => createHash("sha256").update(v).digest("base64url");
/** Keyed hash, for values that would be guessable from a plain hash (IP addresses, codes). */
export const keyed = (kind: string, v: string) => createHmac("sha256", secret()).update(`${kind}:${v}`).digest("base64url");
