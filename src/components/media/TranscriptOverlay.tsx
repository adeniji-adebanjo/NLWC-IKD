"use client";

import React, { useEffect, useState } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import TranscriptContent from "@/components/shared/TranscriptContent";
import { logError } from "@/lib/devLog";
import Link from "next/link";

interface TranscriptOverlayProps {
  isOpen: boolean;
  slug: string;
  title: string;
  speaker?: string;
  onClose: () => void;
}

interface TranscriptData {
  title: string;
  content: string;
  speaker?: string;
  date?: string;
  formattedDate?: string;
}

/**
 * Overlay modal for displaying matched sermon transcripts inline
 * instead of navigating to a separate detail page
 */
export default function TranscriptOverlay({
  isOpen,
  slug,
  title,
  speaker,
  onClose,
}: TranscriptOverlayProps) {
  const [transcript, setTranscript] = useState<TranscriptData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch transcript content when overlay opens
  useEffect(() => {
    if (!isOpen || !slug) {
      setTranscript(null);
      setError(null);
      return;
    }

    const fetchTranscript = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/transcripts/${slug}`);
        if (!res.ok) {
          throw new Error("Failed to fetch transcript");
        }
        const json = await res.json();
        setTranscript(json.data);
      } catch (err) {
        logError("Error fetching transcript:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load transcript. Please try again.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchTranscript();
  }, [isOpen, slug]);

  // Scripture references here are handled by the scoped ScriptureProvider that
  // ScriptureContent now carries internally — NOT Logos RefTagger.
  //
  // RefTagger positions its popup in DOCUMENT space. This modal is `position:
  // fixed` with its own scroll container, so that popup lands in the wrong place
  // entirely: on desktop it renders outside/behind the modal (the verse never
  // appears on hover), and on mobile it gets injected into the scrolling subtree
  // and blows out the layout. The in-app provider renders through a portal with
  // viewport-relative `fixed` coordinates, so it lands correctly.

  // Close on escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-40"
          />

          {/* Modal - Responsive Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-1 xs:inset-2 sm:inset-4 md:inset-8 z-50 flex flex-col bg-paper rounded-sm border border-ink/10 shadow-2xl shadow-ink/20 overflow-hidden w-full mx-auto max-h-[calc(100vh-0.5rem)] xs:max-h-[calc(100vh-1rem)] sm:max-h-[calc(100vh-2rem)] md:max-w-4xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2 xs:gap-3 relative p-4 sm:p-6 md:p-8 border-b border-ink/10 bg-white shrink-0">
              <span
                aria-hidden
                className="absolute left-0 top-0 h-0.5 w-20 bg-primary"
              />
              <div className="flex-1 min-w-0 pr-1">
                <p className="mb-2 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55">
                  <span aria-hidden className="h-px w-8 bg-primary" />
                  Transcript
                </p>
                <h2 className="font-display text-2xl sm:text-3xl md:text-4xl text-ink line-clamp-2 break-words leading-tight">
                  {title}
                </h2>
                {speaker && (
                  <p className="mt-2 truncate font-display text-base italic text-primary">
                    {speaker}
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                className="shrink-0 flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink/60 hover:border-primary hover:text-primary transition-colors"
                aria-label="Close transcript"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-6 sm:px-10 sm:py-10 md:px-14 relative">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-5 h-5 xs:w-6 xs:h-6 sm:w-8 sm:h-8 text-primary animate-spin" />
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-4 xs:py-6">
                  <p className="text-red-600 font-medium mb-2 text-sm">
                    {error}
                  </p>
                  <p className="font-display text-lg italic text-ink/55 mb-5">
                    Visit the transcripts page for more options
                  </p>
                  <Link
                    href="/transcripts"
                    className="inline-flex h-11 items-center px-6 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors"
                  >
                    View All Transcripts
                  </Link>
                </div>
              ) : transcript ? (
                <div className="mx-auto w-full max-w-3xl break-words overflow-x-hidden">
                  <TranscriptContent content={transcript.content} />
                </div>
              ) : null}
            </div>

            {/* Footer */}
            <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-2 xs:gap-3 px-4 py-3 sm:px-6 sm:py-4 md:px-8 border-t border-dashed border-ink/15 bg-white shrink-0">
              <p className="hidden sm:block text-xs text-ink/45 order-2 xs:order-1 line-clamp-1">
                Press{" "}
                <kbd className="px-1.5 py-0.5 border border-ink/15 rounded-sm text-[10px] font-mono text-ink/60">
                  ESC
                </kbd>{" "}
                to close
              </p>
              <div className="flex flex-row gap-1.5 xs:gap-2 order-1 xs:order-2 w-full xs:w-auto">
                <button
                  onClick={onClose}
                  className="inline-flex h-11 items-center justify-center px-6 rounded-full border border-ink/20 text-ink text-[11px] font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary transition-colors flex-1 xs:flex-none"
                >
                  Close
                </button>
                <a
                  href={`/transcripts/${slug}`}
                  className="inline-flex h-11 items-center justify-center px-6 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors text-center flex-1 xs:flex-none"
                >
                  View Full Page
                </a>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
