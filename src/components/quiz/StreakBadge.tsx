"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { Flame } from "lucide-react";

interface StreakBadgeProps {
  streak: number;
}

export default function StreakBadge({ streak }: StreakBadgeProps) {
  if (streak < 3) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-2 px-4 py-2 rounded-full border border-primary/40 bg-white"
    >
      <motion.div
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <Flame className="w-4 h-4 text-primary" strokeWidth={1.75} />
      </motion.div>
      <span className="text-xs font-semibold text-ink/75">
        {streak}-day streak: reviewed explanations on passed questions
      </span>
    </motion.div>
  );
}
