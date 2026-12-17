"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { X, Headphones, FastForward, RotateCcw } from "lucide-react";
import { formatProgressTime, type SavedProgress } from "@/utils/sermonProgress";
import type { AudioSermon } from "@/lib/audioSermons";

/** Offers to carry on from where this message was left. */
export function ResumeSermonPrompt({
  resumePrompt,
  handleDismissResume,
  handleResume,
  handleStartOver,
}: {
  resumePrompt: { sermon: AudioSermon; savedProgress: SavedProgress } | null;
  handleDismissResume: () => void;
  handleResume: () => void;
  handleStartOver: () => void;
}) {
  return (
    <AnimatePresence>
      {resumePrompt && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={handleDismissResume}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 400 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-paper rounded-sm shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="relative bg-ink p-6 text-white border-b-2 border-primary">
              <button
                onClick={handleDismissResume}
                className="absolute top-4 right-4 w-8 h-8 rounded-full border border-white/20 hover:bg-white/10 flex items-center justify-center transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full border border-primary/60 text-primary flex items-center justify-center shrink-0">
                  <Headphones className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-primary text-[11px] font-semibold uppercase tracking-[0.25em]">
                    Resume Listening
                  </p>
                  <h3 className="mt-1 font-display text-xl sm:text-2xl leading-snug line-clamp-2">
                    {resumePrompt.sermon.title}
                  </h3>
                </div>
              </div>

              {/* Progress Indicator */}
              <div className="mt-2">
                <div className="flex justify-between text-xs text-white/60 mb-1.5 tabular-nums">
                  <span>
                    Listened:{" "}
                    {formatProgressTime(resumePrompt.savedProgress.currentTime)}
                  </span>
                  {resumePrompt.savedProgress.duration > 0 && (
                    <span>
                      Total:{" "}
                      {formatProgressTime(resumePrompt.savedProgress.duration)}
                    </span>
                  )}
                </div>
                <div className="h-0.5 bg-white/15 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${resumePrompt.savedProgress.duration > 0 ? (resumePrompt.savedProgress.currentTime / resumePrompt.savedProgress.duration) * 100 : 0}%`,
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
                onClick={handleResume}
                className="w-full flex items-center justify-center gap-3 h-13 rounded-full bg-primary text-white font-semibold text-sm hover:bg-ink transition-colors active:scale-[0.98]"
                id="resume-playback"
              >
                <FastForward className="w-5 h-5" />
                Continue from{" "}
                {formatProgressTime(resumePrompt.savedProgress.currentTime)}
              </button>
              <button
                onClick={handleStartOver}
                className="w-full flex items-center justify-center gap-3 h-13 rounded-full border border-ink/15 text-ink/75 font-semibold text-sm hover:border-ink hover:text-ink transition-colors active:scale-[0.98]"
                id="start-over"
              >
                <RotateCcw className="w-5 h-5" />
                Start Over
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
