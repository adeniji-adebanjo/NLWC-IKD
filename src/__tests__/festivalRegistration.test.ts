import { describe, it, expect } from "vitest";
import {
  limitPhone,
  normalisePhone,
  registrationErrors,
  registrationSchema,
} from "@/app/festival-of-jesus-reign/registration";
import { buildRow, mapColumns, sheetsDate } from "@/lib/festivalSheet.server";

const valid = {
  fullName: "Ada Obi",
  gender: "Female",
  ageRange: "21–35 years",
  attending: "Yes,  I'll be there",
  phone: "0813 000 0000",
  needsBus: "Yes",
  busStop: "Ikorodu Garage",
  pickupTime: "3:00PM - 3:30PM",
  whatsappUpdates: "Yes",
};

/** The response sheet's headings: the form's question texts. */
const HEADINGS = [
  "Timestamp",
  "Full Name ",
  "  Gender  ",
  "  Age Range  ",
  "Are you planning to attend the Festival of Jesus' Reign 2026?",
  "Phone Number (WhatsApp-enabled)  ",
  "Section B: Location and transportation  \nWorried that...\n\n Will you require free bus transportation to the event?",
  "What is your nearest bus stop, landmark or popular junction?",
  "What time would you prefer the bus to pick you up?",
  "Would you like to receive updates about the festival and transportation arrangements via WhatsApp?",
];

/** Fields refused, by the server's schema and by the form (they must agree). */
const refused = (input: typeof valid) => {
  const fields = Object.keys(registrationErrors(input));
  expect(registrationSchema.safeParse(input).success).toBe(!fields.length);
  return fields;
};

describe("festival registration answers", () => {
  it("accepts a complete registration", () => {
    expect(refused(valid)).toEqual([]);
  });

  it("needs a stop and time only when the bus is wanted", () => {
    const noPickup = { ...valid, busStop: "", pickupTime: "" };
    expect(refused(noPickup)).toEqual(["busStop", "pickupTime"]);
    expect(refused({ ...noPickup, needsBus: "No" })).toEqual([]);
  });

  it("drops a pickup time when no bus is wanted, but keeps the landmark", () => {
    const r = registrationSchema.parse({ ...valid, needsBus: "No" });
    expect(r.pickupTime).toBeUndefined();
    expect(r.busStop).toBe("Ikorodu Garage");
  });

  it("needs a phone number for WhatsApp updates or a reminder", () => {
    const noPhone = { ...valid, phone: "", whatsappUpdates: "No" };
    expect(refused(noPhone)).toEqual([]);
    expect(refused({ ...noPhone, whatsappUpdates: "Yes" })).toEqual(["phone"]);
    expect(
      refused({ ...noPhone, attending: "Yes, but I need reminder" }),
    ).toEqual(["phone"]);
    expect(refused({ ...valid, phone: "call me" })).toEqual(["phone"]);
  });

  it("treats a phone number of only spaces as missing", () => {
    expect(refused({ ...valid, phone: "   " })).toEqual(["phone"]);
  });

  it.each(["Ọlá Adéṣínà", "Mary-Jane O'Neil", "Mr. & Mrs. Ade", "Ade"])(
    "accepts the name %s",
    (fullName) => expect(refused({ ...valid, fullName })).toEqual([]),
  );

  it.each(["", "   ", "A", "..", "12345", "Ada 2", "<b>x</b>", "ada@x.com"])(
    "refuses the name %j",
    (fullName) => expect(refused({ ...valid, fullName })).toEqual(["fullName"]),
  );

  it("tidies spaces in names", () => {
    const r = registrationSchema.parse({ ...valid, fullName: " Ada   Obi " });
    expect(r.fullName).toBe("Ada Obi");
  });

  it.each([
    ["0813 000 0000", "08130000000"],
    ["8130000000", "08130000000"],
    ["+234 813 000 0000", "08130000000"],
    ["2348130000000", "08130000000"],
    ["+234 (0) 813-000-0000", "08130000000"],
    ["+44 7911 123456", "+447911123456"],
  ])("saves the phone %s as %s", (typed, saved) => {
    expect(normalisePhone(typed)).toBe(saved);
    expect(registrationSchema.parse({ ...valid, phone: typed }).phone).toBe(
      saved,
    );
  });

  it.each([
    "0000000000",
    "12345678901",
    "081300000",
    "0813 000 00000",
    "+234 813 000",
    "07911 123456",
    "call me",
  ])("refuses the phone %s", (phone) =>
    expect(refused({ ...valid, phone })).toEqual(["phone"]),
  );

  it.each([
    ["081300000009", "08130000000"],
    ["0813 000 0000 9", "0813 000 0000 "],
    ["+23481300000009", "+2348130000000"],
    ["+234 813 000 00009", "+234 813 000 0000"],
    ["+234 0813 000 0000", "+234 813 000 0000"],
    ["+234 (0) 813 000 0000", "+234 813 000 0000"],
    ["23481300000009", "2348130000000"],
    ["81300000009", "8130000000"],
    ["+44 7911 123456", "+44 7911 123456"],
    ["call +234 813 000 0000", "+234 813 000 0000"],
    ["08a1b3", "0813"],
  ])("limits the typed phone %j to %j", (typed, shown) => {
    expect(limitPhone(typed)).toBe(shown);
    expect(limitPhone(shown)).toBe(shown);
  });

  it("refuses an unanswered or made-up choice in every question", () => {
    for (const field of [
      "gender",
      "ageRange",
      "attending",
      "needsBus",
      "whatsappUpdates",
    ]) {
      expect(refused({ ...valid, [field]: "" })).toContain(field);
      expect(refused({ ...valid, [field]: "Other" })).toContain(field);
    }
  });

  it("reports every problem at once", () => {
    expect(
      refused({ ...valid, fullName: "", busStop: "", phone: "" }).sort(),
    ).toEqual(["busStop", "fullName", "phone"]);
  });

  it("refuses options the form doesn't have", () => {
    expect(refused({ ...valid, busStop: "Elsewhere" })).toEqual(["busStop"]);
  });
});

describe("festival sheet row", () => {
  it("finds every column whatever the order, and refuses other tabs", () => {
    expect(mapColumns(HEADINGS)?.whatsappUpdates).toBe(9);
    expect(mapColumns([...HEADINGS].reverse())?.timestamp).toBe(9);
    expect(mapColumns(["Timestamp", "Full Name"])).toBeNull();
  });

  it("writes answers as text, never as formulas", () => {
    const row = buildRow(
      mapColumns(HEADINGS)!,
      { ...registrationSchema.parse(valid), fullName: "=1+1" },
      0,
    );
    expect(row).toHaveLength(10);
    expect(row[1].userEnteredValue).toEqual({ stringValue: "=1+1" });
    expect(row[5].userEnteredValue).toEqual({ stringValue: "08130000000" });
  });

  it("stamps the time in Lagos", () => {
    // Sheets counts days from 30 Dec 1899; 4pm UTC is 5pm in Lagos.
    const day = (Date.UTC(2026, 11, 23) - Date.UTC(1899, 11, 30)) / 86_400_000;
    expect(sheetsDate(Date.parse("2026-12-23T16:00:00Z"))).toBeCloseTo(
      day + 17 / 24,
      6,
    );
  });
});
