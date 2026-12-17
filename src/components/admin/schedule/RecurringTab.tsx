"use client";

import {
  Plus,
  RepeatIcon,
  Clock,
  Image as ImageIcon,
  Calendar,
  MapPin,
  ToggleRight,
  ToggleLeft,
  Pencil,
  Trash2,
} from "lucide-react";
import { AnimatePresence, m as motion } from "framer-motion";
import {
  DAY_NAMES,
  formatHour,
  type ActiveTab,
  type ModalMode,
} from "@/components/admin/schedule/types";
import type { RecurringService } from "@/lib/scheduleService";
import type React from "react";

/** The weekly services, with add, edit, switch off and delete. */
export function RecurringTab({
  setEditingRecurring,
  setRecurringModalMode,
  recurring,
  handleToggleActive,
  handleDelete,
}: {
  setEditingRecurring: React.Dispatch<
    React.SetStateAction<RecurringService | null>
  >;
  setRecurringModalMode: React.Dispatch<React.SetStateAction<ModalMode>>;
  recurring: RecurringService[];
  handleToggleActive: (
    type: ActiveTab,
    id: string,
    currentActive: boolean,
  ) => Promise<void>;
  handleDelete: (type: ActiveTab, id: string) => Promise<void>;
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => {
            setEditingRecurring(null);
            setRecurringModalMode("create");
          }}
          className="flex items-center gap-1.5 sm:gap-2 h-10 px-4 sm:px-5 rounded-full bg-primary text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          Add Recurring Service
        </button>
      </div>

      {recurring.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full border border-gray-200 flex items-center justify-center mx-auto mb-4">
            <RepeatIcon className="w-8 h-8 text-gray-300" />
          </div>
          <h3 className="font-display text-2xl text-gray-900 mb-1">
            No recurring services yet
          </h3>
          <p className="text-gray-500 text-sm">
            Add your first weekly service above
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {recurring.map((svc) => (
              <motion.div
                key={svc.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`relative rounded-sm border overflow-hidden transition-colors ${
                  svc.active
                    ? "bg-white border-gray-200 hover:border-primary/40"
                    : "bg-gray-50 border-gray-200 opacity-60"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 p-3 sm:p-5">
                  <div className="flex items-start gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200 bg-white flex items-center justify-center shrink-0 text-lg">
                      {svc.icon || (
                        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-lg sm:text-xl leading-tight text-gray-900">
                          {svc.label}
                        </h3>
                        {svc.category && (
                          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] px-2 py-0.5 rounded-full border border-primary/40 text-primary">
                            {svc.category}
                          </span>
                        )}
                        {!svc.active && (
                          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full border border-gray-300">
                            Inactive
                          </span>
                        )}
                        {svc.imageUrl && (
                          <span title="Has image">
                            <ImageIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-400" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] sm:text-sm text-gray-600 tabular-nums lining-nums flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3 shrink-0" />
                        {DAY_NAMES[svc.dayOfWeek]} &middot;{" "}
                        {formatHour(svc.startHour)} &ndash;{" "}
                        {formatHour(svc.endHour)}
                        {svc.endsNextDay && (
                          <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-primary ml-1">
                            (+1 day)
                          </span>
                        )}
                      </p>
                      {svc.location && (
                        <p className="text-[10px] sm:text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {svc.location}
                        </p>
                      )}
                      {svc.description && (
                        <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 line-clamp-1">
                          {svc.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() =>
                        handleToggleActive("recurring", svc.id!, svc.active)
                      }
                      className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
                      title={svc.active ? "Deactivate" : "Activate"}
                    >
                      {svc.active ? (
                        <ToggleRight className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                      ) : (
                        <ToggleLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setEditingRecurring(svc);
                        setRecurringModalMode("edit");
                      }}
                      className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500" />
                    </button>
                    <button
                      onClick={() => handleDelete("recurring", svc.id!)}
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
