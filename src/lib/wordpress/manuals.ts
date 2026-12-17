import { sanitizeWPText } from "@/utils/sanitizeWP";
import { logError } from "@/lib/devLog";
import { SundaySchoolManual } from "@/lib/wordpress/types";
import { fetchWPPosts, fetchWPPost } from "@/lib/wordpress/client";
import { WP_CATEGORIES } from "@/lib/wordpress/categories";
import {
  transformToManual,
  transformToManualListing,
} from "@/lib/wordpress/transform";

/**
 * Get Sunday School Manuals
 */
export async function getSundaySchoolManuals(
  options: {
    page?: number;
    perPage?: number;
    search?: string;
    /**
     * Comma list of WP statuses, e.g. "publish,future". Anything beyond
     * "publish" needs `authHeader` — WordPress rejects the request otherwise.
     */
    status?: string;
    authHeader?: string;
  } = {},
) {
  const { posts, totalPages, total } = await fetchWPPosts({
    categories: [WP_CATEGORIES.SUNDAY_SCHOOL_MANUAL],
    page: options.page || 1,
    perPage: options.perPage || 10,
    search: options.search,
    status: options.status,
    authHeader: options.authHeader,
    // Short Data Cache window so a newly published manual reaches the frontend
    // listing (incl. the "This Week's Lesson" hero) within ~1 minute instead of
    // waiting out the default 5-minute window.
    revalidate: 60,
  });

  return {
    manuals: posts.map(transformToManualListing),
    totalPages,
    total,
  };
}

/**
 * Get adjacent manuals (previous and next) by date
 */
export async function getAdjacentManuals(
  currentDate: string,
  currentSlug: string,
): Promise<{
  previous: { title: string; slug: string } | null;
  next: { title: string; slug: string } | null;
}> {
  try {
    // Fetch 1 manual published BEFORE the current date (newer → older = desc)
    const { posts: olderPosts } = await fetchWPPosts({
      categories: [WP_CATEGORIES.SUNDAY_SCHOOL_MANUAL],
      perPage: 2,
      page: 1,
      orderBy: "date",
      order: "desc",
      before: currentDate,
      embed: false,
    });

    // Fetch 1 manual published AFTER the current date (older → newer = asc)
    const { posts: newerPosts } = await fetchWPPosts({
      categories: [WP_CATEGORIES.SUNDAY_SCHOOL_MANUAL],
      perPage: 2,
      page: 1,
      orderBy: "date",
      order: "asc",
      after: currentDate,
      embed: false,
    });

    // Filter out the current post by slug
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
    logError("Failed to fetch adjacent manuals", error, { tag: "WordPress" });
    return { previous: null, next: null };
  }
}

/**
 * Get a single manual by slug
 */
export async function getManualBySlug(
  slug: string,
): Promise<SundaySchoolManual | null> {
  const post = await fetchWPPost(slug);
  if (!post) return null;
  return transformToManual(post);
}
