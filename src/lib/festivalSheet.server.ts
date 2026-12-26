import type { sheets_v4 } from "@googleapis/sheets";
import { getGoogleSheetsWriter } from "@/lib/googleSheets";
import type { Registration } from "@/app/festival-of-jesus-reign/registration";

/**
 * Saves festival registrations to the sheet the team's Google Form answers go
 * to. The sheet (FESTIVAL_SHEET_ID) belongs to another Google account: its
 * owner shares it, as Editor, with the service account in GOOGLE_CLIENT_EMAIL.
 */

type Column = "timestamp" | keyof Registration;

/** Each answer's column, found by its heading (the form question's text). */
const HEADINGS: Record<Column, RegExp> = {
  timestamp: /^timestamp$/i,
  fullName: /^full name/i,
  gender: /^gender/i,
  ageRange: /^age range/i,
  attending: /planning to attend/i,
  phone: /^phone number/i,
  needsBus: /require free bus/i,
  busStop: /nearest bus stop/i,
  pickupTime: /prefer the bus to pick you up/i,
  whatsappUpdates: /receive updates/i,
};

const COLUMNS = Object.keys(HEADINGS) as Column[];

/** Column positions, or null when the row isn't the form's heading row. */
export function mapColumns(
  headings: readonly unknown[],
): Record<Column, number> | null {
  const found = {} as Record<Column, number>;
  for (const column of COLUMNS) {
    const i = headings.findIndex((h) =>
      HEADINGS[column].test(String(h ?? "").trim()),
    );
    if (i < 0) return null;
    found[column] = i;
  }
  return found;
}

/** Lagos (UTC+1, no daylight saving) wall time as a Sheets date number. */
export function sheetsDate(ms: number): number {
  return (ms + 3_600_000) / 86_400_000 + 25_569;
}

/**
 * The row to add. Every answer is a stringValue, so text starting with "="
 * stays text instead of running as a formula, and phones keep their zero.
 */
export function buildRow(
  columns: Record<Column, number>,
  registration: Registration,
  now: number,
): sheets_v4.Schema$CellData[] {
  const cells: sheets_v4.Schema$CellData[] = Array.from(
    { length: Math.max(...Object.values(columns)) + 1 },
    () => ({}),
  );
  for (const column of COLUMNS) {
    if (column === "timestamp") {
      cells[columns.timestamp] = {
        userEnteredValue: { numberValue: sheetsDate(now) },
        userEnteredFormat: {
          numberFormat: { type: "DATE_TIME", pattern: "m/d/yyyy h:mm:ss" },
        },
      };
      continue;
    }
    const value = registration[column];
    if (value) {
      cells[columns[column]] = { userEnteredValue: { stringValue: value } };
    }
  }
  return cells;
}

interface Target {
  sheetId: number;
  columns: Record<Column, number>;
}

/** Remembered briefly, so a rush of registrations stays within read quotas. */
let cached: { spreadsheetId: string; target: Target; at: number } | null = null;
const CACHE_MS = 60_000;

/** The tab with the form's answers, recognised by its headings. */
async function findTarget(
  client: sheets_v4.Sheets,
  spreadsheetId: string,
): Promise<Target> {
  if (
    cached?.spreadsheetId === spreadsheetId &&
    Date.now() - cached.at < CACHE_MS
  ) {
    return cached.target;
  }
  const book = await client.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties(sheetId,title,sheetType)",
  });
  const tabs = (book.data.sheets ?? [])
    .map((s) => s.properties)
    .filter((p) => p?.sheetType === "GRID");
  const rows = await client.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: tabs.map((p) => `'${(p?.title ?? "").replace(/'/g, "''")}'!1:1`),
  });
  for (const [i, tab] of tabs.entries()) {
    const columns = mapColumns(rows.data.valueRanges?.[i]?.values?.[0] ?? []);
    if (columns && tab?.sheetId != null) {
      const target = { sheetId: tab.sheetId, columns };
      cached = { spreadsheetId, target, at: Date.now() };
      return target;
    }
  }
  throw new Error("No tab in FESTIVAL_SHEET_ID has the form's headings");
}

export async function saveRegistration(
  registration: Registration,
): Promise<void> {
  const spreadsheetId = process.env.FESTIVAL_SHEET_ID?.trim();
  if (!spreadsheetId) throw new Error("FESTIVAL_SHEET_ID is not set");

  const client = getGoogleSheetsWriter();
  const { sheetId, columns } = await findTarget(client, spreadsheetId);
  await client.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          appendCells: {
            sheetId,
            rows: [{ values: buildRow(columns, registration, Date.now()) }],
            fields: "userEnteredValue,userEnteredFormat.numberFormat",
          },
        },
      ],
    },
  });
}
