"use client";

import React from "react";
import { Search } from "lucide-react";

interface MediaFiltersProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function MediaFilters({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
}: MediaFiltersProps) {
  const tabs = [
    { id: "all", label: "All Media" },
    { id: "audio", label: "Audio Messages" },
    { id: "video", label: "Video Messages" },
    { id: "resources", label: "Resources" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Tabs */}
        <div className="flex gap-6 sm:gap-8 border-b border-ink/10 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`-mb-px pb-3 pt-1 border-b-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.15em] transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-primary text-ink"
                  : "border-transparent text-ink/45 hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative group w-full md:w-80">
          <Search
            className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40 group-focus-within:text-primary transition-colors"
            strokeWidth={1.5}
          />
          <input
            type="text"
            aria-label="Search messages and topics"
            placeholder="Search messages, topics..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-12 pl-8 pr-2 border-0 border-b-2 border-ink/15 bg-transparent focus:border-primary outline-none transition-colors font-display text-xl text-ink placeholder:text-ink/40"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm text-ink/70">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45 mr-1">
          Quick Filters
        </span>
        <button className="px-4 py-2 rounded-full border border-ink/15 hover:border-ink hover:text-ink transition-colors">
          Latest
        </button>
        <button className="px-4 py-2 rounded-full border border-ink/15 hover:border-ink hover:text-ink transition-colors">
          Pastor Laide
        </button>
        <button className="px-4 py-2 rounded-full border border-ink/15 hover:border-ink hover:text-ink transition-colors">
          Sunday School Manuals
        </button>
        <button className="px-4 py-2 rounded-full border border-ink/15 hover:border-ink hover:text-ink transition-colors">
          House Fellowship
        </button>
      </div>
    </div>
  );
}
