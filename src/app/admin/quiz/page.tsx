"use client";

import React, { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import {
  Plus,
  Loader2,
  BarChart3,
  Users,
  HelpCircle,
  BookOpen,
  Target,
  Download,
  Upload,
  Tags,
} from "lucide-react";
import { toast } from "sonner";
import type { QuizCategory, QuizQuestion } from "@/types/quiz";
import { showConfirm } from "@/components/shared/CustomDialog";
import { StatCard } from "@/components/shared/StatCard";
import {
  exportQuizAsJSON,
  exportQuizAsCSV,
  importQuizFromFile,
  downloadFile,
  setValidCategories,
} from "@/lib/quizImportExport";
// The /api/quiz/admin/* routes require a valid admin token — every admin call
// goes through authFetch so the Firebase ID token is always attached.
import { authFetch } from "@/lib/authClient";
import {
  AdminStats,
  PlayerSession,
  ActiveTab,
  ModalMode,
  IssuedRecovery,
  DEFAULT_CATEGORIES,
} from "@/components/quiz/admin/types";
import { RecoveryCodeModal } from "@/components/quiz/admin/RecoveryCodeModal";
import { QuestionModal } from "@/components/quiz/admin/QuestionModal";
import { QuestionsTab } from "@/components/quiz/admin/QuestionsTab";
import { StatsTab } from "@/components/quiz/admin/StatsTab";
import { PlayersTab } from "@/components/quiz/admin/PlayersTab";
import { CategoriesTab } from "@/components/quiz/admin/CategoriesTab";

export default function AdminQuizPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("questions");

  // Questions state
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loadingQ, setLoadingQ] = useState(true);
  const [searchQ, setSearchQ] = useState("");
  const [filterCategory, setFilterCategory] = useState<QuizCategory | "all">(
    "all",
  );

  // Stats state
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Modal state
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Player management state
  const [deletingPlayerId, setDeletingPlayerId] = useState<string | null>(null);
  const [resettingSecId, setResettingSecId] = useState<string | null>(null);
  // Recovery codes for locked-out players (no security question, or forgot it)
  const [playerSearch, setPlayerSearch] = useState("");
  const [issuingCodeId, setIssuingCodeId] = useState<string | null>(null);
  const [issuedRecovery, setIssuedRecovery] = useState<IssuedRecovery | null>(
    null,
  );
  // Bulk-action state (Players tab)
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<Set<string>>(
    new Set(),
  );
  const [bulkActing, setBulkActing] = useState<null | "remove" | "security">(
    null,
  );
  // Players tab view: "recent" (last 20 active) or "all" players
  const [playerView, setPlayerView] = useState<"recent" | "all">("recent");

  // Import/Export state
  const [importingFile, setImportingFile] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);

  // Categories state (dynamic from DB)
  const [categories, setCategories] =
    useState<QuizCategory[]>(DEFAULT_CATEGORIES);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(
    null,
  );
  const [dbCategories, setDbCategories] = useState<
    { id: string; name: string; created_at: string }[]
  >([]);

  // ── Fetch categories from DB ──
  const fetchCategories = useCallback(async () => {
    setLoadingCategories(true);
    try {
      const res = await authFetch("/api/quiz/admin/categories");
      if (!res.ok) throw new Error("Failed to fetch");
      const data: { id: string; name: string; created_at: string }[] =
        await res.json();
      setDbCategories(data);
      const names = data.map((c) => c.name);
      if (names.length > 0) {
        setCategories(names);
        setValidCategories(names);
      }
    } catch {
      // Fallback to defaults on error
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  // ── Fetch questions ──
  const fetchQuestions = useCallback(async () => {
    setLoadingQ(true);
    try {
      const res = await authFetch("/api/quiz/admin/questions");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setQuestions(data);
    } catch {
      toast.error("Failed to load questions");
    } finally {
      setLoadingQ(false);
    }
  }, []);

  // ── Fetch stats ──
  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await authFetch("/api/quiz/admin/stats");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setStats(data);
      setSelectedPlayerIds(new Set());
    } catch {
      toast.error("Failed to load stats");
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
    fetchCategories();
  }, [fetchQuestions, fetchCategories]);

  useEffect(() => {
    if (activeTab === "stats" || activeTab === "players") {
      fetchStats();
    }
    if (activeTab === "categories") {
      fetchCategories();
    }
  }, [activeTab, fetchStats, fetchCategories]);

  // ── CRUD handlers ──
  const handleSave = async (data: Partial<QuizQuestion>) => {
    setSaving(true);
    try {
      if (modalMode === "create") {
        const res = await authFetch("/api/quiz/admin/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to create");
        }
        toast.success("Question created!");
      } else if (modalMode === "edit") {
        const res = await authFetch("/api/quiz/admin/questions", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to update");
        }
        toast.success("Question updated!");
      }
      setModalMode(null);
      setEditingQuestion(null);
      fetchQuestions();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save question",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await showConfirm(
      "Delete this question? This cannot be undone.",
      {
        title: "Delete Question",
        variant: "warning",
        confirmLabel: "Delete",
        cancelLabel: "Cancel",
      },
    );
    if (!confirmed) return;
    setDeletingId(id);
    try {
      const res = await authFetch(
        `/api/quiz/admin/questions?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Question deleted");
      fetchQuestions();
    } catch {
      toast.error("Failed to delete question");
    } finally {
      setDeletingId(null);
    }
  };

  // ── Bulk player actions (Players tab) ──
  const togglePlayerSelected = (sessionId: string) => {
    setSelectedPlayerIds((prev) => {
      const next = new Set(prev);
      if (next.has(sessionId)) next.delete(sessionId);
      else next.add(sessionId);
      return next;
    });
  };

  /**
   * Select-all covers exactly the rows on screen — the search filter included.
   * Selecting players hidden by a search and then bulk-deleting them is the
   * kind of surprise this page cannot afford, so `shownPlayers` (already
   * filtered) is the source rather than the raw session list.
   */
  const toggleSelectAllPlayers = () => {
    const all = shownPlayers.map((s) => s.session_id);
    setSelectedPlayerIds((prev) =>
      prev.size === all.length && all.length > 0 ? new Set() : new Set(all),
    );
  };

  const handleBulkRemovePlayers = async () => {
    const ids = Array.from(selectedPlayerIds);
    if (ids.length === 0) return;
    const confirmed = await showConfirm(
      `Remove ${ids.length} selected player${ids.length !== 1 ? "s" : ""} and all their quiz data? This cannot be undone.`,
      {
        title: "Remove Selected Players",
        variant: "warning",
        confirmLabel: `Remove ${ids.length}`,
        cancelLabel: "Cancel",
      },
    );
    if (!confirmed) return;
    setBulkActing("remove");
    let ok = 0;
    let fail = 0;
    for (const id of ids) {
      try {
        const res = await authFetch(
          `/api/quiz/admin/stats?session_id=${encodeURIComponent(id)}`,
          { method: "DELETE" },
        );
        if (res.ok) ok++;
        else fail++;
      } catch {
        fail++;
      }
    }
    setBulkActing(null);
    if (ok > 0) toast.success(`Removed ${ok} player${ok !== 1 ? "s" : ""}`);
    if (fail > 0)
      toast.error(`Failed to remove ${fail} player${fail !== 1 ? "s" : ""}`);
    fetchStats();
  };

  // Issue a single-use recovery code + link for a locked-out player. The
  // plaintext comes back once and is shown in RecoveryCodeModal.
  const handleIssueRecoveryCode = async (player: PlayerSession) => {
    setIssuingCodeId(player.session_id);
    try {
      const res = await authFetch("/api/quiz/admin/recovery-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: player.session_id }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.code) {
        toast.error(data?.error || "Failed to issue recovery code");
        return;
      }
      setIssuedRecovery({
        username: data.username,
        code: data.code,
        link: data.link,
        expiresAt: data.expiresAt,
      });
    } catch {
      toast.error("Failed to issue recovery code");
    } finally {
      setIssuingCodeId(null);
    }
  };

  const handleBulkResetSecurity = async () => {
    const ids = Array.from(selectedPlayerIds);
    if (ids.length === 0) return;
    const confirmed = await showConfirm(
      `Reset the security question for ${ids.length} selected player${ids.length !== 1 ? "s" : ""}? Each will be asked to set a new one, and the 30-day change limit is bypassed.`,
      {
        title: "Reset Security Questions",
        confirmLabel: `Reset ${ids.length}`,
        cancelLabel: "Cancel",
      },
    );
    if (!confirmed) return;
    setBulkActing("security");
    let ok = 0;
    let fail = 0;
    for (const id of ids) {
      try {
        const res = await authFetch("/api/quiz/admin/security-reset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: id }),
        });
        if (res.ok) ok++;
        else fail++;
      } catch {
        fail++;
      }
    }
    setBulkActing(null);
    setSelectedPlayerIds(new Set());
    if (ok > 0)
      toast.success(
        `Security question reset for ${ok} player${ok !== 1 ? "s" : ""}`,
      );
    if (fail > 0)
      toast.error(`Failed for ${fail} player${fail !== 1 ? "s" : ""}`);
  };

  // ── Export handlers ──
  const handleExport = (format: "json" | "csv") => {
    try {
      setExportingFormat(format);
      let content: string;
      let filename: string;
      let mimeType: string;

      if (format === "json") {
        content = exportQuizAsJSON(questions);
        filename = `quiz-questions-${new Date().toISOString().split("T")[0]}.json`;
        mimeType = "application/json";
      } else {
        content = exportQuizAsCSV(questions);
        filename = `quiz-questions-${new Date().toISOString().split("T")[0]}.csv`;
        mimeType = "text/csv";
      }

      downloadFile(content, filename, mimeType);
      toast.success(
        `Exported ${questions.length} questions as ${format.toUpperCase()}`,
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : `Failed to export as ${format}`,
      );
    } finally {
      setExportingFormat(null);
    }
  };

  // ── Import handler ──
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportingFile(true);
    try {
      const importedQuestions = await importQuizFromFile(file);

      if (importedQuestions.length === 0) {
        toast.error("No valid questions found in file");
        return;
      }

      // Check for duplicates by matching question text
      const existingMap = new Map(
        questions.map((q) => [q.question.trim().toLowerCase(), q]),
      );

      const newQuestions = importedQuestions.filter(
        (q) => !existingMap.has(q.question.trim().toLowerCase()),
      );
      const duplicateQuestions = importedQuestions.filter((q) =>
        existingMap.has(q.question.trim().toLowerCase()),
      );

      // Build confirmation message
      const parts: string[] = [];
      if (newQuestions.length > 0)
        parts.push(
          `${newQuestions.length} new question${newQuestions.length !== 1 ? "s" : ""}`,
        );
      if (duplicateQuestions.length > 0)
        parts.push(
          `${duplicateQuestions.length} existing question${duplicateQuestions.length !== 1 ? "s" : ""} to update`,
        );

      const confirmed = await showConfirm(
        `Found ${parts.join(" and ")}. Proceed?`,
        {
          title: "Confirm Import",
          confirmLabel: "Import",
          cancelLabel: "Cancel",
        },
      );

      if (!confirmed) return;

      let addedCount = 0;
      let updatedCount = 0;
      let failedCount = 0;
      const failedErrors: string[] = [];

      // Add new questions
      for (const q of newQuestions) {
        try {
          const res = await authFetch("/api/quiz/admin/questions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(q),
          });
          if (res.ok) {
            addedCount++;
          } else {
            failedCount++;
            const errData = await res.json().catch(() => null);
            failedErrors.push(
              `"${q.question.slice(0, 30)}…" — ${errData?.error || `HTTP ${res.status}`}`,
            );
          }
        } catch (err) {
          failedCount++;
          failedErrors.push(
            `"${q.question.slice(0, 30)}…" — ${err instanceof Error ? err.message : "Network error"}`,
          );
        }
      }

      // Update existing questions (e.g. fill in missing explain field)
      for (const q of duplicateQuestions) {
        try {
          const existing = existingMap.get(q.question.trim().toLowerCase());
          if (!existing) continue;

          const res = await authFetch("/api/quiz/admin/questions", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: existing.id,
              options: q.options,
              correctAnswer: q.correctAnswer,
              category: q.category,
              sermon_ref: q.sermon_ref,
              explain: q.explain,
            }),
          });
          if (res.ok) {
            updatedCount++;
          } else {
            failedCount++;
            const errData = await res.json().catch(() => null);
            failedErrors.push(
              `"${q.question.slice(0, 30)}…" — ${errData?.error || `HTTP ${res.status}`}`,
            );
          }
        } catch (err) {
          failedCount++;
          failedErrors.push(
            `"${q.question.slice(0, 30)}…" — ${err instanceof Error ? err.message : "Network error"}`,
          );
        }
      }

      if (addedCount > 0 || updatedCount > 0) {
        const msgs: string[] = [];
        if (addedCount > 0) msgs.push(`${addedCount} added`);
        if (updatedCount > 0) msgs.push(`${updatedCount} updated`);
        toast.success(`Import complete: ${msgs.join(", ")}`);
        fetchQuestions();
      }

      if (failedCount > 0) {
        const detail =
          failedErrors.length > 0
            ? `\n\n${failedErrors.join("\n")}${failedCount > 3 ? `\n...and ${failedCount - 3} more` : ""}`
            : "";
        toast.error(
          `${failedCount} question${failedCount !== 1 ? "s" : ""} failed to import.${detail}`,
          { duration: 10000 },
        );
      }

      if (addedCount === 0 && updatedCount === 0 && failedCount === 0) {
        toast.error(
          "No questions were processed from the file. Ensure it contains valid data in the expected format.",
          { duration: 8000 },
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to import questions",
        { duration: 8000 },
      );
    } finally {
      setImportingFile(false);
      // Reset file input
      e.target.value = "";
    }
  };

  // ── Filtered questions ──
  const filtered = questions.filter((q) => {
    if (filterCategory !== "all" && q.category !== filterCategory) return false;
    if (searchQ) {
      const s = searchQ.toLowerCase();
      return (
        q.question.toLowerCase().includes(s) ||
        q.options.some((o) => o.toLowerCase().includes(s))
      );
    }
    return true;
  });

  // ── Category counts ──
  const categoryCounts: Record<string, number> = {};
  for (const q of questions) {
    categoryCounts[q.category] = (categoryCounts[q.category] || 0) + 1;
  }

  // ── Players shown in the Players tab (Recent vs All, then search) ──
  // Both lists arrive with the stats payload, so this filters in memory —
  // no request per keystroke, same as the Questions tab.
  const allPlayers = stats?.allSessions ?? stats?.recentSessions ?? [];
  const recentPlayers = stats?.recentSessions ?? [];
  const playersInView = playerView === "all" ? allPlayers : recentPlayers;
  const playerQuery = playerSearch.trim().toLowerCase();
  const shownPlayers = playerQuery
    ? playersInView.filter(
        (p) =>
          p.username.toLowerCase().includes(playerQuery) ||
          // Session id too: the recovery-code and audit-log flows surface ids.
          p.session_id.toLowerCase().includes(playerQuery),
      )
    : playersInView;
  // Rank (the trophy badge) is a property of the player's standing, not of
  // their position in a filtered view — searching must not hand the first
  // three matches a gold trophy.
  const playerRank = new Map(playersInView.map((p, i) => [p.session_id, i]));

  // ══════════════════════════════════════════════
  // Tabs
  // ══════════════════════════════════════════════

  const TABS: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
    { id: "questions", label: "Questions", icon: HelpCircle },
    { id: "stats", label: "Stats", icon: BarChart3 },
    { id: "players", label: "Players", icon: Users },
    { id: "categories", label: "Categories", icon: Tags },
  ];

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-10 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">
            <span aria-hidden className="h-px w-6 bg-primary" />
            Bible Quiz
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-gray-900">
            Quiz <em className="italic text-primary">Management</em>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, edit and manage quiz questions · View player stats
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Export buttons */}
          <div className="flex gap-1.5">
            <button
              onClick={() => handleExport("json")}
              disabled={questions.length === 0 || exportingFormat !== null}
              title="Export questions as JSON"
              className="h-10 px-4 rounded-full border border-gray-300 bg-white text-gray-700 text-xs font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {exportingFormat === "json" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              JSON
            </button>
            <button
              onClick={() => handleExport("csv")}
              disabled={questions.length === 0 || exportingFormat !== null}
              title="Export questions as CSV"
              className="h-10 px-4 rounded-full border border-gray-300 bg-white text-gray-700 text-xs font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {exportingFormat === "csv" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              CSV
            </button>
          </div>

          {/* Import button */}
          <label className="h-10 px-4 rounded-full border border-gray-300 bg-white text-gray-700 text-xs font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 cursor-pointer">
            {importingFile ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Importing…
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Import
              </>
            )}
            <input
              type="file"
              accept=".json,.csv"
              onChange={handleImport}
              disabled={importingFile}
              className="hidden"
              title="Import questions from JSON or CSV"
            />
          </label>

          {/* Add question button */}
          <button
            onClick={() => {
              setModalMode("create");
              setEditingQuestion(null);
            }}
            className="h-10 px-5 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Question
          </button>
        </div>
      </div>

      {/* Quick stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Total Questions"
          value={questions.length}
          icon={HelpCircle}
          color="bg-gray-50 text-primary"
        />
        <StatCard
          label="Categories"
          value={Object.keys(categoryCounts).length}
          icon={BookOpen}
          color="bg-gray-50 text-primary"
        />
        <StatCard
          label="Players"
          value={stats?.totalPlayers || "–"}
          icon={Users}
          color="bg-gray-50 text-primary"
        />
        <StatCard
          label="Avg Score"
          value={stats?.avgScore !== undefined ? `${stats.avgScore}%` : "–"}
          icon={Target}
          color="bg-gray-50 text-primary"
        />
      </div>

      {/* Tabs */}
      <div className="w-full overflow-x-auto scrollbar-hide">
        <div className="inline-flex min-w-full sm:min-w-0 gap-1 border-b border-gray-200 sm:w-fit">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 border-b-2 text-[11px] font-semibold uppercase tracking-[0.15em] whitespace-nowrap transition-colors cursor-pointer min-w-28 sm:min-w-0 ${
                activeTab === tab.id
                  ? "border-primary text-gray-900"
                  : "border-transparent text-gray-500 hover:text-primary"
              }`}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════════════ */}
      {/* TAB: Questions                          */}
      {/* ════════════════════════════════════════ */}
      {activeTab === "questions" && (
        <QuestionsTab
          searchQ={searchQ}
          setSearchQ={setSearchQ}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          questions={questions}
          categories={categories}
          categoryCounts={categoryCounts}
          loadingQ={loadingQ}
          filtered={filtered}
          setEditingQuestion={setEditingQuestion}
          setModalMode={setModalMode}
          handleDelete={handleDelete}
          deletingId={deletingId}
        />
      )}

      {/* ════════════════════════════════════════ */}
      {/* TAB: Stats                              */}
      {/* ════════════════════════════════════════ */}
      {activeTab === "stats" && (
        <StatsTab
          loadingStats={loadingStats}
          stats={stats}
          fetchStats={fetchStats}
        />
      )}

      {/* ════════════════════════════════════════ */}
      {/* TAB: Players                            */}
      {/* ════════════════════════════════════════ */}
      {activeTab === "players" && (
        <PlayersTab
          loadingStats={loadingStats}
          stats={stats}
          setPlayerView={setPlayerView}
          setSelectedPlayerIds={setSelectedPlayerIds}
          playerView={playerView}
          recentPlayers={recentPlayers}
          allPlayers={allPlayers}
          fetchStats={fetchStats}
          playerSearch={playerSearch}
          setPlayerSearch={setPlayerSearch}
          playerQuery={playerQuery}
          shownPlayers={shownPlayers}
          playersInView={playersInView}
          selectedPlayerIds={selectedPlayerIds}
          handleBulkResetSecurity={handleBulkResetSecurity}
          bulkActing={bulkActing}
          handleBulkRemovePlayers={handleBulkRemovePlayers}
          toggleSelectAllPlayers={toggleSelectAllPlayers}
          playerRank={playerRank}
          togglePlayerSelected={togglePlayerSelected}
          issuingCodeId={issuingCodeId}
          handleIssueRecoveryCode={handleIssueRecoveryCode}
          resettingSecId={resettingSecId}
          setResettingSecId={setResettingSecId}
          deletingPlayerId={deletingPlayerId}
          setDeletingPlayerId={setDeletingPlayerId}
        />
      )}

      {/* ════════════════════════════════════════ */}
      {/* TAB: Categories                         */}
      {/* ════════════════════════════════════════ */}
      {activeTab === "categories" && (
        <CategoriesTab
          newCategoryName={newCategoryName}
          setCreatingCategory={setCreatingCategory}
          setNewCategoryName={setNewCategoryName}
          fetchCategories={fetchCategories}
          creatingCategory={creatingCategory}
          dbCategories={dbCategories}
          loadingCategories={loadingCategories}
          categoryCounts={categoryCounts}
          deletingCategoryId={deletingCategoryId}
          setDeletingCategoryId={setDeletingCategoryId}
        />
      )}

      {/* ── Question Modal ── */}
      <AnimatePresence>
        {modalMode && (
          <QuestionModal
            key={editingQuestion?.id ?? "new"}
            mode={modalMode}
            question={editingQuestion}
            onClose={() => {
              setModalMode(null);
              setEditingQuestion(null);
            }}
            onSave={handleSave}
            saving={saving}
            categories={categories}
          />
        )}
      </AnimatePresence>

      {/* ── Recovery Code Modal (shown once per issue) ── */}
      <AnimatePresence>
        {issuedRecovery && (
          <RecoveryCodeModal
            issued={issuedRecovery}
            onClose={() => setIssuedRecovery(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
