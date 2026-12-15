"use client";

import React, { useState } from "react";
import { m as motion } from "framer-motion";
import { ShieldCheck, Loader2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SECURITY_QUESTIONS } from "@/lib/quizSecurity";

interface SecurityQuestionModalProps {
  sessionId: string;
  /** "set" shows a Skip option; "change" is for updating an existing question. */
  mode: "set" | "change";
  onClose: () => void;
  onSaved?: () => void;
}

export default function SecurityQuestionModal({
  sessionId,
  mode,
  onClose,
  onSaved,
}: SecurityQuestionModalProps) {
  const [question, setQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [answer, setAnswer] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (answer.trim().length < 2) {
      setError("Your answer must be at least 2 characters.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/quiz/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, question, answer }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save. Please try again.");
        setSaving(false);
        return;
      }
      onSaved?.();
      onClose();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-md bg-paper rounded-sm shadow-2xl overflow-hidden"
      >
        <span
          aria-hidden
          className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
        />
        <div className="p-6 sm:p-8">
          <div className="w-14 h-14 rounded-full border border-ink/10 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6 text-primary" strokeWidth={1.5} />
          </div>
          <h3 className="font-display font-medium text-3xl text-ink text-center mb-2">
            {mode === "set"
              ? "Secure your progress"
              : "Update recovery question"}
          </h3>
          <p className="text-sm text-ink/60 text-center mb-6">
            Set a question only you can answer. It lets you continue your quiz
            on another device or after clearing your browser — no account
            needed.
          </p>

          <label className="block text-[11px] font-semibold text-ink/55 uppercase tracking-[0.2em] mb-1">
            Security question
          </label>
          <div className="relative mb-4">
            <select
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full h-12 pl-0 pr-10 rounded-none border-0 border-b-2 border-ink/15 bg-transparent text-base text-ink appearance-none cursor-pointer focus:outline-none focus:border-primary transition-colors"
            >
              {SECURITY_QUESTIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40" />
          </div>

          <label className="block text-[11px] font-semibold text-ink/55 uppercase tracking-[0.2em] mb-1">
            Your answer
          </label>
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer"
            className="w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent text-base text-ink placeholder:text-ink/35 focus:outline-none focus:border-primary transition-colors"
          />
          <p className="mt-2 text-xs text-ink/45">
            Not case-sensitive. Remember it exactly — you&rsquo;ll need it to
            recover your progress.
          </p>

          {error && (
            <p className="mt-3 text-xs text-red-500 font-medium">{error}</p>
          )}

          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-12 rounded-full text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer mt-6"
          >
            {saving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : mode === "set" ? (
              "Save & continue"
            ) : (
              "Update question"
            )}
          </Button>

          {mode === "set" && (
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="w-full mt-4 text-xs font-semibold uppercase tracking-[0.15em] text-ink/55 hover:text-ink transition-colors cursor-pointer"
            >
              Skip for now
              <span className="block normal-case tracking-normal font-normal text-[11px] text-primary mt-1">
                ⚠ Without this you can&rsquo;t recover your progress on a new
                device.
              </span>
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
