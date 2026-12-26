"use client";

import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { m as motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  pageDates: { date: string }[];
  pageIndex: number;
  totalPages: number;
  onPageChange: (i: number) => void;
  globalIndices: number[];
  selectedGlobalIndex: number | null;
  onSelectGlobalIndex: (globalIdx: number) => void;
};

// Helper to format tab dates like "Aug 31"
function formatTabDate(dateString: string) {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return dateString;
  }
}

export default function TabPaginator({
  pageDates,
  pageIndex,
  totalPages,
  onPageChange,
  globalIndices,
  selectedGlobalIndex,
  onSelectGlobalIndex,
}: Props) {
  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-6">
        {/* Tab Buttons - Horizontal Scroll on Mobile */}
        <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
          <div className="flex gap-2 min-w-full md:min-w-0 pb-1 md:pb-0">
            {pageDates.map((d, i) => {
              const globalIdx = globalIndices[i];
              const isSelected = selectedGlobalIndex === globalIdx;

              return (
                <button
                  key={d.date + i}
                  onClick={() => onSelectGlobalIndex(globalIdx)}
                  className={cn(
                    "relative isolate h-9 md:h-10 px-4 md:px-5 rounded-full border text-[11px] font-semibold uppercase tracking-[0.15em] tabular-nums lining-nums transition-colors duration-300 flex items-center gap-1.5 md:gap-2 overflow-hidden whitespace-nowrap shrink-0",
                    isSelected
                      ? "border-primary text-white"
                      : "border-ink/15 bg-transparent text-ink/60 hover:border-primary hover:text-primary",
                  )}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeTabBackground"
                      className="absolute inset-0 bg-primary -z-10"
                      transition={{
                        type: "spring",
                        bounce: 0.2,
                        duration: 0.6,
                      }}
                    />
                  )}
                  <Calendar
                    className={cn(
                      "w-3.5 h-3.5 md:w-4 md:h-4",
                      isSelected ? "text-white/70" : "text-ink/35",
                    )}
                  />
                  {formatTabDate(d.date)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pagination Controls - More compact on mobile */}
        <div className="flex items-center gap-2 self-center md:self-auto shrink-0">
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(Math.max(0, pageIndex - 1))}
              disabled={pageIndex === 0}
              className="h-9 w-9 md:h-10 md:w-10 flex items-center justify-center rounded-full border border-ink/15 text-ink/70 disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary hover:text-primary transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
            </button>

            <div className="px-4 md:px-6 flex flex-col items-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink/45 leading-none mb-1">
                Page
              </span>
              <span className="font-display text-lg md:text-xl text-ink leading-none tabular-nums lining-nums">
                {pageIndex + 1} <span className="italic text-primary">/</span>{" "}
                {totalPages}
              </span>
            </div>

            <button
              onClick={() =>
                onPageChange(Math.min(totalPages - 1, pageIndex + 1))
              }
              disabled={pageIndex >= totalPages - 1}
              className="h-9 w-9 md:h-10 md:w-10 flex items-center justify-center rounded-full border border-ink/15 text-ink/70 disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary hover:text-primary transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
