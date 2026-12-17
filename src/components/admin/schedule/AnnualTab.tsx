"use client";

import {
  Plus,
  Sparkles,
  Calendar,
  ToggleRight,
  ToggleLeft,
  Pencil,
  Trash2,
} from "lucide-react";
import { AnimatePresence, m as motion } from "framer-motion";
import type { AnnualMeeting } from "@/lib/scheduleService";
import type { ActiveTab, ModalMode } from "@/components/admin/schedule/types";
import type React from "react";

/** The annual meetings shown on the home page. */
export function AnnualTab({
  setEditingAnnual,
  setAnnualModalMode,
  annual,
  handleToggleActive,
  handleDelete,
}: {
  setEditingAnnual: React.Dispatch<React.SetStateAction<AnnualMeeting | null>>;
  setAnnualModalMode: React.Dispatch<React.SetStateAction<ModalMode>>;
  annual: AnnualMeeting[];
  handleToggleActive: (
    type: ActiveTab,
    id: string,
    currentActive: boolean,
  ) => Promise<void>;
  handleDelete: (type: ActiveTab, id: string) => Promise<void>;
}) {
  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 bg-white rounded-sm border border-gray-200 border-l-2 border-l-primary">
        <p className="font-display text-lg text-gray-900">
          Shown on the home page
        </p>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
          Annual meetings appear after the weekly services in the home
          page&apos;s &quot;Our Gatherings&quot; section, with their image. They
          don&apos;t affect the live stream or countdowns; add each day as a
          Special Event for that.
        </p>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => {
            setEditingAnnual(null);
            setAnnualModalMode("create");
          }}
          className="flex items-center gap-1.5 sm:gap-2 h-10 px-4 sm:px-5 rounded-full bg-primary text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          Add Annual Meeting
        </button>
      </div>

      {annual.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full border border-gray-200 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-gray-300" />
          </div>
          <h3 className="font-display text-2xl text-gray-900 mb-1">
            No annual meetings
          </h3>
          <p className="text-gray-500 text-sm">
            Add a festival, convention or season held once a year
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {annual.map((m) => (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`relative rounded-sm border overflow-hidden transition-colors ${
                  m.active
                    ? "bg-white border-gray-200 hover:border-primary/40"
                    : "bg-gray-50 border-gray-200 opacity-60"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 p-3 sm:p-5">
                  <div className="flex items-start gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-sm border border-gray-200 bg-gray-50 flex items-center justify-center shrink-0 overflow-hidden">
                      {m.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of an arbitrary link
                        <img
                          src={m.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Sparkles
                          className="w-5 h-5 text-primary"
                          strokeWidth={1.5}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-lg sm:text-xl leading-tight text-gray-900">
                          {m.name}
                        </h3>
                        {!m.active && (
                          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full border border-gray-300">
                            Hidden
                          </span>
                        )}
                        {!m.imageUrl && (
                          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] px-2 py-0.5 rounded-full border border-primary/40 text-primary">
                            No image
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] sm:text-sm text-gray-600 tabular-nums lining-nums flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3 shrink-0" />
                        {m.period}
                      </p>
                      {m.description && (
                        <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 line-clamp-1">
                          {m.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() =>
                        handleToggleActive("annual", m.id!, m.active)
                      }
                      className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
                      title={m.active ? "Hide" : "Show"}
                    >
                      {m.active ? (
                        <ToggleRight className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                      ) : (
                        <ToggleLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setEditingAnnual(m);
                        setAnnualModalMode("edit");
                      }}
                      className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500" />
                    </button>
                    <button
                      onClick={() => handleDelete("annual", m.id!)}
                      className="p-1.5 sm:p-2 rounded-full hover:bg-red-50 transition cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
