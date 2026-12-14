import { NextResponse, NextRequest } from "next/server";
import { z } from "zod";
import { requireAuthActor } from "@/lib/auth";
import { recordAudit } from "@/lib/auditLog";
import { rateLimitMiddleware } from "@/lib/rateLimit";
import { s3Config } from "@/lib/s3.server";
import {
  isS3DevotionalKey,
  MAX_DEVOTIONAL_BYTES,
  newDevotionalKey,
  presignDevotionalUpload,
} from "@/lib/devotionalFiles.server";

const Body = z.object({
  /** The PDF's name, for a new file's key. */
  fileName: z.string().max(300).default(""),
  /** Names a new file (preferred over fileName). */
  title: z.string().max(300).default(""),
  /** Replace: the devotional's current storagePath. */
  publicId: z.string().max(500).default(""),
  size: z.number().int().positive(),
});

/**
 * POST /api/devotionals/upload-url — admin only.
 *
 * Returns a short-lived link the admin's browser uploads a devotional PDF to
 * directly in S3: { uploadUrl, headers, url, publicId }. The browser PUTs
 * the file to uploadUrl with `headers`, then saves `url` and `publicId`
 * (the S3 key) on the devotional. Uploading through our own server
 * (/api/devotionals/upload) fails on Vercel for files over 4.5 MB.
 *
 * Replacing keeps an existing S3 key; an old Cloudinary id gets a new key.
 */
export async function POST(request: NextRequest) {
  const auth = await requireAuthActor(request);
  if (auth.response) return auth.response;

  const rateLimitError = await rateLimitMiddleware(request, "authenticated");
  if (rateLimitError) return rateLimitError;

  const config = s3Config();
  if (!config) {
    return NextResponse.json(
      { error: "S3 credentials not configured" },
      { status: 500 },
    );
  }

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { fileName, title, publicId, size } = parsed.data;

  if (fileName && !/\.pdf$/i.test(fileName)) {
    return NextResponse.json(
      { error: "Devotionals must be PDF files" },
      { status: 400 },
    );
  }
  if (size > MAX_DEVOTIONAL_BYTES) {
    return NextResponse.json(
      { error: "That PDF is over 50 MB. Compress it and try again." },
      { status: 413 },
    );
  }

  const key = isS3DevotionalKey(publicId)
    ? publicId
    : newDevotionalKey(title || fileName || "devotional");
  const { uploadUrl, headers, url } = presignDevotionalUpload(
    config,
    key,
    size,
  );

  void recordAudit({
    actor: auth.actor,
    action: "upload",
    resource: "media",
    target: url,
    targetId: key,
    detail: { context: "devotional", storage: "s3", direct: true, size },
    request,
  });

  return NextResponse.json({ uploadUrl, headers, url, publicId: key });
}
