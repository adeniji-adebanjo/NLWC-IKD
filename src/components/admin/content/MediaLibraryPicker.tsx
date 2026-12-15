"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { ImageIcon, Loader2, Check, X, RefreshCw } from "lucide-react";
import { ModalShell } from "@/components/shared/ModalShell";
import { SearchInput } from "@/components/shared/SearchInput";
import { authFetch } from "@/lib/authClient";

export interface MediaLibraryItem {
  id: number;
  /** Full-size URL — stored on the sermon. */
  url: string;
  /** Smaller rendition used in this grid. */
  thumbnailUrl: string;
  title: string;
  alt: string;
  date: string;
  width: number | null;
  height: number | null;
}

/**
 * Browse the WordPress Media Library and pick an existing image, instead of
 * re-uploading one that is already there. Reads /api/wp/media (admin-only).
 */
export function MediaLibraryPicker({
  onSelect,
  onClose,
}: {
  onSelect: (item: MediaLibraryItem) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selected, setSelected] = useState<MediaLibraryItem | null>(null);
  // Portalled to <body>: the picker can open from inside the edit modal, whose
  // animated panel would otherwise become the containing block for this fixed
  // overlay (and clip it with overflow-hidden).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Debounce the search box; a new query also resets to page 1.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  /** `refresh` bypasses the route's short cache — the Refresh button only. */
  const load = useCallback(
    async (refresh = false) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(page),
          per_page: "24",
        });
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (refresh) params.set("refresh", "1");
        const res = await authFetch(`/api/wp/media?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not load the media library.");
          setItems([]);
          return;
        }
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
      } catch {
        setError("Network error. Please try again.");
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [page, debouncedSearch],
  );

  useEffect(() => {
    load();
  }, [load]);

  const confirm = () => {
    if (!selected) {
      toast.error("Pick an image first");
      return;
    }
    onSelect(selected);
    onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <ModalShell onClose={onClose} className="max-w-3xl">
      <div className="sticky top-0 bg-white border-b border-gray-100 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between z-10">
        <span
          aria-hidden
          className="absolute left-0 top-0 h-0.5 w-20 bg-primary"
        />
        <h2 className="font-display text-xl sm:text-2xl text-gray-900 flex items-center gap-2">
          <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Media Library
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => load(true)}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-primary hover:text-primary transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-3 border-b border-gray-100">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search images by name…"
          className="h-11 pl-11 pr-4 rounded-sm border-gray-200 bg-gray-50 focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <div className="p-4 sm:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin mb-3" />
            <p className="font-display text-lg italic text-gray-500">
              Loading images…
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm text-red-500 font-medium">{error}</p>
            <button
              type="button"
              onClick={() => load(true)}
              className="mt-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary hover:underline cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <ImageIcon
              className="w-10 h-10 mb-4 opacity-40"
              strokeWidth={1.25}
            />
            <p className="font-display text-xl text-gray-700">
              {debouncedSearch
                ? `No images match “${debouncedSearch}”`
                : "No images in the library yet"}
            </p>
            {debouncedSearch && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary hover:underline cursor-pointer"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {items.map((item) => {
              const isSelected = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  onDoubleClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className={`group relative aspect-square rounded-sm overflow-hidden border-2 transition-all cursor-pointer ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-gray-200 hover:border-primary/40"
                  }`}
                  title={item.title}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary
                      library URLs; a 200px grid cell isn't worth a loader entry. */}
                  <img
                    src={item.thumbnailUrl}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-2 py-1.5 text-[10px] text-white text-left truncate opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {totalPages > 1 && !loading && !error && (
          <div className="flex items-center justify-center gap-2 mt-5 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="h-9 px-4 rounded-full border border-gray-300 text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-700 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Prev
            </button>
            <span className="font-display text-lg text-gray-900 tabular-nums lining-nums px-3">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="h-9 px-4 rounded-full border border-gray-300 text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-700 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-gray-100 bg-gray-50">
        <p className="text-xs text-gray-500 truncate">
          {selected
            ? `Selected: ${selected.title}`
            : "Tap an image to select it"}
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-full border border-gray-300 text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-700 hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!selected}
            className="h-10 px-6 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Use this image
          </button>
        </div>
      </div>
    </ModalShell>,
    document.body,
  );
}
