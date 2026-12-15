"use client";

import React, { useState } from "react";
import { m as motion } from "framer-motion";
import { KeyRound, Loader2, ArrowRight, X, LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRecoveryCode } from "@/lib/quizSecurity";

export interface RecoveredSession {
  session_id: string;
  username: string;
  /** True after a code/link redemption — the old question was cleared, so
   *  the player should set a fresh one right away. */
  mustSetSecurity?: boolean;
}

interface RecoverProgressModalProps {
  onClose: () => void;
  onRecovered: (session: RecoveredSession) => void;
}

type Step = "username" | "answer" | "code";

const inputClass =
  "w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent text-base text-ink placeholder:text-ink/35 focus:outline-none focus:border-primary transition-colors";

export default function RecoverProgressModal({
  onClose,
  onRecovered,
}: RecoverProgressModalProps) {
  const [step, setStep] = useState<Step>("username");
  const [username, setUsername] = useState("");
  const [question, setQuestion] = useState<string | null>(null);
  const [hasRecoveryCode, setHasRecoveryCode] = useState(false);
  const [answer, setAnswer] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookUp = async () => {
    const name = username.trim();
    if (name.length < 2) {
      setError("Enter your name.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/quiz/recover?username=${encodeURIComponent(name)}`,
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not find that name.");
        setLoading(false);
        return;
      }
      setQuestion(data.question ?? null);
      setHasRecoveryCode(Boolean(data.hasRecoveryCode));
      // No question on file (pre-security-question player) → straight to the
      // admin-issued code the lookup confirmed exists.
      setStep(data.question ? "answer" : "code");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    const credential = step === "code" ? { code: code.trim() } : { answer };
    if (step === "code" ? !code.trim() : !answer.trim()) {
      setError(
        step === "code" ? "Enter your recovery code." : "Enter your answer.",
      );
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/quiz/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), ...credential }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not verify.");
        setLoading(false);
        return;
      }
      onRecovered({
        session_id: data.session_id,
        username: data.username,
        mustSetSecurity: Boolean(data.mustSetSecurity),
      });
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const switchStep = (next: Step) => {
    setStep(next);
    setError("");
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
          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 p-1.5 rounded-full text-ink/40 hover:text-ink hover:bg-ink/5 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 rounded-full border border-ink/10 flex items-center justify-center mx-auto mb-4">
            {step === "code" ? (
              <LifeBuoy className="w-6 h-6 text-primary" strokeWidth={1.5} />
            ) : (
              <KeyRound className="w-6 h-6 text-primary" strokeWidth={1.5} />
            )}
          </div>
          <h3 className="font-display font-medium text-3xl text-ink text-center mb-2">
            Recover your progress
          </h3>
          <p className="text-sm text-ink/60 text-center mb-6">
            {step === "code"
              ? "Enter the recovery code the church admin gave you to continue with your existing name and score."
              : "Answer your security question to continue with your existing name and score on this device."}
          </p>

          {step === "username" && (
            <>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-label="Your name"
                placeholder="Your name"
                autoFocus
                maxLength={30}
                onKeyDown={(e) => e.key === "Enter" && lookUp()}
                className={`${inputClass} text-center`}
              />
              {error && (
                <p className="mt-3 text-xs text-red-500 font-medium text-center">
                  {error}
                </p>
              )}
              <Button
                onClick={lookUp}
                disabled={loading}
                className="w-full h-12 rounded-full text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer mt-6"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </>
          )}

          {step === "answer" && (
            <>
              <div className="py-3 pl-4 border-l-2 border-primary mb-4">
                <p className="text-[11px] font-semibold text-ink/45 uppercase tracking-[0.2em] mb-1">
                  Your question
                </p>
                <p className="font-display text-xl text-ink">{question}</p>
              </div>
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                aria-label="Your answer to the security question"
                placeholder="Your answer"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && verify()}
                className={inputClass}
              />
              {error && (
                <p className="mt-3 text-xs text-red-500 font-medium">{error}</p>
              )}
              <Button
                onClick={verify}
                disabled={loading}
                className="w-full h-12 rounded-full text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer mt-6"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Recover progress"
                )}
              </Button>
              {hasRecoveryCode && (
                <p className="mt-4 text-center text-xs text-ink/55">
                  Forgot the answer?{" "}
                  <button
                    type="button"
                    onClick={() => switchStep("code")}
                    className="font-medium text-primary hover:underline cursor-pointer"
                  >
                    Use the recovery code from the admin
                  </button>
                </p>
              )}
            </>
          )}

          {step === "code" && (
            <>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(formatRecoveryCode(e.target.value))}
                aria-label="Recovery code"
                placeholder="e.g. KJ7Q-4PXW"
                autoFocus
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                maxLength={9}
                onKeyDown={(e) => e.key === "Enter" && verify()}
                className={`${inputClass} text-center font-mono tracking-[0.3em] uppercase`}
              />
              {error && (
                <p className="mt-3 text-xs text-red-500 font-medium">{error}</p>
              )}
              <Button
                onClick={verify}
                disabled={loading}
                className="w-full h-12 rounded-full text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer mt-6"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Recover progress"
                )}
              </Button>
              <p className="mt-4 text-center text-xs text-ink/55">
                Codes work once and expire after a day.
                {question && (
                  <>
                    {" "}
                    <button
                      type="button"
                      onClick={() => switchStep("answer")}
                      className="font-medium text-primary hover:underline cursor-pointer"
                    >
                      Answer the question instead
                    </button>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
