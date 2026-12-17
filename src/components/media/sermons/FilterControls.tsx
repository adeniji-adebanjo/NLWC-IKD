"use client";

import React from "react";
import { X, ChevronDown } from "lucide-react";

export function FilterDropdown({
  icon,
  label,
  value,
  options,
  onChange,
  isLoading,
  id,
  hideCount,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | undefined;
  options: { value: number; label: string; count: number }[];
  onChange: (value: number | undefined) => void;
  isLoading: boolean;
  id: string;
  hideCount?: boolean;
}) {
  return (
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary">
        {icon}
      </div>
      <select
        value={value || ""}
        onChange={(e) =>
          onChange(e.target.value ? Number(e.target.value) : undefined)
        }
        disabled={isLoading}
        className="w-full h-11 pl-10 pr-8 rounded-sm border border-ink/15 bg-paper text-sm text-ink appearance-none cursor-pointer hover:border-ink focus:border-primary focus:outline-none transition-colors disabled:opacity-50"
        id={id}
      >
        <option value="">All {label}s</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label} {!hideCount && opt.count > 0 ? `(${opt.count})` : ""}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 pointer-events-none" />
    </div>
  );
}

export function FilterTag({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full border border-primary/40 text-primary text-xs font-semibold">
      {label}
      <button
        aria-label={`Remove ${label} filter`}
        onClick={onRemove}
        className="w-5 h-5 rounded-full hover:bg-primary hover:text-white flex items-center justify-center transition-colors"
      >
        <X className="w-2.5 h-2.5" />
      </button>
    </span>
  );
}
