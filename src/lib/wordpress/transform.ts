import { sanitizeWPText, sanitizeWPHtml } from "@/utils/sanitizeWP";
import { formatDate } from "@/lib/date-utils";
import { calculateReadingTime } from "@/utils/readingTime";
import {
  WPPost,
  ShareImage,
  TranscriptPost,
  TranscriptType,
  SundaySchoolManual,
} from "@/lib/wordpress/types";
import { WP_CATEGORIES } from "@/lib/wordpress/categories";

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Normalize WordPress links to use the correct public domain
 * Replaces admin domain with public domain
 */
export function normalizeWPLink(link: string): string {
  if (!link) return link;
  // Replace ikdadmin.nlwc.church with ikorodu.nlwc.church
  return link.replace(
    /https?:\/\/ikdadmin\.nlwc\.church/i,
    "https://ikorodu.nlwc.church",
  );
}

// =============================================================================
// DATA TRANSFORMERS
// =============================================================================

// ⚡ Pre-compiled speaker extraction patterns (runs ONCE at module load)
export const SPEAKER_PATTERNS = [
  /Minister\(?s?\)?:\s*(?:<[^>]*>)*\s*([^<\n]+)/i,
  /Speaker:\s*(?:<[^>]*>)*\s*([^<\n]+)/i,
  /Pastor\s+([A-Z][a-z]+\s*[A-Z]?[a-z]*)/,
] as const;

export const HTML_TAG_STRIP_RE = /<[^>]*>/g;

/**
 * Extract speaker name from post content (commonly formatted as "Minister: Pastor Name")
 */
export function extractSpeaker(content: string): string | undefined {
  for (const pattern of SPEAKER_PATTERNS) {
    const match = content.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(HTML_TAG_STRIP_RE, "");
    }
  }

  return undefined;
}

/**
 * Get featured image URL from embedded data
 */
export function getFeaturedImage(post: WPPost): string | undefined {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!media) return undefined;

  // Prefer medium size for thumbnails
  return (
    media.media_details?.sizes?.medium?.source_url ||
    media.media_details?.sizes?.large?.source_url ||
    media.source_url
  );
}

/** Width link previews are displayed at (Facebook/LinkedIn/X large cards). */
export const SHARE_IMAGE_WIDTH = 1200;

/**
 * The same featured image at a size fit for a social-share preview. The
 * medium rendition the cards use (~300px) shows up blurry in link previews,
 * and even "large" is only 1024px — so take the smallest rendition that is at
 * least 1200px wide, or else the original upload (the biggest there is).
 */
export function getFeaturedShareImage(post: WPPost): ShareImage | undefined {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!media) return undefined;

  const original: ShareImage | undefined = media.media_details?.width
    ? {
        url: media.source_url,
        width: media.media_details.width,
        height: media.media_details.height,
      }
    : undefined;
  const renditions = Object.values(
    (media.media_details?.sizes ?? {}) as Record<
      string,
      { source_url: string; width?: number; height?: number }
    >,
  )
    .filter((s) => s.width && s.height)
    .map((s) => ({ url: s.source_url, width: s.width!, height: s.height! }));

  const bigEnough = [...renditions, ...(original ? [original] : [])]
    .filter((s) => s.width >= SHARE_IMAGE_WIDTH)
    .sort((a, b) => a.width - b.width)[0];
  if (bigEnough) return bigEnough;

  // Nothing reaches 1200px: the original is the sharpest available.
  return (
    original ??
    renditions.sort((a, b) => b.width - a.width)[0] ?? {
      url: media.source_url,
      width: 0,
      height: 0,
    }
  );
}

/**
 * Get category names from embedded data
 */
export function getCategoryNames(post: WPPost): string[] {
  const terms = post._embedded?.["wp:term"];
  if (!terms) return [];

  const categories = terms
    .flat()
    .filter((term) => term.taxonomy === "category");
  return categories.map((cat) => cat.name);
}

/**
 * Transform WP post to Transcript format (full — for detail pages)
 */
/**
 * WP category id → transcript type slug, in the order they are checked.
 *
 * Keyed off WP_CATEGORIES rather than repeating the raw ids, so a category
 * renumbering can't leave the mapping behind. The order matters only for the
 * rare post filed under two transcript categories: the first match wins.
 */
export const TRANSCRIPT_CATEGORY_TO_TYPE: ReadonlyArray<
  [number, TranscriptType]
> = [
  [WP_CATEGORIES.SUNDAY_MESSAGE_TRANSCRIPTS, "sunday-message"],
  [WP_CATEGORIES.SUNDAY_SCHOOL_TRANSCRIPTS, "sunday-school"],
  [WP_CATEGORIES.BIBLE_STUDY_TRANSCRIPTS, "bible-study"],
  [WP_CATEGORIES.OTHER_MEETINGS, "other-meetings"],
  [WP_CATEGORIES.SEASON_OF_THE_SPIRIT, "season-of-the-spirit"],
];

/**
 * The transcript type a post actually belongs to, from its WP categories.
 *
 * Falls back to "sunday-message" only for a post in none of the five
 * transcript categories — which `getTranscriptBySlug` and the admin query both
 * exclude already, so in practice every transcript resolves to its real type.
 */
export function resolveTranscriptType(post: WPPost): TranscriptType {
  const ids = post.categories || [];
  for (const [categoryId, type] of TRANSCRIPT_CATEGORY_TO_TYPE) {
    if (ids.includes(categoryId)) return type;
  }
  return "sunday-message";
}

/** Categories a transcript can carry that are NOT its transcript category. */
export const NON_TRANSCRIPT_CATEGORY_IDS: number[] = [
  WP_CATEGORIES.POST,
  WP_CATEGORIES.SUNDAY_SCHOOL_MANUAL,
  WP_CATEGORIES.TRANSCRIPTS,
];

/**
 * The transcript category a post is filed under: one of the built-in five if
 * it has one (same precedence as resolveTranscriptType), otherwise the first
 * category that isn't Uncategorized/Manual/the parent — i.e. one the admin
 * created later.
 */
export function resolveTranscriptCategoryId(post: WPPost): number | undefined {
  const ids = post.categories || [];
  for (const [categoryId] of TRANSCRIPT_CATEGORY_TO_TYPE) {
    if (ids.includes(categoryId)) return categoryId;
  }
  return ids.find((id) => !NON_TRANSCRIPT_CATEGORY_IDS.includes(id));
}

export function transformToTranscript(post: WPPost): TranscriptPost {
  return {
    id: post.id,
    title: sanitizeWPText(post.title.rendered),
    content: sanitizeWPHtml(post.content.rendered),
    excerpt: sanitizeWPText(
      post.excerpt.rendered.replace(HTML_TAG_STRIP_RE, ""),
    ),
    date: post.date,
    formattedDate: formatDate(post.date),
    slug: post.slug,
    link: normalizeWPLink(post.link),
    speaker: extractSpeaker(post.content.rendered),
    thumbnail: getFeaturedImage(post),
    categories: getCategoryNames(post),
    type: resolveTranscriptType(post),
    categoryId: resolveTranscriptCategoryId(post),
    readingTime: calculateReadingTime(post.content.rendered),
  };
}

/**
 * ⚡ Lightweight transform for listing pages — skips content sanitization
 * and heavy HTML processing to reduce CPU time on listings.
 */
export function transformToTranscriptListing(post: WPPost): TranscriptPost {
  return {
    id: post.id,
    title: sanitizeWPText(post.title.rendered),
    content: "", // Content not needed for listings — fetched on detail view
    excerpt: sanitizeWPText(
      post.excerpt.rendered.replace(HTML_TAG_STRIP_RE, ""),
    ),
    date: post.date,
    formattedDate: formatDate(post.date),
    slug: post.slug,
    link: normalizeWPLink(post.link),
    speaker: extractSpeaker(post.content.rendered),
    thumbnail: getFeaturedImage(post),
    categories: getCategoryNames(post),
    type: resolveTranscriptType(post),
    categoryId: resolveTranscriptCategoryId(post),
    readingTime: calculateReadingTime(post.content.rendered),
  };
}

// Manual metadata parsing ────────────────────────────────────────────────────
// Editors write manual excerpts as "THEME: <name> LESSON: <label> …" and put a
// "MEMORY VERSE/TRACK: …" line in the body. These labels are the only structure
// available (there is no theme taxonomy on the WordPress side), so we parse them
// to power theme categorization and richer cards. Kept in sync with
// /api/manuals/themes.
export const MANUAL_THEME_RE = /THEME:\s*(.+?)(?:\s+LESSON:|$)/i;

export const MANUAL_LESSON_RE =
  /LESSON:\s*(.+?)(?:\s+(?:TOPIC|MEMORY|INTRODUCTION|OBJECTIVE|STUDY|TEXT)\b|$)/i;

export const MANUAL_MEMORY_VERSE_RE =
  /MEMORY\s*(?:VERSE|TRACK)(?:\s*\/\s*TRACK)?\s*:?\s*(?:<\/strong>)?([\s\S]*?)<\/p>/i;

export function extractManualTheme(excerpt: string): string | undefined {
  const val = excerpt?.match(MANUAL_THEME_RE)?.[1]?.trim();
  return val || undefined;
}

/**
 * Resolve a manual's theme: an explicit `nlwc_manual_theme` meta override (set
 * from the admin drag-and-drop grouping) wins over the "THEME:" label parsed
 * from the excerpt. Requires the nlwc-manual-theme mu-plugin for the override to
 * be present; falls back to parsing when absent.
 */
export function resolveManualTheme(
  post: WPPost,
  parsedExcerpt: string,
): string | undefined {
  const override = post.meta?.nlwc_manual_theme?.trim();
  if (override) return override;
  return extractManualTheme(parsedExcerpt);
}

export function extractManualLesson(excerpt: string): string | undefined {
  const val = excerpt?.match(MANUAL_LESSON_RE)?.[1]?.trim();
  if (!val) return undefined;
  return val.length > 90 ? val.slice(0, 90).replace(/\s+\S*$/, "") + "…" : val;
}

export function extractMemoryVerse(html: string): string | undefined {
  const match = html?.match(MANUAL_MEMORY_VERSE_RE);
  if (!match) return undefined;
  const text = match[1]
    .replace(HTML_TAG_STRIP_RE, "")
    .replace(/\s+/g, " ")
    .trim();
  return text || undefined;
}

/**
 * Transform WP post to Sunday School Manual format (full — for detail pages)
 */
export function transformToManual(post: WPPost): SundaySchoolManual {
  const excerpt = sanitizeWPText(
    post.excerpt.rendered.replace(HTML_TAG_STRIP_RE, ""),
  );
  return {
    id: post.id,
    title: sanitizeWPText(post.title.rendered),
    content: sanitizeWPHtml(post.content.rendered),
    excerpt,
    date: post.date,
    formattedDate: formatDate(post.date),
    slug: post.slug,
    link: normalizeWPLink(post.link),
    thumbnail: getFeaturedImage(post) || undefined,
    shareImage: getFeaturedShareImage(post),
    readingTime: calculateReadingTime(post.content.rendered),
    theme: resolveManualTheme(post, excerpt),
    lesson: extractManualLesson(excerpt),
    memoryVerse: extractMemoryVerse(post.content.rendered),
    status: post.status,
    isScheduled: post.status === "future",
  };
}

/**
 * ⚡ Lightweight transform for listing pages — skips content sanitization.
 */
export function transformToManualListing(post: WPPost): SundaySchoolManual {
  const excerpt = sanitizeWPText(
    post.excerpt.rendered.replace(HTML_TAG_STRIP_RE, ""),
  );
  return {
    id: post.id,
    title: sanitizeWPText(post.title.rendered),
    content: "", // Content not needed for listings — fetched on detail view
    excerpt,
    date: post.date,
    formattedDate: formatDate(post.date),
    slug: post.slug,
    link: normalizeWPLink(post.link),
    thumbnail: getFeaturedImage(post) || undefined,
    readingTime: calculateReadingTime(post.content.rendered),
    theme: resolveManualTheme(post, excerpt),
    lesson: extractManualLesson(excerpt),
    status: post.status,
    isScheduled: post.status === "future",
  };
}
