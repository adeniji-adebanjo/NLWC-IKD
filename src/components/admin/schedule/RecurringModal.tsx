"use client";

import { useState } from "react";
import { RepeatIcon } from "lucide-react";
import type { RecurringService } from "@/lib/scheduleService";
import { ServiceModal } from "./ServiceModal";
import { DAY_NAMES, FIELD_CLASS, LABEL_CLASS, type ModalMode } from "./types";

/** Add or edit a weekly service. Give it a `key` per entry. */
export function RecurringModal({
  mode,
  service,
  onClose,
  onSave,
  saving,
}: {
  mode: ModalMode;
  service: RecurringService | null;
  onClose: () => void;
  onSave: (data: Partial<RecurringService> & { type: "recurring" }) => void;
  saving: boolean;
}) {
  const [dayOfWeek, setDayOfWeek] = useState(
    mode === "edit" && service ? service.dayOfWeek : 0,
  );
  const everyDay = `Every ${DAY_NAMES[dayOfWeek]}`;

  return (
    <ServiceModal
      mode={mode}
      service={service}
      defaults={{ category: "Worship", icon: "⛪" }}
      headingIcon={RepeatIcon}
      copy={{
        kind: "Recurring Service",
        nameLabel: "Service Name",
        namePlaceholder: "e.g. Sunday Worship Service",
        descriptionPlaceholder: "Brief description of the service",
        iconPlaceholder: "e.g. ⛪ 🙏 📖",
        imagePlaceholder: "e.g. banners/sunday-service or full URL",
        recurrenceHint: "(auto-filled if empty)",
        recurrencePlaceholder: `e.g. ${everyDay}`,
      }}
      whenField={
        <div>
          <label className={LABEL_CLASS}>Day of Week</label>
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(Number(e.target.value))}
            className={FIELD_CLASS}
          >
            {DAY_NAMES.map((name, idx) => (
              <option key={idx} value={idx}>
                {name}
              </option>
            ))}
          </select>
        </div>
      }
      onClose={onClose}
      onSubmit={(fields) =>
        onSave({
          type: "recurring",
          id: service?.id,
          ...fields,
          dayOfWeek,
          recurrenceLabel: fields.recurrenceLabel || everyDay,
        })
      }
      saving={saving}
    />
  );
}
