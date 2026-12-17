import type { ComponentProps } from "react";
import type {
  MinisterField,
  SeriesField,
  TranscriptCategoryField,
} from "./fields";
import type { TABS } from "./types";

// What the content page hands to its forms: the lists behind each select, and
// the tab being worked on.

export type ContentTab = (typeof TABS)[number];
export type MinisterProps = Pick<
  ComponentProps<typeof MinisterField>,
  "speakers" | "loading" | "onAdd"
>;
export type SeriesProps = Pick<
  ComponentProps<typeof SeriesField>,
  "series" | "loading" | "onAdd"
>;
export type CategoryProps = Pick<
  ComponentProps<typeof TranscriptCategoryField>,
  "categories" | "loading" | "onAdd"
>;
