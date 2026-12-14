// Server-only: live checks of everything the admin and the site's forms
// depend on, run with the deployed environment variables (GET /api/health,
// `npm run health`, and .github/workflows/health.yml every 6 hours). Each
// check does the real thing in a harmless way (a tiny test file, a test
// document, a login) so a broken key, a missing variable or a size limit
// shows up here before an admin finds it by failing to upload.
import nodemailer from "nodemailer";
import { Redis } from "@upstash/redis";
import { getAdminAuth, getAdminDb } from "./firebase-admin";
import {
  corsAllowsPut,
  deleteObject,
  objectUrl,
  presignPut,
  s3Config,
} from "./s3.server";
import { DEVOTIONALS_PREFIX } from "./devotionalFiles.server";

export type CheckStatus = "ok" | "fail" | "skip";

export interface CheckResult {
  name: string;
  status: CheckStatus;
  detail: string;
  ms: number;
}

/** Thrown by a check that isn't set up here (reported as "skip"). */
class Skip extends Error {}

const SITE_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://ikorodu.nlwc.church"
).replace(/\/+$/, "");

const env = (name: string) => process.env[name]?.trim() || "";

function requireEnv(...names: string[]): void {
  const missing = names.filter((n) => !env(n));
  if (missing.length) throw new Error(`Not set: ${missing.join(", ")}`);
}

async function expectOk(res: Response, what: string): Promise<void> {
  if (res.ok) return;
  const text = (await res.text().catch(() => "")).slice(0, 160);
  throw new Error(`${what}: ${res.status}${text ? ` ${text}` : ""}`);
}

const timeout = (ms: number) => AbortSignal.timeout(ms);

// ── The checks ─────────────────────────────────────────────────────────

/** Firebase Admin key + Firestore read and write (devotionals, settings…). */
async function firestore(): Promise<string> {
  requireEnv("FIREBASE_ADMIN_CLIENT_EMAIL", "FIREBASE_ADMIN_PRIVATE_KEY");
  const db = getAdminDb();
  const snap = await db.collection("devotionals").limit(1).get();
  const ref = db.collection("_health").doc("probe");
  await ref.set({ at: new Date() });
  await ref.delete();
  return `read ${snap.size} devotional, wrote and deleted a test document`;
}

/**
 * Live chat posting: visitors are signed in anonymously before they post
 * (liveChatService.chatUid). Fails if Firebase Authentication refuses it:
 * the Anonymous provider off, or "Enable create (sign-up)" unticked under
 * Authentication → Settings → User actions (ADMIN_ONLY_OPERATION). The test
 * user is deleted again.
 */
async function chatSignIn(): Promise<string> {
  requireEnv("NEXT_PUBLIC_FIREBASE_API_KEY");
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${env("NEXT_PUBLIC_FIREBASE_API_KEY")}`,
    {
      method: "POST",
      // The browser key may be limited to the site's pages.
      headers: {
        "Content-Type": "application/json",
        Referer: `${SITE_ORIGIN}/`,
      },
      body: JSON.stringify({ returnSecureToken: true }),
      signal: timeout(15_000),
    },
  );
  const body = (await res.json().catch(() => ({}))) as {
    localId?: string;
    error?: { message?: string };
  };
  if (!res.ok || !body.localId) {
    const code = body.error?.message ?? String(res.status);
    const hint =
      code === "ADMIN_ONLY_OPERATION"
        ? ": tick 'Enable create (sign-up)' in Firebase → Authentication → Settings → User actions"
        : code === "OPERATION_NOT_ALLOWED"
          ? ": enable the Anonymous provider in Firebase → Authentication → Sign-in method"
          : "";
    throw new Error(
      `anonymous sign-in refused (${code})${hint}; nobody can post in the live chat`,
    );
  }
  await getAdminAuth()
    .deleteUser(body.localId)
    .catch(() => {});
  return "anonymous sign-in works (test user removed)";
}

/**
 * Devotional PDF uploads, the way the admin page does them: a presigned
 * link, a browser-style PUT straight to S3, the file publicly readable,
 * the bucket's CORS rules letting the site's pages upload, then cleanup.
 */
async function s3Uploads(): Promise<string> {
  const config = s3Config();
  if (!config)
    throw new Error("Not set: S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY");
  const key = `${DEVOTIONALS_PREFIX}_healthcheck.pdf`;
  const body = new TextEncoder().encode("%PDF-1.4 health check");
  const { url, headers } = presignPut(config, key, {
    contentType: "application/pdf",
    publicRead: true,
    contentLength: body.byteLength,
    expiresIn: 60,
  });
  try {
    await expectOk(
      await fetch(url, {
        method: "PUT",
        headers,
        body,
        signal: timeout(15_000),
      }),
      "presigned upload",
    );
    await expectOk(
      await fetch(objectUrl(config, key), {
        method: "HEAD",
        signal: timeout(10_000),
      }),
      "public read of the uploaded file",
    );
    if (!(await corsAllowsPut(config, key, SITE_ORIGIN))) {
      throw new Error(
        `the bucket's CORS rules don't allow PUT from ${SITE_ORIGIN} (browser uploads will fail)`,
      );
    }
  } finally {
    await deleteObject(config, key).catch(() => {});
  }
  return `presigned upload, public read and CORS from ${SITE_ORIGIN} OK (bucket ${config.bucket})`;
}

/** WordPress application password (sermons, transcripts, manuals). */
async function wordpress(): Promise<string> {
  requireEnv("NEXT_PUBLIC_WORDPRESS_URL", "WP_APPLICATION_PASSWORD");
  const base = env("NEXT_PUBLIC_WORDPRESS_URL").replace(/\/+$/, "");
  const user = env("WP_APPLICATION_USER") || "admin";
  const auth = Buffer.from(
    `${user}:${env("WP_APPLICATION_PASSWORD")}`,
  ).toString("base64");
  const res = await fetch(`${base}/wp-json/wp/v2/users/me?context=edit`, {
    headers: { Authorization: `Basic ${auth}` },
    signal: timeout(15_000),
  });
  await expectOk(res, "WordPress login");
  const me = (await res.json()) as {
    name?: string;
    capabilities?: Record<string, boolean>;
  };
  if (!me.capabilities?.publish_posts) {
    throw new Error(
      `logged in as ${me.name ?? user}, but that user can't publish posts`,
    );
  }
  return `logged in as ${me.name ?? user}, can publish`;
}

/** Cloudinary API key (images; deleting old devotional PDFs). */
async function cloudinary(): Promise<string> {
  requireEnv(
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  );
  const auth = Buffer.from(
    `${env("CLOUDINARY_API_KEY")}:${env("CLOUDINARY_API_SECRET")}`,
  ).toString("base64");
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${env("CLOUDINARY_CLOUD_NAME")}/usage`,
    { headers: { Authorization: `Basic ${auth}` }, signal: timeout(15_000) },
  );
  await expectOk(res, "Cloudinary API");
  return `API key accepted (cloud ${env("CLOUDINARY_CLOUD_NAME")})`;
}

/** The church mailbox login (testimony and contact notifications). */
async function email(): Promise<string> {
  requireEnv("CHURCH_EMAIL_ADDRESS", "CHURCH_EMAIL_PASSWORD");
  const host = env("SMTP_HOST") || "send.one.com";
  const port = Number(env("SMTP_PORT")) || 465;
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: true,
    auth: {
      user: env("CHURCH_EMAIL_ADDRESS"),
      pass: env("CHURCH_EMAIL_PASSWORD"),
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
  });
  try {
    await transporter.verify();
  } finally {
    transporter.close();
  }
  return `logged in to ${host}:${port}`;
}

/** Shared rate limiter (optional: without it each server instance counts alone). */
async function redis(): Promise<string> {
  const url = env("UPSTASH_REDIS_REST_URL") || env("KV_REST_API_URL");
  const token = env("UPSTASH_REDIS_REST_TOKEN") || env("KV_REST_API_TOKEN");
  if (!url || !token) throw new Skip("not configured (in-memory rate limits)");
  const pong = await new Redis({ url, token }).ping();
  return `ping: ${pong}`;
}

/** Service-reminder notifications. */
async function pushKeys(): Promise<string> {
  requireEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY");
  const pub = Buffer.from(env("NEXT_PUBLIC_VAPID_PUBLIC_KEY"), "base64url");
  const priv = Buffer.from(env("VAPID_PRIVATE_KEY"), "base64url");
  if (pub.length !== 65 || priv.length !== 32) {
    throw new Error(
      "the VAPID keys aren't a valid pair (regenerate with scripts/generate-vapid-keys.mjs)",
    );
  }
  return "VAPID keys present";
}

/** Bot check on the contact and testimony forms (optional: skipped when unset). */
async function turnstile(): Promise<string> {
  if (!env("TURNSTILE_SECRET_KEY")) {
    throw new Skip("TURNSTILE_SECRET_KEY not set: the forms have no bot check");
  }
  requireEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY");
  return "keys set";
}

/** Variables that are only read when used, checked for presence. */
async function otherSettings(): Promise<string> {
  requireEnv(
    "CRON_SECRET",
    "WEBHOOK_SECRET",
    "YOUTUBE_API_KEY",
    "BIBLE_API_KEY",
  );
  return "CRON_SECRET, WEBHOOK_SECRET, YOUTUBE_API_KEY, BIBLE_API_KEY set";
}

const CHECKS: [string, () => Promise<string>][] = [
  ["Firestore (Firebase Admin)", firestore],
  ["Live chat sign-in", chatSignIn],
  ["Devotional uploads (S3)", s3Uploads],
  ["WordPress login", wordpress],
  ["Cloudinary", cloudinary],
  ["Email (SMTP)", email],
  ["Rate limiter (Redis)", redis],
  ["Push notification keys", pushKeys],
  ["Spam protection (Turnstile)", turnstile],
  ["Other settings", otherSettings],
];

/** Run every check in parallel; never throws. */
export async function runHealthChecks(): Promise<CheckResult[]> {
  return Promise.all(
    CHECKS.map(async ([name, check]) => {
      const start = Date.now();
      try {
        const detail = await check();
        return { name, status: "ok" as const, detail, ms: Date.now() - start };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          name,
          status: err instanceof Skip ? ("skip" as const) : ("fail" as const),
          detail: message,
          ms: Date.now() - start,
        };
      }
    }),
  );
}
