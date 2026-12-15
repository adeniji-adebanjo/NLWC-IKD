"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { m as motion, AnimatePresence } from "framer-motion";
import { useDecodedContact } from "@/components/ObfuscatedContact";
import {
  Heart,
  Copy,
  Check,
  Building2,
  User,
  Info,
  ChevronRight,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface GivingOption {
  id: string;
  title: string;
  description: string;
  accountName: string;
  bankName: string;
  accountNumber: string;
  logo: string;
  accentColor: "primary" | "blue";
  note?: string;
}

const GIVING_OPTIONS: GivingOption[] = [
  {
    id: "general",
    title: "Tithes & Offerings",
    description: "General support for church operations",
    accountName: "Life in the Spirit Ministry Ikorodu.",
    bankName: "ZENITH BANK",
    accountNumber: "1014942555",
    logo: "https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774247836/nlwc-ikd-assets/y87kx4xhn3ul7g8ftyac.png",
    accentColor: "primary",
    note: "Please include the purpose (e.g. Tithe, Offering, SOTS) in the description.",
  },
  {
    id: "project",
    title: "Church Project 🌱",
    description: "Sow a seed towards the building project",
    accountName: "Life in the Spirit Ministry IKD-PRJT",
    bankName: "ZENITH BANK",
    accountNumber: "1227683067",
    logo: "https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774247836/nlwc-ikd-assets/y87kx4xhn3ul7g8ftyac.png",
    accentColor: "primary",
  },
  {
    id: "welfare",
    title: "Welfare Offering",
    description: "Supporting those in need in our community",
    accountName: "Olayinka Esther Olanrewaju",
    bankName: "Sterling",
    accountNumber: "0062575473",
    logo: "https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774721547/Sterling-Bank-logo_gph1d2.webp",
    accentColor: "blue",
    note: "Please kindly indicate 'Welfare' when making the transfer.",
  },
];

function BankCard({
  option,
  copyToClipboard,
  copiedId,
}: {
  option: GivingOption;
  copyToClipboard: (text: string, id: string) => void;
  copiedId: string | null;
}) {
  const isCopied = copiedId === option.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group"
    >
      <Card className="relative gap-0 py-0 overflow-hidden rounded-sm border border-ink/10 bg-white shadow-none transition-colors duration-300 hover:border-ink/30">
        {/* Orange rule along the top on hover */}
        <span
          aria-hidden
          className="absolute top-0 left-0 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"
        />

        <CardHeader className="p-6 sm:p-8 pb-0 sm:pb-0">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <CardTitle className="font-display font-medium text-3xl sm:text-4xl leading-tight text-ink">
                {option.title}
              </CardTitle>
              <CardDescription className="text-sm text-ink/55">
                {option.description}
              </CardDescription>
            </div>
            <div className="w-11 h-11 rounded-full border border-ink/10 text-primary flex items-center justify-center shrink-0">
              {option.id === "project" ? (
                <Zap className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Building2 className="w-5 h-5" strokeWidth={1.5} />
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 sm:p-8 pt-6 sm:pt-6 space-y-5">
          {/* Giving slip */}
          <div className="border-t border-dashed border-ink/20">
            <div className="flex items-center gap-4 py-4 border-b border-dashed border-ink/20">
              <div className="w-11 h-11 rounded-full bg-paper flex items-center justify-center border border-ink/10 shrink-0 overflow-hidden">
                {/*
                  `unoptimized`: load the logo straight from Cloudinary instead
                  of through Next's /_next/image proxy. These are tiny, fixed
                  logos on an image CDN that already optimises them, so the proxy
                  adds nothing — but it's a server-side fetch that can fail in
                  production (host egress / CDN throttling) even when the source
                  URL is reachable from the browser, which is exactly the
                  "logo not displaying" symptom. Direct loads are covered by the
                  CSP img-src `https:` rule.
                */}
                <Image
                  src={option.logo}
                  alt={option.bankName}
                  width={32}
                  height={32}
                  className="object-contain"
                  unoptimized
                />
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/45 block mb-1">
                  Bank Name
                </span>
                <span className="font-display text-2xl text-ink leading-none">
                  {option.bankName}
                </span>
              </div>
            </div>

            <div className="py-4 border-b border-dashed border-ink/20">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/45 block mb-2">
                Account Number
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 flex items-center">
                  <span className="font-display font-medium text-4xl sm:text-5xl tracking-[0.06em] text-ink tabular-nums lining-nums leading-none">
                    {option.accountNumber}
                  </span>
                </div>
                <Button
                  onClick={() =>
                    copyToClipboard(option.accountNumber, option.id)
                  }
                  className={cn(
                    "h-11 px-5 rounded-full border text-xs font-semibold uppercase tracking-[0.15em] shadow-none transition-colors active:scale-95 shrink-0",
                    isCopied
                      ? "bg-ink border-ink text-white hover:bg-ink"
                      : "bg-transparent border-primary text-primary hover:bg-primary hover:text-white",
                  )}
                >
                  <AnimatePresence mode="wait">
                    {isCopied ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" /> COPIED
                      </motion.div>
                    ) : (
                      <motion.div
                        key="copy"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex items-center gap-2"
                      >
                        <Copy className="w-4 h-4" /> COPY
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Button>
              </div>
            </div>

            <div className="flex items-start gap-3 py-4 border-b border-dashed border-ink/20">
              <User
                className="w-4 h-4 text-primary mt-0.5 shrink-0"
                strokeWidth={1.5}
              />
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/45 block mb-1">
                  Account Name
                </span>
                <span className="font-display text-xl text-ink leading-tight">
                  {option.accountName}
                </span>
              </div>
            </div>
          </div>

          {option.note && (
            <div className="flex gap-3 border-l-2 border-primary pl-4">
              <Info
                className="w-4 h-4 text-primary shrink-0 mt-0.5"
                strokeWidth={1.5}
              />
              <p className="font-display italic text-lg text-ink/70 leading-snug">
                {option.note}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function GivePage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const email = useDecodedContact("email");

  const copyToClipboard = async (text: string, id: string) => {
    try {
      // Sanitize: trim whitespace, remove newlines, and collapse spaces
      const sanitized = text
        .trim()
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      await navigator.clipboard.writeText(sanitized);
      setCopiedId(id);
      toast.success("Account details copied!");
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen relative bg-paper pt-20 pb-20">
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        {/* Header Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-end mb-14 sm:mb-20"
        >
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55 mb-6">
              <span aria-hidden className="h-px w-8 bg-primary" />
              <Heart className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
              <span>Support Our Mission</span>
            </div>
            <h1 className="font-display font-medium text-5xl sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em] text-ink">
              Honour God with <br />
              <em className="italic text-primary">Your Giving</em>
            </h1>
          </div>
          <div className="lg:col-span-5">
            <div className="border-l-2 border-primary pl-5">
              <p className="font-display italic text-2xl sm:text-3xl text-ink/80 leading-snug">
                &quot;Honour the Lord with thy substance, and with the
                firstfruits of all thine increase...&quot;
              </p>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
                — Proverbs 3:9-10
              </p>
            </div>
          </div>
        </motion.div>

        {/* Layout Grid */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start text-left">
          {/* Main Giving Cards */}
          <div className="lg:col-span-7 space-y-6">
            <h2 className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55 mb-2">
              <span aria-hidden className="h-px w-8 bg-primary" />
              Local Transfers
            </h2>
            {GIVING_OPTIONS.map((option) => (
              <BankCard
                key={option.id}
                option={option}
                copyToClipboard={copyToClipboard}
                copiedId={copiedId}
              />
            ))}
          </div>

          {/* Context & Support Side */}
          <div className="lg:col-span-5 space-y-10 lg:sticky lg:top-32">
            <div>
              <h2 className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55 mb-6">
                <span aria-hidden className="h-px w-8 bg-primary" />
                The Impact
              </h2>
              <div className="grid sm:grid-cols-1 border-t border-ink/15">
                {[
                  {
                    icon: Zap,
                    title: "Eternal Impact",
                    desc: "Fuels ministry efforts to reach every soul thereby achieving the vision.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Sanctuary Maintenance",
                    desc: "Keeps the house of the Lord in excellent condition.",
                  },
                  {
                    icon: Heart,
                    title: "Body Ministry",
                    desc: "Supports the physical needs of our local community.",
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex gap-4 py-5 border-b border-ink/10"
                  >
                    <div className="w-10 h-10 rounded-full border border-ink/10 flex items-center justify-center text-primary shrink-0">
                      <item.icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className="font-display font-medium text-2xl text-ink mb-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-ink/60 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Help Card */}
            <Card className="gap-0 py-0 border-none bg-ink text-white p-8 rounded-sm shadow-none relative overflow-hidden">
              <span
                aria-hidden
                className="absolute top-0 left-0 h-0.5 w-16 bg-primary"
              />
              <div className="relative z-10">
                <h3 className="font-display text-3xl leading-tight mb-3">
                  Have <em className="italic text-primary">Questions?</em>
                </h3>
                <p className="text-white/65 text-sm mb-8 leading-relaxed">
                  If you need assistance with your donation or have questions
                  about how funds are used, please reach out to our
                  administration.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-full h-12 px-6 bg-primary border-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-white hover:border-white hover:text-ink shadow-none"
                  >
                    <a href={email ? `mailto:${email.raw}` : "#"}>
                      Contact Admin
                    </a>
                  </Button>
                  <Button
                    variant="ghost"
                    className="rounded-full h-12 px-6 border border-white/25 text-white/85 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-transparent hover:border-white hover:text-white group"
                    asChild
                  >
                    <Link href="/contact" className="flex items-center gap-2">
                      Visit Contact Page
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>

            <div className="flex items-start gap-3 py-4 border-y border-dashed border-ink/20">
              <ShieldCheck
                className="w-4 h-4 text-primary shrink-0 mt-0.5"
                strokeWidth={1.5}
              />
              <p className="text-sm text-ink/60">
                All donations are securely processed and used directly for
                ministry operations.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Quote */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="mt-20 sm:mt-28 pt-16 border-t border-ink/10 text-center"
        >
          <div className="flex justify-center mb-8">
            <span aria-hidden className="h-px w-16 bg-primary" />
          </div>
          <p className="font-display italic text-2xl sm:text-3xl text-ink/80 max-w-3xl mx-auto leading-snug">
            &quot;Every man according as he purposeth in his heart, so let him
            give; not grudgingly, or of necessity: for God loveth a cheerful
            giver.&quot;
          </p>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
            — 2 Corinthians 9:7
          </p>
        </motion.div>
      </div>
    </div>
  );
}
