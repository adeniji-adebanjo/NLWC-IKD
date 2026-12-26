export interface WPPost {
  id: number;
  date: string;
  date_gmt: string;
  modified: string;
  modified_gmt: string;
  slug: string;
  status: string;
  type: string;
  link: string;
  title: {
    rendered: string;
  };
  content: {
    rendered: string;
    protected: boolean;
  };
  excerpt: {
    rendered: string;
    protected: boolean;
  };
  author: number;
  featured_media: number;
  categories: number[];
  tags: number[];
  /** Registered post meta exposed via REST (e.g. nlwc_manual_theme). */
  meta?: {
    nlwc_manual_theme?: string;
    [key: string]: unknown;
  };
  _embedded?: {
    author?: WPAuthor[];
    "wp:featuredmedia"?: WPMedia[];
    "wp:term"?: WPTerm[][];
  };
}

export interface WPAuthor {
  id: number;
  name: string;
  slug: string;
  avatar_urls?: {
    "24"?: string;
    "48"?: string;
    "96"?: string;
  };
}

export interface WPMedia {
  id: number;
  source_url: string;
  alt_text: string;
  media_details?: {
    width: number;
    height: number;
    sizes?: {
      thumbnail?: { source_url: string };
      medium?: { source_url: string };
      large?: { source_url: string };
      full?: { source_url: string };
    };
  };
}

export interface WPTerm {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
}

/** An image with its pixel size — width 0 when WordPress didn't report one. */
export interface ShareImage {
  url: string;
  width: number;
  height: number;
}

// Transformed types for frontend use
export interface TranscriptPost {
  id: number;
  title: string;
  content: string;
  excerpt: string;
  date: string;
  formattedDate: string;
  slug: string;
  link: string;
  speaker?: string;
  thumbnail?: string;
  categories: string[];
  /**
   * Which transcript category the post actually sits in. All five are
   * represented: this used to be a "sunday-school or else sunday-message"
   * boolean, which silently reported Bible Study, Other Meetings and Season of
   * the Spirit transcripts as Sunday Message — and the admin edit form wrote
   * that wrong value straight back as the post's category on save.
   */
  type: TranscriptType;
  /**
   * WP id of the transcript category the post is filed under. Unlike `type`,
   * this also covers categories added from the admin after the original five.
   */
  categoryId?: number;
  readingTime: number;
}

/** Slugs for the five transcript categories, as used by the admin selector. */
export type TranscriptType =
  | "sunday-message"
  | "sunday-school"
  | "bible-study"
  | "other-meetings"
  | "season-of-the-spirit";

export interface SundaySchoolManual {
  id: number;
  title: string;
  content: string;
  excerpt: string;
  date: string;
  formattedDate: string;
  slug: string;
  link: string;
  thumbnail?: string;
  /** Sharpest suitable rendition of the featured image, for link previews
   *  (detail only). */
  shareImage?: ShareImage;
  readingTime: number;
  /** Series/theme parsed from the "THEME:" label in the excerpt. */
  theme?: string;
  /** Lesson label parsed from the "LESSON:" label in the excerpt. */
  lesson?: string;
  /** Memory verse parsed from the body (detail transform only). */
  memoryVerse?: string;
  /** WordPress post status — "publish" for live manuals, "future" for scheduled. */
  status?: string;
  /**
   * True while WordPress still holds the post as scheduled. WordPress flips
   * `future` → `publish` on its own cron at the scheduled moment, so the status
   * — not a clock comparison here — is the authority on whether a manual has
   * been released: one whose date has passed but that WP has not published yet
   * is still unreadable, and its detail page would 404.
   */
  isScheduled?: boolean;
}
