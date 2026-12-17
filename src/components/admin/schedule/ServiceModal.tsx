"use client";

import React, { useState } from "react";
import {
  Loader2,
  X,
  Save,
  ToggleLeft,
  ToggleRight,
  Image as ImageIcon,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { ModalShell } from "@/components/shared/ModalShell";
import type { RecurringService, SpecialService } from "@/lib/scheduleService";
import {
  CATEGORIES,
  FIELD_CLASS,
  LABEL_CLASS,
  formatHour,
  type ModalMode,
} from "./types";

const DEFAULT_LOCATION = "Church Auditorium, Ikorodu";

/** The fields weekly services and special events have in common. */
export type ServiceFields = Required<
  Pick<
    RecurringService & SpecialService,
    | "label"
    | "startHour"
    | "endHour"
    | "endsNextDay"
    | "description"
    | "imageUrl"
    | "location"
    | "category"
    | "icon"
    | "recurrenceLabel"
    | "active"
  >
>;

export interface ServiceModalCopy {
  /** Follows "Add" / "Edit" in the heading. */
  kind: string;
  nameLabel: string;
  namePlaceholder: string;
  descriptionPlaceholder: string;
  iconPlaceholder: string;
  imagePlaceholder: string;
  recurrenceHint: string;
  recurrencePlaceholder: string;
  /** Label location and category as optional. */
  markOptional?: boolean;
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <span className="ml-1 normal-case tracking-normal font-normal text-gray-400">
      {children}
    </span>
  );
}

/**
 * The form behind RecurringModal and SpecialModal. They supply the wording and
 * the field for when it happens (a weekday or a date).
 *
 * It reads `service` once, so give the modal a `key` per entry.
 */
export function ServiceModal({
  mode,
  service,
  defaults,
  copy,
  headingIcon: HeadingIcon,
  whenField,
  whenError,
  onClose,
  onSubmit,
  saving,
}: {
  mode: ModalMode;
  service: RecurringService | SpecialService | null;
  defaults: { category: string; icon: string };
  copy: ServiceModalCopy;
  headingIcon: LucideIcon;
  whenField: React.ReactNode;
  /** Why the day or date can't be saved yet, if it can't. */
  whenError?: string;
  onClose: () => void;
  /** Called with checked, trimmed values. */
  onSubmit: (fields: ServiceFields) => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<ServiceFields>(() => {
    const s = mode === "edit" ? service : null;
    return {
      label: s?.label ?? "",
      startHour: s?.startHour ?? 9,
      endHour: s?.endHour ?? 12,
      endsNextDay: s?.endsNextDay || false,
      description: s?.description || "",
      imageUrl: s?.imageUrl || "",
      location: s?.location || DEFAULT_LOCATION,
      category: s?.category || defaults.category,
      icon: s?.icon || defaults.icon,
      recurrenceLabel: s?.recurrenceLabel || "",
      active: s?.active ?? true,
    };
  });
  const set = <K extends keyof ServiceFields>(
    field: K,
    value: ServiceFields[K],
  ) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label.trim()) {
      toast.error("Label is required");
      return;
    }
    if (whenError) {
      toast.error(whenError);
      return;
    }
    if (!form.endsNextDay && form.startHour >= form.endHour) {
      toast.error(
        "Start hour must be before end hour (or enable 'Ends next day')",
      );
      return;
    }
    onSubmit({
      ...form,
      label: form.label.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      location: form.location.trim(),
      icon: form.icon.trim(),
      recurrenceLabel: form.recurrenceLabel.trim(),
    });
  };

  if (!mode) return null;

  return (
    <ModalShell onClose={onClose}>
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between z-10 rounded-t-2xl">
        <span
          aria-hidden
          className="absolute left-6 top-0 h-0.5 w-20 bg-primary"
        />
        <h2 className="font-display text-xl sm:text-2xl leading-tight text-gray-900 flex items-center gap-2">
          <HeadingIcon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          {mode === "create" ? "Add" : "Edit"} {copy.kind}
        </h2>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
        {/* Label */}
        <div>
          <label className={LABEL_CLASS}>{copy.nameLabel}</label>
          <input
            type="text"
            value={form.label}
            onChange={(e) => set("label", e.target.value)}
            placeholder={copy.namePlaceholder}
            className={FIELD_CLASS}
            required
          />
        </div>

        {whenField}

        {/* Start/End Hours */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Start Hour</label>
            <select
              value={form.startHour}
              onChange={(e) => set("startHour", Number(e.target.value))}
              className={FIELD_CLASS}
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>
                  {formatHour(i)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>End Hour</label>
            <select
              value={form.endHour}
              onChange={(e) => set("endHour", Number(e.target.value))}
              className={FIELD_CLASS}
            >
              {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Ends Next Day toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => set("endsNextDay", !form.endsNextDay)}
            className="flex items-center gap-2 text-sm text-gray-700 hover:text-primary transition"
          >
            {form.endsNextDay ? (
              <ToggleRight className="w-5 h-5 text-primary" />
            ) : (
              <ToggleLeft className="w-5 h-5 text-gray-400" />
            )}
            Ends next day (overnight event)
          </button>
        </div>

        {/* Description */}
        <div>
          <label className={LABEL_CLASS}>
            Description
            <Hint>(optional)</Hint>
          </label>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder={copy.descriptionPlaceholder}
            rows={2}
            className={`${FIELD_CLASS} resize-none`}
          />
        </div>

        {/* Location */}
        <div>
          <label className={LABEL_CLASS}>
            Location
            {copy.markOptional && <Hint>(optional)</Hint>}
          </label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => set("location", e.target.value)}
            placeholder="e.g. Church Auditorium, Ikorodu"
            className={FIELD_CLASS}
          />
        </div>

        {/* Category + Icon */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>
              Category
              {copy.markOptional && <Hint>(optional)</Hint>}
            </label>
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className={FIELD_CLASS}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>
              Icon
              <Hint>(emoji)</Hint>
            </label>
            <input
              type="text"
              value={form.icon}
              onChange={(e) => set("icon", e.target.value)}
              placeholder={copy.iconPlaceholder}
              className={FIELD_CLASS}
            />
          </div>
        </div>

        {/* Recurrence Label */}
        <div>
          <label className={LABEL_CLASS}>
            Recurrence Label
            <Hint>{copy.recurrenceHint}</Hint>
          </label>
          <input
            type="text"
            value={form.recurrenceLabel}
            onChange={(e) => set("recurrenceLabel", e.target.value)}
            placeholder={copy.recurrencePlaceholder}
            className={FIELD_CLASS}
          />
        </div>

        {/* Image URL */}
        <div>
          <label className={LABEL_CLASS}>
            <span className="flex items-center gap-1">
              <ImageIcon className="w-4 h-4" />
              Image URL
              <Hint>(Cloudinary public ID or URL)</Hint>
            </span>
          </label>
          <input
            type="text"
            value={form.imageUrl}
            onChange={(e) => set("imageUrl", e.target.value)}
            placeholder={copy.imagePlaceholder}
            className={FIELD_CLASS}
          />
        </div>

        {/* Active Toggle */}
        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-sm">
          <span className="text-sm font-medium text-gray-700">
            Active in Schedule
          </span>
          <button
            type="button"
            onClick={() => set("active", !form.active)}
            className="focus:outline-none"
          >
            {form.active ? (
              <ToggleRight className="w-8 h-8 text-green-500" />
            ) : (
              <ToggleLeft className="w-8 h-8 text-gray-400" />
            )}
          </button>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-full border border-gray-300 text-xs font-semibold uppercase tracking-[0.15em] text-gray-700 hover:border-primary hover:text-primary transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 h-10 px-5 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {mode === "create" ? "Create" : "Save"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
