"use client";

import { SearchInput } from "@/components/shared/SearchInput";
import type { QuizCategory, QuizQuestion } from "@/types/quiz";
import { Loader2, HelpCircle } from "lucide-react";
import { AdminQuestionCard } from "@/components/quiz/admin/AdminQuestionCard";
import type React from "react";
import type { ModalMode } from "@/components/quiz/admin/types";

/** Quiz admin: search, filter and manage the questions. */
export function QuestionsTab({
  searchQ,
  setSearchQ,
  filterCategory,
  setFilterCategory,
  questions,
  categories,
  categoryCounts,
  loadingQ,
  filtered,
  setEditingQuestion,
  setModalMode,
  handleDelete,
  deletingId,
}: {
  searchQ: string;
  setSearchQ: React.Dispatch<React.SetStateAction<string>>;
  filterCategory: string;
  setFilterCategory: React.Dispatch<React.SetStateAction<string>>;
  questions: QuizQuestion[];
  categories: string[];
  categoryCounts: Record<string, number>;
  loadingQ: boolean;
  filtered: QuizQuestion[];
  setEditingQuestion: React.Dispatch<React.SetStateAction<QuizQuestion | null>>;
  setModalMode: React.Dispatch<React.SetStateAction<ModalMode>>;
  handleDelete: (id: string) => Promise<void>;
  deletingId: string | null;
}) {
  return (
    <div className="space-y-4">
      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput
          value={searchQ}
          onChange={setSearchQ}
          placeholder="Search questions..."
          wrapperClassName="flex-1"
          className="h-10 pl-11 pr-4 focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        <select
          value={filterCategory}
          onChange={(e) =>
            setFilterCategory(e.target.value as QuizCategory | "all")
          }
          className="h-10 px-4 rounded-sm border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
        >
          <option value="all">All Categories ({questions.length})</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c} ({categoryCounts[c] || 0})
            </option>
          ))}
        </select>
      </div>

      {/* Questions list */}
      {loadingQ ? (
        <div className="flex items-center justify-center py-20 gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Loading questions…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <HelpCircle className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-medium">
            {questions.length === 0
              ? 'No questions yet. Click "Add Question" to create one.'
              : "No questions match your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filtered.map((q) => (
            <AdminQuestionCard
              key={q.id}
              question={q}
              onEdit={() => {
                setEditingQuestion(q);
                setModalMode("edit");
              }}
              onDelete={() => handleDelete(q.id)}
              deleting={deletingId === q.id}
            />
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center pt-2">
        Showing {filtered.length} of {questions.length} questions
      </p>
    </div>
  );
}
