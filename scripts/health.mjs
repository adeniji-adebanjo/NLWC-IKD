#!/usr/bin/env node
/**
 * Checks the live site's integrations (GET /api/health) and prints a
 * pass/fail table. Exits 1 if anything failed, so CI can use it too.
 *
 *   npm run health                      # https://ikorodu.nlwc.church
 *   npm run health -- https://<preview>.vercel.app
 *
 * Needs CRON_SECRET (the same value as on Vercel): from the environment,
 * or from ENV_FILE / .env.local. Also says whether the live site runs the
 * latest commit on origin/main.
 */
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";

const site = (process.argv[2] || "https://ikorodu.nlwc.church").replace(
  /\/+$/,
  "",
);

function secretFromFile() {
  const file = process.env.ENV_FILE || ".env.local";
  if (!existsSync(file)) return "";
  const line = readFileSync(file, "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith("CRON_SECRET="));
  return line
    ? line
        .slice("CRON_SECRET=".length)
        .trim()
        .replace(/^["']|["']$/g, "")
    : "";
}

const secret = process.env.CRON_SECRET || secretFromFile();
if (!secret) {
  console.error(
    "CRON_SECRET not found (set it, or put it in .env.local / ENV_FILE).",
  );
  process.exit(2);
}

let res;
try {
  res = await fetch(`${site}/api/health`, {
    headers: { Authorization: `Bearer ${secret}` },
    signal: AbortSignal.timeout(90_000),
  });
} catch (err) {
  console.error(`Couldn't reach ${site}: ${err.message}`);
  process.exit(1);
}

const text = await res.text();
let body;
try {
  body = JSON.parse(text);
} catch {
  console.error(
    `${site}/api/health answered ${res.status}, not JSON:\n${text.slice(0, 300)}`,
  );
  if (res.status === 404)
    console.error("The live build doesn't have /api/health yet (deploy main).");
  process.exit(1);
}
if (!Array.isArray(body.checks)) {
  console.error(`${res.status}: ${body.error || text.slice(0, 300)}`);
  process.exit(1);
}

const icon = { ok: "PASS", fail: "FAIL", skip: "skip" };
const width = Math.max(...body.checks.map((c) => c.name.length));
console.log(`\n${site}  (checked ${body.checkedAt})\n`);
for (const c of body.checks) {
  console.log(
    `  ${icon[c.status]}  ${c.name.padEnd(width)}  ${c.detail}  (${c.ms} ms)`,
  );
}

// Is the live site on the latest code?
let latest = "";
try {
  latest = execSync("git rev-parse --short=7 origin/main", {
    stdio: ["ignore", "pipe", "ignore"],
  })
    .toString()
    .trim();
} catch {
  // Not in a git checkout.
}
if (body.commit) {
  const same = latest && latest === body.commit;
  console.log(
    `\n  Live commit: ${body.commit}${latest ? (same ? " (latest on origin/main)" : `  — origin/main is ${latest}: run git fetch, or deploy`) : ""}`,
  );
}

const failed = body.checks.filter((c) => c.status === "fail").length;
console.log(
  failed ? `\n${failed} check(s) FAILED.\n` : "\nAll checks passed.\n",
);
process.exit(failed ? 1 : 0);
