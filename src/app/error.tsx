"use client";

import { useEffect } from "react";
import { AlertCircle, ArrowRight } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log error for debugging
    console.error("Route Error:", error);
  }, [error]);

  return (
    <div className="min-h-100 bg-paper flex items-center justify-center px-5 py-16">
      <div className="relative max-w-md w-full bg-white rounded-sm border border-ink/10 p-8 sm:p-10">
        <span
          aria-hidden
          className="absolute left-0 top-0 h-0.5 w-20 bg-primary"
        />
        {/* Error Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full border border-ink/15 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-primary" strokeWidth={1.5} />
          </div>
        </div>

        {/* Error Title */}
        <h1 className="font-display text-4xl text-center text-ink mb-3">
          Page error
        </h1>

        {/* Error Description */}
        <p className="text-center text-ink/60 text-sm leading-relaxed mb-8">
          This page encountered an error. Try refreshing or going back to the
          previous page.
        </p>

        {/* Error Details (development only) */}
        {process.env.NODE_ENV === "development" && error.message && (
          <details className="mb-6 border-l-2 border-red-500/60 bg-paper p-3 text-xs">
            <summary className="font-mono font-semibold cursor-pointer text-ink/70 hover:text-ink">
              Error Details
            </summary>
            <p className="mt-2 font-mono text-red-600 whitespace-pre-wrap wrap-break-word text-xs">
              {error.message}
            </p>
          </details>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={reset}
            className="w-full h-12 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors flex items-center justify-center gap-2"
          >
            Try again
            <ArrowRight className="w-4 h-4" />
          </button>
          {/* Intentionally a plain <a>, not next/link: this is an error
              boundary, so the React tree has already crashed. A hard navigation
              tears down the broken runtime and gets the user a clean app; a
              client-side Link would reuse the same failed state. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="w-full h-12 leading-[3rem] rounded-full border border-ink/20 text-ink text-xs font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary transition-colors text-center block"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}
