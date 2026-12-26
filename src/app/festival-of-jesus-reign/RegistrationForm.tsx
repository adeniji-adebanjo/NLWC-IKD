"use client";

import { useEffect, useRef, useState } from "react";
import { Bus, Check, Loader2, MapPin, UserRound } from "lucide-react";
import styles from "./festival.module.css";
import { FESTIVAL } from "./eventInfo";
import {
  AGE_RANGES,
  ATTENDANCE,
  BUS_STOPS,
  GENDERS,
  GOOGLE_FORM_URL,
  PICKUP_TIMES,
  YES_NO,
  limitPhone,
  registrationErrors,
  registrationSchema,
  type Registration,
  type RegistrationErrors,
  type RegistrationField,
} from "./registration";

const EMPTY: Record<RegistrationField, string> = {
  fullName: "",
  gender: "",
  ageRange: "",
  attending: "",
  phone: "",
  needsBus: "",
  busStop: "",
  pickupTime: "",
  whatsappUpdates: "",
};

const question = `${styles.display} text-2xl leading-snug`;
const textInput = `${styles.display} mt-1 h-12 w-full rounded-none border-0 border-b-2 border-(--night)/20 bg-transparent px-0 text-xl outline-none transition-colors placeholder:text-(--night)/60 placeholder:italic focus:border-(--crimson) aria-invalid:border-red-600`;

function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 text-sm font-medium text-red-700">
      {children}
    </p>
  );
}

/** One question answered by choosing a pill. */
function Choices({
  name,
  legend,
  options,
  value,
  error,
  hint,
  optional,
  onChange,
  icon,
  className = "flex flex-wrap gap-2",
}: {
  name: RegistrationField;
  legend: string;
  options: readonly string[];
  value: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  onChange: (name: RegistrationField, value: string) => void;
  icon?: React.ReactNode;
  className?: string;
}) {
  const describedBy =
    [hint && `fjr-${name}-hint`, error && `fjr-${name}-error`]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <fieldset aria-describedby={describedBy} className="min-w-0">
      <legend className={question}>
        {legend}
        {optional && (
          <span className="text-base italic text-(--night)/70">
            {" "}
            (optional)
          </span>
        )}
      </legend>
      {hint && (
        <p id={`fjr-${name}-hint`} className="mt-1 text-sm text-(--night)/70">
          {hint}
        </p>
      )}
      <div className={`mt-3 ${className}`}>
        {options.map((option) => (
          <label
            key={option}
            className="relative flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-(--night)/20 px-4 py-2 text-[0.95rem] leading-tight transition-colors hover:border-(--crimson) has-checked:border-(--night) has-checked:bg-(--night) has-checked:text-(--lace) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--crimson)"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(name, option)}
              className="sr-only"
            />
            {icon}
            {option}
          </label>
        ))}
      </div>
      <ErrorText id={`fjr-${name}-error`}>{error}</ErrorText>
    </fieldset>
  );
}

export default function RegistrationForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [done, setDone] = useState<Registration | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  // Take everyone to the confirmation: it replaces a much taller form.
  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const set = (name: RegistrationField, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    // Drop this question's error, and any this answer has settled (choosing
    // "No" to the bus means a stop and pickup time are no longer needed).
    const remaining = registrationErrors(next);
    setErrors((shown) =>
      Object.fromEntries(
        Object.keys(shown)
          .filter((key) => key !== name)
          .map((key) => [key, remaining[key as RegistrationField]]),
      ),
    );
  };

  /** Check a typed answer on leaving it; an empty one waits for Register. */
  const check = (name: "fullName" | "phone") => {
    if (!values[name].trim()) return;
    const message = registrationErrors(values)[name];
    setErrors((shown) => ({ ...shown, [name]: message }));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    setFailed(null);
    const form = event.currentTarget;

    const parsed = registrationSchema.safeParse(values);
    if (!parsed.success) {
      const found = registrationErrors(values);
      setErrors(found);
      // Go to the first problem in the order the questions are shown.
      [...form.querySelectorAll("input")]
        .find((el) => found[el.name as RegistrationField])
        ?.focus();
      return;
    }

    setSending(true);
    try {
      const website = new FormData(form).get("website");
      const res = await fetch("/api/festival-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, website }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setFailed(data?.error ?? "We couldn't save your registration.");
        return;
      }
      setDone(parsed.data);
      setValues(EMPTY);
      setErrors({});
    } catch {
      setFailed("We couldn't send your registration. Check your connection.");
    } finally {
      setSending(false);
    }
  };

  const wantsBus = values.needsBus === "Yes";

  return (
    <section
      id="register"
      aria-labelledby="fjr-register-title"
      className="scroll-mt-16 border-t border-(--hairline) bg-(--night-deep) px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Why register */}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <p
              className={`${styles.label} flex items-center gap-3 text-(--lace-dim)`}
            >
              <span aria-hidden className="h-px w-8 bg-(--crimson)" />
              Attendance &amp; free bus
            </p>
            <h2
              id="fjr-register-title"
              className={`${styles.display} mt-4 text-5xl leading-[0.95] sm:text-6xl lg:text-7xl`}
            >
              Come free,{" "}
              <span className="whitespace-nowrap">
                <em className={styles.titleGlow}>ride free</em>.
              </span>
            </h2>
          </div>
          <div>
            <p className="max-w-xl text-lg leading-relaxed text-(--lace-dim)">
              Attendance is free, but please register, as there will also be
              free transportation. Fill in the form to see the pickup location
              or landmark closest to you.
            </p>
            <p className="mt-5 max-w-xl border-l-2 border-(--crimson) pl-4 text-[0.95rem] leading-relaxed text-(--lace-dim)">
              Bus seats are limited and given first come, first served at each
              pickup location, so register early.
            </p>
          </div>
        </div>

        {/* The form, on the same paper as the ticket */}
        <div className="mt-10 rounded-xs border-t-4 sm:mt-14 border-(--crimson) bg-(--lace) p-6 text-(--night-deep) sm:p-10">
          {done ? (
            <div className="py-6">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-(--crimson) text-white">
                <Check className="h-7 w-7" aria-hidden />
              </span>
              <h3
                ref={doneRef}
                tabIndex={-1}
                className={`${styles.display} mt-6 scroll-mt-40 text-4xl leading-none outline-none sm:text-5xl`}
              >
                You&rsquo;re <em className={styles.titleGlow}>registered</em>.
              </h3>
              <p className="mt-4 text-lg leading-relaxed">
                Thank you, {done.fullName}. We look forward to welcoming you on{" "}
                {FESTIVAL.dateLabel} at {FESTIVAL.timeLabel}.
              </p>
              {done.needsBus === "Yes" && (
                <p className="mt-4 border-l-2 border-(--crimson) pl-4 leading-relaxed">
                  Your bus request: <strong>{done.busStop}</strong>,{" "}
                  <strong>{done.pickupTime}</strong>. Seats are first come,
                  first served, so please be there early.
                </p>
              )}
              <button
                type="button"
                onClick={() => setDone(null)}
                className={`${styles.btn} mt-8 border border-(--night)/25 hover:border-(--crimson) hover:text-(--crimson)`}
              >
                Register someone else
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="grid gap-9 lg:grid-cols-[1fr_1.15fr] lg:gap-0">
                <div className="grid min-w-0 content-start gap-9 lg:pr-12">
                  <p className={`${styles.label} flex items-center gap-3`}>
                    <UserRound
                      className="h-4 w-4 text-(--crimson)"
                      aria-hidden
                    />
                    About you
                  </p>
                  <div>
                    <label htmlFor="fjr-fullName" className={question}>
                      Full name
                    </label>
                    <input
                      id="fjr-fullName"
                      name="fullName"
                      autoComplete="name"
                      placeholder="e.g. Ada Obi"
                      maxLength={100}
                      value={values.fullName}
                      onChange={(e) => set("fullName", e.target.value)}
                      onBlur={() => check("fullName")}
                      aria-required="true"
                      aria-invalid={!!errors.fullName}
                      aria-describedby={
                        errors.fullName ? "fjr-fullName-error" : undefined
                      }
                      className={textInput}
                    />
                    <ErrorText id="fjr-fullName-error">
                      {errors.fullName}
                    </ErrorText>
                  </div>

                  <Choices
                    name="gender"
                    legend="Gender"
                    options={GENDERS}
                    value={values.gender}
                    error={errors.gender}
                    onChange={set}
                  />
                  <Choices
                    name="ageRange"
                    legend="Age range"
                    options={AGE_RANGES}
                    value={values.ageRange}
                    error={errors.ageRange}
                    onChange={set}
                  />
                  <Choices
                    name="attending"
                    legend="Are you planning to attend?"
                    options={ATTENDANCE}
                    value={values.attending}
                    error={errors.attending}
                    onChange={set}
                  />

                  <div>
                    <label htmlFor="fjr-phone" className={question}>
                      Phone number{" "}
                      <span className="text-base italic text-(--night)/70">
                        (on WhatsApp)
                      </span>
                    </label>
                    <input
                      id="fjr-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="e.g. 0813 000 0000"
                      maxLength={30}
                      value={values.phone}
                      // A letter or a digit too many is stopped before it appears
                      // (so the cursor and the other digits stay put); pasted and
                      // autofilled numbers are tidied below.
                      onBeforeInput={(e) => {
                        const { data } = e.nativeEvent as InputEvent;
                        if (data?.length !== 1) return;
                        const { value, selectionStart, selectionEnd } =
                          e.currentTarget;
                        const next =
                          value.slice(0, selectionStart ?? value.length) +
                          data +
                          value.slice(selectionEnd ?? value.length);
                        if (limitPhone(next) !== next) e.preventDefault();
                      }}
                      onChange={(e) => set("phone", limitPhone(e.target.value))}
                      onBlur={() => check("phone")}
                      aria-required="true"
                      aria-invalid={!!errors.phone}
                      aria-describedby={
                        errors.phone ? "fjr-phone-error" : "fjr-phone-hint"
                      }
                      className={textInput}
                    />
                    {!errors.phone && (
                      <p
                        id="fjr-phone-hint"
                        className="mt-2 text-sm text-(--night)/70"
                      >
                        So the festival team can reach you about the day or your
                        bus.
                      </p>
                    )}
                    <ErrorText id="fjr-phone-error">{errors.phone}</ErrorText>
                  </div>
                </div>

                <div className="grid min-w-0 content-start gap-9 border-t border-dashed border-(--night)/25 pt-9 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
                  <p className={`${styles.label} flex items-center gap-3`}>
                    <Bus className="h-4 w-4 text-(--crimson)" aria-hidden />
                    Getting there
                  </p>

                  <Choices
                    name="needsBus"
                    legend="Do you need the free bus?"
                    options={YES_NO}
                    value={values.needsBus}
                    error={errors.needsBus}
                    onChange={set}
                  />
                  <Choices
                    name="busStop"
                    legend="Which bus stop or landmark is closest to you?"
                    options={BUS_STOPS}
                    value={values.busStop}
                    error={errors.busStop}
                    optional={!wantsBus}
                    onChange={set}
                    icon={
                      <MapPin
                        className="h-4 w-4 shrink-0 text-(--crimson)"
                        aria-hidden
                      />
                    }
                    className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                  />
                  {wantsBus && (
                    <Choices
                      name="pickupTime"
                      legend="What time should the bus pick you up?"
                      hint={`The festival starts at ${FESTIVAL.timeLabel}.`}
                      options={PICKUP_TIMES}
                      value={values.pickupTime}
                      error={errors.pickupTime}
                      onChange={set}
                    />
                  )}
                  <Choices
                    name="whatsappUpdates"
                    legend="Would you like festival and transport updates on WhatsApp?"
                    options={YES_NO}
                    value={values.whatsappUpdates}
                    error={errors.whatsappUpdates}
                    onChange={set}
                  />
                </div>
              </div>

              {/* Hidden from people; bots fill it in. */}
              <div aria-hidden="true" className="hidden">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {failed && (
                <div
                  role="alert"
                  className="mt-9 border-l-2 border-red-600 pl-4 leading-relaxed"
                >
                  <p className="font-semibold">{failed}</p>
                  <p className="mt-1">
                    Your answers are still here. Try again, or{" "}
                    <a
                      href={GOOGLE_FORM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-(--crimson) decoration-2 underline-offset-4"
                    >
                      register on Google Forms
                    </a>
                    .
                  </p>
                </div>
              )}

              <div className="mt-9 flex flex-col gap-4 border-t border-dashed border-(--night)/25 pt-9 sm:flex-row sm:items-center sm:gap-6">
                <button
                  type="submit"
                  disabled={sending}
                  className={`${styles.btn} w-full justify-center bg-(--crimson) text-white hover:bg-(--night) disabled:opacity-60 sm:w-auto sm:shrink-0`}
                >
                  {sending && <Loader2 className="h-5 w-5 animate-spin" />}
                  {sending ? "Registering" : "Register"}
                </button>
                <p className="text-sm text-(--night)/70">
                  Your details go to the festival team, to plan attendance and
                  transport.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
