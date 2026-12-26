#!/usr/bin/env node
/**
 * Loads every built API route with require() of ES modules switched off, the
 * way the site runs on Vercel. Run it after `npm run build`:
 *
 *   npm run check:server
 *
 * Node 22+ allows such a require() by default, so a package that ships only
 * as an ES module can pass the tests and the build, then make every route
 * that uses it answer 500 once live (as jose 6, used by Firebase Admin 14,
 * did in December 2026).
 *
 * Needs no secrets: it only loads the routes, it never calls them.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RESTRICTION = "--no-experimental-require-module";
const self = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(self), "..");

// Start again with the restriction on.
if (!process.execArgv.includes(RESTRICTION)) {
  const run = spawnSync(
    process.execPath,
    [RESTRICTION, self, ...process.argv.slice(2)],
    { cwd: root, stdio: "inherit" },
  );
  process.exit(run.status ?? 1);
}

const apiDir = path.join(root, ".next", "server", "app", "api");
const routes = existsSync(apiDir)
  ? readdirSync(apiDir, { recursive: true })
      .map(String)
      .filter((file) => path.basename(file) === "route.js")
  : [];
if (routes.length === 0) {
  console.error("No built API routes found. Run `npm run build` first.");
  process.exit(2);
}

const require = createRequire(import.meta.url);
process.env.NODE_ENV = "production";
// Next.js sets these up before it loads a route.
require("next/dist/server/node-environment");

// Routes may log about missing settings as they load; only failures matter.
const { log, error } = console;
console.log = console.info = console.warn = console.error = () => {};

const failures = new Map();
for (const route of routes) {
  try {
    const { routeModule } = await require(path.join(apiDir, route));
    // Runs the route's own code and everything it imports.
    await routeModule.ensureUserland();
    if (!routeModule.userland) throw new Error("The route has no code");
  } catch (err) {
    const reason = String(err?.message ?? err).split("\n")[0];
    const name = "/api/" + path.dirname(route).replaceAll("\\", "/");
    failures.set(reason, [...(failures.get(reason) ?? []), name]);
  }
}

if (failures.size > 0) {
  for (const [reason, names] of failures) {
    error(`\n${names.length} route(s) can't load: ${reason}`);
    for (const name of names) error(`  ${name}`);
  }
  error(
    "\nThese would answer 500 on Vercel. If a package ships only as an ES" +
      " module, pin an older version in package.json `overrides`.",
  );
  process.exit(1);
}
log(`✔ All ${routes.length} API routes load on Vercel's terms.`);
process.exit(0);
