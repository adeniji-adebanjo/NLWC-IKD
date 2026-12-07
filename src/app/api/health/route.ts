import { NextRequest, NextResponse } from "next/server";
import { rejectUnlessCron } from "@/lib/cronAuth";
import { runHealthChecks } from "@/lib/healthChecks.server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/health — CRON_SECRET only (`Authorization: Bearer <CRON_SECRET>`).
 *
 * Runs src/lib/healthChecks.server.ts with this deployment's environment
 * variables and returns { ok, checks: [{ name, status, detail, ms }] };
 * 200 when nothing failed, 503 otherwise. Used by `npm run health` and
 * .github/workflows/health.yml.
 */
export async function GET(request: NextRequest) {
  const denied = rejectUnlessCron(request);
  if (denied) return denied;

  const checks = await runHealthChecks();
  const ok = checks.every((c) => c.status !== "fail");
  return NextResponse.json(
    {
      ok,
      checkedAt: new Date().toISOString(),
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
      checks,
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
