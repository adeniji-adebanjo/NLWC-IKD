"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import {
  Loader2,
  Calendar,
  ToggleLeft,
  ToggleRight,
  RepeatIcon,
  CalendarPlus,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { showConfirm } from "@/components/shared/CustomDialog";
import { StatCard } from "@/components/shared/StatCard";
import type {
  AnnualMeeting,
  RecurringService,
  SpecialService,
} from "@/lib/scheduleService";
import {
  AnnualModal,
  type AnnualDraft,
} from "@/components/admin/schedule/AnnualModal";
// The write endpoints require an admin token (GET stays public for the live
// pages) — authFetch attaches it on every call.
import { authFetch } from "@/lib/authClient";
import { RecurringModal } from "@/components/admin/schedule/RecurringModal";
import { SpecialModal } from "@/components/admin/schedule/SpecialModal";
import type { ActiveTab, ModalMode } from "@/components/admin/schedule/types";
import { RecurringTab } from "@/components/admin/schedule/RecurringTab";
import { SpecialTab } from "@/components/admin/schedule/SpecialTab";
import { AnnualTab } from "@/components/admin/schedule/AnnualTab";

const ENTRY_NOUN: Record<ActiveTab, string> = {
  recurring: "service",
  special: "event",
  annual: "annual meeting",
};

export default function ScheduleAdminPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("recurring");
  const [recurring, setRecurring] = useState<RecurringService[]>([]);
  const [special, setSpecial] = useState<SpecialService[]>([]);
  const [annual, setAnnual] = useState<AnnualMeeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // null until loaded, so the switch never shows a guessed state.
  const [autoAddSpecials, setAutoAddSpecials] = useState<boolean | null>(null);
  const [savingAutoAdd, setSavingAutoAdd] = useState(false);

  // Recurring modal state
  const [recurringModalMode, setRecurringModalMode] = useState<ModalMode>(null);
  const [editingRecurring, setEditingRecurring] =
    useState<RecurringService | null>(null);

  // Special modal state
  const [specialModalMode, setSpecialModalMode] = useState<ModalMode>(null);
  const [editingSpecial, setEditingSpecial] = useState<SpecialService | null>(
    null,
  );

  // Annual meeting modal state
  const [annualModalMode, setAnnualModalMode] = useState<ModalMode>(null);
  const [editingAnnual, setEditingAnnual] = useState<AnnualMeeting | null>(
    null,
  );

  // ── Fetch ──
  const fetchSchedules = useCallback(async () => {
    try {
      const res = await authFetch("/api/schedule", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setRecurring(data.recurring || []);
      setSpecial(data.special || []);
      setAnnual(data.annual || []);
      setAutoAddSpecials(data.settings?.autoAddSpecials !== false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load schedules");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  // ── Monthly auto-add switch ──
  const handleToggleAutoAdd = async () => {
    if (autoAddSpecials === null) return;
    const next = !autoAddSpecials;
    setSavingAutoAdd(true);
    setAutoAddSpecials(next);
    try {
      const res = await authFetch("/api/schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "settings", autoAddSpecials: next }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success(
        next
          ? "Monthly special services will be added automatically"
          : "Auto-add switched off — add special events by hand",
      );
    } catch {
      setAutoAddSpecials(!next);
      toast.error("Failed to update the auto-add setting");
    } finally {
      setSavingAutoAdd(false);
    }
  };

  // ── Save Recurring ──
  const handleSaveRecurring = async (
    data: Partial<RecurringService> & { type: "recurring" },
  ) => {
    setSaving(true);
    try {
      const { type, ...rest } = data;
      if (recurringModalMode === "edit" && rest.id) {
        const res = await authFetch("/api/schedule", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, id: rest.id, ...rest }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Update failed");
        }
        toast.success("Service updated", {
          description: `"${rest.label}" has been updated successfully.`,
        });
      } else {
        const res = await authFetch("/api/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, ...rest }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Create failed");
        }
        toast.success("Service created", {
          description: `"${rest.label}" has been added to the schedule.`,
        });
      }
      setRecurringModalMode(null);
      setEditingRecurring(null);
      await fetchSchedules();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed", {
        description: "Please try again or check your connection.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ── Save Special ──
  const handleSaveSpecial = async (
    data: Partial<SpecialService> & { type: "special" },
  ) => {
    setSaving(true);
    try {
      const { type, ...rest } = data;
      if (specialModalMode === "edit" && rest.id) {
        const res = await authFetch("/api/schedule", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, id: rest.id, ...rest }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Update failed");
        }
        toast.success("Event updated", {
          description: `"${rest.label}" has been updated successfully.`,
        });
      } else {
        const res = await authFetch("/api/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, ...rest }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Create failed");
        }
        toast.success("Event created", {
          description: `"${rest.label}" has been added to the schedule.`,
        });
      }
      setSpecialModalMode(null);
      setEditingSpecial(null);
      await fetchSchedules();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed", {
        description: "Please try again or check your connection.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ── Save Annual ──
  const handleSaveAnnual = async (data: AnnualDraft) => {
    setSaving(true);
    try {
      const { type, ...rest } = data;
      const editing = annualModalMode === "edit" && rest.id;
      const res = await authFetch("/api/schedule", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...rest }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          err.error || (editing ? "Update failed" : "Create failed"),
        );
      }
      toast.success(
        editing ? "Annual meeting updated" : "Annual meeting added",
        {
          description: `"${rest.name}" ${editing ? "has been updated" : "now shows on the home page"}.`,
        },
      );
      setAnnualModalMode(null);
      setEditingAnnual(null);
      await fetchSchedules();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed", {
        description: "Please try again or check your connection.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ──
  const handleDelete = async (type: ActiveTab, id: string) => {
    const confirmed = await showConfirm(
      `Are you sure you want to delete this ${ENTRY_NOUN[type]}?`,
      {
        title: "Delete Schedule Entry",
        variant: "warning",
        confirmLabel: "Delete",
      },
    );
    if (!confirmed) return;

    try {
      const res = await authFetch(`/api/schedule?type=${type}&id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      const noun = ENTRY_NOUN[type];
      toast.success(`${noun[0].toUpperCase()}${noun.slice(1)} deleted`, {
        description: "The schedule entry has been removed.",
      });
      await fetchSchedules();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete", {
        description: "Please try again or check your connection.",
      });
    }
  };

  // ── Quick Toggle Active ──
  const handleToggleActive = async (
    type: ActiveTab,
    id: string,
    currentActive: boolean,
  ) => {
    try {
      const res = await authFetch("/api/schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id, active: !currentActive }),
      });
      if (!res.ok) throw new Error("Toggle failed");
      toast.success(!currentActive ? "Activated" : "Deactivated", {
        description: `Schedule entry has been ${!currentActive ? "activated" : "deactivated"}.`,
      });
      await fetchSchedules();
    } catch (err) {
      console.error(err);
      toast.error("Failed to toggle status", {
        description: "Please try again or check your connection.",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="font-display italic text-lg text-gray-500">
          Loading schedules...
        </p>
      </div>
    );
  }

  const activeCount = recurring.filter((s) => s.active).length;
  const inactiveCount = recurring.filter((s) => !s.active).length;
  const activeSpecialCount = special.filter((s) => s.active).length;

  return (
    <div className="min-h-screen p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto overflow-x-hidden">
      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-11 h-11 rounded-full border border-gray-200 bg-white flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5 text-primary" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl leading-tight text-gray-900">
              Live <em className="italic text-primary">Schedule</em>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              Manage recurring services, special events &amp; annual meetings
            </p>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mb-6">
        <StatCard
          label="Recurring"
          value={recurring.length}
          icon={RepeatIcon}
          color="bg-primary/10 text-primary"
        />
        <StatCard
          label="Active"
          value={activeCount}
          icon={ToggleRight}
          color="bg-emerald-100 text-emerald-600"
        />
        <StatCard
          label="Inactive"
          value={inactiveCount}
          icon={ToggleLeft}
          color="bg-gray-100 text-gray-500"
        />
        <StatCard
          label="Special Events"
          value={activeSpecialCount}
          icon={CalendarPlus}
          color="bg-gray-100 text-gray-700"
        />
      </div>

      {/* Tabs */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="overflow-x-auto pb-1 hide-scrollbar snap-x snap-mandatory -mx-3 px-3 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-5 sm:gap-7 border-b border-gray-200 w-max">
            <button
              onClick={() => setActiveTab("recurring")}
              className={`flex items-center gap-1.5 sm:gap-2 px-0.5 py-2.5 -mb-px border-b-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] transition-colors cursor-pointer whitespace-nowrap snap-start ${
                activeTab === "recurring"
                  ? "border-primary text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <RepeatIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Recurring
              <span
                className={`ml-0.5 sm:ml-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] ${
                  activeTab === "recurring"
                    ? "bg-primary text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {recurring.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("special")}
              className={`flex items-center gap-1.5 sm:gap-2 px-0.5 py-2.5 -mb-px border-b-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] transition-colors cursor-pointer whitespace-nowrap snap-start ${
                activeTab === "special"
                  ? "border-primary text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <CalendarPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Special Events
              <span
                className={`ml-0.5 sm:ml-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] ${
                  activeTab === "special"
                    ? "bg-primary text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {special.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("annual")}
              className={`flex items-center gap-1.5 sm:gap-2 px-0.5 py-2.5 -mb-px border-b-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] transition-colors cursor-pointer whitespace-nowrap snap-start ${
                activeTab === "annual"
                  ? "border-primary text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Annual Meetings
              <span
                className={`ml-0.5 sm:ml-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] ${
                  activeTab === "annual"
                    ? "bg-primary text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {annual.length}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Recurring Services Tab */}
      {activeTab === "recurring" && (
        <RecurringTab
          setEditingRecurring={setEditingRecurring}
          setRecurringModalMode={setRecurringModalMode}
          recurring={recurring}
          handleToggleActive={handleToggleActive}
          handleDelete={handleDelete}
        />
      )}

      {/* Special Events Tab */}
      {activeTab === "special" && (
        <SpecialTab
          autoAddSpecials={autoAddSpecials}
          handleToggleAutoAdd={handleToggleAutoAdd}
          savingAutoAdd={savingAutoAdd}
          setEditingSpecial={setEditingSpecial}
          setSpecialModalMode={setSpecialModalMode}
          special={special}
          handleToggleActive={handleToggleActive}
          handleDelete={handleDelete}
        />
      )}

      {/* Annual Meetings Tab */}
      {activeTab === "annual" && (
        <AnnualTab
          setEditingAnnual={setEditingAnnual}
          setAnnualModalMode={setAnnualModalMode}
          annual={annual}
          handleToggleActive={handleToggleActive}
          handleDelete={handleDelete}
        />
      )}

      {/* Modals */}
      <AnimatePresence>
        {recurringModalMode && (
          <RecurringModal
            key={editingRecurring?.id ?? "new"}
            mode={recurringModalMode}
            service={editingRecurring}
            onClose={() => {
              setRecurringModalMode(null);
              setEditingRecurring(null);
            }}
            onSave={handleSaveRecurring}
            saving={saving}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {annualModalMode && (
          <AnnualModal
            key={editingAnnual?.id ?? "new"}
            mode={annualModalMode}
            meeting={editingAnnual}
            nextOrder={
              annual.reduce((max, m) => Math.max(max, m.order ?? 0), 0) + 1
            }
            onClose={() => {
              setAnnualModalMode(null);
              setEditingAnnual(null);
            }}
            onSave={handleSaveAnnual}
            saving={saving}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {specialModalMode && (
          <SpecialModal
            key={editingSpecial?.id ?? "new"}
            mode={specialModalMode}
            service={editingSpecial}
            onClose={() => {
              setSpecialModalMode(null);
              setEditingSpecial(null);
            }}
            onSave={handleSaveSpecial}
            saving={saving}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
