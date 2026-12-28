"use client";

import React from "react";
import { FallbackImage } from "@/components/ui/fallback-image";
import Link from "next/link";
import { m as motion, AnimatePresence } from "framer-motion";
import { X, Headphones, Play, ArrowLeft, Layers } from "lucide-react";
import type { AudioSermon } from "@/lib/audioSermons";

interface NextPartSuggestionProps {
  show: boolean;
  onClose: () => void;
  /** Part number of the message that just finished. */
  currentPart: number | null;
  previous: AudioSermon | null;
  next: AudioSermon | null;
}

function PartRow({
  sermon,
  label,
  primary,
}: {
  sermon: AudioSermon;
  label: string;
  primary?: boolean;
}) {
  return (
    <Link
      href={`/sermons/audio/${sermon.id}`}
      className={`group flex items-center gap-3 rounded-sm border bg-white p-3 transition-colors ${
        primary
          ? "border-primary/40 hover:border-primary"
          : "border-ink/10 hover:border-primary/50"
      }`}
    >
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-ink/5">
        <FallbackImage
          src={sermon.thumbnailUrl}
          alt=""
          fill
          className="object-cover"
          sizes="48px"
          fallback={
            <div className="flex h-full w-full items-center justify-center">
              <Headphones className="h-5 w-5 text-primary/60" />
            </div>
          }
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">
          {label}
        </p>
        <p className="mt-0.5 truncate font-display text-lg leading-tight text-ink">
          {sermon.title}
        </p>
        {sermon.speaker && (
          <p className="truncate text-xs text-ink/55">{sermon.speaker}</p>
        )}
      </div>

      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-105 ${
          primary ? "bg-primary text-white" : "border border-ink/15 text-ink/60"
        }`}
      >
        {primary ? (
          <Play className="ml-0.5 h-4 w-4" />
        ) : (
          <ArrowLeft className="h-4 w-4" />
        )}
      </div>
    </Link>
  );
}

/**
 * Shown after a multi-part message finishes, offering the adjacent part.
 * Rendered only when `parseSermonPart()` matched the current title AND a
 * sibling part exists — messages without parts never see this.
 */
export default function NextPartSuggestion({
  show,
  onClose,
  currentPart,
  previous,
  next,
}: NextPartSuggestionProps) {
  if (!previous && !next) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-60 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 400 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-sm border border-ink/10 bg-paper shadow-2xl shadow-ink/20"
          >
            {/* Header */}
            <div className="relative bg-ink p-6 text-white">
              <button
                onClick={onClose}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-primary hover:text-primary"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-4 pr-10">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-primary">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">
                    Continue the series
                  </p>
                  <h3 className="mt-1 font-display text-2xl leading-tight lining-nums">
                    {currentPart !== null
                      ? `You just finished Part ${currentPart}`
                      : "More parts available"}
                  </h3>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-2.5 p-5">
              {next && <PartRow sermon={next} label="Up next" primary />}
              {previous && <PartRow sermon={previous} label="Previous part" />}

              <button
                onClick={onClose}
                className="mt-2 w-full border-t border-dashed border-ink/15 px-4 pt-4 pb-1 font-display text-base italic text-ink/50 transition-colors hover:text-primary"
              >
                Not now
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
