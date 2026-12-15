"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { X, FastForward, RotateCcw, Headphones, Play } from "lucide-react";
import { MediaProgress, formatProgressTime } from "@/lib/mediaProgress";

interface ResumePromptProps {
  isOpen: boolean;
  mediaProgress: MediaProgress | null;
  mediaTitle?: string;
  mediaThumbnailUrl?: string;
  mediaType?: "audio" | "video";
  onResume: () => void;
  onStartOver: () => void;
  onDismiss: () => void;
}

export default function ResumePrompt({
  isOpen,
  mediaProgress,
  mediaTitle,
  mediaThumbnailUrl,
  mediaType = "audio",
  onResume,
  onStartOver,
  onDismiss,
}: ResumePromptProps) {
  if (!isOpen || !mediaProgress) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm"
      onClick={onDismiss}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 400 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-paper rounded-sm border border-ink/10 shadow-2xl shadow-ink/20 overflow-hidden"
      >
        {/* Header */}
        <div className="relative bg-ink p-6 text-white">
          <button
            onClick={onDismiss}
            className="absolute top-4 right-4 w-8 h-8 rounded-full border border-white/20 text-white/70 hover:border-primary hover:text-primary flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-4 mb-4 pr-10">
            <div className="w-11 h-11 shrink-0 rounded-full border border-white/15 flex items-center justify-center text-primary">
              {mediaType === "video" ? (
                <Play className="w-5 h-5" />
              ) : (
                <Headphones className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-white/55 text-[11px] font-semibold uppercase tracking-[0.25em]">
                Resume {mediaType === "video" ? "Watching" : "Listening"}
              </p>
              <h3 className="mt-1 font-display text-xl sm:text-2xl leading-snug line-clamp-2">
                {mediaTitle || mediaProgress.title}
              </h3>
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="mt-2">
            <div className="flex justify-between font-display text-sm italic text-white/60 tabular-nums lining-nums mb-2">
              <span>
                {mediaType === "video" ? "Watched" : "Listened"}:{" "}
                {formatProgressTime(mediaProgress.currentTime)}
              </span>
              {mediaProgress.duration > 0 && (
                <span>Total: {formatProgressTime(mediaProgress.duration)}</span>
              )}
            </div>
            <div className="h-1 bg-white/15 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${mediaProgress.duration > 0 ? (mediaProgress.currentTime / mediaProgress.duration) * 100 : 0}%`,
                }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full bg-primary"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-5 space-y-3">
          <button
            onClick={onResume}
            className="w-full flex items-center justify-center gap-3 h-12 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.15em] tabular-nums hover:bg-ink transition-colors active:scale-[0.98]"
          >
            <FastForward className="w-4 h-4" />
            Continue from {formatProgressTime(mediaProgress.currentTime)}
          </button>
          <button
            onClick={onStartOver}
            className="w-full flex items-center justify-center gap-3 h-12 rounded-full border border-ink/20 text-ink text-[11px] font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary transition-colors active:scale-[0.98]"
          >
            <RotateCcw className="w-4 h-4" />
            {mediaType === "video" ? "Watch Again" : "Listen Again"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
