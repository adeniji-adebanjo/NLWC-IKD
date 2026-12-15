"use client";

import React, { useState, useEffect, useRef } from "react";
import { m as motion } from "framer-motion";
import {
  User,
  ArrowRight,
  Loader2,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { SECURITY_QUESTIONS } from "@/lib/quizSecurity";
import { Button } from "@/components/ui/button";
import RecoverProgressModal, {
  type RecoveredSession,
} from "./RecoverProgressModal";

interface UsernamePromptProps {
  onSubmit: (
    username: string,
    security: { question: string; answer: string },
  ) => Promise<unknown>;
  onRecovered: (session: RecoveredSession) => void;
}

export default function UsernamePrompt({
  onSubmit,
  onRecovered,
}: UsernamePromptProps) {
  const [showRecover, setShowRecover] = useState(false);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  // Required: it's the only way back to this score on another device.
  const [question, setQuestion] = useState<string>(SECURITY_QUESTIONS[0]);
  const [answer, setAnswer] = useState("");
  const answerValid = answer.trim().length >= 2;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trimmed = username.trim();
  const isValidLength = trimmed.length >= 2 && trimmed.length <= 30;

  // Live username availability check (debounced)
  useEffect(() => {
    // Reset state when input changes
    setIsAvailable(null);
    setError("");

    if (!isValidLength) {
      setChecking(false);
      return;
    }

    setChecking(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      try {
        // Server-side check (the browser no longer queries Supabase).
        const res = await fetch(
          `/api/quiz/username?name=${encodeURIComponent(trimmed)}`,
          { cache: "no-store" },
        );
        const result = (await res.json().catch(() => null)) as {
          available?: boolean;
        } | null;

        if (!res.ok || typeof result?.available !== "boolean") {
          setError("Could not check availability");
          setIsAvailable(null);
        } else if (!result.available) {
          setIsAvailable(false);
          setError("This name is already taken. Please try another name.");
        } else {
          setIsAvailable(true);
          setError("");
        }
      } catch {
        setError("Could not check availability");
        setIsAvailable(null);
      } finally {
        setChecking(false);
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [trimmed, isValidLength]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (trimmed.length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }
    if (trimmed.length > 30) {
      setError("Name must be under 30 characters");
      return;
    }
    if (isAvailable === false) return;
    if (!answerValid) {
      setError("Please answer the security question (at least 2 characters).");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await onSubmit(trimmed, { question, answer });
    } catch (err) {
      const error = err as Error & { code?: string };
      if (error.code === "USERNAME_EXISTS") {
        setError("This name is already taken. Please try another name.");
        setIsAvailable(false);
      } else {
        setError("Something went wrong. Please try again.");
      }
      setLoading(false);
    }
  };

  // Determine input border color based on state
  const inputBorderClass = error
    ? "border-red-400 focus:border-red-500"
    : isAvailable === true
      ? "border-primary focus:border-primary"
      : "border-ink/15 focus:border-primary";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto"
    >
      <div className="relative bg-white rounded-sm border border-ink/10 p-8 sm:p-10 text-center">
        <span
          aria-hidden
          className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
        />
        <div className="w-14 h-14 rounded-full border border-ink/10 flex items-center justify-center mx-auto mb-6">
          <User className="w-6 h-6 text-primary" strokeWidth={1.5} />
        </div>

        <h3 className="font-display font-medium text-3xl sm:text-4xl text-ink mb-3">
          Welcome to the Quiz!
        </h3>
        <p className="text-sm text-ink/60 leading-relaxed mb-8">
          Enter your name to track your score on the leaderboard. No account
          needed.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-label="Your name"
                placeholder="Your name"
                autoFocus
                maxLength={30}
                className={`w-full h-12 px-5 pr-10 rounded-none border-0 border-b-2 bg-transparent outline-none transition-colors font-display text-2xl text-ink placeholder:text-ink/30 text-center ${inputBorderClass}`}
              />
              {/* Status indicator inside input */}
              {isValidLength && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  {checking ? (
                    <Loader2 className="w-4 h-4 text-ink/40 animate-spin" />
                  ) : isAvailable === true ? (
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  ) : isAvailable === false ? (
                    <XCircle className="w-4 h-4 text-red-500" />
                  ) : null}
                </span>
              )}
            </div>
            {/* Feedback messages */}
            {error ? (
              <p className="mt-2 text-xs text-red-500 font-medium">{error}</p>
            ) : isAvailable === true ? (
              <p className="mt-2 text-xs text-primary font-medium">
                Name is available!
              </p>
            ) : checking && isValidLength ? (
              <p className="mt-2 text-xs text-ink/45">
                Checking availability...
              </p>
            ) : null}
          </div>

          <div className="text-left rounded-sm border border-ink/10 bg-paper p-5">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/70 mb-2">
              <ShieldCheck className="w-4 h-4 text-primary" strokeWidth={1.5} />
              Protect your score
            </p>
            <p className="text-xs text-ink/55 mb-4">
              You&rsquo;ll need this answer to get your score back on another
              device. Not case-sensitive.
            </p>
            <div className="relative mb-2">
              <select
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                aria-label="Security question"
                className="w-full h-11 pl-0 pr-9 rounded-none border-0 border-b-2 border-ink/15 bg-transparent text-sm text-ink appearance-none cursor-pointer focus:outline-none focus:border-primary"
              >
                {SECURITY_QUESTIONS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40" />
            </div>
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Your answer"
              aria-label="Security answer"
              maxLength={200}
              autoComplete="off"
              className="w-full h-11 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent text-sm text-ink placeholder:text-ink/35 focus:outline-none focus:border-primary"
            />
          </div>

          <Button
            type="submit"
            disabled={
              loading ||
              !isValidLength ||
              checking ||
              isAvailable !== true ||
              !answerValid
            }
            className="w-full h-12 rounded-full text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Start Quiz <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </form>

        {/* Returning user recovery */}
        <p className="mt-6 text-xs text-ink/55">
          Already played before?{" "}
          <button
            type="button"
            onClick={() => setShowRecover(true)}
            className="font-semibold text-primary hover:underline cursor-pointer"
          >
            Recover your progress
          </button>
        </p>
      </div>

      {showRecover && (
        <RecoverProgressModal
          onClose={() => setShowRecover(false)}
          onRecovered={onRecovered}
        />
      )}
    </motion.div>
  );
}
