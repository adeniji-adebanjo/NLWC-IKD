"use client";

import { useState, useEffect } from "react";
import PageHeader from "@/components/shared/PageHeader";
import SectionContainer from "@/components/shared/SectionContainer";
import LivePlayer from "@/components/live/LivePlayer";
import ServiceCountdown from "@/components/live/ServiceCountdown";
import Image from "next/image";
import {
  ArrowRight,
  Play,
  Calendar,
  User,
  Youtube,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { m as motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { isServiceLive, loadScheduleFromApi } from "@/lib/liveSchedule";
import {
  fetchVideoMessages,
  VIDEO_MESSAGES_QUERY_KEY,
} from "@/lib/videoMessagesClient";
import { useVideoPlayer } from "@/hooks/useVideoPlayer";
import { VideoPlayerDialogs } from "@/components/media/VideoPlayerDialogs";
import { VideoProgressBar } from "@/components/media/VideoProgressBar";

export default function LivePage() {
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const check = () => setIsLive(isServiceLive());
    loadScheduleFromApi().then(check);
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, []);

  const {
    data: videos = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: VIDEO_MESSAGES_QUERY_KEY,
    queryFn: fetchVideoMessages,
    staleTime: 5 * 60 * 1000,
  });

  const player = useVideoPlayer();

  // Scroll to top on mount — delayed so it runs after Next.js scroll restoration.
  // Skip when a #hash is present (e.g. /live#live-player from the listen-live page).
  useEffect(() => {
    if (window.location.hash) return;
    // Use a small timeout + rAF to run after Next.js scroll restoration
    const timeout = setTimeout(() => {
      requestAnimationFrame(() =>
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }),
      );
    }, 50);
    return () => clearTimeout(timeout);
  }, []);

  const recentVideos = videos.slice(0, 3);

  return (
    <div>
      <PageHeader
        title="Video Broadcast"
        subtitle="Experience the glory in high definition. Watch our live services and special events from anywhere in the world."
        backgroundImage="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2070&auto=format&fit=crop"
      />

      <SectionContainer
        id="live-player"
        className="bg-paper pt-10 sm:pt-16 pb-12 sm:pb-20"
      >
        <LivePlayer />
      </SectionContainer>

      <SectionContainer className="bg-white border-y border-ink/10 overflow-hidden pt-14 sm:pt-20 pb-14 sm:pb-20">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="space-y-8">
            <div className="space-y-4 text-center lg:text-left">
              <h4 className="flex items-center justify-center lg:justify-start gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55">
                <span aria-hidden className="h-px w-8 bg-primary" />
                Video Experience
              </h4>
              <h2 className="pt-2 font-display font-medium text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] text-ink">
                Immersive <br className="hidden sm:block" />
                <em className="italic text-primary">Live Worship</em>
              </h2>
              <p className="text-base sm:text-lg text-ink/65 leading-relaxed">
                Join our visual broadcast for a multi-camera production that
                brings the sanctuary environment directly to your home. Best
                enjoyed on large screens.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
              {isLive && (
                <Link
                  href="/welcome"
                  className="inline-flex items-center justify-center h-12 px-7 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors gap-2 group"
                >
                  <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                  First Timer?
                </Link>
              )}
              {/* <button className="h-12 sm:h-14 px-8 sm:px-10 rounded-full bg-primary text-white font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform text-sm sm:text-base">
                Set Reminder
              </button> */}
              <Link
                href="/listen-live"
                className="inline-flex items-center justify-center h-12 px-7 rounded-full border border-ink/15 text-ink text-xs font-semibold uppercase tracking-[0.15em] hover:border-ink transition-colors"
              >
                Switch to Audio
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative bg-paper p-5 sm:p-12 rounded-sm border border-ink/10">
              <span
                aria-hidden
                className="absolute top-0 left-0 h-0.5 w-20 bg-primary"
              />
              <ServiceCountdown />
            </div>
          </div>
        </div>
      </SectionContainer>

      <SectionContainer className="bg-paper">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <h4 className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55">
              <span aria-hidden className="h-px w-8 bg-primary" />
              Recent Broadcasts
            </h4>
            <h2 className="pt-4 font-display font-medium text-4xl sm:text-5xl leading-[1.05] tracking-[-0.015em] text-ink">
              Experience <em className="italic text-primary">Archives</em>
            </h2>
          </div>
          <Link
            href="/video-messages"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-ink hover:text-primary transition-colors group"
          >
            View Full Archive
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-video rounded-sm" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-16 font-display italic text-xl text-ink/55">
            Failed to load recent video messages.
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {recentVideos.map((video, index) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.3 } }}
                className="group relative flex flex-col bg-white rounded-sm border border-ink/10 overflow-hidden hover:border-ink/30 transition-colors duration-300 cursor-pointer"
                onClick={() => player.play(video)}
              >
                {/* Video Thumbnail */}
                <span
                  aria-hidden
                  className="absolute top-0 left-0 z-20 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"
                />
                <div className="relative aspect-video overflow-hidden bg-ink">
                  <Image
                    src={`https://img.youtube.com/vi/${video.id}/maxresdefault.jpg`}
                    alt={video.title || "Video thumbnail"}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-ink/15 group-hover:bg-ink/40 transition-colors duration-500" />

                  {/* Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-ink/50 backdrop-blur-sm border border-white/25 flex items-center justify-center group-hover:bg-primary group-hover:border-primary transition-colors duration-300">
                      <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                    </div>
                  </div>

                  {/* Progress bar overlay */}
                  <VideoProgressBar videoId={video.id} />
                </div>

                {/* Content */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar
                          className="w-3.5 h-3.5 text-primary"
                          strokeWidth={1.75}
                        />
                        <span className="text-[11px] tabular-nums text-ink/55">
                          {video.date}
                        </span>
                      </div>
                      {video.minister && (
                        <div className="flex items-center gap-1.5 min-w-0 text-ink/55 text-[10px] font-semibold uppercase tracking-[0.15em]">
                          <User
                            className="w-3 h-3 shrink-0 text-primary"
                            strokeWidth={1.75}
                          />
                          {video.minister}
                        </div>
                      )}
                    </div>
                    <h3 className="font-display font-medium text-2xl text-ink leading-tight group-hover:text-primary transition-colors line-clamp-2">
                      {video.title}
                    </h3>
                  </div>

                  <div className="mt-5 pt-4 border-t border-dashed border-ink/15 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                      <span aria-hidden className="h-px w-4 bg-primary" />
                      {video.serviceCategory || "Video Message"}
                    </span>
                    <Youtube
                      className="w-5 h-5 text-ink/25 group-hover:text-ink/60 transition-colors"
                      strokeWidth={1.5}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </SectionContainer>

      <VideoPlayerDialogs player={player} />
    </div>
  );
}
