"use client";

import React from "react";
import {
  FileText,
  BookOpen,
  Music,
  Calendar,
  User,
  Pencil,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { ContentItem, ContentType } from "./types";

export function ContentListItem({
  item,
  type,
  onEdit,
}: {
  item: ContentItem;
  type: ContentType;
  onEdit?: (item: ContentItem) => void;
}) {
  return (
    <div className="relative flex items-start gap-3 sm:gap-4 px-2 py-4 sm:px-3 bg-white hover:bg-gray-50 transition-colors group">
      {type === "sermon" && item.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.thumbnail}
          alt=""
          className="w-12 h-12 rounded-sm object-cover flex-shrink-0"
        />
      ) : (
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-gray-200 flex items-center justify-center flex-shrink-0">
          {type === "sermon" ? (
            <Music className="w-4 h-4 text-primary" strokeWidth={1.5} />
          ) : type === "transcript" ? (
            <FileText className="w-4 h-4 text-primary" strokeWidth={1.5} />
          ) : (
            <BookOpen className="w-4 h-4 text-primary" strokeWidth={1.5} />
          )}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <h4 className="font-display text-base sm:text-lg text-gray-900 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
          {item.title}
        </h4>
        <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1 mt-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 tabular-nums flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {item.date}
          </span>
          {item.speaker && (
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <User className="w-3 h-3" />
              {item.speaker}
            </span>
          )}
          {item.series && (
            <span className="text-[11px] text-gray-600 border border-gray-200 px-2 py-0.5 rounded-full">
              {item.series}
            </span>
          )}
          {item.transcriptCategory ? (
            <span className="text-[11px] text-primary border border-primary/30 px-2 py-0.5 rounded-full">
              {item.transcriptCategory}
            </span>
          ) : (
            item.transcriptType && (
              <span className="text-[11px] text-primary border border-primary/30 px-2 py-0.5 rounded-full capitalize">
                {item.transcriptType.replace("-", " ")}
              </span>
            )
          )}
        </div>
        {item.excerpt && (
          <p className="font-display text-sm text-gray-500 mt-2 line-clamp-2 italic">
            {item.excerpt}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {onEdit && (
          <button
            onClick={() => onEdit(item)}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 sm:opacity-0 sm:group-hover:opacity-100 hover:border-primary text-gray-500 hover:text-primary transition-all cursor-pointer"
            title="Edit"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
        <StatusBadge
          className={`text-[10px] font-semibold uppercase tracking-[0.15em] px-2 py-0.5 ${
            item.status === "publish"
              ? "bg-emerald-50 text-emerald-600"
              : item.status === "future"
                ? "bg-blue-50 text-blue-600"
                : "bg-amber-50 text-amber-600"
          }`}
        >
          {item.status === "publish"
            ? "Live"
            : item.status === "future"
              ? "Scheduled"
              : "Draft"}
        </StatusBadge>
      </div>
    </div>
  );
}
