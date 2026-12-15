"use client";

import { useEffect } from "react";
import { AlertCircle, ArrowRight } from "lucide-react";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    // Log error for debugging
    console.error("Global Error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-paper flex items-center justify-center px-5">
          <div className="relative max-w-md w-full bg-white rounded-sm border border-ink/10 p-8 sm:p-10">
            <span
              aria-hidden
              className="absolute left-0 top-0 h-0.5 w-20 bg-primary"
            />
            {/* Error Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-full border border-ink/15 flex items-center justify-center">
                <AlertCircle
                  className="w-7 h-7 text-primary"
                  strokeWidth={1.5}
                />
              </div>
            </div>

            {/* Error Title */}
            <h1 className="font-display text-4xl text-center text-ink mb-3">
              Something went wrong
            </h1>

            {/* Error Description */}
            <p className="text-center text-ink/60 text-sm leading-relaxed mb-8">
              We encountered an unexpected error. Please try again or contact
              support if the problem persists.
            </p>

            {/* Error Details (development only) */}
            {process.env.NODE_ENV === "development" && (
              <details className="mb-6 border-l-2 border-red-500/60 bg-paper p-3 text-xs">
                <summary className="font-mono font-semibold cursor-pointer text-ink/70 hover:text-ink">
                  Error Details
                </summary>
                <p className="mt-2 font-mono text-red-600 whitespace-pre-wrap wrap-break-word">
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
              {/* Intentionally plain <a>, not next/link. global-error replaces
                  the ROOT layout (it renders its own <html>/<body>), so it lives
                  outside the router — and the app has crashed, so a hard
                  navigation is what actually recovers it. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                className="w-full h-12 leading-[3rem] rounded-full border border-ink/20 text-ink text-xs font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary transition-colors text-center block"
              >
                Go back home
              </a>
            </div>

            {/* Support Link */}
            <p className="mt-8 border-t border-dashed border-ink/15 pt-5 text-center text-xs text-ink/50">
              Need help?{" "}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/contact"
                className="font-semibold text-primary hover:underline"
              >
                Contact us
              </a>
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}
