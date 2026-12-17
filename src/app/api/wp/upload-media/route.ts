import { NextRequest, NextResponse } from "next/server";
import { requireAuthActor } from "@/lib/auth";
import { recordAudit } from "@/lib/auditLog";
import { rateLimitMiddleware } from "@/lib/rateLimit";
import { WP_URL, wpAuthHeader } from "@/lib/wpConfig";


/**
 * POST /api/wp/upload-media
 *
 * Accepts a multipart form with a single file field ("file")
 * and uploads it to the WordPress Media Library.
 *
 * Requires authentication via Authorization header: Bearer <ADMIN_API_KEY>
 * Returns { id, url } of the created media attachment.
 */
export async function POST(request: NextRequest) {
  // Verify authentication
  const auth = await requireAuthActor(request);
  if (auth.response) {
    return auth.response;
  }

  // Apply rate limiting
  const rateLimitError = await rateLimitMiddleware(request, "authenticated");
  if (rateLimitError) {
    return rateLimitError;
  }

  const authorization = wpAuthHeader();
  if (!authorization) {
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Read file into a buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to WordPress Media Library
    const response = await fetch(`${WP_URL}/wp-json/wp/v2/media`, {
      method: "POST",
      headers: {
        Authorization: authorization,
        "Content-Type": file.type || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(file.name)}"`,
      },
      body: buffer,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        {
          error:
            (errorData as { message?: string }).message ||
            `WordPress returned ${response.status}`,
        },
        { status: response.status },
      );
    }

    const data = (await response.json()) as {
      id: number;
      source_url: string;
      media_details?: {
        sizes?: {
          medium?: { source_url: string };
          thumbnail?: { source_url: string };
        };
      };
    };

    void recordAudit({
      actor: auth.actor,
      action: "upload",
      resource: "media",
      target: data.source_url,
      targetId: data.id,
      request,
    });

    return NextResponse.json({
      id: data.id,
      url: data.source_url,
      thumbnailUrl:
        data.media_details?.sizes?.medium?.source_url ||
        data.media_details?.sizes?.thumbnail?.source_url ||
        data.source_url,
    });
  } catch (error) {
    console.error("Media upload failed:", error);
    return NextResponse.json(
      { error: "Failed to upload media" },
      { status: 500 },
    );
  }
}
