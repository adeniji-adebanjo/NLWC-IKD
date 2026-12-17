/**
 * Content from the church's WordPress site (sermons' transcripts and Sunday
 * School manuals). Import from "@/lib/wordpress"; inside this folder:
 *
 * - client:      requests to the WordPress REST API
 * - categories:  category ids, and the transcript categories the admin adds
 * - transform:   turning WordPress posts into transcripts and manuals
 * - transcripts, manuals: the lists and single items the pages use
 */
export type {
  WPPost,
  ShareImage,
  TranscriptPost,
  TranscriptType,
  SundaySchoolManual,
} from "./types";
export { fetchWPPosts } from "./client";
export {
  WP_CATEGORIES,
  TRANSCRIPT_CATEGORIES,
  getTranscriptCategories,
  getTranscriptCategoryIds,
} from "./categories";
export type { TranscriptCategory } from "./categories";
export {
  extractSpeaker,
  resolveTranscriptType,
  resolveTranscriptCategoryId,
  transformToTranscript,
  transformToTranscriptListing,
  transformToManual,
} from "./transform";
export {
  getAllTranscripts,
  getTranscriptsByCategory,
  getAdjacentTranscripts,
  getTranscriptBySlug,
  getMessageTranscripts,
  getMessageTranscriptBySlug,
} from "./transcripts";
export {
  getSundaySchoolManuals,
  getAdjacentManuals,
  getManualBySlug,
} from "./manuals";
export { retryDelayMs } from "@/utils/retryDelay";
