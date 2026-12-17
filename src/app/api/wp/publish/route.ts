import { NextResponse, NextRequest } from "next/server";
import { wpPublishSchema, wpSermonCreateSchema } from "@/types/wp-types";
import {
  publishToWordPress,
  createSermonInSeriesEngine,
} from "@/services/wp-service";
import { requireAuthActor } from "@/lib/auth";
import { recordAudit } from "@/lib/auditLog";
import { rateLimitMiddleware } from "@/lib/rateLimit";
import { getTranscriptCategoryIds } from "@/lib/wordpress";
import { revalidateTargets } from "@/lib/revalidateTargets";

/**
 * POST /api/wp/publish
 *
 * Accepts a JSON body matching one of the WP content schemas,
 * validates it, and publishes to WordPress.
 *
 * Requires: Authorization: Bearer <Firebase ID token>
 */
export async function POST(request: NextRequest) {
  // ── Auth guard ────────────────────────────────────────────────────────────
  const auth = await requireAuthActor(request);
  if (auth.response) return auth.response;

  // ── Rate limiting ─────────────────────────────────────────────────────────
  const rateLimitError = await rateLimitMiddleware(request, "authenticated");
  if (rateLimitError) return rateLimitError;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  // ── Sermons: Series Engine, not a WordPress post ──────────────────────────
  // Audio sermons live in the Series Engine DB and reference an S3-hosted MP3
  // by URL. They take a completely different backend path from transcripts and
  // manuals (which are WP posts), so branch before the WP-post publish logic.
  if (body.type === "sermon") {
    const parsedSermon = wpSermonCreateSchema.safeParse(body);
    if (!parsedSermon.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parsedSermon.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 },
      );
    }

    const sermonResult = await createSermonInSeriesEngine(parsedSermon.data);
    if (!sermonResult.success) {
      return NextResponse.json(sermonResult, { status: 500 });
    }

    revalidateTargets([
      { path: "/admin/content" },
      { path: "/sermons" },
      { path: "/sermons/audio/[id]", kind: "page" },
    ]);
    void recordAudit({
      actor: auth.actor,
      action: "publish",
      resource: "content",
      target: parsedSermon.data.title,
      status: "success",
      detail: { type: "sermon" },
      request,
    });
    return NextResponse.json(sermonResult, { status: 201 });
  }

  // Extract featured media ID before Zod validation (not part of schema)
  const featuredMediaId = body.featuredMediaId
    ? Number(body.featuredMediaId)
    : undefined;

  // Optional publish date (YYYY-MM-DDTHH:mm:00). A future value combined with
  // status "publish" makes WordPress schedule the post (status "future").
  const date =
    typeof body.date === "string" && body.date.trim() ? body.date : undefined;

  // ── Zod validation ────────────────────────────────────────────────────────
  const parsed = wpPublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Validation failed",
        details: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  // A transcript may only be filed under a transcript category (a child of
  // "Transcripts") — read fresh so one created moments ago is accepted.
  if (
    parsed.data.type === "transcript" &&
    parsed.data.categoryId &&
    !(await getTranscriptCategoryIds(true)).includes(parsed.data.categoryId)
  ) {
    return NextResponse.json(
      { success: false, error: "That is not a transcript category." },
      { status: 400 },
    );
  }

  // ── Publish to WordPress ──────────────────────────────────────────────────
  const result = await publishToWordPress(parsed.data, {
    featuredMediaId,
    date,
  });

  if (!result.success) {
    return NextResponse.json(result, { status: 500 });
  }

  // ── Bust Next.js cache (best-effort) ──────────────────────────────────────
  const type = parsed.data.type;
  const targets: Array<{ path: string; kind?: "page" | "layout" }> = [
    { path: "/admin/content" },
  ];
  if (type === "sermon") {
    targets.push(
      { path: "/sermons" },
      { path: "/sermons/audio/[id]", kind: "page" },
    );
  } else if (type === "transcript") {
    targets.push(
      { path: "/transcripts" },
      { path: "/transcripts/[slug]", kind: "page" },
      { path: "/sermons" },
    );
  } else if (type === "manual") {
    targets.push(
      { path: "/manuals" },
      { path: "/manuals/[slug]", kind: "page" },
      { path: "/api/manuals/themes" },
    );
  }
  revalidateTargets(targets);

  void recordAudit({
    actor: auth.actor,
    action: "publish",
    resource: "content",
    target: parsed.data.title,
    detail: { type },
    request,
  });

  return NextResponse.json(result, { status: 201 });
}
