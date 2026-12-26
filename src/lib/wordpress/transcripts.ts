import { sanitizeWPText } from "@/utils/sanitizeWP";
import { logError } from "@/lib/devLog";
import { TranscriptPost } from "@/lib/wordpress/types";
import {
  fetchWPPosts,
  fetchWPPost,
  WP_CUSTOM_POST_TYPES,
  fetchCustomPostType,
  fetchCustomPostTypeBySlug,
} from "@/lib/wordpress/client";
import {
  WP_CATEGORIES,
  getTranscriptCategoryIds,
} from "@/lib/wordpress/categories";
import {
  transformToTranscript,
  transformToTranscriptListing,
} from "@/lib/wordpress/transform";

/**
 * Get all transcripts from all available categories (combined)
 * Includes Sunday Messages, Sunday School, and Season of the Spirit
 */
export async function getAllTranscripts(
  options: { page?: number; perPage?: number; search?: string } = {},
) {
  const transcriptCategoryIds = await getTranscriptCategoryIds();

  const { posts, totalPages, total } = await fetchWPPosts({
    categories: transcriptCategoryIds,
    page: options.page || 1,
    perPage: options.perPage || 10,
    search: options.search,
    orderBy: "date",
    order: "desc",
  });

  return {
    transcripts: posts.map(transformToTranscriptListing),
    totalPages,
    total,
  };
}

/**
 * Get transcripts by specific category
 */
export async function getTranscriptsByCategory(
  categoryId: number,
  options: { page?: number; perPage?: number; search?: string } = {},
) {
  const { posts, totalPages, total } = await fetchWPPosts({
    categories: [categoryId],
    page: options.page || 1,
    perPage: options.perPage || 10,
    search: options.search,
  });

  return {
    transcripts: posts.map(transformToTranscriptListing),
    totalPages,
    total,
    categoryId,
  };
}

/**
 * Get adjacent transcripts (previous and next) by date across all transcript categories
 */
export async function getAdjacentTranscripts(
  currentDate: string,
  currentSlug: string,
): Promise<{
  previous: { title: string; slug: string } | null;
  next: { title: string; slug: string } | null;
}> {
  try {
    const transcriptCategoryIds = await getTranscriptCategoryIds();
    const [{ posts: olderPosts }, { posts: newerPosts }] = await Promise.all([
      fetchWPPosts({
        categories: transcriptCategoryIds,
        perPage: 2,
        page: 1,
        orderBy: "date",
        order: "desc",
        before: currentDate,
        embed: false,
      }),
      fetchWPPosts({
        categories: transcriptCategoryIds,
        perPage: 2,
        page: 1,
        orderBy: "date",
        order: "asc",
        after: currentDate,
        embed: false,
      }),
    ]);

    const prevPost = olderPosts.find((p) => p.slug !== currentSlug) || null;
    const nextPost = newerPosts.find((p) => p.slug !== currentSlug) || null;

    return {
      previous: prevPost
        ? {
            title: sanitizeWPText(prevPost.title.rendered),
            slug: prevPost.slug,
          }
        : null,
      next: nextPost
        ? {
            title: sanitizeWPText(nextPost.title.rendered),
            slug: nextPost.slug,
          }
        : null,
    };
  } catch (error) {
    logError("Failed to fetch adjacent transcripts", error, {
      tag: "WordPress",
    });
    return { previous: null, next: null };
  }
}

/**
 * Get a single transcript by slug.
 *
 * WordPress slugs are globally unique, so when a transcript shares its title
 * with a manual (or any other post), WordPress appends "-2" to one of them and
 * the base slug is owned by the other post. A category guard here ensures we
 * never render a non-transcript post (e.g. a Sunday School Manual, cat 19) as a
 * transcript — it returns null instead, so the caller shows "not found" rather
 * than the wrong content.
 */
export async function getTranscriptBySlug(
  slug: string,
): Promise<TranscriptPost | null> {
  const post = await fetchWPPost(slug);
  if (!post) return null;
  const isTranscript = (ids: number[]) =>
    post.categories?.some((c) => ids.includes(c)) ?? false;
  if (isTranscript(await getTranscriptCategoryIds())) {
    return transformToTranscript(post);
  }
  // A manual (or uncategorised post) can never be a transcript — answer
  // without the uncached re-check, which legacy-link lookups and crawlers
  // would otherwise trigger for every manual slug.
  const onlyNonTranscript = (post.categories ?? []).every(
    (c) => c === WP_CATEGORIES.SUNDAY_SCHOOL_MANUAL || c === WP_CATEGORIES.POST,
  );
  // The cached list can lag a category created in the last few minutes, so
  // only an unexplained miss pays for a fresh read before answering "no".
  if (
    onlyNonTranscript ||
    !isTranscript(await getTranscriptCategoryIds(true))
  ) {
    return null;
  }
  return transformToTranscript(post);
}

// =============================================================================
// CUSTOM POST TYPE API FUNCTIONS (SERMONS/MESSAGE TRANSCRIPTS)
// =============================================================================

/**
 * Get Message Transcripts from custom post type endpoint
 * This fetches from the dedicated message-transcripts CPT
 */
export async function getMessageTranscripts(
  options: { page?: number; perPage?: number; search?: string } = {},
) {
  const { posts, totalPages, total } = await fetchCustomPostType(
    WP_CUSTOM_POST_TYPES.MESSAGE_TRANSCRIPTS,
    {
      page: options.page || 1,
      perPage: options.perPage || 10,
      search: options.search,
    },
  );

  return {
    transcripts: posts.map(transformToTranscriptListing),
    totalPages,
    total,
  };
}

/**
 * Get a single message transcript by slug from custom post type
 */
export async function getMessageTranscriptBySlug(
  slug: string,
): Promise<TranscriptPost | null> {
  const post = await fetchCustomPostTypeBySlug(
    WP_CUSTOM_POST_TYPES.MESSAGE_TRANSCRIPTS,
    slug,
  );
  if (!post) return null;
  return transformToTranscript(post);
}
