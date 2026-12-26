"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { Zap } from "lucide-react";

interface MasteryProgressBarProps {
  masteryPercent: number;
}

export default function MasteryProgressBar({
  masteryPercent,
}: MasteryProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, masteryPercent));

  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-sm bg-white border border-ink/10">
      <Zap className="w-4 h-4 text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[11px] font-semibold text-ink/55 uppercase tracking-[0.25em]">
            Mastery
          </p>
          <p className="text-xs font-semibold text-ink tabular-nums lining-nums">
            {clamped}%
          </p>
        </div>
        <div className="h-0.5 bg-ink/10 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${clamped}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-full bg-primary"
          />
        </div>
      </div>
    </div>
  );
}
