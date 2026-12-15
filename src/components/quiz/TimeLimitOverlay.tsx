"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TimeLimitOverlayProps {
  questionCount: number;
  timeLimit: number; // in seconds
  onContinue: () => void;
}

export default function TimeLimitOverlay({
  questionCount,
  timeLimit,
  onContinue,
}: TimeLimitOverlayProps) {
  const minutes = Math.floor(timeLimit / 60);
  const seconds = timeLimit % 60;

  // Format time display
  const timeDisplay =
    minutes > 0
      ? `${minutes} minute${minutes !== 1 ? "s" : ""}`
      : `${seconds} seconds`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-ink/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="relative max-w-md w-full bg-paper rounded-sm shadow-2xl overflow-hidden before:absolute before:top-0 before:left-0 before:z-10 before:h-0.5 before:w-24 before:bg-primary"
      >
        {/* Header with timer icon */}
        <div className="bg-ink px-6 sm:px-8 py-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.04]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -mr-16 -mt-16" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full -ml-12 -mb-12" />
          </div>

          <motion.div
            className="relative w-14 h-14 rounded-full border border-white/15 flex items-center justify-center mx-auto mb-4"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Clock className="w-6 h-6 text-primary" />
          </motion.div>

          <h2 className="font-display text-3xl font-medium text-white mb-2">
            Ready to Start?
          </h2>
          <p className="text-white/65 text-sm">
            Test your knowledge and earn points
          </p>
        </div>

        {/* Content */}
        <div className="px-6 sm:px-8 py-8">
          {/* Quiz info */}
          <div className="mb-8 space-y-4">
            {/* Question count */}
            <div className="flex items-center gap-4 p-4 rounded-sm bg-white border border-ink/10">
              <div className="w-10 h-10 rounded-full border border-ink/15 flex items-center justify-center shrink-0">
                <span className="font-display text-lg font-medium text-ink">
                  Q
                </span>
              </div>
              <div>
                <p className="text-[11px] text-ink/55 font-semibold uppercase tracking-[0.25em]">
                  Questions
                </p>
                <p className="font-display text-2xl font-medium text-ink tabular-nums lining-nums">
                  {questionCount}
                </p>
              </div>
            </div>

            {/* Time limit */}
            <div className="flex items-center gap-4 p-4 rounded-sm bg-white border border-ink/10 border-l-2 border-l-primary">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-[11px] text-primary font-semibold uppercase tracking-[0.25em]">
                  Time Limit
                </p>
                <p className="font-display text-2xl font-medium text-ink tabular-nums lining-nums">
                  {timeDisplay}
                </p>
              </div>
            </div>

            {/* Time per question info */}
            <div className="text-sm text-ink/70 bg-white border-l-2 border-primary px-4 py-3">
              <p className="font-semibold text-ink mb-1">
                ⏱️ Time Per Question
              </p>
              <p>
                You have approximately{" "}
                <span className="font-semibold text-ink">60 seconds</span> per
                question. Answer strategically and move at your own pace!
              </p>
            </div>
          </div>

          {/* Important notes */}
          <div className="mb-8 text-xs text-ink/60 space-y-2">
            <p>
              ✓ Once you start, the timer will count down and you cannot pause
              it
            </p>
            <p>
              ✓ You can answer questions at your own pace within the time limit
            </p>
            <p>
              ✓ When time is up, your answers will be automatically submitted
            </p>
          </div>

          {/* CTA */}
          <Button
            onClick={onContinue}
            className="w-full h-12 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer"
          >
            Let&apos;s Begin <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
