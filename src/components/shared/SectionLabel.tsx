import React, { ReactNode } from "react";

interface SectionLabelProps {
  children: ReactNode;
  className?: string;
}

/**
 * Reusable section label/overline component used across the site: a short
 * orange line followed by the section name in small caps.
 *
 * @example
 * <SectionLabel>Who We Are</SectionLabel>
 */
export default function SectionLabel({
  children,
  className = "",
}: SectionLabelProps) {
  return (
    <h4
      className={`inline-flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55 ${className}`}
    >
      <span className="h-px w-8 bg-primary shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </h4>
  );
}
