"use client";

import { List, Layers, RefreshCw, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/shared/SearchInput";
import ManualThemeBoard from "@/components/admin/ManualThemeBoard";
import { getAuthorizationHeader } from "@/lib/authClient";
import { ContentListItem } from "@/components/admin/content/ContentListItem";
import type {
  ContentItem,
  ContentType,
} from "@/components/admin/content/types";
import type React from "react";
import type { ContentTab } from "@/components/admin/content/formProps";

/** The existing sermons, transcripts or manuals: search, pages, edit and the manual theme board. */
export function ContentList({
  currentTab,
  activeTab,
  setManualGroupMode,
  setContentPage,
  manualGroupMode,
  fetchContent,
  contentPage,
  debouncedSearch,
  loadingContent,
  searchQuery,
  setSearchQuery,
  contentItems,
  handleEditItem,
  totalPages,
}: {
  currentTab: ContentTab;
  activeTab: ContentType;
  setManualGroupMode: React.Dispatch<React.SetStateAction<boolean>>;
  setContentPage: React.Dispatch<React.SetStateAction<number>>;
  manualGroupMode: boolean;
  fetchContent: (
    type: ContentType,
    page: number,
    search?: string,
  ) => Promise<void>;
  contentPage: number;
  debouncedSearch: string;
  loadingContent: boolean;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  contentItems: ContentItem[];
  handleEditItem: (item: ContentItem) => void;
  totalPages: number;
}) {
  return (
    <div className="relative bg-white rounded-sm border border-gray-200 overflow-hidden">
      <span
        aria-hidden
        className="absolute left-0 top-0 h-0.5 w-24 bg-primary"
      />
      <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center">
            <currentTab.icon className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl text-gray-900 leading-tight">
              Published {currentTab.label}
            </h2>
            <p className="text-xs text-gray-500">{currentTab.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === "manual" && (
            <div className="inline-flex items-center gap-1 p-1 rounded-full border border-gray-200">
              <button
                onClick={() => {
                  setManualGroupMode(false);
                  setContentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  !manualGroupMode
                    ? "bg-primary text-white"
                    : "text-gray-500 hover:text-primary"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                List
              </button>
              <button
                onClick={() => {
                  setManualGroupMode(true);
                  setContentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  manualGroupMode
                    ? "bg-primary text-white"
                    : "text-gray-500 hover:text-primary"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Group by theme
              </button>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              fetchContent(activeTab, contentPage, debouncedSearch)
            }
            className="rounded-full border border-gray-200 text-gray-500 hover:bg-transparent hover:border-primary hover:text-primary"
            title="Refresh"
          >
            <RefreshCw
              className={`w-4 h-4 ${loadingContent ? "animate-spin" : ""}`}
            />
          </Button>
        </div>
      </div>

      <div className="px-5 sm:px-6 py-4 border-b border-gray-100">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={`Search ${currentTab.label.toLowerCase()}…`}
          className="h-11 pl-11 pr-4 rounded-sm border-gray-200 bg-gray-50 focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
      </div>

      <div className="p-4 sm:p-6">
        {loadingContent ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin mb-3" />
            <p className="font-display text-lg italic text-gray-500">
              Loading content…
            </p>
          </div>
        ) : contentItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <currentTab.icon
              className="w-10 h-10 mb-4 opacity-40"
              strokeWidth={1.25}
            />
            {debouncedSearch ? (
              <>
                <p className="font-display text-xl text-gray-700">
                  No {currentTab.label.toLowerCase()} match “{debouncedSearch}”
                </p>
                <button
                  onClick={() => setSearchQuery("")}
                  className="mt-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary hover:underline cursor-pointer"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="font-display text-xl text-gray-700">
                  No {currentTab.label.toLowerCase()} found
                </p>
                <p className="text-xs mt-1">
                  Create your first one by clicking the button above
                </p>
              </>
            )}
          </div>
        ) : activeTab === "manual" && manualGroupMode ? (
          <ManualThemeBoard
            items={contentItems.map((it) => ({
              id: it.id,
              title: it.title,
              theme: it.theme,
              lesson: it.lesson,
              date: it.date,
            }))}
            getAuthHeader={getAuthorizationHeader}
            onEditItem={(id) => {
              const item = contentItems.find((x) => x.id === id);
              if (item) handleEditItem(item);
            }}
          />
        ) : (
          <div className="divide-y divide-gray-100 border-y border-gray-100">
            {contentItems.map((item) => (
              <ContentListItem
                key={item.id}
                item={item}
                type={activeTab}
                onEdit={handleEditItem}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6 pt-4 border-t border-gray-100">
            <button
              onClick={() => setContentPage((p) => Math.max(1, p - 1))}
              disabled={contentPage <= 1}
              className="h-9 px-4 rounded-full border border-gray-300 text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-700 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Prev
            </button>
            <span className="font-display text-lg text-gray-900 tabular-nums lining-nums px-2 sm:px-4">
              {contentPage} / {totalPages}
            </span>
            <button
              onClick={() => setContentPage((p) => Math.min(totalPages, p + 1))}
              disabled={contentPage >= totalPages}
              className="h-9 px-4 rounded-full border border-gray-300 text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-700 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div className="px-6 py-4 border-t border-dashed border-gray-200">
        <p className="text-xs text-gray-500 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          Content synced from WordPress at ikdadmin.nlwc.church
        </p>
      </div>
    </div>
  );
}
