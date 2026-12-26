import { lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";
import { keyed } from "./crypto";
import { UserError } from "./errors";

/** Counts one use of `name` by `who` and throws once there are more than `max` in the window. */
export async function limit(name: string, who: string, max: number, minutes: number) {
  const db = await getDb();
  const slot = Math.floor(Date.now() / (minutes * 60_000));
  const key = keyed("rate", `${name}:${who}:${slot}`);
  const expiresAt = new Date((slot + 1) * minutes * 60_000);
  const [row] = await db.insert(rateLimits).values({ key, count: 1, expiresAt })
    .onConflictDoUpdate({ target: rateLimits.key, set: { count: sql`${rateLimits.count} + 1` } })
    .returning({ count: rateLimits.count });
  if (Math.random() < 0.02) await db.delete(rateLimits).where(lt(rateLimits.expiresAt, new Date()));
  if (row.count > max) throw new UserError("That's a lot of tries in a short time. Please wait a while and try again.");
}
