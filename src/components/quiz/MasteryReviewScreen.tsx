"use client";

import React, { useState, useCallback } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  ChevronDown,
  ChevronUp,
  Headphones,
  FileText,
  ArrowRight,
  SkipForward,
} from "lucide-react";
import { ResourceLink } from "./ResourceLink";
import { Button } from "@/components/ui/button";
import type { AnsweredQuestion } from "@/types/quiz";

interface MasteryReviewScreenProps {
  /** Only the correct questions from the batch */
  correctQuestions: AnsweredQuestion[];
  batchSize: number;
  onComplete: (numReviewed: number, numSkipped: number) => void;
  onAudioPlayed?: (questionId: string) => void;
}

export default function MasteryReviewScreen({
  correctQuestions,
  batchSize,
  onComplete,
  onAudioPlayed,
}: MasteryReviewScreenProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set());

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const handleAudioClick = useCallback(
    (questionId: string) => {
      setReviewedIds((prev) => new Set([...prev, questionId]));
      onAudioPlayed?.(questionId);
    },
    [onAudioPlayed],
  );

  const handleReviewAll = useCallback(() => {
    // Mark all as reviewed
    const allIds = new Set(correctQuestions.map((q) => q.question.id));
    setReviewedIds(allIds);
    // Expand the first one
    if (correctQuestions.length > 0) {
      setExpandedId(correctQuestions[0].question.id);
    }
  }, [correctQuestions]);

  const handleSkip = useCallback(() => {
    onComplete(reviewedIds.size, correctQuestions.length - reviewedIds.size);
  }, [correctQuestions.length, onComplete, reviewedIds.size]);

  const handleContinue = useCallback(() => {
    onComplete(reviewedIds.size, correctQuestions.length - reviewedIds.size);
  }, [correctQuestions.length, onComplete, reviewedIds.size]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto"
    >
      <div className="relative p-6 sm:p-10 rounded-sm bg-white border border-ink/10 before:absolute before:top-0 before:left-0 before:z-10 before:h-0.5 before:w-24 before:bg-primary">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full border border-ink/10 bg-paper flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-6 h-6 text-primary" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink leading-snug mb-2">
            You nailed {correctQuestions.length}/{batchSize}. Lock in your wins?
          </h2>
          <p className="text-sm text-ink/60">
            Tap any question to review the explanation and deepen your
            understanding.
          </p>
        </div>

        {/* Question List */}
        <div className="divide-y divide-ink/10 border-y border-ink/10 mb-8">
          {correctQuestions.map((item, idx) => {
            const isExpanded = expandedId === item.question.id;
            const isReviewed = reviewedIds.has(item.question.id);

            return (
              <motion.div
                key={item.question.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`overflow-hidden transition-colors ${
                  isReviewed ? "bg-paper" : "bg-white"
                }`}
              >
                {/* Expandable Header */}
                <button
                  onClick={() => toggleExpand(item.question.id)}
                  className="w-full flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-paper transition-colors"
                >
                  <span className="w-7 h-7 rounded-full border border-ink/15 flex items-center justify-center font-display text-sm text-ink/70 tabular-nums lining-nums shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-[15px] text-ink flex-1 line-clamp-2">
                    {item.question.question}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-ink/40 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink/40 shrink-0" />
                  )}
                </button>

                {/* Expanded Content */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-4">
                        {/* Correct Answer */}
                        <div className="p-3 rounded-sm bg-white border-l-2 border-ink">
                          <p className="text-[11px] font-semibold text-ink uppercase tracking-[0.25em] mb-1">
                            Correct Answer
                          </p>
                          <p className="text-sm text-ink">
                            {item.question.options[item.correctAnswer]}
                          </p>
                        </div>

                        {/* Explanation */}
                        {item.explanation && (
                          <div className="p-3 rounded-sm bg-white border-l-2 border-primary">
                            <p className="text-[11px] font-semibold text-primary uppercase tracking-[0.25em] mb-1">
                              Why
                            </p>
                            <p className="text-sm text-ink/80 leading-relaxed">
                              {item.explanation}
                            </p>
                          </div>
                        )}

                        {/* Resources */}
                        {item.recommendations.length > 0 && (
                          <div className="space-y-2">
                            {item.recommendations.map((rec, rIdx) => {
                              const title =
                                rec.content?.title ?? rec.title ?? "Resource";
                              const hasAudio = rec.listen_url;
                              const hasTranscript = rec.read_url;

                              if (!hasAudio && !hasTranscript) return null;

                              return (
                                <div
                                  key={rIdx}
                                  className="p-3 rounded-sm border border-ink/10 bg-white"
                                >
                                  <p className="font-display text-base font-medium text-ink leading-snug mb-2">
                                    {title}
                                  </p>
                                  <div className="flex gap-2">
                                    {hasAudio && (
                                      <ResourceLink
                                        href={rec.listen_url || "#"}
                                        variant="listen"
                                        title={title}
                                        onClick={() =>
                                          handleAudioClick(item.question.id)
                                        }
                                        className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors active:scale-[0.97]"
                                      >
                                        <Headphones className="w-3 h-3" />
                                        Listen
                                      </ResourceLink>
                                    )}
                                    {hasTranscript && (
                                      <ResourceLink
                                        href={rec.read_url || "#"}
                                        variant="read"
                                        title={title}
                                        onClick={() =>
                                          handleAudioClick(item.question.id)
                                        }
                                        className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-full bg-ink text-white text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-primary transition-colors active:scale-[0.97]"
                                      >
                                        <FileText className="w-3 h-3" />
                                        Read
                                      </ResourceLink>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            onClick={handleSkip}
            variant="outline"
            className="flex-1 h-12 rounded-full border-ink/15 bg-transparent text-ink text-xs font-semibold uppercase tracking-[0.15em] hover:border-ink hover:bg-transparent cursor-pointer"
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Skip
          </Button>
          {reviewedIds.size > 0 ? (
            <Button
              onClick={handleContinue}
              className="flex-1 h-12 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer"
            >
              Continue <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleReviewAll}
              className="flex-1 h-12 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer"
            >
              Review All <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
