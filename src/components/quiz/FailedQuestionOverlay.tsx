"use client";

import React, { useState, useEffect } from "react";
import { m as motion } from "framer-motion";
import {
  AlertCircle,
  Headphones,
  FileText,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { ResourceLink } from "./ResourceLink";
import { Button } from "@/components/ui/button";
import type { QuizQuestion, Recommendation } from "@/types/quiz";
import { mustReviewBeforeContinuing } from "@/lib/quizReviewGate";

interface FailedQuestionOverlayProps {
  question: QuizQuestion;
  selectedAnswer: number;
  correctAnswer: number;
  explanation?: string;
  recommendations: Recommendation[];
  onContinue: () => void;
}

export default function FailedQuestionOverlay({
  question,
  selectedAnswer,
  correctAnswer,
  explanation,
  recommendations,
  onContinue,
}: FailedQuestionOverlayProps) {
  const userAnswerText = question.options[selectedAnswer];
  const correctAnswerText = question.options[correctAnswer];
  const [recommendationClicked, setRecommendationClicked] = useState(false);

  // Some questions (e.g. the "General Bible Question" category) have no resource
  // reference, so there is nothing to gate on (shared with the app).
  const canContinue = !mustReviewBeforeContinuing({
    answeredWrong: true,
    reviewed: recommendationClicked,
    recommendations,
  });

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl max-h-[90vh] bg-paper rounded-sm shadow-2xl overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-ink p-6 sm:px-8 text-white before:absolute before:top-0 before:left-0 before:z-10 before:h-0.5 before:w-24 before:bg-primary">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <h2 className="font-display text-3xl font-medium">
                Question Missed
              </h2>
            </div>
          </div>
          <p className="text-white/65 text-sm">
            {canContinue
              ? "✓ Great! Now you're ready to try again."
              : "Review a recommended resource before continuing →"}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Question Display */}
          <div className="bg-white rounded-sm p-6 border border-ink/10">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] before:h-px before:w-8 before:bg-primary before:shrink-0 text-ink/55 mb-3">
              Question
            </p>
            <p className="font-display text-2xl font-medium text-ink leading-snug mb-5">
              {question.question}
            </p>

            {/* Answer Comparison */}
            <div className="space-y-3">
              <div className="p-4 rounded-sm bg-red-50/60 border-l-2 border-red-500">
                <p className="text-[11px] font-semibold text-red-600 uppercase tracking-[0.25em] mb-2">
                  Your Answer (Incorrect)
                </p>
                <p className="text-[15px] text-ink">{userAnswerText}</p>
              </div>

              <div className="p-4 rounded-sm bg-white border-l-2 border-ink">
                <p className="text-[11px] font-semibold text-ink uppercase tracking-[0.25em] mb-2">
                  Correct Answer
                </p>
                <p className="text-[15px] text-ink">{correctAnswerText}</p>
              </div>
            </div>
          </div>

          {/* Explanation */}
          {explanation && (
            <div className="bg-white rounded-sm p-6 border border-ink/10 border-l-2 border-l-primary">
              <p className="text-[11px] font-semibold text-primary uppercase tracking-[0.25em] mb-3">
                Why?
              </p>
              <p className="text-[15px] text-ink/80 leading-relaxed">
                {explanation}
              </p>
            </div>
          )}

          {/* Recommended Resources */}
          {recommendations.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] before:h-px before:w-8 before:bg-primary before:shrink-0 text-ink">
                  Study These Resources
                </p>
                {recommendationClicked && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-ink"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Done!
                  </motion.div>
                )}
              </div>
              <div className="space-y-3">
                {recommendations.map((rec, idx) => {
                  const title = rec.content?.title ?? rec.title ?? "Resource";
                  const hasAudio = rec.listen_url;
                  const hasTranscript = rec.read_url;

                  if (!hasAudio && !hasTranscript) return null;

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className={`p-4 rounded-sm border transition-all ${
                        recommendationClicked
                          ? "bg-white border-ink/30"
                          : "bg-white border-ink/10 hover:border-primary/50"
                      }`}
                    >
                      <p className="font-display text-lg font-medium text-ink leading-snug mb-1">
                        {title}
                      </p>
                      <p className="text-xs text-ink/55 mb-3">
                        {rec.category} • {rec.reason}
                      </p>

                      <div className="flex gap-2">
                        {hasAudio && (
                          <ResourceLink
                            href={rec.listen_url || "#"}
                            variant="listen"
                            title={title}
                            onClick={() => setRecommendationClicked(true)}
                            className="flex-1 flex items-center justify-center gap-2 h-10 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors active:scale-[0.97]"
                          >
                            <Headphones className="w-3.5 h-3.5" />
                            Listen
                          </ResourceLink>
                        )}
                        {hasTranscript && (
                          <ResourceLink
                            href={rec.read_url || "#"}
                            variant="read"
                            title={title}
                            onClick={() => setRecommendationClicked(true)}
                            className="flex-1 flex items-center justify-center gap-2 h-10 rounded-full bg-ink text-white text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-primary transition-colors active:scale-[0.97]"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Read
                          </ResourceLink>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Continue Button */}
          <motion.div className="flex gap-3 pt-4">
            <Button
              onClick={onContinue}
              disabled={!canContinue}
              className={`flex-1 h-12 rounded-full text-xs font-semibold uppercase tracking-[0.15em] cursor-pointer transition-all ${
                canContinue
                  ? "bg-primary hover:bg-ink text-white"
                  : "bg-ink/10 text-ink/40 cursor-not-allowed"
              }`}
            >
              {canContinue ? (
                <>
                  Back to Quiz <ArrowRight className="w-4 h-4 ml-2" />
                </>
              ) : (
                "👆 Click a resource first"
              )}
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
