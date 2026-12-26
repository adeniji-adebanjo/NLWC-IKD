"use client";

import React, { useState, useRef, useEffect } from "react";
import { storeListUrl } from "@/components/shared/BackToListLink";
import { AnimatePresence, m as motion } from "framer-motion";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  RefreshCw,
} from "lucide-react";
import { useTranscripts } from "@/hooks/useWordPress";
import TranscriptCard from "./TranscriptCard";
import { TRANSCRIPT_CATEGORIES } from "@/lib/wordpress";

interface TranscriptsListProps {
  initialPage?: number;
  perPage?: number;
}

export default function TranscriptsList({
  initialPage = 1,
  perPage = 9,
}: TranscriptsListProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlPage = searchParams.get("page");
  const urlCategory = searchParams.get("category") || "";
  const parsedPage = urlPage ? parseInt(urlPage, 10) : initialPage;
  const initialSearch = searchParams.get("q") || "";

  const [page, setPage] = useState(
    !isNaN(parsedPage) && parsedPage > 0 ? parsedPage : initialPage,
  );
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>(urlCategory);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter tabs: start from the built-in five so they render immediately, then
  // swap in the live list so categories added from the admin get a tab too.
  const [categoryEntries, setCategoryEntries] = useState<
    [string, { name: string }][]
  >(() =>
    Object.entries(TRANSCRIPT_CATEGORIES).map(([id, c]) => [
      id,
      { name: c.name },
    ]),
  );
  useEffect(() => {
    let cancelled = false;
    fetch("/api/wp/transcript-categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { categories?: { id: number; name: string }[] } | null) => {
        if (cancelled || !data?.categories?.length) return;
        setCategoryEntries(
          data.categories.map((c) => [String(c.id), { name: c.name }]),
        );
      })
      .catch(() => {
        // Keep the built-in tabs.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Track previous values to detect real user-driven changes (not initial mount)
  const prevDebouncedSearch = useRef(debouncedSearch);
  const prevSelectedCategory = useRef(selectedCategory);
  const hasMounted = useRef(false);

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
      if (hasMounted.current) {
        setPage(1);
      }
      prevDebouncedSearch.current = debouncedSearch;
    }
  }, [debouncedSearch]);

  // Reset page when category filter actually changes (not on mount)
  useEffect(() => {
    if (prevSelectedCategory.current !== selectedCategory) {
      if (hasMounted.current) {
        setPage(1);
      }
      prevSelectedCategory.current = selectedCategory;
    }
  }, [selectedCategory]);

  // Sync to URL & store for back-button navigation
  useEffect(() => {
    const params = new URLSearchParams();

    if (page > 1) {
      params.set("page", page.toString());
    }
    if (debouncedSearch) {
      params.set("q", debouncedSearch);
    }
    if (selectedCategory) {
      params.set("category", selectedCategory);
    }

    const query = params.toString();
    const targetPath = query ? `${pathname}?${query}` : pathname;

    // Always store for back navigation from detail pages
    storeListUrl("transcripts", targetPath);

    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    const currentUrlPage = searchParams.get("page") || "";
    const currentUrlQ = searchParams.get("q") || "";
    const currentUrlCategory = searchParams.get("category") || "";
    const newUrlPage = params.get("page") || "";
    const newUrlQ = params.get("q") || "";
    const newUrlCategory = params.get("category") || "";

    if (
      currentUrlPage !== newUrlPage ||
      currentUrlQ !== newUrlQ ||
      currentUrlCategory !== newUrlCategory
    ) {
      router.push(targetPath, { scroll: false });
    }
  }, [page, debouncedSearch, selectedCategory, pathname, router, searchParams]);

  const categoryParam = selectedCategory
    ? isNaN(Number(selectedCategory))
      ? (selectedCategory as unknown as number)
      : parseInt(selectedCategory, 10)
    : undefined;

  const { data, isLoading, isError, error } = useTranscripts(
    page,
    perPage,
    debouncedSearch || undefined,
    categoryParam,
  );

  // Handle manual refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      // Trigger client-side cache invalidation
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
      });
      if (debouncedSearch) params.append("search", debouncedSearch);
      if (selectedCategory) params.append("category", selectedCategory);

      await fetch(`/api/transcripts?${params.toString()}`, {
        cache: "no-cache",
      });

      // Refetch data
      window.location.href =
        pathname +
        (searchParams.toString() ? `?${searchParams.toString()}` : "");
    } catch (err) {
      console.error("Refresh failed:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const transcripts = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="w-full">
      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Search Bar and Controls */}
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative w-full">
            <Search
              className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40"
              strokeWidth={1.5}
            />
            <input
              type="text"
              aria-label="Search transcripts"
              placeholder="Search transcripts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-12 sm:h-14 pl-8 pr-2 border-0 border-b-2 border-ink/15 bg-transparent focus:outline-none focus:border-primary transition-colors text-ink placeholder:text-ink/40 font-display text-lg sm:text-2xl"
            />
          </div>

          {/* Category Filter and Refresh */}
          <div className="space-y-3">
            {/* Category Tabs - Horizontal Scrollable on Mobile, Grid on Desktop */}
            <div className="w-full">
              {/* Mobile: Horizontal Scrollable */}
              <div className="lg:hidden overflow-x-auto -mx-2 px-2">
                <div className="flex gap-2 pb-2">
                  <button
                    onClick={() => setSelectedCategory("")}
                    className={`px-4 py-2 rounded-full border text-xs font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 ${
                      !selectedCategory
                        ? "bg-ink text-white border-ink"
                        : "border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
                    }`}
                  >
                    All Transcripts
                  </button>
                  {categoryEntries.map(([catId, category]) => (
                    <motion.button
                      key={catId}
                      onClick={() => {
                        setSelectedCategory(
                          catId === selectedCategory ? "" : catId,
                        );
                        setPage(1);
                      }}
                      className={`px-4 py-2 rounded-full border text-xs font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 ${
                        String(catId) === selectedCategory
                          ? "bg-ink text-white border-ink"
                          : "border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {category.name}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Desktop: Full-Width Grid */}
              <div className="hidden lg:flex gap-2 flex-wrap items-center">
                <button
                  onClick={() => setSelectedCategory("")}
                  className={`px-4 py-2 rounded-full border text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                    !selectedCategory
                      ? "bg-ink text-white border-ink"
                      : "border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
                  }`}
                >
                  All Transcripts
                </button>
                {categoryEntries.map(([catId, category]) => (
                  <motion.button
                    key={catId}
                    onClick={() => {
                      setSelectedCategory(
                        catId === selectedCategory ? "" : catId,
                      );
                      setPage(1);
                    }}
                    className={`px-4 py-2 rounded-full border text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                      String(catId) === selectedCategory
                        ? "bg-ink text-white border-ink"
                        : "border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {category.name}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Refresh Button - Full Width */}
            <div className="flex justify-start lg:justify-end">
              <motion.button
                onClick={handleRefresh}
                disabled={isRefreshing || isLoading}
                className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/50 hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Refresh content from WordPress"
              >
                <motion.div
                  animate={isRefreshing ? { rotate: 360 } : { rotate: 0 }}
                  transition={{
                    duration: 1,
                    repeat: isRefreshing ? Infinity : 0,
                    ease: "linear",
                  }}
                >
                  <RefreshCw className="w-4 h-4" />
                </motion.div>
                {isRefreshing ? "Refreshing..." : "Refresh"}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="font-display italic text-ink/60 text-xl">
              Loading transcripts...
            </p>
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 rounded-full border border-red-300 flex items-center justify-center mb-6">
              <BookOpen className="w-7 h-7 text-red-500" strokeWidth={1.5} />
            </div>
            <h3 className="font-display text-3xl text-ink mb-2">
              Failed to load transcripts
            </h3>
            <p className="text-ink/60 max-w-xs">
              {error instanceof Error
                ? error.message
                : "Please try again later."}
            </p>
          </div>
        )}

        {/* Transcripts Grid */}
        {!isLoading && !isError && (
          <AnimatePresence mode="wait">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {transcripts.map((transcript) => (
                <TranscriptCard
                  key={transcript.id}
                  transcript={transcript}
                  searchQuery={debouncedSearch}
                />
              ))}

              {transcripts.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <div className="w-16 h-16 rounded-full border border-ink/10 flex items-center justify-center mx-auto mb-6">
                    <BookOpen
                      className="w-7 h-7 text-ink/30"
                      strokeWidth={1.5}
                    />
                  </div>
                  <h3 className="font-display text-3xl text-ink mb-2">
                    No transcripts found
                  </h3>
                  <p className="text-ink/60">
                    {debouncedSearch
                      ? `No results for "${debouncedSearch}"`
                      : "Check back later for new content."}
                  </p>
                  {debouncedSearch && (
                    <button
                      onClick={() => setSearch("")}
                      className="mt-6 px-6 py-3 rounded-full border border-ink/15 text-xs font-semibold uppercase tracking-[0.15em] text-ink hover:border-primary hover:text-primary transition-colors"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              )}
            </div>
          </AnimatePresence>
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

              <div className="flex items-center gap-1.5 sm:gap-2">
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
            Showing {transcripts.length} of {pagination.total} transcripts
          </p>
        )}
      </div>
    </div>
  );
}
