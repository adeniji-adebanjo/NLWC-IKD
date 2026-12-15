"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import {
  Youtube,
  Calendar,
  Play,
  Search,
  Loader2,
  User,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Tag,
  Share2,
} from "lucide-react";
import ResumePrompt from "@/components/media/ResumePrompt";
import {
  saveMediaProgress,
  getMediaProgress,
  clearMediaProgress,
  formatProgressTime,
  type MediaProgress,
} from "@/lib/mediaProgress";
import { loadYouTubeIframeAPI } from "@/lib/youtubePlayer";
import { videoSlug, findVideoBySlug } from "@/lib/videoSlug";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import {
  fetchVideoMessages,
  VIDEO_MESSAGES_QUERY_KEY,
  type VideoMessage,
} from "@/lib/videoMessagesClient";

const VIDEOS_PER_PAGE = 12;

// =============================================================================
// Progress bar indicator on video cards
// =============================================================================

function VideoProgressBar({ videoId }: { videoId: string }) {
  const [progress, setProgress] = useState<MediaProgress | null>(null);

  useEffect(() => {
    setProgress(getMediaProgress(videoId));
  }, [videoId]);

  if (!progress || progress.duration <= 0) return null;

  const percent = Math.min(
    (progress.currentTime / progress.duration) * 100,
    100,
  );

  return (
    <div className="absolute bottom-0 left-0 right-0 z-10">
      <div className="h-1 bg-ink/40">
        <div
          className="h-full bg-primary transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="absolute right-2 bottom-2 bg-ink/80 text-white text-[10px] font-semibold tabular-nums px-2 py-0.5 rounded-sm">
        {formatProgressTime(progress.currentTime)} /{" "}
        {formatProgressTime(progress.duration)}
      </div>
    </div>
  );
}

// =============================================================================
// Main Component
// =============================================================================

export default function VideoMessagesContent({
  openSlug,
}: {
  /** Title slug (or YouTube id) of a video to open automatically on load. */
  openSlug?: string;
} = {}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMinister, setSelectedMinister] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedVideo, setSelectedVideo] = useState<VideoMessage | null>(null);
  const [resumeStartTime, setResumeStartTime] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Resume prompt state
  const [resumePrompt, setResumePrompt] = useState<{
    video: VideoMessage;
    savedProgress: MediaProgress;
  } | null>(null);

  // YouTube player instance ref
  const ytPlayerRef = useRef<YT.Player | null>(null);
  const ytPlayerContainerRef = useRef<HTMLDivElement | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );

  // TanStack Query integration
  const {
    data: videos = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: VIDEO_MESSAGES_QUERY_KEY,
    queryFn: fetchVideoMessages,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Filter videos
  const filteredVideos = useMemo(() => {
    return videos.filter((v) => {
      const matchesSearch =
        v.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.date.includes(searchQuery) ||
        v.minister?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.serviceCategory?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesMinister =
        selectedMinister === "All" || v.minister === selectedMinister;

      const matchesCategory =
        selectedCategory === "All" || v.serviceCategory === selectedCategory;

      return matchesSearch && matchesMinister && matchesCategory;
    });
  }, [videos, searchQuery, selectedMinister, selectedCategory]);

  // Extract unique ministers for filter
  const ministers = useMemo(() => {
    return [
      "All",
      ...(Array.from(
        new Set(videos.map((v) => v.minister).filter(Boolean)),
      ) as string[]),
    ];
  }, [videos]);

  // Extract unique service categories for filter
  const serviceCategories = useMemo(() => {
    return [
      "All",
      ...(Array.from(
        new Set(videos.map((v) => v.serviceCategory).filter(Boolean)),
      ) as string[]),
    ];
  }, [videos]);

  // Pagination logic
  const totalPages = Math.ceil(filteredVideos.length / VIDEOS_PER_PAGE);
  const paginatedVideos = filteredVideos.slice(
    (currentPage - 1) * VIDEOS_PER_PAGE,
    currentPage * VIDEOS_PER_PAGE,
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedMinister, selectedCategory]);

  // ===========================================================================
  // YouTube IFrame Player API integration for progress tracking
  // ===========================================================================

  // Save current video progress from the YT player
  const saveCurrentProgress = useCallback(() => {
    if (!ytPlayerRef.current || !selectedVideo) return;
    try {
      const time = ytPlayerRef.current.getCurrentTime();
      const dur = ytPlayerRef.current.getDuration();
      if (time > 0 && dur > 0) {
        saveMediaProgress(
          selectedVideo.id,
          time,
          dur,
          selectedVideo.title || "Video Message",
          "video",
        );
      }
    } catch {
      // Player may have been destroyed — ignore
    }
  }, [selectedVideo]);

  // Start periodic progress saving when a video is playing
  const startProgressInterval = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    progressIntervalRef.current = setInterval(() => {
      saveCurrentProgress();
    }, 5000);
  }, [saveCurrentProgress]);

  const stopProgressInterval = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  }, []);

  // Initialise the YouTube player when selectedVideo changes
  useEffect(() => {
    if (!selectedVideo || !ytPlayerContainerRef.current) return;

    let cancelled = false;

    async function initPlayer() {
      await loadYouTubeIframeAPI();
      if (cancelled || !ytPlayerContainerRef.current) return;

      // Destroy previous player if any
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }

      ytPlayerRef.current = new window.YT.Player(
        ytPlayerContainerRef.current!,
        {
          videoId: selectedVideo!.id,
          playerVars: {
            autoplay: 1,
            rel: 0,
            modestbranding: 1,
            start: Math.floor(resumeStartTime),
          },
          events: {
            onStateChange: (event: YT.OnStateChangeEvent) => {
              if (event.data === window.YT.PlayerState.PLAYING) {
                startProgressInterval();
              } else if (
                event.data === window.YT.PlayerState.PAUSED ||
                event.data === window.YT.PlayerState.BUFFERING
              ) {
                stopProgressInterval();
                saveCurrentProgress();
              } else if (event.data === window.YT.PlayerState.ENDED) {
                stopProgressInterval();
                // Clear progress when video finishes
                if (selectedVideo) {
                  clearMediaProgress(selectedVideo.id);
                }
              }
            },
          },
        },
      );
    }

    initPlayer();

    return () => {
      cancelled = true;
      stopProgressInterval();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVideo]);

  // Clean up player and interval on unmount
  useEffect(() => {
    return () => {
      stopProgressInterval();
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }
    };
  }, [stopProgressInterval]);

  // Save progress on page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveCurrentProgress();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveCurrentProgress]);

  // ===========================================================================
  // Video play handlers (with resume prompt)
  // ===========================================================================

  const handleVideoClick = useCallback((video: VideoMessage) => {
    const saved = getMediaProgress(video.id);
    if (saved && saved.currentTime > 0) {
      setResumePrompt({ video, savedProgress: saved });
    } else {
      setResumeStartTime(0);
      setSelectedVideo(video);
    }
  }, []);

  const handleResume = useCallback(() => {
    if (!resumePrompt) return;
    setResumeStartTime(resumePrompt.savedProgress.currentTime);
    setSelectedVideo(resumePrompt.video);
    setResumePrompt(null);
  }, [resumePrompt]);

  const handleStartOver = useCallback(() => {
    if (!resumePrompt) return;
    clearMediaProgress(resumePrompt.video.id);
    setResumeStartTime(0);
    setSelectedVideo(resumePrompt.video);
    setResumePrompt(null);
  }, [resumePrompt]);

  const handleDismissResume = useCallback(() => {
    setResumePrompt(null);
  }, []);

  const handleClosePlayer = useCallback(() => {
    // Save progress before closing
    saveCurrentProgress();
    stopProgressInterval();

    // Destroy player
    if (ytPlayerRef.current) {
      try {
        ytPlayerRef.current.destroy();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
    }

    setSelectedVideo(null);
    setResumeStartTime(0);
  }, [saveCurrentProgress, stopProgressInterval]);

  // The player is a modal dialog: Escape closes it, focus stays inside it.
  const videoDialogRef = useDialogA11y(!!selectedVideo, handleClosePlayer);

  // ===========================================================================
  // Deep linking — a shared /video-messages?v=<id> link opens that video, and
  // the URL stays in sync with whichever video is open so it can be re-shared.
  // ===========================================================================

  // Capture a legacy ?v=<id> link on the first render (older shared links).
  // (undefined = not yet captured, null = no param.)
  const legacyShareIdRef = useRef<string | null | undefined>(undefined);
  if (legacyShareIdRef.current === undefined) {
    legacyShareIdRef.current =
      typeof window === "undefined"
        ? null
        : new URLSearchParams(window.location.search).get("v");
  }
  const didAutoOpenRef = useRef(false);

  // Open the deep-linked video once the list has loaded. Resolves both the
  // /video-messages/<slug> path (openSlug) and legacy /video-messages?v=<id>.
  useEffect(() => {
    if (didAutoOpenRef.current || videos.length === 0) return;
    didAutoOpenRef.current = true;
    const target = openSlug || legacyShareIdRef.current;
    if (!target) return;
    const match = findVideoBySlug(videos, target);
    if (match) handleVideoClick(match);
  }, [videos, openSlug, handleVideoClick]);

  // Reflect the open video in the URL as /video-messages/<slug> so it can be
  // re-shared from the address bar. Skips the first run so a deep-linked slug
  // isn't stripped before the auto-open effect resolves it.
  const urlSyncReadyRef = useRef(false);
  useEffect(() => {
    if (!urlSyncReadyRef.current) {
      urlSyncReadyRef.current = true;
      return;
    }
    if (typeof window === "undefined") return;
    const url = selectedVideo
      ? `/video-messages/${videoSlug(selectedVideo)}`
      : "/video-messages";
    window.history.replaceState(null, "", url);
  }, [selectedVideo]);

  // ===========================================================================
  // Render
  // ===========================================================================

  if (isLoading) {
    return (
      <div className="min-h-100 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">
          Fetching latest video messages...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-100 flex flex-col items-center justify-center text-center px-4">
        <div className="w-16 h-16 border border-ink/10 text-primary rounded-full flex items-center justify-center mb-4">
          <Youtube className="w-7 h-7" />
        </div>
        <h3 className="font-display text-3xl font-semibold text-ink mb-2">
          <em className="italic text-primary">Oops!</em>
        </h3>
        <p className="text-muted-foreground max-w-xs">
          {error instanceof Error
            ? error.message
            : "Unable to load video messages. Please try again later."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 sm:space-y-12">
      {/* ===== RESUME PROMPT ===== */}
      <AnimatePresence>
        {resumePrompt && (
          <ResumePrompt
            isOpen={!!resumePrompt}
            mediaProgress={resumePrompt.savedProgress}
            mediaTitle={resumePrompt.video.title}
            mediaThumbnailUrl={`https://img.youtube.com/vi/${resumePrompt.video.id}/maxresdefault.jpg`}
            mediaType="video"
            onResume={handleResume}
            onStartOver={handleStartOver}
            onDismiss={handleDismissResume}
          />
        )}
      </AnimatePresence>

      {/* Controls: Search + Filters */}
      <div className="flex flex-col md:flex-row md:items-end gap-4">
        {/* Search */}
        <div className="relative flex-1 group">
          <Search
            className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40 group-focus-within:text-primary transition-colors"
            strokeWidth={1.5}
          />
          <input
            type="text"
            aria-label="Search video messages"
            placeholder="Search by title, date, minister, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 sm:h-14 pl-8 pr-2 border-0 border-b-2 border-ink/15 bg-transparent focus:outline-none focus:border-primary transition-colors text-ink placeholder:text-ink/40 font-display text-lg sm:text-2xl"
          />
        </div>

        {/* Minister Filter */}
        <div className="relative w-full md:w-56">
          <User
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary pointer-events-none"
            strokeWidth={1.5}
          />
          <select
            value={selectedMinister}
            onChange={(e) => setSelectedMinister(e.target.value)}
            className="w-full h-11 sm:h-12 pl-11 pr-10 rounded-full border border-ink/15 bg-transparent appearance-none hover:border-ink focus:border-primary focus:outline-none transition-colors text-ink text-sm font-medium cursor-pointer"
          >
            {ministers.map((m) => (
              <option key={m} value={m}>
                {m === "All" ? "All Ministers" : m}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 pointer-events-none" />
        </div>

        {/* Service Category Filter */}
        {serviceCategories.length > 1 && (
          <div className="relative w-full md:w-56">
            <Tag
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary pointer-events-none"
              strokeWidth={1.5}
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-11 sm:h-12 pl-11 pr-10 rounded-full border border-ink/15 bg-transparent appearance-none hover:border-ink focus:border-primary focus:outline-none transition-colors text-ink text-sm font-medium cursor-pointer"
            >
              {serviceCategories.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Categories" : c}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 pointer-events-none" />
          </div>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 min-h-100">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage + searchQuery + selectedMinister}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="col-span-1 md:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {paginatedVideos.map((video, index) => (
              <motion.div
                key={video.id + index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group relative flex flex-col bg-white rounded-sm border border-ink/10 overflow-hidden hover:border-ink/30 transition-colors duration-300 cursor-pointer"
                onClick={() => handleVideoClick(video)}
              >
                {/* Orange rule that grows along the top on hover */}
                <span
                  aria-hidden
                  className="absolute top-0 left-0 z-20 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"
                />
                {/* Video Preview */}
                <div className="relative aspect-video overflow-hidden bg-ink">
                  <Image
                    src={`https://img.youtube.com/vi/${video.id}/maxresdefault.jpg`}
                    alt={video.title || "Video thumbnail"}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-ink/15 group-hover:bg-ink/40 transition-colors duration-500" />

                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-14 h-14 rounded-full bg-ink/40 backdrop-blur-sm border border-white/40 flex items-center justify-center group-hover:bg-primary group-hover:border-primary transition-colors duration-300"
                    >
                      <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                    </motion.div>
                  </div>

                  {/* Progress bar overlay */}
                  <VideoProgressBar videoId={video.id} />
                </div>

                {/* Content */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2 shrink-0">
                        <Calendar
                          className="w-3.5 h-3.5 text-primary"
                          strokeWidth={1.5}
                        />
                        <span className="text-xs text-ink/55">
                          {video.date}
                        </span>
                      </div>
                      {video.minister && (
                        <div className="flex min-w-0 items-center gap-1.5 text-ink/55 text-[10px] font-semibold uppercase tracking-[0.15em] truncate">
                          <User
                            className="w-3 h-3 shrink-0 text-primary"
                            strokeWidth={1.5}
                          />
                          {video.minister}
                        </div>
                      )}
                    </div>
                    <h3 className="font-display font-medium text-xl sm:text-2xl text-ink leading-tight group-hover:text-primary transition-colors line-clamp-2">
                      {video.title}
                    </h3>
                  </div>

                  <div className="mt-5 pt-4 border-t border-dashed border-ink/15 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                      <span aria-hidden className="h-px w-4 bg-primary" />
                      {video.serviceCategory || "Video Message"}
                    </span>
                    <div className="flex items-center gap-3">
                      {/* Share Button */}
                      <button
                        type="button"
                        title="Share this video"
                        className="p-2 rounded-full text-ink/45 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Shareable, human-readable deep link; the page opens
                          // this video automatically from the title slug on load.
                          const url = `${window.location.origin}/video-messages/${videoSlug(video)}`;
                          const shareData = {
                            title: video.title || "Video Message",
                            text: video.title || "Video Message",
                            url,
                          };
                          if (navigator.share) {
                            navigator.share(shareData).catch(() => {
                              navigator.clipboard.writeText(url);
                              alert("Link copied to clipboard!");
                            });
                          } else {
                            navigator.clipboard.writeText(url);
                            alert("Link copied to clipboard!");
                          }
                        }}
                        aria-label="Share video"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <Youtube
                        className="w-5 h-5 text-ink/25 group-hover:text-ink/60 transition-colors"
                        strokeWidth={1.5}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {filteredVideos.length === 0 && (
        <div className="text-center py-20 border-y border-ink/10">
          <p className="font-display text-2xl sm:text-3xl text-ink">
            No results found matching your criteria
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedMinister("All");
              setSelectedCategory("All");
            }}
            className="mt-6 px-6 py-3 rounded-full border border-ink/15 text-xs font-semibold uppercase tracking-[0.15em] text-ink hover:border-primary hover:text-primary transition-colors"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-center gap-4 pt-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 300, behavior: "smooth" });
              }}
              disabled={currentPage === 1}
              className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-ink/15 text-ink/70 hover:border-ink hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="flex items-center gap-1 sm:gap-2 px-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => {
                  // Show only current page, 1, last page, and 1 sibling for large total pages
                  const isFirst = pageNum === 1;
                  const isLast = pageNum === totalPages;
                  const isSibling = Math.abs(pageNum - currentPage) <= 1;

                  if (!isFirst && !isLast && !isSibling) {
                    // Show ellipsis if needed
                    if (pageNum === 2 || pageNum === totalPages - 1) {
                      return (
                        <span
                          key={pageNum}
                          className="font-display text-xl text-ink/35"
                        >
                          ...
                        </span>
                      );
                    }
                    return null;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => {
                        setCurrentPage(pageNum);
                        window.scrollTo({ top: 300, behavior: "smooth" });
                      }}
                      aria-current={
                        currentPage === pageNum ? "page" : undefined
                      }
                      className={`w-9 h-10 sm:w-11 sm:h-11 font-display text-xl sm:text-2xl tabular-nums lining-nums border-b-2 transition-colors ${
                        currentPage === pageNum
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
              onClick={() => {
                setCurrentPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 300, behavior: "smooth" });
              }}
              disabled={currentPage === totalPages}
              className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-ink/15 text-ink/70 hover:border-ink hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
            Page {currentPage} of {totalPages} • {filteredVideos.length}{" "}
            messages
          </p>
        </div>
      )}

      {/* ===== VIDEO PLAYER MODAL (YouTube IFrame API) ===== */}
      <AnimatePresence>
        {selectedVideo && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-0 sm:p-6 lg:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-ink/95 backdrop-blur-md"
              aria-hidden="true"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              ref={videoDialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={selectedVideo.title || "Video message"}
              className="relative w-full max-w-5xl aspect-video bg-black rounded-none sm:rounded-sm overflow-hidden shadow-2xl ring-1 ring-white/10"
            >
              {/* Close Button */}
              <button
                aria-label="Close video"
                onClick={handleClosePlayer}
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-ink/60 hover:bg-primary backdrop-blur-md flex items-center justify-center text-white transition-colors active:scale-90 border border-white/20"
              >
                <X className="w-5 h-5" />
              </button>

              {/* YouTube Player Container (managed by YT IFrame API) */}
              <div
                ref={ytPlayerContainerRef}
                className="w-full h-full relative z-10"
              />

              {/* Info Overlay - Hidden on Mobile */}
              <div className="hidden sm:block absolute bottom-0 left-0 right-0 p-6 sm:p-10 bg-linear-to-t from-ink/85 to-transparent pointer-events-none z-20">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex items-center gap-3 text-primary text-[11px] font-semibold uppercase tracking-[0.25em]">
                      <span aria-hidden className="h-px w-8 bg-primary" />
                      Now Playing
                    </span>
                    <span className="text-white/60 text-sm font-medium">
                      {selectedVideo.date} • {selectedVideo.minister}
                    </span>
                  </div>
                  <h2 className="font-display font-medium text-2xl sm:text-3xl text-white leading-tight">
                    {selectedVideo.title}
                  </h2>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
