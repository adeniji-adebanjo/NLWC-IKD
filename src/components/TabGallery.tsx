"use client";

import React, { useMemo, useState } from "react";
import type { DateColumns } from "@/lib/sheets";
import TabPaginator from "./TabPaginator";
import MasonryGrid from "./MasonryGrid";
import { m as motion, AnimatePresence } from "framer-motion";
import { Calendar } from "lucide-react";

type Props = {
  dates: DateColumns[];
};

// Helper function to format date like "Sunday, 31st August 2025"
function formatDisplayDate(dateString: string) {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
    const day = date.getDate();
    const month = date.toLocaleDateString("en-US", { month: "long" });
    const year = date.getFullYear();

    const suffix =
      day % 10 === 1 && day !== 11
        ? "st"
        : day % 10 === 2 && day !== 12
          ? "nd"
          : day % 10 === 3 && day !== 13
            ? "rd"
            : "th";

    return `${dayName}, ${day}${suffix} ${month} ${year}`;
  } catch {
    return dateString;
  }
}

export default function TabGallery({ dates }: Props) {
  const pageSize = 4;
  const totalPages = Math.ceil(dates.length / pageSize);

  const [pageIndex, setPageIndex] = useState(Math.max(0, totalPages - 1));
  const [selectedDateIdx, setSelectedDateIdx] = useState<number | null>(null);

  const pageDates = useMemo(() => {
    const start = pageIndex * pageSize;
    return dates.slice(start, start + pageSize);
  }, [dates, pageIndex]);

  React.useEffect(() => {
    if (selectedDateIdx === null) {
      setSelectedDateIdx(dates.length - 1);
      setPageIndex(Math.max(0, totalPages - 1));
    } else {
      const selectedOnPage =
        Math.floor(selectedDateIdx / pageSize) === pageIndex;
      if (!selectedOnPage) {
        setPageIndex(Math.floor(selectedDateIdx / pageSize));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dates.length]);

  const selectDateByGlobalIndex = (globalIndex: number) => {
    if (selectedDateIdx === globalIndex) return;
    setSelectedDateIdx(globalIndex);
    setPageIndex(Math.floor(globalIndex / pageSize));
  };

  const globalIndicesForPage = () => {
    const start = pageIndex * pageSize;
    return dates.map((_, i) => i).slice(start, start + pageSize);
  };

  return (
    <div className="relative">
      <div className="sticky top-[72px] sm:top-[80px] z-30 bg-paper/95 backdrop-blur-xl border-b border-ink/10 mb-10 -mx-5 px-5 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 py-3 md:py-5 transition-all duration-500">
        <TabPaginator
          pageDates={pageDates}
          pageIndex={pageIndex}
          totalPages={totalPages}
          onPageChange={setPageIndex}
          globalIndices={globalIndicesForPage()}
          selectedGlobalIndex={selectedDateIdx}
          onSelectGlobalIndex={selectDateByGlobalIndex}
        />
      </div>

      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          {selectedDateIdx !== null ? (
            <motion.div
              key={dates[selectedDateIdx].date}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.5, ease: "circOut" }}
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-ink/10">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full border border-ink/10 flex items-center justify-center text-primary shrink-0">
                    <Calendar className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink/45 mb-1">
                      Collection Date
                    </p>
                    <h3 className="font-display font-medium text-3xl sm:text-4xl leading-tight text-ink">
                      {formatDisplayDate(dates[selectedDateIdx].date)}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[11px] font-semibold text-ink/55 uppercase tracking-[0.2em]">
                  <span aria-hidden className="h-px w-8 bg-primary" />
                  {dates[selectedDateIdx].images.length} Images Captured
                </div>
              </div>

              <MasonryGrid images={dates[selectedDateIdx].images} />
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-ink/45">
              <Calendar
                className="w-10 h-10 mb-4 opacity-40"
                strokeWidth={1.25}
              />
              <p className="font-display italic text-xl">
                Select a date to view memories
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
