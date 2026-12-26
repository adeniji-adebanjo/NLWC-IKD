export type ActiveTab = "recurring" | "special" | "annual";
export type ModalMode = "create" | "edit" | null;

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const CATEGORIES = [
  "Worship",
  "Prayer",
  "Study",
  "Special",
  "Conference",
  "Youth",
];

export function formatHour(h: number): string {
  if (h === 0 || h === 24) return "12:00 AM";
  if (h === 12) return "12:00 PM";
  if (h < 12) return `${h}:00 AM`;
  return `${h - 12}:00 PM`;
}

/** Shared look of the labels and inputs in the schedule pop-ups. */
export const LABEL_CLASS =
  "block text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-1.5";
export const FIELD_CLASS =
  "w-full px-3 py-2 border border-gray-200 rounded-sm bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none";
