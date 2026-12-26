import type { PostStatus } from "@/components/admin/content/types";

/** Whether editor HTML holds any visible text (vs. empty tags). */
export const hasText = (html: string | undefined) =>
  !!html && html.replace(/<[^>]*>|&nbsp;/g, "").trim().length > 0;

// ─── Edit modal state ─────────────────────────────────────────────────────────
export interface EditState {
  title: string;
  content: string;
  status: PostStatus;
  date: string;
  speaker: string;
  seriesId: string;
  audioUrl: string;
  /** Transcript category id (string, "" when unknown). */
  categoryId: string;
  /** The category the post had when the modal opened. Saving only writes a
   *  category back when this differs from the selector, so opening a
   *  transcript and editing (say) its title can never silently re-file it. */
  originalCategoryId: string;
}
