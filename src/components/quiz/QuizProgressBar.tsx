"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { Trophy } from "lucide-react";

interface QuizProgressBarProps {
  correct: number;
  total: number;
  current: number;
}

export default function QuizProgressBar({
  correct,
  total,
  current,
}: QuizProgressBarProps) {
  const percentage = (correct / current) * 100 || 0;
  const progress = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 divide-x divide-ink/10 border-y border-ink/10 bg-white">
        <div className="py-4 px-3 text-center">
          <p className="text-[10px] sm:text-[11px] text-ink/55 font-semibold uppercase tracking-[0.25em] mb-1">
            Question
          </p>
          <p className="font-display text-3xl font-medium text-primary tabular-nums lining-nums">
            {current}
          </p>
        </div>
        <div className="py-4 px-3 text-center">
          <p className="text-[10px] sm:text-[11px] text-ink/55 font-semibold uppercase tracking-[0.25em] mb-1 flex items-center justify-center gap-1">
            <Trophy className="w-3 h-3 text-primary" /> Correct
          </p>
          <p className="font-display text-3xl font-medium text-ink tabular-nums lining-nums">
            {correct}
          </p>
        </div>
        <div className="py-4 px-3 text-center">
          <p className="text-[10px] sm:text-[11px] text-ink/55 font-semibold uppercase tracking-[0.25em] mb-1">
            Score
          </p>
          <p className="font-display text-3xl font-medium text-ink tabular-nums lining-nums">
            {Math.round(percentage)}%
          </p>
        </div>
      </div>

      {/* Progress Bar - only show if total > 0 */}
      {total > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-ink/55 uppercase tracking-[0.25em]">
              Quiz Progress
            </p>
            <p className="text-xs font-semibold text-ink/70 tabular-nums lining-nums">
              {Math.round(progress)}%
            </p>
          </div>
          <div className="h-0.5 bg-ink/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
              className="h-full bg-primary"
            />
          </div>
        </div>
      )}
    </div>
  );
}
