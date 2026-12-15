import React, { ReactNode } from "react";

interface WayLabelProps {
  children: ReactNode;
  /** Light text, for dark sections. */
  inverted?: boolean;
  className?: string;
}

/**
 * Section label for the home page: a short orange line (a piece of "the
 * way") followed by the section name in small caps.
 */
export default function WayLabel({
  children,
  inverted = false,
  className = "",
}: WayLabelProps) {
  return (
    <p
      className={`flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] ${
        inverted ? "text-white/60" : "text-ink/55"
      } ${className}`}
    >
      <span className="h-px w-8 bg-primary" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
