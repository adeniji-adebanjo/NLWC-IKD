"use client";

import { useState, useEffect, useMemo, useRef } from "react";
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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Tag,
  Share2,
} from "lucide-react";
import { videoSlug, findVideoBySlug } from "@/lib/videoSlug";
import {
  fetchVideoMessages,
  VIDEO_MESSAGES_QUERY_KEY,
} from "@/lib/videoMessagesClient";
import { useVideoPlayer } from "@/hooks/useVideoPlayer";
import { VideoPlayerDialogs } from "@/components/media/VideoPlayerDialogs";
import { VideoProgressBar } from "@/components/media/VideoProgressBar";

const VIDEOS_PER_PAGE = 12;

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
  const [currentPage, setCurrentPage] = useState(1);

  const player = useVideoPlayer();
  const { selectedVideo, play: playVideo } = player;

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
    if (match) playVideo(match);
  }, [videos, openSlug, playVideo]);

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
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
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
            onChange={(e) => {
              setSelectedMinister(e.target.value);
              setCurrentPage(1);
            }}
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
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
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
                onClick={() => playVideo(video)}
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
              setCurrentPage(1);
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

      <VideoPlayerDialogs player={player} />
    </div>
  );
}
