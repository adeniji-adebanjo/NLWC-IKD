"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";

interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  question: string;
  options: string[];
  selectedAnswer: number | null;
  correctAnswer?: number; // only shown after answering
  revealed: boolean;
  onSelect: (index: number) => void;
}

export default function QuestionCard({
  questionNumber,
  totalQuestions,
  question,
  options,
  selectedAnswer,
  correctAnswer,
  revealed,
  onSelect,
}: QuestionCardProps) {
  return (
    <motion.div
      key={questionNumber}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
    >
      {/* Progress */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11px] font-semibold text-ink/55 uppercase tracking-[0.25em] tabular-nums lining-nums">
          Question {questionNumber}
          {totalQuestions > 0 && ` of ${totalQuestions}`}
        </span>
        {totalQuestions > 0 && (
          <div className="h-0.5 flex-1 mx-4 bg-ink/10 overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{
                width: `${(questionNumber / totalQuestions) * 100}%`,
              }}
              transition={{ duration: 0.4 }}
            />
          </div>
        )}
      </div>

      {/* Question */}
      <h3 className="font-display text-2xl sm:text-3xl font-medium text-ink mb-8 leading-snug">
        {question}
      </h3>

      {/* Options */}
      <div className="space-y-3">
        {options.map((option, i) => {
          let borderClass = "border-ink/15 hover:border-ink/40";
          let bgClass = "bg-white hover:bg-paper";
          let iconEl = null;

          if (revealed && correctAnswer !== undefined) {
            if (i === correctAnswer) {
              borderClass = "border-ink";
              bgClass = "bg-paper";
              iconEl = <CheckCircle2 className="w-5 h-5 text-ink shrink-0" />;
            } else if (i === selectedAnswer && i !== correctAnswer) {
              borderClass = "border-red-500";
              bgClass = "bg-red-50/60";
              iconEl = <XCircle className="w-5 h-5 text-red-600 shrink-0" />;
            }
          } else if (selectedAnswer === i) {
            borderClass = "border-primary";
            bgClass = "bg-primary/5";
          }

          return (
            <button
              key={i}
              onClick={() => !revealed && onSelect(i)}
              disabled={revealed}
              className={`w-full flex items-center gap-4 px-4 py-3.5 sm:px-5 rounded-sm border text-left transition-all cursor-pointer disabled:cursor-default ${borderClass} ${bgClass}`}
            >
              <span className="w-7 h-7 rounded-full border border-ink/15 flex items-center justify-center text-[11px] font-semibold uppercase text-ink/60 shrink-0">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="text-[15px] text-ink/85 leading-snug flex-1">
                {option}
              </span>
              {iconEl}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
