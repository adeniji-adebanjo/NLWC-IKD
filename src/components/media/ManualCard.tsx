"use client";

import React, { useState, useCallback } from "react";
import { m as motion } from "framer-motion";
import {
  Calendar,
  ChevronRight,
  Clock,
  Share2,
  Check,
  Lock,
} from "lucide-react";
import type { SundaySchoolManual } from "@/lib/wordpress";
import Link from "next/link";
import Image from "next/image";
import ManualThumbnail from "./ManualThumbnail";
import { escapeHtml, highlightSearchInText } from "@/utils/highlightSearch";

interface ManualCardProps {
  manual: SundaySchoolManual;
  searchQuery?: string;
}

export default function ManualCard({
  manual,
  searchQuery = "",
}: ManualCardProps) {
  const [copied, setCopied] = useState(false);

  // A scheduled manual is a preview of what's coming: it renders greyed out and
  // is not a link, because WordPress won't serve the post until its release
  // date — its detail page would 404. WP flips the status itself on the day, so
  // the card unlocks on its own once the listing refetches (60s cache window).
  const isScheduled = !!manual.isScheduled;

  const handleShare = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const url = `${window.location.origin}/manuals/${manual.slug}`;
      const title = manual.title.replace(/<[^>]*>/g, "");

      if (navigator.share) {
        navigator.share({ title, url }).catch(() => {});
      } else {
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    },
    [manual],
  );
  // Highlight title if there's a search query
  const highlightedTitle = searchQuery
    ? highlightSearchInText(manual.title, searchQuery)
    : escapeHtml(manual.title);

  // Highlight excerpt if there's a search query
  const excerptText =
    manual.excerpt || "Access the Sunday School manual for this lesson...";
  const highlightedExcerpt = searchQuery
    ? highlightSearchInText(excerptText, searchQuery)
    : null;

  // Pass search query to detail page via URL param
  const detailHref = searchQuery
    ? `/manuals/${manual.slug}?q=${encodeURIComponent(searchQuery)}`
    : `/manuals/${manual.slug}`;

  // Surface the parsed theme as the category badge (falls back to the generic
  // label when a manual's excerpt has no "THEME:" line). Truncated so long
  // theme strings don't blow out the card header.
  const badgeLabel = manual.theme
    ? manual.theme.length > 32
      ? manual.theme.slice(0, 32).replace(/\s+\S*$/, "") + "…"
      : manual.theme
    : "Sunday School Manual";

  const shellClasses = `relative block w-full overflow-hidden bg-white rounded-sm border transition-colors duration-300 ${
    isScheduled
      ? "border-ink/10 opacity-70 grayscale cursor-not-allowed select-none"
      : "border-ink/10 hover:border-ink/30"
  }`;

  const cardBody = (
    <>
      {/* Orange rule along the top on hover */}
      {!isScheduled && (
        <span
          aria-hidden
          className="absolute top-0 left-0 z-30 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"
        />
      )}

      {/* Thumbnail or Placeholder */}
      <div className="relative">
        {manual.thumbnail ? (
          <div className="relative aspect-video overflow-hidden">
            <Image
              src={manual.thumbnail}
              alt={manual.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
              className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-linear-to-t from-ink/60 via-transparent to-transparent" />
          </div>
        ) : (
          <ManualThumbnail title={manual.title} />
        )}

        {isScheduled && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/55">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/40 text-white text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em]">
              <Lock className="w-3.5 h-3.5" />
              Coming {manual.formattedDate}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div
            className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] flex items-center gap-2 max-w-full ${
              isScheduled ? "text-ink/45" : "text-primary"
            }`}
            title={manual.theme || "Sunday School Manual"}
          >
            <span aria-hidden className="h-px w-5 shrink-0 bg-current" />
            <span className="truncate">{badgeLabel}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-[10px] sm:text-xs text-ink/50 flex items-center gap-1.5 whitespace-nowrap">
              <Calendar
                className={`w-3.5 h-3.5 ${isScheduled ? "text-ink/35" : "text-primary"}`}
                strokeWidth={1.5}
              />
              {manual.formattedDate}
            </div>
            {!isScheduled && (
              <div className="text-[10px] sm:text-xs text-ink/50 flex items-center gap-1.5 whitespace-nowrap">
                <Clock className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
                {manual.readingTime} min read
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <h3
          className={`font-display font-medium text-xl sm:text-2xl text-ink transition-colors line-clamp-2 mb-3 leading-tight wrap-break-word ${
            isScheduled ? "" : "group-hover:text-primary"
          }`}
          dangerouslySetInnerHTML={{ __html: highlightedTitle }}
        />

        {/* Excerpt */}
        {highlightedExcerpt ? (
          <p
            className="text-xs sm:text-sm text-ink/60 line-clamp-2 mb-4 wrap-break-word"
            dangerouslySetInnerHTML={{ __html: highlightedExcerpt }}
          />
        ) : (
          <p className="text-xs sm:text-sm text-ink/60 line-clamp-2 mb-4 wrap-break-word">
            {excerptText}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-dashed border-ink/15">
          {isScheduled ? (
            <>
              <span className="flex items-center gap-1.5 p-2 text-ink/35">
                <Lock className="w-4 h-4" />
              </span>
              <div className="flex items-center gap-1 text-ink/50 font-semibold uppercase tracking-[0.15em] text-[11px] sm:text-xs">
                Available {manual.formattedDate}
              </div>
            </>
          ) : (
            <>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 p-2 rounded-full text-ink/45 hover:text-primary transition-colors"
                aria-label="Share this manual"
                title="Share"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
              </button>
              <div className="flex items-center gap-1 text-ink font-semibold uppercase tracking-[0.15em] text-[11px] sm:text-xs group-hover:gap-2 group-hover:text-primary transition-all">
                Read
                <ChevronRight className="w-4 h-4" />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className={isScheduled ? undefined : "group"}
    >
      {isScheduled ? (
        <div
          className={shellClasses}
          aria-disabled="true"
          title={`This manual will be available on ${manual.formattedDate}`}
        >
          {cardBody}
        </div>
      ) : (
        <Link href={detailHref} className={shellClasses}>
          {cardBody}
        </Link>
      )}
    </motion.div>
  );
}
