import { drizzle } from "drizzle-orm/node-postgres";
import type { Pool } from "pg";
import * as schema from "./schema";

const make = (client: Pool) => drizzle({ client, schema });
export type DB = ReturnType<typeof make>;

async function connect(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5000 });
    if (process.env.VERCEL) {
      const { attachDatabasePool } = await import("@vercel/functions");
      attachDatabasePool(pool);
    }
    return make(pool);
  }
  if (process.env.VERCEL) throw new Error("DATABASE_URL is not set for this deployment.");

  // Local development and tests: Postgres running inside this process.
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle: lite } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = process.env.PGLITE_DIR || ".data/pg";
  if (!dir.startsWith("memory:")) (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const db = lite({ client: new PGlite(dir), schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db as unknown as DB; // same query API, different driver
}

const store = globalThis as unknown as { __db?: Promise<DB> };
export function getDb() {
  return (store.__db ??= connect().catch((e) => {
    store.__db = undefined;
    throw e;
  }));
}
