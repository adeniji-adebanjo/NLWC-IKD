"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type React from "react";

/** Page numbers under the list of messages. */
export function SermonPagination({
  setPage,
  page,
  pagination,
}: {
  setPage: React.Dispatch<React.SetStateAction<number>>;
  page: number;
  pagination: {
    totalPages: number;
    total: number;
  };
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 pt-8">
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-ink/15 text-ink/70 hover:border-ink hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Previous Page"
          id="pagination-prev"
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
          onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
          disabled={page === pagination.totalPages}
          className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-ink/15 text-ink/70 hover:border-ink hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Next Page"
          id="pagination-next"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
        Page {page} of {pagination.totalPages} •{" "}
        {pagination.total.toLocaleString()} messages
      </p>
    </div>
  );
}
