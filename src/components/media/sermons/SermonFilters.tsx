"use client";

import {
  Search,
  Filter,
  SortDesc,
  SortAsc,
  User,
  Music,
  Calendar,
} from "lucide-react";
import { AnimatePresence, m as motion } from "framer-motion";
import {
  FilterDropdown,
  FilterTag,
} from "@/components/media/sermons/FilterControls";
import type React from "react";
import type { SpeakerItem, SeriesItem } from "@/lib/audioSermons";

/** Search box, sort order and the speaker, category and year filters. */
export function SermonFilters({
  search,
  setSearch,
  setShowFilters,
  showFilters,
  activeFilterCount,
  setSortOrder,
  sortOrder,
  selectedSpeaker,
  speakers,
  setSelectedSpeaker,
  filtersLoading,
  selectedSeries,
  series,
  setSelectedSeries,
  selectedYear,
  years,
  setSelectedYear,
  clearAllFilters,
}: {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  setShowFilters: React.Dispatch<React.SetStateAction<boolean>>;
  showFilters: boolean;
  activeFilterCount: number;
  setSortOrder: React.Dispatch<React.SetStateAction<"DESC" | "ASC">>;
  sortOrder: "DESC" | "ASC";
  selectedSpeaker: number | undefined;
  speakers: SpeakerItem[];
  setSelectedSpeaker: React.Dispatch<React.SetStateAction<number | undefined>>;
  filtersLoading: boolean;
  selectedSeries: number | undefined;
  series: SeriesItem[];
  setSelectedSeries: React.Dispatch<React.SetStateAction<number | undefined>>;
  selectedYear: number | undefined;
  years: number[];
  setSelectedYear: React.Dispatch<React.SetStateAction<number | undefined>>;
  clearAllFilters: () => void;
}) {
  return (
    <div className="space-y-4">
      {/* Search + Filter Toggle Row */}
      <div className="flex items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search
            className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40"
            strokeWidth={1.5}
          />
          <input
            type="text"
            aria-label="Search audio messages"
            placeholder="Search messages by title or speaker..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 sm:h-14 pl-8 pr-2 border-0 border-b-2 border-ink/15 bg-transparent focus:outline-none focus:border-primary transition-colors text-ink placeholder:text-ink/40 font-display text-lg sm:text-2xl"
            id="sermon-search"
          />
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`relative h-11 sm:h-12 px-4 sm:px-5 rounded-full border text-xs font-semibold uppercase tracking-[0.15em] transition-colors flex items-center gap-2 shrink-0 ${
            showFilters || activeFilterCount > 0
              ? "bg-ink text-white border-ink"
              : "bg-transparent text-ink/70 border-ink/15 hover:border-ink hover:text-ink"
          }`}
          id="filter-toggle"
        >
          <Filter className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Sort Toggle */}
        <button
          onClick={() => setSortOrder((o) => (o === "DESC" ? "ASC" : "DESC"))}
          className="h-11 sm:h-12 px-4 rounded-full border border-ink/15 text-ink/70 hover:border-ink hover:text-ink transition-colors flex items-center gap-2 shrink-0"
          title={sortOrder === "DESC" ? "Newest first" : "Oldest first"}
          id="sort-toggle"
        >
          {sortOrder === "DESC" ? (
            <SortDesc className="w-4 h-4" />
          ) : (
            <SortAsc className="w-4 h-4" />
          )}
          <span className="hidden sm:inline text-xs font-semibold uppercase tracking-[0.15em]">
            {sortOrder === "DESC" ? "Newest" : "Oldest"}
          </span>
        </button>
      </div>

      {/* Expandable Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 sm:p-5 bg-white rounded-sm border border-ink/10">
              {/* Speaker Filter */}
              <FilterDropdown
                icon={<User className="w-4 h-4" />}
                label="Speaker"
                value={selectedSpeaker}
                options={speakers.map((s) => ({
                  value: s.id,
                  label: s.name,
                  count: s.messageCount,
                }))}
                onChange={(v) => setSelectedSpeaker(v || undefined)}
                isLoading={filtersLoading}
                id="filter-speaker"
              />

              {/* Series/Category Filter */}
              <FilterDropdown
                icon={<Music className="w-4 h-4" />}
                label="Category"
                value={selectedSeries}
                options={series
                  .filter((s) => s.id !== 1) // Exclude demo
                  .map((s) => ({
                    value: s.id,
                    label: s.title,
                    count: s.messageCount,
                  }))}
                onChange={(v) => setSelectedSeries(v || undefined)}
                isLoading={filtersLoading}
                id="filter-category"
              />

              {/* Year Filter */}
              <FilterDropdown
                icon={<Calendar className="w-4 h-4" />}
                label="Year"
                value={selectedYear}
                options={years.map((y) => ({
                  value: y,
                  label: y.toString(),
                  count: 0, // We don't have counts for years easily available
                }))}
                onChange={(v) => setSelectedYear(v || undefined)}
                isLoading={filtersLoading}
                id="filter-year"
                hideCount
              />

              {/* Clear Filters */}
              {activeFilterCount > 0 && (
                <div className="sm:col-span-3 flex justify-end">
                  <button
                    onClick={clearAllFilters}
                    className="text-xs font-semibold uppercase tracking-[0.15em] text-primary hover:text-ink transition-colors"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Filter Tags */}
      {activeFilterCount > 0 && !showFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
            Filtered by:
          </span>
          {selectedSpeaker && (
            <FilterTag
              label={
                speakers.find((s) => s.id === selectedSpeaker)?.name ||
                "Speaker"
              }
              onRemove={() => setSelectedSpeaker(undefined)}
            />
          )}
          {selectedSeries && (
            <FilterTag
              label={
                series.find((s) => s.id === selectedSeries)?.title || "Category"
              }
              onRemove={() => setSelectedSeries(undefined)}
            />
          )}
          {selectedYear && (
            <FilterTag
              label={selectedYear.toString()}
              onRemove={() => setSelectedYear(undefined)}
            />
          )}
        </div>
      )}
    </div>
  );
}
