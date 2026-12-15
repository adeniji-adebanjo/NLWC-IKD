"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { m as motion } from "framer-motion";
import {
  Calendar,
  Loader2,
  FileText,
  ChevronDown,
  Search,
  ArrowRight,
} from "lucide-react";
import { getPublishedDevotionals, Devotional } from "@/lib/devotionals";
import { DocumentSnapshot } from "firebase/firestore";
import FeaturedDevotional from "./FeaturedDevotional";

const PAGE_SIZE = 12;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function DevotionalArchiveGrid() {
  const [devotionals, setDevotionals] = useState<Devotional[]>([]);
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Search, Filter & Layout state
  const [searchQuery, setSearchQuery] = useState("");
  const [month, setMonth] = useState<number | "all">("all");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [viewLayout, setViewLayout] = useState<"grid" | "list">("grid");

  const fetchPage = useCallback(
    async (cursor?: DocumentSnapshot) => {
      const filter =
        month === "all" ? undefined : { month: month as number, year };
      const result = await getPublishedDevotionals(
        PAGE_SIZE,
        cursor || undefined,
        filter,
      );
      return result;
    },
    [month, year],
  );

  useEffect(() => {
    setLoading(true);
    fetchPage().then((result) => {
      setDevotionals(result.devotionals);
      setLastDoc(result.lastVisible);
      setHasMore(result.hasMore);
      setLoading(false);
    });
  }, [fetchPage]);

  const loadMore = async () => {
    if (!lastDoc || loadingMore) return;
    setLoadingMore(true);
    const result = await fetchPage(lastDoc);
    setDevotionals((prev) => [...prev, ...result.devotionals]);
    setLastDoc(result.lastVisible);
    setHasMore(result.hasMore);
    setLoadingMore(false);
  };

  // Filtered devotionals based on search query
  const filteredDevotionals = devotionals.filter((d) =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const yearsList = [2024, 2025, 2026];

  const isFiltering = month !== "all" || searchQuery !== "";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Featured Section - Only show when not searching or filtering */}
      {!isFiltering && devotionals.length > 0 && (
        <FeaturedDevotional devotional={devotionals[0]} />
      )}

      {/* Header with Filters and Search */}
      <div className="flex flex-col gap-8 mb-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="relative flex-1 max-w-2xl">
            <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-ink/40" strokeWidth={1.5} />
            </div>
            <input
              type="text"
              aria-label="Search devotionals"
              placeholder="Search devotionals by title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-14 pl-8 pr-2 border-0 border-b-2 border-ink/15 bg-transparent font-display text-xl sm:text-2xl text-ink placeholder:text-ink/40 focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Layout Toggle */}
            <div className="flex items-center p-1 rounded-full border border-ink/15 mr-1">
              <button
                onClick={() => setViewLayout("grid")}
                className={`p-2 rounded-full transition-colors ${
                  viewLayout === "grid"
                    ? "bg-ink text-white"
                    : "text-ink/45 hover:text-ink"
                }`}
                title="Grid View"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                  />
                </svg>
              </button>
              <button
                onClick={() => setViewLayout("list")}
                className={`p-2 rounded-full transition-colors ${
                  viewLayout === "list"
                    ? "bg-ink text-white"
                    : "text-ink/45 hover:text-ink"
                }`}
                title="List View"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-semibold text-ink/45 uppercase tracking-[0.2em]">
                Month
              </label>
              <select
                value={month}
                onChange={(e) =>
                  setMonth(
                    e.target.value === "all" ? "all" : parseInt(e.target.value),
                  )
                }
                className="h-11 px-4 rounded-full border border-ink/15 bg-transparent text-sm text-ink focus:outline-none focus:border-primary hover:border-ink transition-colors cursor-pointer"
              >
                <option value="all">All Months</option>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-[11px] font-semibold text-ink/45 uppercase tracking-[0.2em]">
                Year
              </label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="h-11 px-4 rounded-full border border-ink/15 bg-transparent text-sm text-ink focus:outline-none focus:border-primary hover:border-ink transition-colors cursor-pointer"
              >
                {yearsList.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {(month !== "all" || searchQuery !== "") && (
              <button
                onClick={() => {
                  setMonth("all");
                  setSearchQuery("");
                }}
                className="h-11 px-5 text-xs font-semibold uppercase tracking-[0.15em] text-primary hover:text-ink transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Section Title */}
        <div className="flex items-center gap-4">
          <h3 className="font-display font-medium text-3xl sm:text-4xl text-ink whitespace-nowrap">
            {isFiltering ? "Search Results" : "More Devotionals"}
          </h3>
          <div className="h-px w-full bg-ink/10" />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-6" />
          <p className="font-display italic text-ink/60 text-2xl">
            Gathering devotionals...
          </p>
        </div>
      ) : filteredDevotionals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 px-6 rounded-sm border border-dashed border-ink/15">
          <div className="w-16 h-16 rounded-full border border-ink/10 flex items-center justify-center mb-8">
            <FileText className="w-7 h-7 text-ink/30" strokeWidth={1.5} />
          </div>
          <h3 className="font-display text-3xl text-ink mb-3">
            No devotionals found
          </h3>
          <p className="text-ink/60 text-center max-w-md text-lg">
            {searchQuery
              ? `We couldn't find anything matching "${searchQuery}".`
              : month === "all"
                ? "Our archive is growing. Check back soon for more materials."
                : `We don't have records for ${MONTHS[month as number]} ${year} yet.`}
          </p>
          {(month !== "all" || searchQuery !== "") && (
            <button
              onClick={() => {
                setMonth("all");
                setSearchQuery("");
              }}
              className="mt-8 h-12 px-8 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink active:scale-95 transition-colors"
            >
              Browse All Devotionals
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Main Content Area: Grid or List */}
          <div
            className={
              viewLayout === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                : "flex flex-col border-t border-ink/15"
            }
          >
            {filteredDevotionals
              .slice(!isFiltering ? 1 : 0) // Skip the first one if it's shown as featured
              .map((devotional, index) => (
                <motion.div
                  key={devotional.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Link
                    href={`/devotionals/${devotional.id}`}
                    className={`group relative block overflow-hidden transition-colors ${
                      viewLayout === "grid"
                        ? "h-full rounded-sm border border-ink/10 bg-white p-7 hover:border-ink/30"
                        : "border-b border-ink/10 py-5 sm:py-6 hover:bg-white/60"
                    }`}
                  >
                    <div
                      className={
                        viewLayout === "grid"
                          ? "flex flex-col h-full"
                          : "flex items-center gap-4 sm:gap-8"
                      }
                    >
                      {/* Orange rule along the top on hover */}
                      {viewLayout === "grid" && (
                        <span
                          aria-hidden
                          className="absolute top-0 left-0 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"
                        />
                      )}

                      {/* Calendar leaf: the day, large */}
                      <div
                        aria-hidden
                        className={`flex items-center gap-2 shrink-0 ${
                          viewLayout === "grid"
                            ? "mb-6"
                            : "w-16 sm:w-20 flex-col items-start gap-0"
                        }`}
                      >
                        <span
                          className={`font-display leading-none text-ink tabular-nums lining-nums group-hover:text-primary transition-colors ${
                            viewLayout === "grid"
                              ? "text-6xl"
                              : "text-4xl sm:text-5xl"
                          }`}
                        >
                          {devotional.scheduledDate.toDate().getDate()}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div
                          className={
                            viewLayout === "grid"
                              ? "flex items-center justify-between mb-2"
                              : "flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1"
                          }
                        >
                          <span className="text-[10px] sm:text-[11px] font-semibold text-primary uppercase tracking-[0.2em]">
                            {devotional.scheduledDate
                              .toDate()
                              .toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })}
                          </span>
                        </div>

                        <h3
                          className={`font-display font-medium text-ink group-hover:text-primary transition-colors leading-tight ${
                            viewLayout === "grid"
                              ? "text-2xl mb-4 line-clamp-2"
                              : "text-xl sm:text-2xl mb-1 truncate"
                          }`}
                        >
                          {devotional.title}
                        </h3>

                        <p className="flex items-center gap-2 text-sm text-ink/55">
                          <Calendar
                            className="w-4 h-4 text-primary"
                            strokeWidth={1.5}
                          />
                          {devotional.scheduledDate
                            .toDate()
                            .toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "long",
                              day: "numeric",
                            })}
                        </p>
                      </div>

                      {/* Footer / CTA Action */}
                      {viewLayout === "grid" ? (
                        <div className="mt-auto pt-5 border-t border-dashed border-ink/15 flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-[0.15em] text-ink group-hover:text-primary transition-colors">
                            Read Now
                          </span>
                          <div className="w-10 h-10 rounded-full border border-ink/15 text-ink/60 group-hover:bg-primary group-hover:border-primary group-hover:text-white flex items-center justify-center transition-colors duration-300">
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      ) : (
                        <div className="hidden sm:flex items-center gap-2 ml-auto h-10 px-5 rounded-full border border-ink/15 text-ink group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-colors">
                          <span className="text-xs font-semibold uppercase tracking-[0.15em]">
                            Read
                          </span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
          </div>

          {/* Load More */}
          {hasMore && !searchQuery && (
            <div className="flex justify-center mt-16">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-3 h-12 px-8 rounded-full border border-ink/15 text-ink text-xs font-semibold uppercase tracking-[0.15em] hover:border-ink transition-colors disabled:opacity-60"
              >
                {loadingMore ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
                {loadingMore ? "Loading..." : "View More Materials"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
