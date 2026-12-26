"use client";

import React, { useState, useEffect } from "react";
import { Clock, Radio, Calendar } from "lucide-react";
import Link from "next/link";
import { m as motion } from "framer-motion";
import ServiceReminderButton from "@/components/live/ServiceReminderButton";
import {
  isServiceLive,
  getNextService,
  loadScheduleFromApi,
  isScheduleLoaded,
  type NextServiceInfo,
} from "@/lib/liveSchedule";

interface TimeLeftState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-1 flex-col items-center px-1 py-2 sm:py-3 min-w-[54px] xs:min-w-[65px] sm:min-w-[80px] [&:not(:first-child)]:border-l border-ink/10">
      <span className="font-display font-medium text-4xl xs:text-5xl sm:text-6xl leading-none text-ink tabular-nums lining-nums">
        {value.toString().padStart(2, "0")}
      </span>
      <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/45 mt-2">
        {label}
      </span>
    </div>
  );
}

export default function ServiceCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeftState>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isLive, setIsLive] = useState(false);
  const [nextService, setNextService] = useState<NextServiceInfo | null>(null);

  useEffect(() => {
    // Load dynamic schedule data on mount
    loadScheduleFromApi();

    const calculateTimeLeft = () => {
      // Nothing to update while the tab is in the background.
      if (document.hidden) return;
      // Wait for the admin schedule rather than counting down to nothing.
      if (!isScheduleLoaded()) {
        void loadScheduleFromApi();
        return;
      }
      const now = new Date();

      // Check if currently in a live service window
      if (isServiceLive(now)) {
        setIsLive(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        setNextService(null);
        return;
      }

      setIsLive(false);

      // Calculate countdown to the next service
      const next = getNextService(now);
      setNextService(next);

      const difference = next.date.getTime() - now.getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  // Live Now State
  if (isLive) {
    return (
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center w-full"
      >
        <div className="relative mb-6">
          <div className="relative flex items-center gap-3 px-5 py-2.5 rounded-full bg-ink text-white">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75 animate-ping" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
            </span>
            <Radio className="w-4 h-4 text-primary" strokeWidth={1.5} />
            <span className="font-semibold uppercase tracking-[0.2em] text-xs sm:text-sm">
              We&apos;re Live Now!
            </span>
          </div>
        </div>

        <p className="font-display italic text-ink/70 text-center mb-8 max-w-xs text-xl sm:text-2xl leading-snug">
          Join thousands of believers worshipping together right now.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto px-4 sm:px-0">
          <Link
            href="/live"
            className="h-12 px-8 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] flex items-center justify-center gap-2 hover:bg-ink transition-colors w-full sm:w-auto"
          >
            Watch Video
          </Link>
          <Link
            href="/listen-live"
            className="h-12 px-8 rounded-full border border-ink/15 text-ink text-xs font-semibold uppercase tracking-[0.15em] flex items-center justify-center gap-2 hover:border-ink transition-colors w-full sm:w-auto"
          >
            Listen Audio
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex items-center gap-3 text-ink/55 font-semibold uppercase tracking-[0.25em] text-[11px] sm:text-xs mb-4 text-center">
        <span aria-hidden className="h-px w-8 bg-primary" />
        <Clock className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
        Next Service Starts In
      </div>

      {/* Service name + date badge */}
      {nextService && (
        <div className="flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 mb-8 max-w-full text-center">
          <Calendar
            className="w-3.5 h-3.5 text-primary shrink-0 self-center"
            strokeWidth={1.5}
          />
          <span className="font-display text-xl sm:text-2xl text-ink">
            {nextService.label}
          </span>
          <span className="hidden xs:inline text-sm text-ink/30">—</span>
          <span className="font-display italic text-xl sm:text-2xl text-primary">
            {nextService.formattedDate}
          </span>
        </div>
      )}

      <div className="flex w-full max-w-md justify-center border-y border-ink/10">
        <TimeUnit value={timeLeft.days} label="Days" />
        <TimeUnit value={timeLeft.hours} label="Hours" />
        <TimeUnit value={timeLeft.minutes} label="Mins" />
        <TimeUnit value={timeLeft.seconds} label="Secs" />
      </div>

      <ServiceReminderButton className="mt-6" />
    </div>
  );
}
