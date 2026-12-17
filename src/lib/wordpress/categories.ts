import { sanitizeWPText } from "@/utils/sanitizeWP";
import { logError } from "@/lib/devLog";
import { WP_API_BASE } from "@/lib/wordpress/client";

// WordPress Category IDs
export const WP_CATEGORIES = {
  SUNDAY_MESSAGE_TRANSCRIPTS: 20,
  SUNDAY_SCHOOL_MANUAL: 19,
  SUNDAY_SCHOOL_TRANSCRIPTS: 31,
  SEASON_OF_THE_SPIRIT: 22,
  OTHER_MEETINGS: 21,
  BIBLE_STUDY_TRANSCRIPTS: 33,
  /** Parent of every transcript category (the five above and any the admin
   *  adds). Posts are filed under the children, never under this directly. */
  TRANSCRIPTS: 34,
  POST: 1,
} as const;

// Category metadata for better organization
export const TRANSCRIPT_CATEGORIES = {
  [WP_CATEGORIES.SUNDAY_MESSAGE_TRANSCRIPTS]: {
    name: "Sunday Message Transcripts",
    slug: "sunday-message-transcripts",
    description: "Full written transcripts of Sunday messages",
    color: "bg-blue-500",
  },
  [WP_CATEGORIES.SUNDAY_SCHOOL_TRANSCRIPTS]: {
    name: "Sunday School Transcripts",
    slug: "sunday-school-transcripts",
    description: "Written transcripts of Sunday School teachings",
    color: "bg-purple-500",
  },
  [WP_CATEGORIES.BIBLE_STUDY_TRANSCRIPTS]: {
    name: "Bible Study Transcripts",
    slug: "bible-study-transcripts",
    description: "Written transcripts of Bible Study sessions",
    color: "bg-green-500",
  },
  [WP_CATEGORIES.OTHER_MEETINGS]: {
    name: "Other Meetings",
    slug: "other-meetings-transcripts",
    description: "Transcripts from other meetings and gatherings",
    color: "bg-amber-500",
  },
  [WP_CATEGORIES.SEASON_OF_THE_SPIRIT]: {
    name: "Season of the Spirit",
    slug: "season-of-the-spirit",
    description: "Special spiritual teaching series",
    color: "bg-orange-500",
  },
} as const;

/** A child of the "Transcripts" parent category — one transcript category. */
export interface TranscriptCategory {
  id: number;
  name: string;
  slug: string;
  count: number;
}

/** The original five, in display order — also the fallback when WP is down. */
export const BUILT_IN_TRANSCRIPT_CATEGORIES: TranscriptCategory[] =
  Object.entries(TRANSCRIPT_CATEGORIES).map(([id, c]) => ({
    id: Number(id),
    name: c.name,
    slug: c.slug,
    count: 0,
  }));

/**
 * Every transcript category, read live from WordPress as the children of the
 * "Transcripts" parent. That is what lets the admin add a category without a
 * code change: the listing, detail-page guard, sitemap and filter tabs all go
 * through this, so a new child shows up everywhere on its own.
 *
 * The built-in five keep their usual order; newer ones follow alphabetically.
 * `fresh` skips the Data Cache — used right after a category is created, and
 * when validating a category id on save.
 */
export async function getTranscriptCategories(
  fresh = false,
): Promise<TranscriptCategory[]> {
  try {
    const response = await fetch(
      `${WP_API_BASE}/categories?parent=${WP_CATEGORIES.TRANSCRIPTS}&per_page=100&hide_empty=false&_fields=id,name,slug,count`,
      fresh ? { cache: "no-store" } : { next: { revalidate: 300 } },
    );
    if (!response.ok) throw new Error(response.statusText);
    const live = (await response.json()) as TranscriptCategory[];
    if (!Array.isArray(live) || live.length === 0) {
      return BUILT_IN_TRANSCRIPT_CATEGORIES;
    }

    const builtInOrder = BUILT_IN_TRANSCRIPT_CATEGORIES.map((c) => c.id);
    const rank = (id: number) => {
      const i = builtInOrder.indexOf(id);
      return i === -1 ? builtInOrder.length : i;
    };
    return live
      .map((c) => ({ ...c, name: sanitizeWPText(c.name) }))
      .sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name));
  } catch (error) {
    logError("Failed to fetch transcript categories", error, {
      tag: "WordPress",
    });
    return BUILT_IN_TRANSCRIPT_CATEGORIES;
  }
}

/** Ids of every transcript category (see getTranscriptCategories). */
export async function getTranscriptCategoryIds(
  fresh = false,
): Promise<number[]> {
  return (await getTranscriptCategories(fresh)).map((c) => c.id);
}
