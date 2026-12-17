"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { CustomDatePicker } from "@/components/shared/CustomDatePicker";
import type { SpecialService } from "@/lib/scheduleService";
import { ServiceModal } from "./ServiceModal";
import { LABEL_CLASS, type ModalMode } from "./types";

/** Add or edit a one-off special event. Give it a `key` per entry. */
export function SpecialModal({
  mode,
  service,
  onClose,
  onSave,
  saving,
}: {
  mode: ModalMode;
  service: SpecialService | null;
  onClose: () => void;
  onSave: (data: Partial<SpecialService> & { type: "special" }) => void;
  saving: boolean;
}) {
  const [date, setDate] = useState(
    mode === "edit" && service ? service.date : "",
  );

  return (
    <ServiceModal
      mode={mode}
      service={service}
      defaults={{ category: "Special", icon: "📅" }}
      headingIcon={CalendarPlus}
      copy={{
        kind: "Special Event",
        nameLabel: "Event Name",
        namePlaceholder: "e.g. Easter Conference",
        descriptionPlaceholder: "Brief description of the event",
        iconPlaceholder: "e.g. 📅 🕊️ ✨",
        imagePlaceholder: "e.g. events/easter-2025 or full URL",
        recurrenceHint: '(optional — defaults to "Special Event")',
        recurrencePlaceholder: "e.g. Every 2nd Saturday, One-time event",
        markOptional: true,
      }}
      whenField={
        <div>
          <label className={LABEL_CLASS}>Date</label>
          <CustomDatePicker value={date} onChange={setDate} />
        </div>
      }
      whenError={date ? undefined : "Date is required"}
      onClose={onClose}
      onSubmit={(fields) =>
        onSave({
          type: "special",
          id: service?.id,
          ...fields,
          date,
          recurrenceLabel: fields.recurrenceLabel || "Special Event",
        })
      }
      saving={saving}
    />
  );
}
