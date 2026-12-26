"use client";

import {
  Loader2,
  Users,
  BrainCircuit,
  HelpCircle,
  Target,
  BarChart3,
  Trash2,
} from "lucide-react";
import { StatCard } from "@/components/shared/StatCard";
import { m as motion } from "framer-motion";
import { showConfirm } from "@/components/shared/CustomDialog";
import { authFetch } from "@/lib/authClient";
import { toast } from "sonner";
import type { AdminStats } from "@/components/quiz/admin/types";

/** Quiz admin: totals and how players do in each category. */
export function StatsTab({
  loadingStats,
  stats,
  fetchStats,
}: {
  loadingStats: boolean;
  stats: AdminStats | null;
  fetchStats: () => Promise<void>;
}) {
  return (
    <div className="space-y-6">
      {loadingStats ? (
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Loading stats…</span>
        </div>
      ) : stats ? (
        <>
          {/* Overview cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard
              label="Total Players"
              value={stats.totalPlayers}
              icon={Users}
              color="bg-gray-50 text-primary"
            />
            <StatCard
              label="Quizzes Taken"
              value={stats.totalQuizzesTaken}
              icon={BrainCircuit}
              color="bg-gray-50 text-primary"
            />
            <StatCard
              label="Total Answers"
              value={stats.totalAttempts}
              icon={HelpCircle}
              color="bg-gray-50 text-primary"
            />
            <StatCard
              label="Avg Score"
              value={`${stats.avgScore}%`}
              icon={Target}
              color="bg-gray-50 text-primary"
            />
          </div>

          {/* Category breakdown */}
          <div className="bg-white rounded-sm border border-gray-200 p-5 sm:p-6">
            <h3 className="font-display text-xl text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Performance by Category
            </h3>
            {Object.keys(stats.categoryStats).length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(stats.categoryStats)
                  .map(([cat, data]) => ({
                    cat,
                    correct: data.correct,
                    total: data.total,
                    pct:
                      data.total > 0
                        ? Math.round((data.correct / data.total) * 100)
                        : 0,
                  }))
                  .sort((a, b) => b.pct - a.pct)
                  .map(({ cat, correct, total, pct }) => {
                    const tone =
                      pct >= 70
                        ? {
                            ring: "#22c55e",
                            badge: "bg-emerald-50 text-emerald-600",
                            label: "Strong",
                          }
                        : pct >= 50
                          ? {
                              ring: "#f59e0b",
                              badge: "bg-amber-50 text-amber-600",
                              label: "Fair",
                            }
                          : {
                              ring: "#ef4444",
                              badge: "bg-red-50 text-red-600",
                              label: "Needs work",
                            };
                    const radius = 26;
                    const circ = 2 * Math.PI * radius;
                    return (
                      <div
                        key={cat}
                        className="flex items-center gap-4 rounded-sm border border-gray-200 bg-white p-4 hover:border-primary/40 transition-colors"
                      >
                        {/* Circular progress ring */}
                        <div className="relative shrink-0 w-16 h-16">
                          <svg
                            viewBox="0 0 64 64"
                            className="w-16 h-16 -rotate-90"
                          >
                            <circle
                              cx="32"
                              cy="32"
                              r={radius}
                              fill="none"
                              stroke="#f1f5f9"
                              strokeWidth="6"
                            />
                            <motion.circle
                              cx="32"
                              cy="32"
                              r={radius}
                              fill="none"
                              stroke={tone.ring}
                              strokeWidth="6"
                              strokeLinecap="round"
                              strokeDasharray={circ}
                              initial={{ strokeDashoffset: circ }}
                              animate={{
                                strokeDashoffset: circ * (1 - pct / 100),
                              }}
                              transition={{
                                duration: 0.9,
                                ease: "easeOut",
                              }}
                            />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center font-display text-base text-gray-900 tabular-nums lining-nums">
                            {pct}%
                          </span>
                        </div>

                        {/* Category info */}
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-lg text-gray-900 truncate">
                            {cat}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {correct} of {total} correct
                          </p>
                          <span
                            className={`mt-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${tone.badge}`}
                          >
                            {tone.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Reset Stats */}
          <div className="bg-white rounded-sm border border-red-200 p-5 sm:p-6">
            <h3 className="font-display text-xl text-gray-900 mb-2 flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-500" />
              Reset Stats
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              This will permanently delete all quiz attempt records. Player
              accounts will remain but their scores will be cleared.
            </p>
            <button
              onClick={async () => {
                const confirmed = await showConfirm(
                  "Are you sure you want to reset all quiz stats? This will delete all quiz attempt records and reset scores. This action cannot be undone.",
                  {
                    title: "Reset All Stats",
                    confirmLabel: "Reset Stats",
                    cancelLabel: "Cancel",
                  },
                );
                if (!confirmed) return;
                try {
                  const res = await authFetch(
                    "/api/quiz/admin/stats?target=all",
                    { method: "DELETE" },
                  );
                  if (res.ok) {
                    toast.success("All stats and player data have been reset");
                    fetchStats();
                  } else {
                    const err = await res.json().catch(() => null);
                    toast.error(err?.error || "Failed to reset stats");
                  }
                } catch {
                  toast.error("Failed to reset stats");
                }
              }}
              className="px-4 py-2 rounded-full border border-red-200 bg-red-50 text-red-600 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-red-100 transition-colors cursor-pointer flex items-center gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset All Stats
            </button>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-10">
          Failed to load stats.
        </p>
      )}
    </div>
  );
}
