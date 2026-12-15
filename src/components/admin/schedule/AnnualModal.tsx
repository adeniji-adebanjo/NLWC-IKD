"use client";

import React, { useState } from "react";
import {
  Link2,
  Loader2,
  Save,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ModalShell } from "@/components/shared/ModalShell";
import {
  ThumbnailField,
  useThumbnailUpload,
} from "@/components/admin/content/ThumbnailField";
import type { AnnualMeeting } from "@/lib/scheduleService";

export type AnnualDraft = Partial<AnnualMeeting> & { type: "annual" };

const inputClass =
  "w-full px-3 py-2 border border-gray-200 rounded-sm bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none";

/** Create / edit an annual meeting (home page "Our Gatherings" cards). */
export function AnnualModal({
  mode,
  meeting,
  nextOrder,
  onClose,
  onSave,
  saving,
}: {
  mode: "create" | "edit";
  meeting: AnnualMeeting | null;
  /** Order for a new meeting (after the existing ones). */
  nextOrder: number;
  onClose: () => void;
  onSave: (data: AnnualDraft) => void;
  saving: boolean;
}) {
  const editing = mode === "edit" && meeting;
  const [name, setName] = useState(editing ? meeting.name : "");
  const [period, setPeriod] = useState(editing ? meeting.period : "");
  const [description, setDescription] = useState(
    editing ? meeting.description || "" : "",
  );
  const [imageUrl, setImageUrl] = useState(
    editing ? meeting.imageUrl || "" : "",
  );
  const [order, setOrder] = useState(editing ? meeting.order : nextOrder);
  const [active, setActive] = useState(editing ? meeting.active : true);
  // Upload to (or pick from) the WordPress media library; either way the
  // image's public URL lands in imageUrl, which is what's saved.
  const image = useThumbnailUpload(
    (url) => setImageUrl(url ?? ""),
    editing ? meeting.imageUrl || null : null,
  );
  const [showLink, setShowLink] = useState(false);

  const trimmedImage = imageUrl.trim();
  const imageValid = !trimmedImage || /^https?:\/\//i.test(trimmedImage);

  /** A pasted link becomes the previewed image once it looks like a URL. */
  const applyLink = () => {
    if (trimmedImage && imageValid) image.reset(trimmedImage);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return void toast.error("Name is required");
    if (!period.trim()) return void toast.error("When it holds is required");
    if (image.state.uploading) {
      return void toast.error("Please wait for the image to finish uploading");
    }
    if (!imageValid) {
      return void toast.error(
        "Image must be a full link starting with https://",
      );
    }
    onSave({
      type: "annual",
      id: meeting?.id,
      name: name.trim(),
      period: period.trim(),
      description: description.trim(),
      imageUrl: trimmedImage,
      order,
      active,
    });
  };

  return (
    <ModalShell onClose={onClose}>
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between z-10 rounded-t-2xl">
        <span
          aria-hidden
          className="absolute left-6 top-0 h-0.5 w-20 bg-primary"
        />
        <h2 className="font-display text-xl sm:text-2xl leading-tight text-gray-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          {mode === "create" ? "Add Annual Meeting" : "Edit Annual Meeting"}
        </h2>
        <button
          onClick={onClose}
          aria-label="Close"
          className="p-1.5 rounded-full hover:bg-gray-100 transition cursor-pointer"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-1.5">
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Family Life Festival"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-1.5">
            When it holds
          </label>
          <input
            type="text"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="e.g. Sundays in September"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-1.5">
            Description{" "}
            <span className="normal-case tracking-normal font-normal text-gray-400">
              (optional)
            </span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="One or two sentences for the home page card"
            rows={2}
            className={`${inputClass} resize-none`}
          />
        </div>

        <div>
          <ThumbnailField upload={image} compact label="Image" />
          <p className="font-display italic text-sm text-gray-500 mt-1.5">
            New uploads go to the WordPress media library.
          </p>
          {showLink ? (
            <div className="mt-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                onBlur={applyLink}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyLink();
                  }
                }}
                placeholder="https://…"
                aria-label="Image link"
                className={inputClass}
              />
              {!imageValid && (
                <p className="text-xs text-red-500 mt-1">
                  Use a full link starting with https://
                </p>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowLink(true)}
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary hover:underline cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              Or paste an image link
            </button>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 mb-1.5">
            Position{" "}
            <span className="normal-case tracking-normal font-normal text-gray-400">
              (lower shows first)
            </span>
          </label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
            className={inputClass}
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-sm">
          <span className="text-sm font-medium text-gray-700">
            Show on the home page
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label="Show on the home page"
            onClick={() => setActive(!active)}
            className="focus:outline-none"
          >
            {active ? (
              <ToggleRight className="w-8 h-8 text-green-500" />
            ) : (
              <ToggleLeft className="w-8 h-8 text-gray-400" />
            )}
          </button>
        </div>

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
            disabled={saving || image.state.uploading}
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
