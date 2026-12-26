"use client";

import React from "react";
import { m as motion } from "framer-motion";
import {
  Trophy,
  Target,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  Headphones,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QuizResult, QuizCategory } from "@/types/quiz";

interface QuizResultsProps {
  result: QuizResult;
  onRetry: () => void;
}

export default function QuizResults({ result, onRetry }: QuizResultsProps) {
  const pct = result.score_percent;

  const grade =
    pct >= 80
      ? { label: "Excellent!", color: "text-primary", emoji: "🎉" }
      : pct >= 60
        ? { label: "Good Job!", color: "text-ink", emoji: "👍" }
        : pct >= 40
          ? { label: "Keep Going!", color: "text-ink/75", emoji: "💪" }
          : { label: "Keep Studying!", color: "text-ink/60", emoji: "📖" };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto"
    >
      <div className="relative bg-white rounded-sm border border-ink/10 p-6 sm:p-10 text-center">
        <span
          aria-hidden
          className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
        />
        {/* Score */}
        <div className="mb-6">
          <span className="text-4xl">{grade.emoji}</span>
          <h2
            className={`font-display italic font-medium text-4xl sm:text-5xl mt-3 ${grade.color}`}
          >
            {grade.label}
          </h2>
        </div>

        <div className="grid grid-cols-2 mb-10 border-y border-ink/10">
          <div className="py-6">
            <Target
              className="w-5 h-5 text-primary mx-auto mb-3"
              strokeWidth={1.5}
            />
            <p className="font-display text-6xl sm:text-7xl leading-none text-ink tabular-nums lining-nums">
              {pct}%
            </p>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
              Score
            </p>
          </div>
          <div className="py-6 border-l border-ink/10">
            <Trophy
              className="w-5 h-5 text-primary mx-auto mb-3"
              strokeWidth={1.5}
            />
            <p className="font-display text-6xl sm:text-7xl leading-none text-ink tabular-nums lining-nums">
              {result.correct_answers}/{result.total_questions}
            </p>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
              Correct
            </p>
          </div>
        </div>

        {/* Recommended Sermons / Transcripts */}
        {result.recommendations.length > 0 && (
          <div className="mb-8 text-left">
            <h3 className="text-[11px] font-semibold text-ink/55 uppercase tracking-[0.25em] mb-4 flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-primary" />
              <BookOpen className="w-4 h-4 text-primary" strokeWidth={1.5} />
              Recommended for You
            </h3>
            <div className="border-t border-ink/10">
              {result.recommendations
                .filter((rec) => rec != null)
                .map((rec, idx) => {
                  const title = rec.content?.title ?? rec.title ?? "Sermon";
                  return (
                    <div key={idx} className="py-4 border-b border-ink/10">
                      <p className="font-display text-xl text-ink leading-snug">
                        {title}
                      </p>
                      <p className="text-xs text-ink/50 mt-1">
                        {rec.category} &middot; {rec.reason}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {rec.listen_url && (
                          <a
                            href={rec.listen_url}
                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-ink transition-colors"
                          >
                            <Headphones className="w-3.5 h-3.5" />
                            Listen to Audio Message
                          </a>
                        )}
                        {rec.read_url && (
                          <a
                            href={rec.read_url}
                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-ink/15 text-ink text-[11px] font-semibold uppercase tracking-[0.12em] hover:border-ink transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Read Transcript
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Category breakdown fallback when no specific recommendations */}
        {result.recommendations.length === 0 &&
          Object.keys(result.by_category).length > 0 && (
            <div className="mb-8 text-left">
              <h3 className="text-[11px] font-semibold text-ink/55 uppercase tracking-[0.25em] mb-4 flex items-center gap-3">
                <span aria-hidden className="h-px w-8 bg-primary" />
                <AlertTriangle
                  className="w-4 h-4 text-primary"
                  strokeWidth={1.5}
                />
                Areas to Improve
              </h3>
              <div className="border-t border-ink/10">
                {(
                  Object.entries(result.by_category) as [
                    QuizCategory,
                    { correct: number; total: number },
                  ][]
                )
                  .filter(
                    ([, data]) =>
                      data.total > 0 && data.correct / data.total < 0.6,
                  )
                  .map(([category, data]) => (
                    <div
                      key={category}
                      className="flex items-center justify-between py-3 border-b border-ink/10"
                    >
                      <span className="font-display text-lg text-ink">
                        {category}
                      </span>
                      <span className="text-xs font-semibold text-primary tabular-nums">
                        {Math.round(
                          ((data.total - data.correct) / data.total) * 100,
                        )}
                        % incorrect
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

        {/* Failed Questions with Explanations */}
        {result.failed_questions && result.failed_questions.length > 0 && (
          <div className="mb-8 text-left">
            <h3 className="text-[11px] font-semibold text-ink/55 uppercase tracking-[0.25em] mb-4 flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-primary" />
              <AlertTriangle
                className="w-4 h-4 text-red-500"
                strokeWidth={1.5}
              />
              Questions You Missed
            </h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {result.failed_questions.map((failed, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-4 rounded-sm bg-paper border-l-2 border-red-400"
                >
                  <p className="font-display text-lg text-ink leading-snug mb-2">
                    {failed.question.question}
                  </p>
                  {failed.explanation && (
                    <div className="text-sm text-ink/75 bg-white rounded-sm p-3 mb-3 font-display italic border-l-2 border-primary">
                      <span className="not-italic font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">
                        Why:{" "}
                      </span>
                      {failed.explanation}
                    </div>
                  )}
                  <p className="text-xs text-ink/55">
                    <span className="font-semibold">Category:</span>{" "}
                    {failed.question.category}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Retry */}
        <Button
          onClick={onRetry}
          variant="outline"
          className="h-12 px-8 rounded-full border-ink/15 bg-transparent text-xs font-semibold uppercase tracking-[0.15em] text-ink hover:border-ink hover:bg-transparent cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 mr-2" /> Try Again
        </Button>
      </div>
    </motion.div>
  );
}
