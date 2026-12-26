"use client";

import React, { useState, useRef } from "react";
import { m as motion } from "framer-motion";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export default function ContactForm() {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  // Real-time validation
  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case "name":
        if (!value) return "Name is required";
        if (value.length < 2) return "Name must be at least 2 characters";
        if (value.length > 100) return "Name must be under 100 characters";
        if (!/^[\p{L}\p{M} .'’-]+$/u.test(value))
          return "Name contains invalid characters";
        return undefined;

      case "email":
        if (!value) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Invalid email address";
        return undefined;

      case "subject":
        if (!value) return "Subject is required";
        return undefined;

      case "message":
        if (!value) return "Message is required";
        if (value.length < 10) return "Message must be at least 10 characters";
        if (value.length > 5000) return "Message must be under 5000 characters";
        return undefined;

      default:
        return undefined;
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Real-time validation
    const error = validateField(name, value);
    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate all fields
    const newErrors: FormErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key as keyof FormData]);
      if (error) newErrors[key as keyof FormErrors] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !turnstileToken) {
      setStatus("error");
      setErrorMessage("Please complete the verification check.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          turnstileToken: turnstileToken ?? undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send message");
      }

      // Open WhatsApp with pre-filled message
      const whatsappNumber = "2348137436770";
      const text = [
        `📩 *Contact Form Submission*`,
        ``,
        `*Name:* ${formData.name}`,
        `*Email:* ${formData.email}`,
        `*Subject:* ${formData.subject}`,
        ``,
        `*Message:*`,
        formData.message,
      ].join("\n");
      const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");

      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setErrors({});
      setTurnstileToken(null);
      turnstileRef.current?.reset();

      // Auto-dismiss success after 5 seconds
      setTimeout(() => {
        setStatus("idle");
      }, 5000);
    } catch (error) {
      // A bot-check token works once, so trying again needs a new one.
      setTurnstileToken(null);
      turnstileRef.current?.reset();
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to send message. Please try again.",
      );
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-full flex flex-col items-center justify-center text-center p-6 xs:p-8 md:p-12 bg-white rounded-sm border border-ink/10 relative"
      >
        <div className="w-16 h-16 rounded-full border border-primary/40 flex items-center justify-center mb-6">
          <CheckCircle2 className="w-7 h-7 text-primary" strokeWidth={1.5} />
        </div>
        <h3 className="font-display font-medium text-4xl sm:text-5xl text-ink mb-3">
          Message Sent!
        </h3>
        <p className="text-base sm:text-lg text-ink/65 mb-8 max-w-sm leading-relaxed">
          Thank you for reaching out. We will get back to you as soon as
          possible.
        </p>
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
        <h3 className="font-display font-medium text-3xl md:text-4xl text-ink">
          Send us a <em className="italic text-primary">message</em>
        </h3>
        <p className="text-ink/55 mt-2 text-sm">
          Required fields are marked <span className="text-red-500">*</span>
        </p>
      </div>

      {/* Error Alert */}
      {status === "error" && errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 border-l-2 border-red-500 bg-red-50/60 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-900">Error</p>
            <p className="text-sm text-red-700">{errorMessage}</p>
          </div>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
        <div className="grid md:grid-cols-2 gap-4 md:gap-6">
          <div className="space-y-2">
            <label
              htmlFor="name"
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              name="name"
              type="text"
              id="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Abiodun"
              className={`w-full h-12 px-0 rounded-none border-0 border-b-2 bg-transparent transition-colors font-display text-xl outline-none text-ink placeholder:text-ink/30 ${
                errors.name
                  ? "border-red-400 focus:border-red-500"
                  : "border-ink/15 focus:border-primary"
              }`}
            />
            {errors.name && (
              <p className="text-xs text-red-600 font-medium">{errors.name}</p>
            )}
          </div>
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55"
            >
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              name="email"
              type="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className={`w-full h-12 px-0 rounded-none border-0 border-b-2 bg-transparent transition-colors font-display text-xl outline-none text-ink placeholder:text-ink/30 ${
                errors.email
                  ? "border-red-400 focus:border-red-500"
                  : "border-ink/15 focus:border-primary"
              }`}
            />
            {errors.email && (
              <p className="text-xs text-red-600 font-medium">{errors.email}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="subject"
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55"
          >
            Subject <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className={`w-full h-12 px-0 rounded-none border-0 border-b-2 bg-transparent transition-colors font-display text-xl appearance-none pr-10 outline-none text-ink ${
                errors.subject
                  ? "border-red-400 focus:border-red-500"
                  : "border-ink/15 focus:border-primary"
              }`}
            >
              <option value="">Select a subject</option>
              <option value="general">General Inquiry</option>
              <option value="prayer">Prayer Request</option>
              <option value="testimony">Testimony</option>
              <option value="ministry">Join a House Fellowship</option>
              <option value="counseling">Counseling</option>
            </select>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-ink/40">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                ></path>
              </svg>
            </div>
          </div>
          {errors.subject && (
            <p className="text-xs text-red-600 font-medium">{errors.subject}</p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="message"
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/55"
          >
            Message <span className="text-red-500">*</span>
            {formData.message && (
              <span className="text-xs text-ink/45 float-right normal-case tracking-normal font-normal tabular-nums">
                {formData.message.length}/5000
              </span>
            )}
          </label>
          <textarea
            name="message"
            id="message"
            rows={5}
            value={formData.message}
            onChange={handleChange}
            placeholder="How can we help you today?"
            className={`w-full p-4 rounded-sm border transition-colors resize-none text-base outline-none bg-paper text-ink placeholder:text-ink/35 ${
              errors.message
                ? "border-red-400 focus:border-red-500"
                : "border-ink/15 focus:border-primary"
            }`}
          ></textarea>
          {errors.message && (
            <p className="text-xs text-red-600 font-medium">{errors.message}</p>
          )}
        </div>

        {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
          <div className="flex justify-center">
            <Turnstile
              ref={turnstileRef}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              onSuccess={setTurnstileToken}
              onError={() => setTurnstileToken(null)}
              onExpire={() => setTurnstileToken(null)}
            />
          </div>
        )}

        <Button
          type="submit"
          disabled={status === "loading" || Object.values(errors).some(Boolean)}
          size="lg"
          className="w-full h-13 sm:h-14 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-[0.15em] hover:bg-ink active:scale-[0.98] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === "loading" ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Sending...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Send Message <Send className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
          )}
        </Button>
      </form>
    </div>
  );
}
