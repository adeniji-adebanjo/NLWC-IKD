import { logWarn, logError } from "@/lib/devLog";
import { getBaseSlug, type TranscriptStub } from "@/utils/transcriptSlug";

// Transcript matching lives in utils/transcriptSlug (shared with the sermon
// cards and the audio player) so every surface pairs sermons the same way.

// Read transcript stubs from our cached server route (revalidated hourly), so
// WordPress is queried at most once per hour instead of once per visitor.
export async function fetchTranscriptSlugs(): Promise<TranscriptStub[]> {
  try {
    const res = await fetch("/api/wp/transcript-slugs", {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      logWarn(
        "Failed to fetch transcript data",
        { status: res.status },
        { tag: "Transcripts" },
      );
      return [];
    }

    const data: {
      items?: {
        slug: string;
        title: string;
        id: number;
        categories: number[];
        date?: string;
      }[];
    } = await res.json();

    return (data.items ?? []).map((p) => ({
      slug: p.slug,
      title: p.title,
      id: p.id,
      categories: p.categories,
      date: p.date,
      baseSlug: getBaseSlug(p.slug, p.title),
    }));
  } catch (err) {
    logError("Failed to load transcript data", err, { tag: "Transcripts" });
    return [];
  }
}
