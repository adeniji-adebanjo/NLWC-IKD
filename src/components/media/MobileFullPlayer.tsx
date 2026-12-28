"use client";

import React, { useEffect } from "react";
import { FallbackImage } from "@/components/ui/fallback-image";
import { MarqueeText } from "./MarqueeText";
import {
  Play,
  Pause,
  X,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Download,
  Headphones,
  ChevronDown,
  Repeat2,
  Shuffle,
} from "lucide-react";
import { AnimatePresence, m as motion } from "framer-motion";

function formatTime(time: number): string {
  if (!time || isNaN(time)) return "0:00";
  const totalSeconds = Math.floor(time);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}hr ${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export interface MobileFullPlayerProps {
  show: boolean;
  onClose: () => void;
  onClosePlayer: () => void;
  title: string;
  speaker?: string;
  series?: string;
  thumbnailUrl?: string;
  downloadUrl?: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  isMuted: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onToggleMute: () => void;
  onCycleSpeed: () => void;
  onProgressClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  /** Use "dark" for dark-themed pages, "light" for white/light pages */
  variant?: "dark" | "light";
  /** Repeat mode: "off" = no repeat, "one" = repeat current track */
  repeatMode?: "off" | "one";
  /** Whether shuffle is active */
  isShuffled?: boolean;
  onToggleRepeat?: () => void;
  onToggleShuffle?: () => void;
}

export default function MobileFullPlayer({
  show,
  onClose,
  onClosePlayer,
  title,
  speaker,
  series,
  thumbnailUrl,
  downloadUrl,
  isPlaying,
  currentTime,
  duration,
  playbackRate,
  isMuted,
  onTogglePlay,
  onSeek,
  onToggleMute,
  onCycleSpeed,
  onProgressClick,
  repeatMode = "off",
  isShuffled = false,
  onToggleRepeat,
  onToggleShuffle,
}: MobileFullPlayerProps) {
  // Prevent background scroll when player is shown
  useEffect(() => {
    if (show) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
      };
    }
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          className="fixed inset-0 z-60 bg-ink flex flex-col"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-white/15 text-white/70 hover:border-primary hover:text-primary transition-colors"
              aria-label="Minimize player"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">
              <span aria-hidden className="h-px w-6 bg-primary" />
              Now Playing
              <span aria-hidden className="h-px w-6 bg-primary" />
            </p>
            <button
              onClick={() => {
                onClose();
                onClosePlayer();
              }}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-white/15 text-white/70 hover:border-red-400 hover:text-red-400 transition-colors"
              aria-label="Close player"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Album Art */}
          <div className="flex-1 flex items-center justify-center px-10 py-6">
            <div className="relative w-full max-w-[300px] aspect-square rounded-sm overflow-hidden border border-white/10">
              <FallbackImage
                src={thumbnailUrl}
                alt={title}
                fill
                className="object-cover"
                sizes="300px"
                fallback={
                  <div className="w-full h-full bg-white/5 flex items-center justify-center">
                    <Headphones
                      className="w-20 h-20 text-primary/70"
                      strokeWidth={1}
                    />
                  </div>
                }
              />
              {/* Playing animation overlay */}
              {isPlaying && (
                <div className="absolute bottom-0 left-0 right-0 flex items-end gap-1 h-6 px-4 pb-4 justify-end">
                  {[0, 1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-primary"
                      animate={{
                        height: ["30%", "100%", "50%", "80%", "30%"],
                      }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.15,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Song Info */}
          <div className="px-8 mb-4">
            {/* Sweeps while playing so a long title can be read in full. */}
            <MarqueeText
              text={title}
              active={isPlaying}
              className="font-display text-3xl leading-tight text-white"
            />
            <p className="mt-2 truncate text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
              {speaker}
              {series && ` • ${series}`}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="px-8 mb-6">
            <div
              className="h-1 bg-white/15 cursor-pointer group relative"
              onClick={onProgressClick}
            >
              <div
                className="h-full bg-primary relative transition-all duration-100"
                style={{
                  width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-3.5 bg-white rounded-full ring-4 ring-primary/30" />
              </div>
            </div>
            <div className="flex justify-between mt-3 font-display text-sm text-white/55 tabular-nums lining-nums">
              <span>{formatTime(currentTime)}</span>
              <span>-{formatTime(duration - currentTime)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-6 mb-6">
            <button
              onClick={() => onSeek(-15)}
              className="text-white/60 hover:text-primary transition-colors p-2"
              aria-label="Rewind 15 seconds"
            >
              <SkipBack className="w-7 h-7" />
            </button>

            <button
              onClick={onTogglePlay}
              className="w-18 h-18 rounded-full bg-primary ring-8 ring-primary/15 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="w-8 h-8" />
              ) : (
                <Play className="w-8 h-8 ml-1" />
              )}
            </button>

            <button
              onClick={() => onSeek(15)}
              className="text-white/60 hover:text-primary transition-colors p-2"
              aria-label="Forward 15 seconds"
            >
              <SkipForward className="w-7 h-7" />
            </button>
          </div>

          {/* Secondary Controls */}
          <div className="flex items-center justify-center gap-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] px-8">
            {onToggleShuffle && (
              <button
                onClick={onToggleShuffle}
                className={`w-10 h-10 flex items-center justify-center rounded-full border transition-colors active:scale-95 ${
                  isShuffled
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-white/15 text-white/60 hover:border-primary hover:text-primary"
                }`}
                aria-label={isShuffled ? "Disable shuffle" : "Enable shuffle"}
              >
                <Shuffle className="w-5 h-5" />
              </button>
            )}

            {onToggleRepeat && (
              <button
                onClick={onToggleRepeat}
                className={`w-10 h-10 flex items-center justify-center rounded-full border transition-colors active:scale-95 relative ${
                  repeatMode === "one"
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-white/15 text-white/60 hover:border-primary hover:text-primary"
                }`}
                aria-label={
                  repeatMode === "one" ? "Disable repeat" : "Repeat current"
                }
              >
                <Repeat2 className="w-5 h-5" />
                {repeatMode === "one" && (
                  <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-primary text-white text-[8px] font-bold lining-nums flex items-center justify-center">
                    1
                  </span>
                )}
              </button>
            )}

            <button
              onClick={onCycleSpeed}
              className="flex h-10 items-center justify-center px-4 rounded-full border border-white/15 font-display text-base italic text-white/80 tabular-nums lining-nums hover:border-primary hover:text-primary transition-colors active:scale-95 min-w-[56px]"
              aria-label={`Playback speed ${playbackRate}x`}
            >
              {playbackRate}x
            </button>

            <button
              onClick={onToggleMute}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-white/15 text-white/60 hover:border-primary hover:text-primary transition-colors active:scale-95"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>

            {downloadUrl && (
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full border border-white/15 text-white/60 hover:border-primary hover:text-primary transition-colors active:scale-95"
                aria-label="Download"
              >
                <Download className="w-5 h-5" />
              </a>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
