"use client";

import {
  ToggleRight,
  ToggleLeft,
  Plus,
  CalendarPlus,
  Calendar,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";
import { AnimatePresence, m as motion } from "framer-motion";
import {
  formatHour,
  type ActiveTab,
  type ModalMode,
} from "@/components/admin/schedule/types";
import type { SpecialService } from "@/lib/scheduleService";
import type React from "react";

/** One-off events, and the switch that adds the monthly ones. */
export function SpecialTab({
  autoAddSpecials,
  handleToggleAutoAdd,
  savingAutoAdd,
  setEditingSpecial,
  setSpecialModalMode,
  special,
  handleToggleActive,
  handleDelete,
}: {
  autoAddSpecials: boolean | null;
  handleToggleAutoAdd: () => Promise<void>;
  savingAutoAdd: boolean;
  setEditingSpecial: React.Dispatch<
    React.SetStateAction<SpecialService | null>
  >;
  setSpecialModalMode: React.Dispatch<React.SetStateAction<ModalMode>>;
  special: SpecialService[];
  handleToggleActive: (
    type: ActiveTab,
    id: string,
    currentActive: boolean,
  ) => Promise<void>;
  handleDelete: (type: ActiveTab, id: string) => Promise<void>;
}) {
  return (
    <div className="space-y-4">
      {/* Monthly auto-add switch (drives /api/cron/special-services) */}
      <div className="relative flex items-center justify-between gap-4 p-4 sm:p-5 bg-white rounded-sm border border-gray-200 border-l-2 border-l-primary">
        <div className="min-w-0">
          <p className="font-display text-lg text-gray-900">
            Auto-add monthly special services
          </p>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            On the 15th of each month, adds next month&apos;s Sithrah, its
            Thursday &amp; Friday prep prayers, and the Season of the Spirit
            Sundays (Feb – early Mar). Added events can be edited or deleted
            here like any other. Turn off to add every event by hand.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={autoAddSpecials === true}
          aria-label="Auto-add monthly special services"
          onClick={() => void handleToggleAutoAdd()}
          disabled={autoAddSpecials === null || savingAutoAdd}
          className="shrink-0 focus:outline-none disabled:opacity-50 cursor-pointer"
        >
          {autoAddSpecials ? (
            <ToggleRight className="w-9 h-9 text-green-500" />
          ) : (
            <ToggleLeft className="w-9 h-9 text-gray-400" />
          )}
        </button>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => {
            setEditingSpecial(null);
            setSpecialModalMode("create");
          }}
          className="flex items-center gap-1.5 sm:gap-2 h-10 px-4 sm:px-5 rounded-full bg-primary text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          Add Special Event
        </button>
      </div>

      {special.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full border border-gray-200 flex items-center justify-center mx-auto mb-4">
            <CalendarPlus className="w-8 h-8 text-gray-300" />
          </div>
          <h3 className="font-display text-2xl text-gray-900 mb-1">
            No special events yet
          </h3>
          <p className="text-gray-500 text-sm">
            Add conferences, retreats, or one-off services
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {special.map((evt) => (
              <motion.div
                key={evt.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`relative rounded-sm border overflow-hidden transition-colors ${
                  evt.active
                    ? "bg-white border-gray-200 hover:border-primary/40"
                    : "bg-gray-50 border-gray-200 opacity-60"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 p-3 sm:p-5">
                  <div className="flex items-start gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center shrink-0 text-lg">
                      {evt.icon || (
                        <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-lg sm:text-xl leading-tight text-gray-900">
                          {evt.label}
                        </h3>
                        {evt.category && (
                          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] px-2 py-0.5 rounded-full border border-primary/40 text-primary">
                            {evt.category}
                          </span>
                        )}
                        {!evt.active && (
                          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full border border-gray-300">
                            Inactive
                          </span>
                        )}
                        {evt.imageUrl && (
                          <span title="Has image">
                            <ImageIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-400" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] sm:text-sm text-gray-600 tabular-nums lining-nums flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3 shrink-0" />
                        {evt.date} &middot; {formatHour(evt.startHour)} &ndash;{" "}
                        {formatHour(evt.endHour)}
                        {evt.endsNextDay && (
                          <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-primary ml-1">
                            (+1 day)
                          </span>
                        )}
                      </p>
                      {evt.location && (
                        <p className="text-[10px] sm:text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {evt.location}
                        </p>
                      )}
                      {evt.description && (
                        <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 line-clamp-1">
                          {evt.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() =>
                        handleToggleActive("special", evt.id!, evt.active)
                      }
                      className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
                      title={evt.active ? "Deactivate" : "Activate"}
                    >
                      {evt.active ? (
                        <ToggleRight className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                      ) : (
                        <ToggleLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setEditingSpecial(evt);
                        setSpecialModalMode("edit");
                      }}
                      className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500" />
                    </button>
                    <button
                      onClick={() => handleDelete("special", evt.id!)}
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
