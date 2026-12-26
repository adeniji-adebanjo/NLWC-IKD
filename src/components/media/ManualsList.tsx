"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { storeListUrl } from "@/components/shared/BackToListLink";
import { AnimatePresence, m as motion } from "framer-motion";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BookMarked,
  Filter,
  X,
  Layers,
  LayoutGrid,
} from "lucide-react";
import { useManuals } from "@/hooks/useWordPress";
import { useQuery } from "@tanstack/react-query";
import ManualCard from "./ManualCard";
import FeaturedManual from "./FeaturedManual";
import type { SundaySchoolManual } from "@/lib/wordpress";

interface ManualsListProps {
  initialPage?: number;
  perPage?: number;
}

// Fetch unique themes from the API
async function fetchThemes(): Promise<string[]> {
  try {
    const res = await fetch("/api/manuals/themes");
    if (!res.ok) return [];
    const json = await res.json();
    return json.themes || [];
  } catch {
    return [];
  }
}

export default function ManualsList({
  initialPage = 1,
  perPage = 9,
}: ManualsListProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlPage = searchParams.get("page");
  const parsedPage = urlPage ? parseInt(urlPage, 10) : initialPage;
  const initialSearch = searchParams.get("q") || "";
  const initialSeries = searchParams.get("series") || "";

  const [page, setPage] = useState(
    !isNaN(parsedPage) && parsedPage > 0 ? parsedPage : initialPage,
  );
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [selectedSeries, setSelectedSeries] = useState(initialSeries);
  const [showFilters, setShowFilters] = useState(!!initialSeries);
  // "grid" = flat cards (default); "grouped" = lessons bucketed under themes.
  const [viewMode, setViewMode] = useState<"grouped" | "grid">("grid");

  // Track previous values to detect real user-driven changes (not initial mount)
  const prevDebouncedSearch = useRef(debouncedSearch);
  const prevSelectedSeries = useRef(selectedSeries);
  const hasMounted = useRef(false);

  // Fetch available themes/series
  const { data: themes = [] } = useQuery({
    queryKey: ["manual-themes"],
    queryFn: fetchThemes,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page when search actually changes (not on mount)
  useEffect(() => {
    if (prevDebouncedSearch.current !== debouncedSearch) {
      // Only reset page if this is a real change, not initial mount
      if (hasMounted.current) {
        setPage(1);
      }
      prevDebouncedSearch.current = debouncedSearch;
    }
  }, [debouncedSearch]);

  // Reset page when series filter actually changes (not on mount)
  useEffect(() => {
    if (prevSelectedSeries.current !== selectedSeries) {
      if (hasMounted.current) {
        setPage(1);
      }
      prevSelectedSeries.current = selectedSeries;
    }
  }, [selectedSeries]);

  // Sync to URL & store for back-button navigation
  useEffect(() => {
    const params = new URLSearchParams();

    if (page > 1) {
      params.set("page", page.toString());
    }
    if (debouncedSearch) {
      params.set("q", debouncedSearch);
    }
    if (selectedSeries) {
      params.set("series", selectedSeries);
    }

    const query = params.toString();
    const targetPath = query ? `${pathname}?${query}` : pathname;

    // Always store for back navigation from detail pages
    storeListUrl("manuals", targetPath);

    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    const currentUrlPage = searchParams.get("page") || "";
    const currentUrlQ = searchParams.get("q") || "";
    const currentUrlSeries = searchParams.get("series") || "";
    const newUrlPage = params.get("page") || "";
    const newUrlQ = params.get("q") || "";
    const newUrlSeries = params.get("series") || "";

    if (
      currentUrlPage !== newUrlPage ||
      currentUrlQ !== newUrlQ ||
      currentUrlSeries !== newUrlSeries
    ) {
      router.push(targetPath, { scroll: false });
    }
  }, [page, debouncedSearch, selectedSeries, pathname, router, searchParams]);

  // Combine search and series for the API query
  const combinedSearch = [debouncedSearch, selectedSeries]
    .filter(Boolean)
    .join(" ");

  const { data, isLoading, isError, error } = useManuals(
    page,
    perPage,
    combinedSearch || undefined,
  );

  const manuals = data?.data || [];
  const pagination = data?.pagination;

  // Feature the most-recent manual as a hero card, but only on the unfiltered
  // first page (mirrors the devotionals "Latest" treatment). When filtering or
  // paging, every result stays an equal grid card.
  //
  // A scheduled manual can never be the hero — "This Week's Lesson" has to be
  // something a visitor can actually open — so the hero takes the newest
  // PUBLISHED manual and anything still scheduled stays in the grid, where it
  // renders greyed out and unclickable.
  const isFiltering = !!debouncedSearch || !!selectedSeries;
  const featuredManual =
    !isFiltering && page === 1
      ? manuals.find((m) => !m.isScheduled) || null
      : null;
  const gridManuals = featuredManual
    ? manuals.filter((m) => m.id !== featuredManual.id)
    : manuals;

  // Group the grid manuals by their parsed theme so lessons in the same series
  // sit together under one heading. Order follows first appearance (newest
  // theme first, since manuals arrive date-desc). Manuals with no parsed theme
  // fall into a trailing "More Manuals" group.
  const themeGroups = useMemo(() => {
    const groups: { theme: string; items: SundaySchoolManual[] }[] = [];
    const indexByTheme = new Map<string, number>();
    for (const manual of gridManuals) {
      const key = manual.theme?.trim() || "More Manuals";
      let gi = indexByTheme.get(key);
      if (gi === undefined) {
        gi = groups.length;
        indexByTheme.set(key, gi);
        groups.push({ theme: key, items: [] });
      }
      groups[gi].items.push(manual);
    }
    return groups;
  }, [gridManuals]);

  // Shorten long theme names for pills
  function shortenTheme(theme: string): string {
    if (theme.length <= 35) return theme;
    // Try to find a natural break point
    const semicolonIdx = theme.indexOf(";");
    if (semicolonIdx > 0 && semicolonIdx <= 40) {
      return theme.slice(0, semicolonIdx).trim();
    }
    return theme.slice(0, 35).replace(/\s+\S*$/, "") + "…";
  }

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <div className="relative">
        <Search
          className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40"
          strokeWidth={1.5}
        />
        <input
          type="text"
          aria-label="Search manuals"
          placeholder="Search manuals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-12 sm:h-14 pl-8 pr-14 border-0 border-b-2 border-ink/15 bg-transparent focus:outline-none focus:border-primary transition-colors text-ink placeholder:text-ink/40 font-display text-lg sm:text-2xl"
        />
        {/* Filter toggle button */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full border transition-colors ${
            showFilters || selectedSeries
              ? "bg-ink text-white border-ink"
              : "border-ink/15 text-ink/60 hover:border-ink hover:text-ink"
          }`}
          title="Filter by series"
          aria-label="Toggle series filter"
        >
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {/* Series Filter Pills */}
      <AnimatePresence>
        {showFilters && themes.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="p-4 sm:p-5 bg-white rounded-sm border border-ink/10">
              <div className="flex items-center gap-3 mb-4">
                <span aria-hidden className="h-px w-8 bg-primary" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55">
                  Filter by Series
                </span>
                {selectedSeries && (
                  <button
                    onClick={() => setSelectedSeries("")}
                    className="ml-auto flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary hover:text-ink transition-colors"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {themes.map((theme) => {
                  const isSelected = selectedSeries === theme;
                  return (
                    <button
                      key={theme}
                      onClick={() => setSelectedSeries(isSelected ? "" : theme)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                        isSelected
                          ? "bg-ink text-white border-ink"
                          : "bg-transparent text-ink/65 border-ink/15 hover:border-ink hover:text-ink"
                      }`}
                      title={theme}
                    >
                      {shortenTheme(theme)}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Filter Badge */}
      {selectedSeries && !showFilters && (
        <div>
          <div className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-full border border-primary/40 text-xs font-semibold text-primary">
            <BookMarked className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="font-medium">{shortenTheme(selectedSeries)}</span>
            <button
              onClick={() => setSelectedSeries("")}
              className="ml-1 w-5 h-5 flex items-center justify-center rounded-full hover:bg-primary hover:text-white transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="font-display italic text-ink/60 text-xl">
            Loading manuals...
          </p>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4">
          <div className="w-16 h-16 rounded-full border border-red-300 flex items-center justify-center mb-6">
            <BookMarked className="w-7 h-7 text-red-500" strokeWidth={1.5} />
          </div>
          <h3 className="font-display text-3xl text-ink mb-2">
            Failed to load manuals
          </h3>
          <p className="text-ink/55 max-w-xs">
            {error instanceof Error ? error.message : "Please try again later."}
          </p>
        </div>
      )}

      {/* Featured "This Week's Lesson" hero (unfiltered first page only) */}
      {!isLoading && !isError && featuredManual && (
        <FeaturedManual manual={featuredManual} />
      )}

      {/* View toggle: grouped by theme vs. flat cards */}
      {!isLoading && !isError && manuals.length > 0 && (
        <div className="flex items-center justify-end">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-full border border-ink/15"
            role="tablist"
            aria-label="Manuals view"
          >
            <button
              role="tab"
              aria-selected={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                viewMode === "grid"
                  ? "bg-ink text-white"
                  : "text-ink/55 hover:text-ink"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              All Lessons
            </button>
            <button
              role="tab"
              aria-selected={viewMode === "grouped"}
              onClick={() => setViewMode("grouped")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                viewMode === "grouped"
                  ? "bg-ink text-white"
                  : "text-ink/55 hover:text-ink"
              }`}
            >
              <Layers className="w-4 h-4" />
              By Theme
            </button>
          </div>
        </div>
      )}

      {/* Grouped-by-theme view */}
      {!isLoading &&
        !isError &&
        manuals.length > 0 &&
        viewMode === "grouped" && (
          <div className="space-y-12">
            {themeGroups.map((group) => (
              <section key={group.theme} className="space-y-5">
                {/* Theme heading — only meaningful when it labels the lessons
                  below (skipped for the catch-all "More Manuals" bucket when
                  it's the only group). */}
                {!(
                  group.theme === "More Manuals" && themeGroups.length === 1
                ) && (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="min-w-0">
                        <h2
                          className="font-display font-medium text-2xl sm:text-3xl text-ink truncate"
                          title={group.theme}
                        >
                          {group.theme}
                        </h2>
                        <p className="mt-1 text-[11px] text-primary font-semibold uppercase tracking-[0.2em]">
                          {group.items.length}{" "}
                          {group.items.length === 1 ? "lesson" : "lessons"}
                        </p>
                      </div>
                    </div>
                    <div className="h-px flex-1 bg-ink/10" />
                  </div>
                )}

                <AnimatePresence mode="wait">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                    {group.items.map((manual) => (
                      <ManualCard
                        key={manual.id}
                        manual={manual}
                        searchQuery={debouncedSearch}
                      />
                    ))}
                  </div>
                </AnimatePresence>
              </section>
            ))}
          </div>
        )}

      {/* Flat cards view */}
      {!isLoading && !isError && manuals.length > 0 && viewMode === "grid" && (
        <AnimatePresence mode="wait">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {gridManuals.map((manual) => (
              <ManualCard
                key={manual.id}
                manual={manual}
                searchQuery={debouncedSearch}
              />
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Empty State */}
      {!isLoading && !isError && manuals.length === 0 && (
        <div className="py-20 text-center">
          <div className="w-16 h-16 rounded-full border border-ink/10 flex items-center justify-center mx-auto mb-6">
            <BookMarked className="w-7 h-7 text-ink/30" strokeWidth={1.5} />
          </div>
          <h3 className="font-display text-3xl text-ink mb-2">
            No manuals found
          </h3>
          <p className="text-ink/55">
            {debouncedSearch || selectedSeries
              ? `No results for ${[debouncedSearch && `"${debouncedSearch}"`, selectedSeries && `series "${shortenTheme(selectedSeries)}"`].filter(Boolean).join(" in ")}`
              : "Check back later for new content."}
          </p>
          {(debouncedSearch || selectedSeries) && (
            <button
              onClick={() => {
                setSearch("");
                setSelectedSeries("");
              }}
              className="mt-6 px-6 py-3 rounded-full border border-ink/15 text-xs font-semibold uppercase tracking-[0.15em] text-ink hover:border-primary hover:text-primary transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col items-center justify-center gap-6 pt-12">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-ink/15 text-ink/70 hover:border-ink hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="flex items-center gap-1 sm:gap-2 px-2">
              {Array.from(
                { length: Math.min(pagination.totalPages, 5) },
                (_, i) => {
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      aria-current={page === pageNum ? "page" : undefined}
                      className={`w-9 h-10 sm:w-11 sm:h-11 font-display text-xl sm:text-2xl tabular-nums lining-nums border-b-2 transition-colors ${
                        page === pageNum
                          ? "border-primary text-primary italic"
                          : "border-transparent text-ink/55 hover:text-ink"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                },
              )}
            </div>

            <button
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
              disabled={page === pagination.totalPages}
              className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-ink/15 text-ink/70 hover:border-ink hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Total Count */}
      {pagination && (
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
          Showing {manuals.length} of {pagination.total} manuals
        </p>
      )}
    </div>
  );
}
