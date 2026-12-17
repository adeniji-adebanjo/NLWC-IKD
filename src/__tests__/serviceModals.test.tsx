import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { toast } from "sonner";
import { RecurringModal } from "@/components/admin/schedule/RecurringModal";
import { SpecialModal } from "@/components/admin/schedule/SpecialModal";
import type { RecurringService, SpecialService } from "@/lib/scheduleService";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const stamps = { createdAt: "", updatedAt: "" };
const props = { onClose: vi.fn(), saving: false };

describe("schedule pop-ups", () => {
  beforeEach(() => vi.clearAllMocks());

  it("creates a weekly service with the defaults filled in", () => {
    const onSave = vi.fn();
    render(
      <RecurringModal
        mode="create"
        service={null}
        onSave={onSave}
        {...props}
      />,
    );
    expect(screen.getByRole("heading").textContent).toBe(
      "Add Recurring Service",
    );
    fireEvent.change(
      screen.getByPlaceholderText("e.g. Sunday Worship Service"),
      { target: { value: "  Midweek  " } },
    );
    fireEvent.change(screen.getByDisplayValue("Sunday"), {
      target: { value: "3" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(onSave).toHaveBeenCalledWith({
      type: "recurring",
      id: undefined,
      label: "Midweek",
      dayOfWeek: 3,
      startHour: 9,
      endHour: 12,
      endsNextDay: false,
      description: "",
      imageUrl: "",
      location: "Church Auditorium, Ikorodu",
      category: "Worship",
      icon: "⛪",
      recurrenceLabel: "Every Wednesday",
      active: true,
    });
  });

  it("keeps an existing event's values, including midnight and switched off", () => {
    const onSave = vi.fn();
    const service: SpecialService = {
      id: "e1",
      date: "2027-01-01",
      startHour: 0,
      endHour: 5,
      endsNextDay: true,
      label: "Vigil",
      category: "Prayer",
      icon: "🙏",
      recurrenceLabel: "Once",
      active: false,
      ...stamps,
    };
    render(
      <SpecialModal mode="edit" service={service} onSave={onSave} {...props} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith({
      type: "special",
      id: "e1",
      date: "2027-01-01",
      startHour: 0,
      endHour: 5,
      endsNextDay: true,
      label: "Vigil",
      description: "",
      imageUrl: "",
      location: "Church Auditorium, Ikorodu",
      category: "Prayer",
      icon: "🙏",
      recurrenceLabel: "Once",
      active: false,
    });
  });

  it("asks for a date before saving a special event", () => {
    const onSave = vi.fn();
    render(
      <SpecialModal mode="create" service={null} onSave={onSave} {...props} />,
    );
    fireEvent.change(screen.getByPlaceholderText("e.g. Easter Conference"), {
      target: { value: "Easter" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(toast.error).toHaveBeenCalledWith("Date is required");
    expect(onSave).not.toHaveBeenCalled();
  });

  it("only allows an end before the start for overnight services", () => {
    const onSave = vi.fn();
    const service: RecurringService = {
      id: "r1",
      dayOfWeek: 5,
      startHour: 22,
      endHour: 5,
      label: "Night Vigil",
      active: true,
      ...stamps,
    };
    render(
      <RecurringModal
        mode="edit"
        service={service}
        onSave={onSave}
        {...props}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Ends next day/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ id: "r1", dayOfWeek: 5, endsNextDay: true }),
    );
  });
});
