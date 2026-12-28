"use client";

import { useMemo } from "react";
import { m as motion } from "framer-motion";
import { FallbackImage } from "@/components/ui/fallback-image";
import Link from "next/link";
import { stripLeadingSpeakerLine } from "@/utils/speakerLine";
import {
  Loader2,
  Headphones,
  Play,
  Pause,
  Download,
  User,
  Calendar,
  BookOpen,
  Clock,
  Share2,
} from "lucide-react";
import type { AudioSermon } from "@/lib/audioSermons";
import {
  findTranscriptSlug,
  type TranscriptStub,
} from "@/utils/transcriptSlug";

export function SermonCard({
  sermon,
  index,
  isActive,
  isPlaying,
  isLoadingDetail,
  onPlay,
  onPause,
  transcriptSlugs,
  onTranscriptClick,
}: {
  sermon: AudioSermon;
  index: number;
  isActive: boolean;
  isPlaying: boolean;
  isLoadingDetail: boolean;
  onPlay: () => void;
  onPause: () => void;
  transcriptSlugs: TranscriptStub[];
  onTranscriptClick: (slug: string, title: string, speaker?: string) => void;
}) {
  const matchedSlug = useMemo(
    () =>
      findTranscriptSlug(sermon.title, transcriptSlugs, sermon.id, sermon.date),
    [sermon.title, transcriptSlugs, sermon.id, sermon.date],
  );
  const transcriptHref = matchedSlug
    ? `/transcripts/${matchedSlug}`
    : "/transcripts";
  // Legacy rows can carry a stray leading "Minister: <name>" line; the speaker
  // is already shown on the card, so drop it rather than repeating the name.
  const cardDescription = useMemo(
    () =>
      stripLeadingSpeakerLine(sermon.description ?? "")
        .replace(/\s+/g, " ")
        .trim(),
    [sermon.description],
  );
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className={`group relative flex h-full flex-col rounded-sm border bg-white p-4 transition-colors duration-300 sm:p-5 ${
        isActive ? "border-primary" : "border-ink/10 hover:border-ink/30"
      }`}
    >
      {/* Orange rule along the top: full width while playing, a short
          stub on hover otherwise. */}
      <span
        aria-hidden
        className={`absolute -top-px left-0 h-0.5 bg-primary transition-all duration-500 ${
          isActive ? "w-full" : "w-0 group-hover:w-12"
        }`}
      />

      {/* ===== Artwork + text ===== */}
      <div className="flex items-start gap-4">
        {/* Artwork — the whole square is the play/pause target */}
        <div className="relative h-22 w-22 shrink-0 overflow-hidden rounded-sm bg-ink sm:h-24 sm:w-24">
          <FallbackImage
            src={sermon.thumbnailUrl}
            alt={sermon.title}
            fill
            // Deliberately ~2× the rendered box (88px / 96px). Sermon art is
            // mostly title slides, and a 96px rendition of a text-heavy slide
            // reads as a blur. Over-requesting makes the browser downscale a
            // sharp source instead: 256w at 1× DPR, 384w at 2×, 640w at 3×.
            sizes="(max-width: 640px) 176px, 192px"
            // Compression artefacts are far more visible at thumbnail size.
            quality={90}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-ink">
                <Headphones
                  className="h-7 w-7 text-primary"
                  strokeWidth={1.5}
                />
              </div>
            }
          />

          <button
            onClick={isPlaying ? onPause : onPlay}
            disabled={isLoadingDetail}
            className={`absolute inset-0 flex items-center justify-center bg-ink/45 transition-opacity duration-300 ${
              isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-colors ${
                isActive ? "bg-primary text-white" : "bg-white/95 text-ink"
              }`}
            >
              {isLoadingDetail ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="ml-0.5 h-4 w-4" />
              )}
            </span>
          </button>

          {/* Duration */}
          {sermon.duration && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-ink/75 py-0.5 text-[10px] font-medium tabular-nums text-white">
              <Clock className="h-2.5 w-2.5" />
              {sermon.duration}
            </div>
          )}
        </div>

        {/* Text column */}
        <div className="min-w-0 flex-1">
          {sermon.series && (
            <span className="mb-1.5 flex max-w-full items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              <span aria-hidden className="h-px w-4 shrink-0 bg-primary" />
              <span className="truncate">{sermon.series}</span>
            </span>
          )}

          <h3
            className={`line-clamp-2 font-display text-xl font-medium leading-tight transition-colors ${
              isActive
                ? "italic text-primary"
                : "text-ink group-hover:text-primary"
            }`}
          >
            {sermon.title}
          </h3>

          <div className="mt-2 space-y-1 text-xs text-ink/55">
            {sermon.speaker && (
              <span className="flex items-center gap-1.5">
                <User
                  className="h-3.5 w-3.5 shrink-0 text-primary"
                  strokeWidth={1.5}
                />
                <span className="truncate">{sermon.speaker}</span>
              </span>
            )}
            {sermon.date && (
              <span className="flex items-center gap-1.5">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-primary"
                  strokeWidth={1.5}
                />
                <span className="truncate">{sermon.date}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Description — full width so the excerpt has room to read. Newlines are
          collapsed to spaces: stored descriptions are often several short
          metadata lines, which would eat the two-line clamp immediately. */}
      {cardDescription && (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink/55">
          {cardDescription}
        </p>
      )}

      {/* Grows to absorb spare height when a neighbour in the same grid row is
          taller (e.g. it has a description). Without it the extra space pooled
          under the action bar; with it the bars line up across the row and the
          gap sits between content and controls, where it reads as breathing
          room. On mobile (single column) cards are never stretched, so this is
          zero-height there. */}
      <div aria-hidden className="grow" />

      {/* ===== Action bar ===== */}
      <div className="mt-4 flex items-center gap-2 border-t border-dashed border-ink/15 pt-3">
        <button
          onClick={isPlaying ? onPause : onPlay}
          disabled={isLoadingDetail}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
            isActive
              ? "bg-primary text-white"
              : "bg-ink text-white hover:bg-primary"
          }`}
          id={`play-sermon-${sermon.id}`}
        >
          {isLoadingDetail ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isPlaying ? (
            <>
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="ml-0.5 h-4 w-4" />
              <span>Listen</span>
            </>
          )}
        </button>

        {/* Now Playing */}
        {isPlaying && (
          <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-primary">
            <div className="flex h-3 items-end gap-[2px]">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-[3px] rounded-full bg-primary"
                  animate={{ height: ["40%", "100%", "60%", "80%", "40%"] }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </div>
            {/* Label shows where the card is wide: 1-col mobile and xl 3-col */}
            <span className="inline truncate sm:hidden xl:inline">
              Now Playing
            </span>
          </div>
        )}

        <div className="ml-auto flex items-center gap-0.5">
          {/* Transcript — overlay for a matched transcript, else the index page */}
          {matchedSlug ? (
            <button
              onClick={() =>
                onTranscriptClick(matchedSlug, sermon.title, sermon.speaker)
              }
              className="flex items-center gap-1.5 rounded-full px-2 py-2 text-xs font-medium text-ink/55 transition-colors hover:text-primary"
              title="Read Transcript"
              id={`transcript-sermon-${sermon.id}`}
            >
              <BookOpen className="h-4 w-4" />
              <span className="inline sm:hidden xl:inline">Transcript</span>
            </button>
          ) : (
            <Link
              href={transcriptHref}
              className="flex items-center gap-1.5 rounded-full px-2 py-2 text-xs font-medium text-ink/55 transition-colors hover:text-primary"
              title="View All Transcripts"
              id={`transcript-sermon-${sermon.id}`}
            >
              <BookOpen className="h-4 w-4" />
              <span className="inline sm:hidden xl:inline">Transcripts</span>
            </Link>
          )}

          <Link
            href={`/sermons/audio/${sermon.id}`}
            className="flex items-center rounded-full p-2 text-ink/45 transition-colors hover:text-primary"
            title="Shareable link"
            aria-label="Share this message"
          >
            <Share2 className="h-4 w-4" />
          </Link>

          {sermon.downloadUrl && (
            <a
              href={sermon.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center rounded-full p-2 text-ink/45 transition-colors hover:text-primary"
              aria-label="Download"
            >
              <Download className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}
