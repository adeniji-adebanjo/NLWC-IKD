"use client";

import { useState, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AnimatePresence, m as motion } from "framer-motion";
import TranscriptOverlay from "./TranscriptOverlay";
import { Loader2, Headphones } from "lucide-react";
import { useAudioSermons, useFilterOptions } from "@/hooks/useAudioSermons";
import { useQuery } from "@tanstack/react-query";
import type { AudioSermon } from "@/lib/audioSermons";
import { useGlobalAudio } from "@/components/providers/GlobalAudioProvider";
import {
  getProgress,
  clearProgress,
  cleanupOldProgress,
  PROGRESS_MIN_SECONDS,
  type SavedProgress,
} from "@/utils/sermonProgress";
import { normalizeSearchQuery } from "@/lib/utils";
import { fetchTranscriptSlugs } from "@/lib/transcriptSlugsClient";
import { SermonCard } from "@/components/media/sermons/SermonCard";
import { ResumeSermonPrompt } from "@/components/media/sermons/ResumeSermonPrompt";
import { SermonFilters } from "@/components/media/sermons/SermonFilters";
import { SermonPagination } from "@/components/media/sermons/SermonPagination";

/**
 * Earliest year offered in the Year filter.
 *
 * The dropdown previously ran back to 2008, but the audio catalogue does not
 * reach that far, so most of those options returned an empty list. Anything
 * before this year is simply not selectable.
 */
const EARLIEST_SERMON_YEAR = 2021;

export default function SermonsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Initialise filter state from URL query params
  const [search, setSearch] = useState(
    normalizeSearchQuery(searchParams.get("q") || ""),
  );
  const [debouncedSearch, setDebouncedSearch] = useState(
    normalizeSearchQuery(searchParams.get("q") || ""),
  );
  const [selectedSeries, setSelectedSeries] = useState<number | undefined>(
    searchParams.get("series") ? Number(searchParams.get("series")) : undefined,
  );
  const [selectedSpeaker, setSelectedSpeaker] = useState<number | undefined>(
    searchParams.get("speaker")
      ? Number(searchParams.get("speaker"))
      : undefined,
  );
  const [selectedYear, setSelectedYear] = useState<number | undefined>(
    searchParams.get("year") ? Number(searchParams.get("year")) : undefined,
  );
  const [sortOrder, setSortOrder] = useState<"DESC" | "ASC">(
    (searchParams.get("sort") as "DESC" | "ASC") || "DESC",
  );
  const [page, setPage] = useState(
    searchParams.get("page") ? Number(searchParams.get("page")) : 1,
  );
  const [showFilters, setShowFilters] = useState(() => {
    // Auto-open filters panel if any filter is active from the URL
    return !!(
      searchParams.get("speaker") ||
      searchParams.get("series") ||
      searchParams.get("year")
    );
  });

  // Audio playback is owned by GlobalAudioProvider (root layout), so it survives
  // navigating away from this list and the persistent bar takes over. This page
  // still owns the *queue* behaviour (auto-play next / shuffle) and the resume
  // prompt — those are list concerns, not element concerns.
  const audio = useGlobalAudio();
  const [loadingSermonId, setLoadingSermonId] = useState<number | null>(null);

  // Resume playback state
  const [resumePrompt, setResumePrompt] = useState<{
    sermon: AudioSermon;
    savedProgress: SavedProgress;
  } | null>(null);

  // Transcript overlay state
  const [transcriptOverlay, setTranscriptOverlay] = useState<{
    isOpen: boolean;
    slug: string;
    title: string;
    speaker?: string;
  }>({
    isOpen: false,
    slug: "",
    title: "",
  });

  // Cleanup old progress on mount
  useEffect(() => {
    cleanupOldProgress();
  }, []);

  // Progress saving (periodic, on pause, and on unload) is centralised in
  // GlobalAudioProvider now — it owns the element, so it can save reliably even
  // after this list unmounts.

  // Debounce search. The box keeps exactly what was typed (cleaning it on
  // every keystroke trimmed the space just typed, so a second word could
  // never be started); the query is cleaned up when it's sent.
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = normalizeSearchQuery(search);
      // Unchanged on first load, so a shared ?page=3 link stays on page 3.
      if (next === debouncedSearch) return;
      setDebouncedSearch(next);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  // Fetch data
  const { sermons, isLoading, error, pagination, fetchSermonDetail } =
    useAudioSermons({
      page,
      perPage: 12,
      search: debouncedSearch || undefined,
      seriesId: selectedSeries,
      speakerId: selectedSpeaker,
      year: selectedYear,
      order: sortOrder,
    });

  const { series, speakers, isLoading: filtersLoading } = useFilterOptions();

  // Fetch transcript slugs for matching
  const { data: transcriptSlugs = [] } = useQuery({
    queryKey: ["transcript-slugs"],
    queryFn: fetchTranscriptSlugs,
    staleTime: 30 * 60 * 1000, // 30 minutes — slugs change infrequently
    gcTime: 24 * 60 * 60 * 1000, // 24 hours — keep in cache to prevent frequent refetches
  });

  /** Wraps a filter's setter so changing the filter goes back to page 1. */
  const fromFirstPage =
    <T,>(setFilter: React.Dispatch<React.SetStateAction<T>>) =>
    (value: React.SetStateAction<T>) => {
      setFilter(value);
      setPage(1);
    };

  // ========================================================================
  // Sync filter state → URL query params (shareable links)
  // ========================================================================
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("q", debouncedSearch);
    if (selectedSpeaker) params.set("speaker", String(selectedSpeaker));
    if (selectedSeries) params.set("series", String(selectedSeries));
    if (selectedYear) params.set("year", String(selectedYear));
    if (sortOrder !== "DESC") params.set("sort", sortOrder);
    if (page > 1) params.set("page", String(page));

    const qs = params.toString();
    const newUrl = qs ? `/sermons?${qs}` : "/sermons";

    // Only update if the URL actually changed
    const currentQs = window.location.search.replace(/^\?/, "");
    if (qs !== currentQs) {
      router.replace(newUrl, { scroll: false });
    }
  }, [
    debouncedSearch,
    selectedSpeaker,
    selectedSeries,
    selectedYear,
    sortOrder,
    page,
    router,
  ]);

  // Active filter count
  const activeFilterCount = [
    selectedSeries,
    selectedSpeaker,
    selectedYear,
  ].filter(Boolean).length;

  // Clear filters
  const clearAllFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setSelectedSeries(undefined);
    setSelectedSpeaker(undefined);
    setSelectedYear(undefined);
    setSortOrder("DESC");
    setPage(1);
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: currentYear - EARLIEST_SERMON_YEAR + 1 },
    (_, i) => currentYear - i,
  );

  // ==========================================================================
  // Audio player controls
  // ==========================================================================

  // Starts playback from a specific time (0 = start, or resumed position)
  const startPlayback = useCallback(
    (sermon: AudioSermon, startTime: number = 0) => {
      if (!sermon.downloadUrl) return;
      audio.play(
        {
          id: sermon.id,
          title: sermon.title,
          speaker: sermon.speaker,
          series: sermon.series,
          thumbnailUrl: sermon.thumbnailUrl,
          src: sermon.downloadUrl,
          downloadUrl: sermon.downloadUrl,
          href: `/sermons/audio/${sermon.id}`,
        },
        startTime,
      );
    },
    [audio],
  );

  const handlePlay = useCallback(
    async (sermon: AudioSermon) => {
      // Same sermon → plain play/pause of the already-loaded element.
      if (audio.isCurrent(sermon.id)) {
        audio.toggle();
        return;
      }

      setLoadingSermonId(sermon.id);
      let sermonToPlay = sermon;
      if (!sermon.downloadUrl) {
        const detail = await fetchSermonDetail(sermon.id);
        if (detail && detail.downloadUrl) {
          sermonToPlay = detail;
        }
      }
      setLoadingSermonId(null);

      // Check for saved progress (shared store — a position saved anywhere else
      // on the site is offered here too).
      const saved = getProgress(sermonToPlay.id);
      if (saved && saved.currentTime >= PROGRESS_MIN_SECONDS) {
        setResumePrompt({ sermon: sermonToPlay, savedProgress: saved });
      } else {
        startPlayback(sermonToPlay, 0);
      }
    },
    [fetchSermonDetail, audio, startPlayback],
  );

  const handleResume = useCallback(() => {
    if (!resumePrompt) return;
    startPlayback(resumePrompt.sermon, resumePrompt.savedProgress.currentTime);
    setResumePrompt(null);
  }, [resumePrompt, startPlayback]);

  const handleStartOver = useCallback(() => {
    if (!resumePrompt) return;
    clearProgress(resumePrompt.sermon.id);
    startPlayback(resumePrompt.sermon, 0);
    setResumePrompt(null);
  }, [resumePrompt, startPlayback]);

  const handleDismissResume = useCallback(() => {
    setResumePrompt(null);
  }, []);

  // Hand the current list to the provider as the playback queue. Auto-play-next
  // and shuffle live there now, so they keep working after the listener
  // navigates away from this page (previously the queue died with this
  // component). Listings often have no downloadUrl yet, so we also pass a
  // resolver that fetches the detail on demand.
  const { setQueue } = audio;
  useEffect(() => {
    setQueue(
      sermons.map((s) => ({
        id: s.id,
        title: s.title,
        speaker: s.speaker,
        series: s.series,
        thumbnailUrl: s.thumbnailUrl,
        src: s.downloadUrl || "",
        downloadUrl: s.downloadUrl,
        href: `/sermons/audio/${s.id}`,
      })),
      async (id) => {
        const detail = await fetchSermonDetail(Number(id));
        return detail?.downloadUrl || null;
      },
    );
  }, [sermons, setQueue, fetchSermonDetail]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Transcript Overlay */}
      <TranscriptOverlay
        isOpen={transcriptOverlay.isOpen}
        slug={transcriptOverlay.slug}
        title={transcriptOverlay.title}
        speaker={transcriptOverlay.speaker}
        onClose={() =>
          setTranscriptOverlay({
            isOpen: false,
            slug: "",
            title: "",
          })
        }
      />

      {/* The <audio> element and progress saving live in GlobalAudioProvider. */}

      {/* ===== RESUME PLAYBACK PROMPT ===== */}
      <ResumeSermonPrompt
        resumePrompt={resumePrompt}
        handleDismissResume={handleDismissResume}
        handleResume={handleResume}
        handleStartOver={handleStartOver}
      />

      {/* ===== SEARCH & FILTERS BAR ===== */}
      <SermonFilters
        search={search}
        setSearch={setSearch}
        setShowFilters={setShowFilters}
        showFilters={showFilters}
        activeFilterCount={activeFilterCount}
        setSortOrder={fromFirstPage(setSortOrder)}
        sortOrder={sortOrder}
        selectedSpeaker={selectedSpeaker}
        speakers={speakers}
        setSelectedSpeaker={fromFirstPage(setSelectedSpeaker)}
        filtersLoading={filtersLoading}
        selectedSeries={selectedSeries}
        series={series}
        setSelectedSeries={fromFirstPage(setSelectedSeries)}
        selectedYear={selectedYear}
        years={years}
        setSelectedYear={fromFirstPage(setSelectedYear)}
        clearAllFilters={clearAllFilters}
      />

      {/* ===== LOADING STATE ===== */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border border-primary/40 flex items-center justify-center animate-pulse">
              <Headphones className="w-7 h-7 text-primary" strokeWidth={1.5} />
            </div>
            <Loader2 className="w-6 h-6 text-primary animate-spin absolute -bottom-1 -right-1" />
          </div>
          <p className="font-display italic text-ink/60 text-xl mt-6">
            Loading messages...
          </p>
        </div>
      )}

      {/* ===== ERROR STATE ===== */}
      {error && !isLoading && (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4">
          <div className="w-16 h-16 rounded-full border border-red-300 flex items-center justify-center mb-6">
            <Headphones className="w-7 h-7 text-red-500" strokeWidth={1.5} />
          </div>
          <h3 className="font-display text-3xl text-ink mb-2">
            Failed to load messages
          </h3>
          <p className="text-muted-foreground max-w-xs">{error}</p>
        </div>
      )}

      {/* ===== SERMON CARDS GRID ===== */}
      {!isLoading && !error && (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${page}-${debouncedSearch}-${selectedSeries}-${selectedSpeaker}-${sortOrder}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {sermons.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-16 h-16 rounded-full border border-ink/10 flex items-center justify-center mx-auto mb-6">
                  <Headphones
                    className="w-7 h-7 text-ink/30"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="font-display text-3xl text-ink mb-2">
                  No messages found
                </h3>
                <p className="text-muted-foreground mb-6">
                  {debouncedSearch || activeFilterCount > 0
                    ? "Try adjusting your search or filters."
                    : "Check back later for new content."}
                </p>
                {(debouncedSearch || activeFilterCount > 0) && (
                  <button
                    onClick={clearAllFilters}
                    className="px-6 py-3 rounded-full border border-ink/15 text-xs font-semibold uppercase tracking-[0.15em] text-ink hover:border-primary hover:text-primary transition-colors"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {sermons.map((sermon, index) => (
                  <SermonCard
                    key={sermon.id}
                    sermon={sermon}
                    index={index}
                    isActive={audio.isCurrent(sermon.id)}
                    isPlaying={audio.isCurrent(sermon.id) && audio.isPlaying}
                    isLoadingDetail={loadingSermonId === sermon.id}
                    onPlay={() => handlePlay(sermon)}
                    onPause={audio.toggle}
                    transcriptSlugs={transcriptSlugs}
                    onTranscriptClick={(slug, title, speaker) =>
                      setTranscriptOverlay({
                        isOpen: true,
                        slug,
                        title,
                        speaker,
                      })
                    }
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* ===== PAGINATION ===== */}
      {pagination && pagination.totalPages > 1 && (
        <SermonPagination
          setPage={setPage}
          page={page}
          pagination={pagination}
        />
      )}

      {/* The sticky bar, full-screen mobile player and bottom spacer now
          live in GlobalAudioProvider (root layout), so playback and its
          controls survive navigating away from this list. */}
    </div>
  );
}
