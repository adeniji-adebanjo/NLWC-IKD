"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { Crown, Medal } from "lucide-react";
import type { LeaderboardEntry } from "@/types/quiz";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  /** The viewer's username, to highlight their row. */
  currentUsername?: string;
}

export default function Leaderboard({
  entries,
  currentUsername,
}: LeaderboardProps) {
  const me = currentUsername?.trim().toLowerCase();
  if (entries.length === 0) {
    return (
      <div className="text-center font-display italic text-xl text-ink/50 py-8">
        No scores yet. Be the first!
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto relative bg-white rounded-sm border border-ink/10 overflow-hidden">
      <span
        aria-hidden
        className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
      />
      <div className="px-5 sm:px-8 pt-7 pb-5 border-b border-ink/15 flex items-center gap-3">
        <Crown className="w-5 h-5 text-primary" strokeWidth={1.5} />
        <h3 className="font-display font-medium text-3xl text-ink">
          Leaderboard
        </h3>
      </div>

      <div className="divide-y divide-ink/10">
        {entries.slice(0, 20).map((entry, i) => {
          const isMe = !!me && entry.username.toLowerCase() === me;
          const rankColors = ["text-primary", "text-ink/70", "text-ink/45"];

          return (
            <motion.div
              key={`${entry.username}-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`relative flex items-center gap-3 px-5 sm:px-8 py-3.5 ${isMe ? "bg-paper" : ""}`}
            >
              {isMe && (
                <span
                  aria-hidden
                  className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary"
                />
              )}
              {/* Rank */}
              <span className="w-8 text-center">
                {i < 3 ? (
                  <Medal
                    className={`w-5 h-5 mx-auto ${rankColors[i]}`}
                    strokeWidth={1.5}
                  />
                ) : (
                  <span className="font-display text-lg text-ink/40 tabular-nums lining-nums">
                    {i + 1}
                  </span>
                )}
              </span>

              {/* Name */}
              <span
                className={`flex-1 font-display text-lg truncate ${isMe ? "text-primary italic" : "text-ink"}`}
              >
                {entry.username}
                {isMe && (
                  <span className="not-italic font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-primary/70 ml-2">
                    (You)
                  </span>
                )}
              </span>

              {/* Score */}
              <span className="font-display text-2xl text-ink tabular-nums lining-nums">
                {entry.total_score}
              </span>

              {/* Quizzes */}
              <span className="text-[11px] text-ink/45 w-20 text-right">
                {entry.quizzes_taken} quiz
                {entry.quizzes_taken !== 1 ? "zes" : ""}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
