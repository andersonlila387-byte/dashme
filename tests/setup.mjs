// Lets Node's own test runner load the app's TypeScript: resolves "@/x" and extensionless imports.
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve as join, dirname } from "node:path";

Object.assign(process.env, { PGLITE_DIR: "memory://", DATABASE_URL: "", APP_SECRET: "test-secret", ADMIN_EMAILS: "mod@example.com", QUIET_EMAIL: "1" });
const src = fileURLToPath(new URL("../src", import.meta.url));
registerHooks({
  resolve(spec, ctx, next) {
    const base = spec.startsWith("@/") ? join(src, spec.slice(2)) : spec.startsWith(".") && ctx.parentURL?.startsWith("file:") ? join(dirname(fileURLToPath(ctx.parentURL)), spec) : null;
    if (base && !ctx.parentURL.includes("node_modules"))
      for (const f of [base, `${base}.ts`, join(base, "index.ts")]) if (existsSync(f) && statSync(f).isFile()) return next(pathToFileURL(f).href, ctx);
    return next(spec, ctx);
  },
});
