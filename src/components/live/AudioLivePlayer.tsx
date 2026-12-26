"use client";

import React, { useState, useEffect } from "react";
import { Radio, Maximize2, Minimize2 } from "lucide-react";
import { m as motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { isServiceLive, loadScheduleFromApi } from "@/lib/liveSchedule";

/** DOM id of the Waystream embed wrapper — the auto-scroll target on phones. */
export const AUDIO_EMBED_ID = "audio-live-embed";

const WAYSTREAM_EMBED_URL =
  process.env.NEXT_PUBLIC_WAYSTREAM_EMBED_URL ||
  "https://app.waystream.io/embed/nlwcikorodu?orientation=portrait";

/** Height (px) and duration (s) of each bar in the moving waveform. */
const randomWaveform = () =>
  Array.from({ length: 30 }, () => ({
    peak: Math.random() * 40 + 8,
    duration: 0.5 + Math.random(),
  }));

export default function AudioLivePlayer() {
  // Picked once, so the bars keep their rhythm when the player updates.
  const [waveform] = useState(randomWaveform);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isLive, setIsLive] = useState(false);

  // Load dynamic schedule then check live status every 30 seconds
  useEffect(() => {
    const check = () => setIsLive(isServiceLive());
    loadScheduleFromApi().then(check);
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full max-w-4xl mx-auto overflow-hidden sm:overflow-visible">
      <div className="relative bg-ink text-white rounded-sm p-5 sm:p-8 md:p-12 overflow-hidden">
        {/* Short orange rule along the top edge */}
        <span
          aria-hidden
          className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
        />
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
          {/* Audio Visualizer / Status Indicator */}
          <div className="relative w-full md:w-64 shrink-0 px-4 sm:px-0">
            <div className="relative aspect-square max-w-[220px] xs:max-w-[256px] mx-auto">
              <div className="absolute inset-0 rounded-sm border border-white/10 bg-white/[0.03]" />

              <div className="absolute inset-0 flex items-center justify-center">
                <Radio
                  className="w-16 h-16 sm:w-24 sm:h-24 text-primary animate-pulse"
                  strokeWidth={1}
                />
              </div>

              {/* Pulsating circles */}
              <div className="absolute inset-0 rounded-sm border border-primary/50 animate-ping opacity-20" />
              <div className="absolute inset-0 rounded-sm border border-primary/30 animate-ping opacity-10 [animation-delay:0.5s]" />

              {isLive && (
                <div className="absolute top-3 left-3 flex items-center gap-2 bg-ink/85 px-3 py-1 rounded-full border border-white/15">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[10px] font-semibold text-white uppercase tracking-[0.2em]">
                    Live Now
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Info + Controls */}
          <div className="flex-1 w-full space-y-6">
            <div className="space-y-3 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 text-primary">
                <span aria-hidden className="h-px w-8 bg-primary" />
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em]">
                  Audio Broadcast
                </span>
              </div>
              <h3 className="font-display font-medium text-3xl sm:text-4xl lg:text-5xl text-white leading-[1.05] tracking-[-0.01em]">
                NLWC Ikorodu <em className="italic text-primary">Live</em>{" "}
                Stream
              </h3>
              <p className="text-sm sm:text-base text-white/60">
                Listen to our services live via Waystream
              </p>
            </div>

            {/* Waveform Visualization */}
            <div className="h-12 flex items-center justify-center md:justify-start gap-1">
              {waveform.map(({ peak, duration }, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: [8, peak, 8],
                  }}
                  transition={{
                    duration,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="w-1 rounded-full bg-primary/70"
                />
              ))}
            </div>

            {/* Expand / Collapse toggle */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 mx-auto md:mx-0 h-11 px-6 rounded-full border border-white/20 text-white/80 text-xs font-semibold uppercase tracking-[0.15em] hover:border-white hover:text-white transition-colors"
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="w-4 h-4" />
                  Collapse Player
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4" />
                  Show Player
                </>
              )}
            </button>
          </div>
        </div>

        {/* Waystream Embed */}
        <motion.div
          initial={false}
          animate={{
            height: isExpanded ? "auto" : 0,
            opacity: isExpanded ? 1 : 0,
            marginTop: isExpanded ? 32 : 0,
          }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <div
            id={AUDIO_EMBED_ID}
            className={cn(
              // scroll-mt clears the fixed navbar when the page auto-scrolls
              // straight to the embed on phones (see listen-live/page.tsx).
              "rounded-sm overflow-hidden border border-white/10 bg-ink scroll-mt-20",
              isExpanded ? "block" : "hidden",
            )}
          >
            <iframe
              src={WAYSTREAM_EMBED_URL}
              title="NLWC Ikorodu Live Audio Broadcast"
              className="w-full border-none"
              style={{ minHeight: "500px" }}
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
