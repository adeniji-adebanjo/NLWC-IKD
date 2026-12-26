"use client";

import {
  Loader2,
  Users,
  Trash2,
  KeyRound,
  Trophy,
  Clock,
  LifeBuoy,
} from "lucide-react";
import { showConfirm } from "@/components/shared/CustomDialog";
import { authFetch } from "@/lib/authClient";
import { toast } from "sonner";
import { SearchInput } from "@/components/shared/SearchInput";
import { AnimatePresence, m as motion } from "framer-motion";
import type React from "react";
import type { AdminStats, PlayerSession } from "@/components/quiz/admin/types";

/** Quiz admin: the players, with recovery codes and bulk actions. */
export function PlayersTab({
  loadingStats,
  stats,
  setPlayerView,
  setSelectedPlayerIds,
  playerView,
  recentPlayers,
  allPlayers,
  fetchStats,
  playerSearch,
  setPlayerSearch,
  playerQuery,
  shownPlayers,
  playersInView,
  selectedPlayerIds,
  handleBulkResetSecurity,
  bulkActing,
  handleBulkRemovePlayers,
  toggleSelectAllPlayers,
  playerRank,
  togglePlayerSelected,
  issuingCodeId,
  handleIssueRecoveryCode,
  resettingSecId,
  setResettingSecId,
  deletingPlayerId,
  setDeletingPlayerId,
}: {
  loadingStats: boolean;
  stats: AdminStats | null;
  setPlayerView: React.Dispatch<React.SetStateAction<"all" | "recent">>;
  setSelectedPlayerIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  playerView: "all" | "recent";
  recentPlayers: PlayerSession[];
  allPlayers: PlayerSession[];
  fetchStats: () => Promise<void>;
  playerSearch: string;
  setPlayerSearch: React.Dispatch<React.SetStateAction<string>>;
  playerQuery: string;
  shownPlayers: PlayerSession[];
  playersInView: PlayerSession[];
  selectedPlayerIds: Set<string>;
  handleBulkResetSecurity: () => Promise<void>;
  bulkActing: "security" | "remove" | null;
  handleBulkRemovePlayers: () => Promise<void>;
  toggleSelectAllPlayers: () => void;
  playerRank: Map<string, number>;
  togglePlayerSelected: (sessionId: string) => void;
  issuingCodeId: string | null;
  handleIssueRecoveryCode: (player: PlayerSession) => Promise<void>;
  resettingSecId: string | null;
  setResettingSecId: React.Dispatch<React.SetStateAction<string | null>>;
  deletingPlayerId: string | null;
  setDeletingPlayerId: React.Dispatch<React.SetStateAction<string | null>>;
}) {
  return (
    <div className="space-y-4">
      {loadingStats ? (
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Loading players…</span>
        </div>
      ) : stats && stats.recentSessions.length > 0 ? (
        <div className="bg-white rounded-sm border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="font-display text-xl text-gray-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Players
              </h3>
              <div className="inline-flex rounded-full border border-gray-200 p-0.5">
                <button
                  onClick={() => {
                    setPlayerView("recent");
                    setSelectedPlayerIds(new Set());
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    playerView === "recent"
                      ? "bg-primary text-white"
                      : "text-gray-500 hover:text-primary"
                  }`}
                >
                  Recent ({recentPlayers.length})
                </button>
                <button
                  onClick={() => {
                    setPlayerView("all");
                    setSelectedPlayerIds(new Set());
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    playerView === "all"
                      ? "bg-primary text-white"
                      : "text-gray-500 hover:text-primary"
                  }`}
                >
                  All ({allPlayers.length})
                </button>
              </div>
            </div>
            <button
              onClick={async () => {
                const confirmed = await showConfirm(
                  "Are you sure you want to remove all players and their stats? This will delete all player sessions and quiz attempts. This action cannot be undone.",
                  {
                    title: "Remove All Players",
                    confirmLabel: "Remove All",
                    cancelLabel: "Cancel",
                  },
                );
                if (!confirmed) return;
                try {
                  const res = await authFetch(
                    "/api/quiz/admin/stats?target=players",
                    { method: "DELETE" },
                  );
                  if (res.ok) {
                    toast.success("All players and stats have been reset");
                    fetchStats();
                  } else {
                    const err = await res.json().catch(() => null);
                    toast.error(err?.error || "Failed to remove players");
                  }
                } catch {
                  toast.error("Failed to remove players");
                }
              }}
              className="px-3 py-1.5 rounded-full border border-red-200 bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Trash2 className="w-3 h-3" />
              Remove All
            </button>
          </div>

          {/* Search — filters the loaded list in memory, no refetch */}
          <div className="px-5 py-3 border-b border-gray-100">
            <SearchInput
              value={playerSearch}
              onChange={(v) => {
                setPlayerSearch(v);
                // A narrowed list must not keep hidden rows selected.
                setSelectedPlayerIds(new Set());
              }}
              placeholder="Search players by name or session ID…"
              className="h-10 pl-11 pr-4 bg-gray-50 focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
            {playerQuery && (
              <p className="mt-2 text-xs text-muted-foreground">
                {shownPlayers.length} of {playersInView.length}{" "}
                {playersInView.length === 1 ? "player" : "players"} match
                &ldquo;{playerSearch.trim()}&rdquo;
              </p>
            )}
          </div>

          {/* Bulk action toolbar — shown when one or more players selected */}
          <AnimatePresence>
            {selectedPlayerIds.size > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden bg-primary/5 border-b border-primary/10"
              >
                <div className="px-5 py-3 flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700">
                    {selectedPlayerIds.size} selected
                  </span>
                  <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                    <button
                      onClick={handleBulkResetSecurity}
                      disabled={bulkActing !== null}
                      className="px-3 py-1.5 rounded-full bg-white border border-gray-300 text-primary text-xs font-semibold hover:border-primary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                    >
                      {bulkActing === "security" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <KeyRound className="w-3.5 h-3.5" />
                      )}
                      Reset Security
                    </button>
                    <button
                      onClick={handleBulkRemovePlayers}
                      disabled={bulkActing !== null}
                      className="px-3 py-1.5 rounded-full border border-red-200 bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                    >
                      {bulkActing === "remove" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      Remove Selected
                    </button>
                    <button
                      onClick={() => setSelectedPlayerIds(new Set())}
                      disabled={bulkActing !== null}
                      className="px-3 py-1.5 rounded-full text-gray-500 text-xs font-semibold hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all players"
                      checked={
                        selectedPlayerIds.size > 0 &&
                        selectedPlayerIds.size === shownPlayers.length
                      }
                      onChange={toggleSelectAllPlayers}
                      className="w-4 h-4 accent-primary cursor-pointer align-middle"
                    />
                  </th>
                  <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-500 uppercase tracking-[0.2em]">
                    Player
                  </th>
                  <th className="text-center px-3 py-3 text-[11px] font-semibold text-gray-500 uppercase tracking-[0.2em]">
                    Score
                  </th>
                  <th className="text-center px-3 py-3 text-[11px] font-semibold text-gray-500 uppercase tracking-[0.2em]">
                    Quizzes
                  </th>
                  <th className="text-right px-5 py-3 text-[11px] font-semibold text-gray-500 uppercase tracking-[0.2em]">
                    Last Active
                  </th>
                  <th className="text-center px-3 py-3 text-[11px] font-semibold text-gray-500 uppercase tracking-[0.2em]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {shownPlayers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-14">
                      <div className="flex flex-col items-center justify-center text-gray-400">
                        <Users className="w-10 h-10 mb-3 opacity-30" />
                        <p className="text-sm font-medium">
                          No players match &ldquo;{playerSearch.trim()}
                          &rdquo;
                        </p>
                        <button
                          onClick={() => setPlayerSearch("")}
                          className="text-xs mt-1 text-primary font-medium hover:underline cursor-pointer"
                        >
                          Clear search
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
                {shownPlayers.map((s) => {
                  const idx = playerRank.get(s.session_id) ?? 0;
                  return (
                    <tr
                      key={s.session_id}
                      className={`transition-colors ${
                        selectedPlayerIds.has(s.session_id)
                          ? "bg-primary/5"
                          : "hover:bg-gray-50/50"
                      }`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${s.username}`}
                          checked={selectedPlayerIds.has(s.session_id)}
                          onChange={() => togglePlayerSelected(s.session_id)}
                          className="w-4 h-4 accent-primary cursor-pointer align-middle"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              idx === 0
                                ? "bg-primary text-white"
                                : idx === 1
                                  ? "bg-gray-200 text-gray-700"
                                  : idx === 2
                                    ? "bg-primary/15 text-primary"
                                    : "border border-gray-200 text-gray-500"
                            }`}
                          >
                            {idx < 3 ? (
                              <Trophy className="w-3.5 h-3.5" />
                            ) : (
                              s.username.charAt(0).toUpperCase()
                            )}
                          </div>
                          <span className="font-medium text-gray-900">
                            {s.username}
                          </span>
                        </div>
                      </td>
                      <td className="text-center px-3 py-3 font-semibold text-gray-900">
                        {s.total_score}
                      </td>
                      <td className="text-center px-3 py-3 text-muted-foreground">
                        {s.quizzes_taken}
                      </td>
                      <td className="text-right px-5 py-3 text-xs text-muted-foreground">
                        <span className="flex items-center justify-end gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(s.last_active).toLocaleDateString("en-NG", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                      <td className="text-center px-3 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            disabled={issuingCodeId === s.session_id}
                            onClick={() => handleIssueRecoveryCode(s)}
                            className="p-1.5 rounded-full text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title={`Issue a recovery code for ${s.username} (locked out / no security question)`}
                          >
                            {issuingCodeId === s.session_id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <LifeBuoy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            disabled={resettingSecId === s.session_id}
                            onClick={async () => {
                              const confirmed = await showConfirm(
                                `Clear the security question for "${s.username}"? Next time they open the quiz on their current device they'll be asked to set a new one (the 30-day change limit is bypassed). If they're locked out of a new device, issue a recovery code instead.`,
                                {
                                  title: "Reset Security Question",
                                  confirmLabel: "Reset",
                                  cancelLabel: "Cancel",
                                },
                              );
                              if (!confirmed) return;
                              setResettingSecId(s.session_id);
                              try {
                                const res = await authFetch(
                                  "/api/quiz/admin/security-reset",
                                  {
                                    method: "POST",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      session_id: s.session_id,
                                    }),
                                  },
                                );
                                if (res.ok) {
                                  toast.success(
                                    `Security question reset for ${s.username}`,
                                  );
                                } else {
                                  const err = await res
                                    .json()
                                    .catch(() => null);
                                  toast.error(err?.error || "Failed to reset");
                                }
                              } catch {
                                toast.error(
                                  "Failed to reset security question",
                                );
                              } finally {
                                setResettingSecId(null);
                              }
                            }}
                            className="p-1.5 rounded-full text-gray-400 hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title={`Clear security question for ${s.username}`}
                          >
                            {resettingSecId === s.session_id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <KeyRound className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            disabled={deletingPlayerId === s.session_id}
                            onClick={async () => {
                              const confirmed = await showConfirm(
                                `Remove player "${s.username}" and all their quiz data? This cannot be undone.`,
                                {
                                  title: "Remove Player",
                                  confirmLabel: "Remove",
                                  cancelLabel: "Cancel",
                                },
                              );
                              if (!confirmed) return;
                              setDeletingPlayerId(s.session_id);
                              try {
                                const res = await authFetch(
                                  `/api/quiz/admin/stats?session_id=${encodeURIComponent(s.session_id)}`,
                                  { method: "DELETE" },
                                );
                                if (res.ok) {
                                  toast.success(`Removed ${s.username}`);
                                  fetchStats();
                                } else {
                                  const err = await res
                                    .json()
                                    .catch(() => null);
                                  toast.error(
                                    err?.error || "Failed to remove player",
                                  );
                                }
                              } catch {
                                toast.error("Failed to remove player");
                              } finally {
                                setDeletingPlayerId(null);
                              }
                            }}
                            className="p-1.5 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            title={`Remove ${s.username}`}
                          >
                            {deletingPlayerId === s.session_id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20">
          <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-medium">
            No players yet. Share the quiz to get started!
          </p>
        </div>
      )}
    </div>
  );
}
