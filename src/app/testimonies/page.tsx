"use client";

import React, { useState, useEffect, useRef } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import PageHeader from "@/components/shared/PageHeader";
import SectionContainer from "@/components/shared/SectionContainer";
import { m as motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Send,
  CheckCircle2,
  Quote,
  Loader2,
  MapPin,
  Phone,
  Mail,
  Eye,
  EyeOff,
  PenLine,
  Sparkles,
  MessageCircleHeart,
} from "lucide-react";
import { toast } from "sonner";
import {
  submitTestimony,
  subscribeToVerifiedTestimonies,
  type Testimony,
  type DisplayPreference,
} from "@/lib/testimonyService";

// ──────────────────────────────────────────────
// Public Testimony Card (name + body only)
// ──────────────────────────────────────────────

const TESTIMONY_CHAR_LIMIT = 250;

function PublicTestimonyCard({
  testimony,
  index,
}: {
  testimony: Testimony;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const isLong = testimony.testimony.length > TESTIMONY_CHAR_LIMIT;
  const displayText =
    expanded || !isLong
      ? testimony.testimony
      : testimony.testimony.slice(0, TESTIMONY_CHAR_LIMIT).trimEnd() + "…";

  const date = new Date(testimony.createdAt).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group relative"
    >
      <div className="relative p-6 sm:p-8 rounded-sm bg-white border border-ink/10 hover:border-ink/30 transition-colors duration-300">
        <span
          aria-hidden
          className="absolute -top-px left-0 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"
        />
        {/* Quote icon */}
        <div className="mb-4">
          <Quote className="w-7 h-7 text-primary" strokeWidth={1.25} />
        </div>

        {/* Testimony body */}
        <div className="mb-6">
          <p className="font-display italic text-ink/85 leading-relaxed text-xl whitespace-pre-wrap">
            &ldquo;{displayText}&rdquo;
          </p>
          {isLong && (
            <button
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-3 text-primary text-[11px] font-semibold uppercase tracking-[0.2em] hover:text-ink transition-colors"
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>

        {/* Footer: name + date */}
        <div className="flex items-center gap-3 pt-5 border-t border-dashed border-ink/15">
          <div className="w-10 h-10 rounded-full border border-primary/40 flex items-center justify-center text-primary font-display text-xl">
            {testimony.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
              {testimony.name}
            </h4>
            <p className="mt-0.5 text-xs text-ink/50">{date}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ──────────────────────────────────────────────
// Testimony Form
// ──────────────────────────────────────────────

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function TestimonyForm() {
  const [formStatus, setFormStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [displayPref, setDisplayPref] = useState<DisplayPreference>("public");
  const [phone, setPhone] = useState("");
  // Cloudflare Turnstile bot check (shown when a site key is configured).
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus("loading");

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      location: formData.get("location") as string,
      phone: "+" + phone,
      email: formData.get("email") as string,
      testimony: formData.get("testimony") as string,
      displayPreference: displayPref,
    };

    // Client-side validation
    if (
      !data.name?.trim() ||
      !data.location?.trim() ||
      !phone?.trim() ||
      !data.email?.trim() ||
      !data.testimony?.trim()
    ) {
      toast.error("Please fill in all required fields.");
      setFormStatus("idle");
      return;
    }

    // Same limits the database enforces (firestore.rules → isValidTestimony),
    // so a rejected save shows which field to fix instead of a vague failure.
    const tooShort = (value: string, min: number) => value.trim().length < min;
    const problem = tooShort(data.name, 2)
      ? "Please enter your full name (at least 2 characters)."
      : tooShort(data.location, 2)
        ? "Please enter your location (at least 2 characters)."
        : phone.replace(/\D/g, "").length < 7
          ? "Please enter a valid phone number."
          : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
            ? "Please enter a valid email address."
            : tooShort(data.testimony, 20)
              ? "Your testimony must be at least 20 characters."
              : data.testimony.trim().length > 5000
                ? "Your testimony must be under 5000 characters."
                : null;
    if (problem) {
      toast.error(problem);
      setFormStatus("idle");
      return;
    }

    try {
      // 1. Store in Firestore
      const result = await submitTestimony(data);
      if (!result) {
        throw new Error("Failed to save testimony");
      }

      // 2. Send email notifications via API
      const response = await fetch("/api/testimonies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, turnstileToken }),
      });
      // A Turnstile token is single-use; get a fresh one for any next submit.
      turnstileRef.current?.reset();
      setTurnstileToken(null);

      // The testimony is saved either way; the emails are best-effort. Say so
      // when the sender's confirmation email didn't go out, and log why.
      const emailResult = (await response.json().catch(() => null)) as {
        error?: string;
        emails?: { autoReplySent?: boolean; autoReplySkipped?: string | null };
      } | null;
      const confirmationSent =
        response.ok && emailResult?.emails?.autoReplySent === true;
      if (!confirmationSent) {
        console.warn("Testimony saved; confirmation email not sent:", {
          status: response.status,
          reason: emailResult?.emails?.autoReplySkipped ?? emailResult?.error,
        });
      }

      setFormStatus("success");
      toast.success("Testimony submitted successfully!", {
        description: confirmationSent
          ? "A confirmation has been sent to your email."
          : "We couldn't send a confirmation email this time, but your testimony was received.",
      });
    } catch {
      setFormStatus("error");
      toast.error("Failed to submit testimony. Please try again.");
      setTimeout(() => setFormStatus("idle"), 3000);
    }
  };

  if (formStatus === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative flex flex-col items-center justify-center text-center p-8 sm:p-12 bg-white rounded-sm border border-ink/10 min-h-[400px]"
      >
        <div className="w-16 h-16 rounded-full border border-primary/40 flex items-center justify-center mb-6">
          <CheckCircle2 className="w-7 h-7 text-primary" strokeWidth={1.5} />
        </div>
        <h3 className="font-display font-medium text-4xl sm:text-5xl text-ink mb-4">
          Testimony Received!
        </h3>
        <p className="text-base sm:text-lg text-ink/65 mb-2 max-w-md">
          Thank you for sharing your testimony. We&apos;ve received it.
        </p>
        <p className="text-sm text-ink/55 mb-8 max-w-md leading-relaxed">
          Your testimony will be reviewed by our Pastors and, if approved,
          displayed publicly for others to be blessed.
        </p>
        <Button
          onClick={() => setFormStatus("idle")}
          className="rounded-full px-8 h-12 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors cursor-pointer"
        >
          Share Another Testimony
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="relative bg-white p-6 xs:p-8 md:p-12 rounded-sm border border-ink/10">
      <span
        aria-hidden
        className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
      />
      <div className="mb-8 md:mb-10">
        <div className="flex items-center gap-3 mb-3">
          <PenLine
            className="w-5 h-5 text-primary shrink-0"
            strokeWidth={1.5}
          />
          <h3 className="font-display font-medium text-3xl md:text-4xl text-ink">
            Share Your <em className="italic text-primary">Testimony</em>
          </h3>
        </div>
        <p className="text-ink/55 text-sm">
          Tell us what God has done for you. Fields marked * are required.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 md:space-y-7">
        {/* Name + Location */}
        <div className="grid md:grid-cols-2 gap-4 md:gap-5">
          <div className="space-y-2">
            <label
              htmlFor="testimony-name"
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55"
            >
              Full Name *
            </label>
            <input
              name="name"
              required
              type="text"
              id="testimony-name"
              placeholder="John Abiodun"
              className="w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent focus:border-primary outline-none transition-colors font-display text-xl text-ink placeholder:text-ink/30"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="testimony-location"
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-primary" /> Location *
            </label>
            <input
              name="location"
              required
              type="text"
              id="testimony-location"
              placeholder="Ikorodu, Lagos"
              className="w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent focus:border-primary outline-none transition-colors font-display text-xl text-ink placeholder:text-ink/30"
            />
          </div>
        </div>

        {/* Phone + Email */}
        <div className="grid md:grid-cols-2 gap-4 md:gap-5">
          <div className="space-y-2">
            <label
              htmlFor="testimony-phone"
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-primary" /> Phone Number *
            </label>
            <PhoneInput
              country="ng"
              value={phone}
              onChange={(value) => setPhone(value)}
              inputProps={{
                id: "testimony-phone",
                required: true,
              }}
              enableSearch
              searchPlaceholder="Search country..."
              containerClass="!w-full"
              inputClass="!w-full !h-12 !pl-[48px] !pr-0 !rounded-none !border-0 !border-b-2 !border-ink/15 focus:!border-primary !shadow-none !outline-none !transition-colors !font-display !text-xl !text-ink !bg-transparent"
              buttonClass="!bg-transparent !border-0 !rounded-none hover:!bg-transparent focus:!bg-transparent !pl-0"
              dropdownClass="!rounded-sm !shadow-xl !border-ink/10 !mt-1"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="testimony-email"
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-primary" /> Email Address *
            </label>
            <input
              name="email"
              required
              type="email"
              id="testimony-email"
              placeholder="john@example.com"
              className="w-full h-12 px-0 rounded-none border-0 border-b-2 border-ink/15 bg-transparent focus:border-primary outline-none transition-colors font-display text-xl text-ink placeholder:text-ink/30"
            />
          </div>
        </div>

        {/* Testimony body */}
        <div className="space-y-2">
          <label
            htmlFor="testimony-body"
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55"
          >
            Your Testimony *
          </label>
          <textarea
            required
            name="testimony"
            id="testimony-body"
            rows={6}
            minLength={20}
            maxLength={5000}
            placeholder="Share what God has done for you..."
            className="w-full p-4 rounded-sm border border-ink/15 bg-paper focus:border-primary outline-none transition-colors resize-none text-base text-ink placeholder:text-ink/35"
          />
        </div>

        {/* Display preference toggle */}
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55 block mb-3">
            Display Preference
          </label>
          <div className="flex flex-col xs:flex-row gap-3">
            <button
              type="button"
              onClick={() => setDisplayPref("public")}
              className={`flex-1 flex items-center gap-3 p-3 md:p-4 rounded-sm border transition-colors cursor-pointer ${
                displayPref === "public"
                  ? "border-ink bg-ink text-white"
                  : "border-ink/15 bg-transparent hover:border-ink/40"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full border flex items-center justify-center ${
                  displayPref === "public"
                    ? "border-primary text-primary"
                    : "border-ink/15 text-ink/40"
                }`}
              >
                <Eye className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p
                  className={`font-display text-lg leading-tight ${displayPref === "public" ? "text-white" : "text-ink"}`}
                >
                  Public
                </p>
                <p className="text-[11px] opacity-60">
                  Share with the community
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDisplayPref("private")}
              className={`flex-1 flex items-center gap-3 p-3 md:p-4 rounded-sm border transition-colors cursor-pointer ${
                displayPref === "private"
                  ? "border-ink bg-ink text-white"
                  : "border-ink/15 bg-transparent hover:border-ink/40"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full border flex items-center justify-center ${
                  displayPref === "private"
                    ? "border-primary text-primary"
                    : "border-ink/15 text-ink/40"
                }`}
              >
                <EyeOff className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p
                  className={`font-display text-lg leading-tight ${displayPref === "private" ? "text-white" : "text-ink"}`}
                >
                  Private
                </p>
                <p className="text-[11px] opacity-60">
                  Only shared with church admin
                </p>
              </div>
            </button>
          </div>
        </div>

        {TURNSTILE_SITE_KEY && (
          <div className="flex justify-center">
            <Turnstile
              ref={turnstileRef}
              siteKey={TURNSTILE_SITE_KEY}
              onSuccess={setTurnstileToken}
              onError={() => setTurnstileToken(null)}
              onExpire={() => setTurnstileToken(null)}
            />
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          // Never blocked on the bot check: the testimony is always saved;
          // the check only gates the notification emails (see handleSubmit).
          disabled={formStatus === "loading"}
          className="w-full h-13 sm:h-14 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-[0.15em] hover:bg-ink active:scale-[0.98] transition-colors cursor-pointer"
        >
          {formStatus === "loading" ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Submitting...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Submit Testimony <Send className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
          )}
        </Button>
      </form>
    </div>
  );
}

// ──────────────────────────────────────────────
// Main page
// ──────────────────────────────────────────────

const TESTIMONIES_PER_PAGE = 9;

export default function TestimoniesPage() {
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(TESTIMONIES_PER_PAGE);

  useEffect(() => {
    // One real-time subscription. Its first snapshot is the full list, so the
    // separate one-time fetch that used to run first read (and billed) every
    // verified testimony twice per visitor. On a permission error the
    // listener reports an empty list, which ends the loading state too.
    const unsubscribe = subscribeToVerifiedTestimonies((liveData) => {
      setTestimonies(liveData);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <div>
      <PageHeader
        title="Testimonies"
        subtitle="Share what God has done and be inspired by the testimonies of others in the NLWC Ikorodu family."
        backgroundImage="https://res.cloudinary.com/dj7rh8h6r/image/upload/v1776643342/testimony_yrcuxa.jpg"
      />

      {/* ─── Share Section ─── */}
      <SectionContainer
        id="share"
        containerClassName="max-w-7xl"
        className="bg-paper"
      >
        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-10 md:gap-16 items-start">
          {/* Left column — description */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            suppressHydrationWarning
          >
            <div className="space-y-3 md:space-y-4 mb-8 md:mb-10 text-center lg:text-left">
              <h4 className="flex items-center justify-center lg:justify-start gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55">
                <span aria-hidden className="h-px w-8 bg-primary" />
                Share Your Story
              </h4>
              <h2 className="pt-3 font-display font-medium text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.02] tracking-[-0.015em]">
                What Has God <br className="hidden xs:block" />
                <em className="italic text-primary">Done For You?</em>
              </h2>
              <p className="pt-2 text-base md:text-lg text-ink/65 leading-relaxed max-w-xl mx-auto lg:mx-0">
                We love to hear how God is moving in your life. Your testimony
                is a seed of faith that inspires others and glorifies the name
                of the Lord.
              </p>
            </div>

            {/* Encouragement cards */}
            <div className="hidden lg:block border-t border-ink/15">
              {[
                {
                  icon: Sparkles,
                  title: "Your Story Matters",
                  text: "Every testimony is a reminder of God's faithfulness and a weapon in the spirit.",
                },
                {
                  icon: MessageCircleHeart,
                  title: "Inspire Others",
                  text: "Your experience can be the encouragement someone needs to hold on to faith.",
                },
                {
                  icon: CheckCircle2,
                  title: "Reviewed & Published",
                  text: "Submitted testimonies are reviewed by our Pastors before being displayed publicly.",
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  suppressHydrationWarning
                  className="group flex items-center gap-5 py-5 border-b border-ink/10"
                >
                  <div className="w-11 h-11 rounded-full border border-ink/10 flex items-center justify-center group-hover:border-primary transition-colors shrink-0">
                    <item.icon
                      className="w-5 h-5 text-primary"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-xl text-ink mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-ink/60 leading-snug">
                      {item.text}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right column — form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:mt-0"
            suppressHydrationWarning
          >
            <div className="lg:hidden mb-8 h-px bg-ink/10 w-1/2 mx-auto" />
            <TestimonyForm />
          </motion.div>
        </div>
      </SectionContainer>

      {/* ─── View Section ─── */}
      <SectionContainer
        id="view"
        className="bg-white border-t border-ink/10"
        containerClassName="max-w-7xl"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="grid lg:grid-cols-12 gap-8 items-end mb-12 md:mb-16"
          suppressHydrationWarning
        >
          <div className="lg:col-span-7">
            <h4 className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55">
              <span aria-hidden className="h-px w-8 bg-primary" />
              Testimonies
            </h4>
            <h2 className="mt-6 font-display font-medium text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.02] tracking-[-0.015em]">
              Stories of{" "}
              <em className="italic text-primary">God&apos;s Faithfulness</em>
            </h2>
          </div>
          <p className="lg:col-span-5 text-base md:text-lg text-ink/65 leading-relaxed">
            Be inspired by the testimonies of members in our community. God is
            still in the business of doing great things!
          </p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="font-display italic text-ink/60 text-xl">
              Loading testimonies...
            </p>
          </div>
        ) : testimonies.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 rounded-full border border-ink/10 flex items-center justify-center mx-auto mb-6">
              <MessageCircleHeart
                className="w-7 h-7 text-primary"
                strokeWidth={1.5}
              />
            </div>
            <h3 className="font-display text-3xl text-ink mb-2">
              No Testimonies Yet
            </h3>
            <p className="text-ink/60 text-sm max-w-md mx-auto mb-8 leading-relaxed">
              Be the first to share what God has done in your life. Your
              testimony could be the blessing someone needs today.
            </p>
            <a
              href="#share"
              className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink transition-colors"
            >
              <PenLine className="w-4 h-4" /> Share Your Testimony
            </a>
          </motion.div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              {testimonies.slice(0, visibleCount).map((t, i) => (
                <PublicTestimonyCard key={t.id} testimony={t} index={i} />
              ))}
            </div>
            {visibleCount < testimonies.length && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={() =>
                    setVisibleCount((prev) => prev + TESTIMONIES_PER_PAGE)
                  }
                  className="inline-flex items-center gap-2 h-12 px-8 rounded-full border border-ink/15 text-ink text-xs font-semibold uppercase tracking-[0.15em] hover:border-ink transition-colors"
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </SectionContainer>
    </div>
  );
}
