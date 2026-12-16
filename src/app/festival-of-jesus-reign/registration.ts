import { z } from "zod";

/**
 * Attendance & free bus registration: the questions of the team's Google Form,
 * asked on the site instead. The option texts match the form's exactly, so
 * answers from both places read the same in the response sheet.
 */

/** The original form: offered when a registration can't be saved here. */
export const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSf1pldS9rDx1vmNw0v1hV7JZdtd4wphYPt7idBLc8vTm5i60Q/viewform";

export const GENDERS = ["Male", "Female"] as const;

export const AGE_RANGES = [
  "10–20 years",
  "21–35 years",
  "36–50 years",
  "51–65 years",
  "66–80 years",
  "Older",
] as const;

export const ATTENDANCE = [
  // The two spaces are in the Google Form's own option.
  "Yes,  I'll be there",
  "Yes, but I need reminder",
  "Not very sure yet",
] as const;

export const YES_NO = ["Yes", "No"] as const;

export const BUS_STOPS = [
  "Ikorodu Garage",
  "Ogolonto/Agric/Aruna",
  "Ebute/Ibeshe/Ipakodo",
  "Sabo/Odogunyan/LASUTECH",
  "Ketu/Mile 12/Irawo",
  "Ijede/Elepe",
  "Igbogbo/Bayeku",
  "Adamo/Maya",
] as const;

export const PICKUP_TIMES = ["3:00PM - 3:30PM", "4:00PM - 4:30PM"] as const;

const pick = <const T extends readonly [string, ...string[]]>(
  options: T,
  error: string,
) => z.enum(options, { error });

/** An unanswered radio group is "" in the form: treat it as not given. */
const optionalPick = <const T extends readonly [string, ...string[]]>(
  options: T,
) =>
  z.preprocess((v) => (v === "" ? undefined : v), z.enum(options).optional());

/** Letters of any language (Yoruba accents included) and name punctuation. */
const NAME = /^[\p{L}\p{M}\s.,'’&()-]+$/u;

/**
 * A phone number in one form for the sheet, or null when it can't be one.
 * Nigerian mobiles, however typed (0813…, 813…, +234 813…), become 08130000000;
 * numbers from elsewhere need their country code and become +447911123456.
 */
export function normalisePhone(typed: string): string | null {
  const text = typed.trim();
  if (!/^\+?[\d\s().-]+$/.test(text)) return null;
  const digits = text.replace(/\D/g, "");
  const nigerian = digits.match(/^(?:(?:00)?2340?|0)?([789][01]\d{8})$/);
  if (nigerian && (!text.startsWith("+") || digits.startsWith("234"))) {
    return `0${nigerian[1]}`;
  }
  if (text.startsWith("+") && /^(?!234)[1-9]\d{7,14}$/.test(digits)) {
    return `+${digits}`;
  }
  return null;
}

/** The most digits a number can have, going by how it starts. */
function maxPhoneDigits(text: string): number {
  const digits = text.replace(/\D/g, "");
  if (digits.startsWith("234")) return 13; // 234, then 10
  if (text.startsWith("+")) return 15; // longest number in any country
  if (digits.startsWith("0")) return 11; // 0813 000 0000
  return /^[789]/.test(digits) ? 10 : 13; // the same without its 0
}

/**
 * What the phone box shows for what was typed: no letters, a + only at the
 * start, and no more digits than the number can have. The 0 in +234 0813… is
 * dropped, or it would use up the last real digit's place.
 */
export function limitPhone(typed: string): string {
  const text = typed
    .replace(/[^\d\s+().-]/g, "")
    .trimStart()
    .replace(/(?!^)\+/g, "")
    .replace(/^(\+?234)\s*\(0\)/, "$1")
    .replace(/^(\+?234[\s().-]*)0/, "$1");
  const max = maxPhoneDigits(text);
  let digits = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i]) && ++digits > max) return text.slice(0, i);
  }
  return text;
}

const answers = z.object({
  fullName: z
    .string()
    .transform((v) => v.trim().replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(2, "Please enter your full name")
        .max(100, "Please enter a shorter name")
        .regex(NAME, "Please use letters only in your name")
        .regex(/\p{L}.*\p{L}/u, "Please enter your full name"),
    ),
  gender: pick(GENDERS, "Please choose one"),
  ageRange: pick(AGE_RANGES, "Please choose your age range"),
  attending: pick(ATTENDANCE, "Please tell us if you're coming"),
  phone: z
    .string()
    .trim()
    .max(30, "Please check the phone number")
    .refine(
      (v) => v === "" || normalisePhone(v) !== null,
      "Please enter a valid number, like 0813 000 0000",
    )
    .transform((v) => normalisePhone(v) ?? ""),
  needsBus: pick(YES_NO, "Please choose Yes or No"),
  busStop: optionalPick(BUS_STOPS),
  pickupTime: optionalPick(PICKUP_TIMES),
  whatsappUpdates: pick(YES_NO, "Please choose Yes or No"),
});

type Answers = z.output<typeof answers>;

/** Rules that depend on more than one answer: [field, message]. */
function crossChecks(r: Partial<Answers>): [keyof Answers, string][] {
  const found: [keyof Answers, string][] = [];
  if (r.needsBus === "Yes") {
    if (!r.busStop) {
      found.push(["busStop", "Please choose the stop closest to you"]);
    }
    if (!r.pickupTime) {
      found.push(["pickupTime", "Please choose a pickup time"]);
    }
  }
  // Neither promise can be kept without a number.
  if (!r.phone && r.whatsappUpdates === "Yes") {
    found.push(["phone", "We need your number to send WhatsApp updates"]);
  } else if (!r.phone && r.attending === ATTENDANCE[1]) {
    found.push(["phone", "We need your number to remind you"]);
  }
  return found;
}

export const registrationSchema = answers
  .superRefine((r, ctx) => {
    for (const [field, message] of crossChecks(r)) {
      ctx.addIssue({ code: "custom", path: [field], message });
    }
  })
  // A pickup time chosen before switching to "No bus" doesn't count.
  .transform((r): Answers =>
    r.needsBus === "Yes" ? r : { ...r, pickupTime: undefined },
  );

export type Registration = Answers;
export type RegistrationField = keyof Registration;
export type RegistrationErrors = Partial<Record<RegistrationField, string>>;

/**
 * Every problem with the form at once, by field. (Zod skips the rules that
 * span answers while a single answer is still missing, so they're run here
 * too; otherwise people would fix one batch of errors and meet another.)
 */
export function registrationErrors(
  values: Record<RegistrationField, string>,
): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const parsed = answers.safeParse(values);
  for (const issue of parsed.error?.issues ?? []) {
    errors[issue.path[0] as RegistrationField] ??= issue.message;
  }
  const typed = { ...values, phone: values.phone.trim() } as Partial<Answers>;
  for (const [field, message] of crossChecks(typed)) {
    errors[field] ??= message;
  }
  return errors;
}
