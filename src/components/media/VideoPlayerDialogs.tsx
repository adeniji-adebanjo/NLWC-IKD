"use client";

import { m as motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import ResumePrompt from "@/components/media/ResumePrompt";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import type { VideoPlayer } from "@/hooks/useVideoPlayer";

/** The "resume where you left off?" prompt and the player for useVideoPlayer. */
export function VideoPlayerDialogs({
  player,
  showDetails = true,
}: {
  player: VideoPlayer;
  /** Show the date, minister and title over the bottom of the video. */
  showDetails?: boolean;
}) {
  const { selectedVideo, resumePrompt, containerRef, close } = player;
  // The player is a modal dialog: Escape closes it, focus stays inside it.
  const dialogRef = useDialogA11y(!!selectedVideo, close);

  return (
    <>
      <AnimatePresence>
        {resumePrompt && (
          <ResumePrompt
            isOpen
            mediaProgress={resumePrompt.savedProgress}
            mediaTitle={resumePrompt.video.title}
            mediaType="video"
            onResume={player.resume}
            onStartOver={player.startOver}
            onDismiss={player.dismissResume}
          />
        )}
      </AnimatePresence>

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
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={selectedVideo.title || "Video message"}
              className="relative w-full max-w-5xl aspect-video bg-black rounded-none sm:rounded-sm overflow-hidden shadow-2xl ring-1 ring-white/10"
            >
              <button
                aria-label="Close video"
                onClick={close}
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-ink/60 hover:bg-primary backdrop-blur-md flex items-center justify-center text-white transition-colors active:scale-90 border border-white/20"
              >
                <X className="w-5 h-5" />
              </button>

              {/* The YouTube API replaces this element with its iframe */}
              <div ref={containerRef} className="w-full h-full relative z-10" />

              {showDetails && (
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
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
