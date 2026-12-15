"use client";

import React, { useState, useEffect } from "react";
import WayLabel from "@/components/landing/WayLabel";
import { MapPin, ArrowRight, Clock, CalendarPlus } from "lucide-react";
import { m as motion, Variants } from "framer-motion";
import Link from "next/link";
import { generateGoogleCalendarUrl } from "@/data/events";
import type { ChurchEvent } from "@/data/events";
import type { RecurringService, SpecialService } from "@/lib/scheduleService";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 50, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const headingVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

function formatEventDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function getDaysUntil(date: Date): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getCountdownLabel(date: Date): string {
  const days = getDaysUntil(date);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

const DAY_NAMES_FULL = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function getNextWeekday(dayOfWeek: number, hour: number): Date {
  const now = new Date();
  const result = new Date(now);
  const currentDay = now.getDay();
  let daysUntil = dayOfWeek - currentDay;
  if (daysUntil < 0) daysUntil += 7;
  if (daysUntil === 0) {
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    if (now > endOfDay) daysUntil = 7;
  }
  result.setDate(result.getDate() + daysUntil);
  result.setHours(hour, 0, 0, 0);
  return result;
}

function formatHourTo12(h: number): string {
  if (h === 0 || h === 24) return "12:00 AM";
  if (h === 12) return "12:00 PM";
  if (h < 12) return `${h}:00 AM`;
  return `${h - 12}:00 PM`;
}

function apiToChurchEvents(data: {
  recurring: RecurringService[];
  special: SpecialService[];
}): ChurchEvent[] {
  const events: ChurchEvent[] = [];
  const now = new Date();

  for (const svc of data.recurring) {
    if (!svc.active) continue;
    const nextDate = getNextWeekday(svc.dayOfWeek, svc.startHour);
    events.push({
      id: svc.id || svc.label,
      title: svc.label,
      description: svc.description || "",
      date: nextDate,
      time: formatHourTo12(svc.startHour),
      location: svc.location || "Church Auditorium, Ikorodu",
      category: svc.category || "Worship",
      recurrence:
        svc.recurrenceLabel || `Every ${DAY_NAMES_FULL[svc.dayOfWeek]}`,
      icon: svc.icon || "⛪",
    });
  }

  for (const evt of data.special) {
    if (!evt.active) continue;
    const eventDate = new Date(evt.date + "T00:00:00");
    eventDate.setHours(evt.startHour, 0, 0, 0);
    if (eventDate < now) continue;
    events.push({
      id: evt.id || evt.label,
      title: evt.label,
      description: evt.description || "",
      date: eventDate,
      time: formatHourTo12(evt.startHour),
      location: evt.location || "Church Auditorium, Ikorodu",
      category: evt.category || "Special",
      recurrence: evt.recurrenceLabel || "Special Event",
      icon: evt.icon || "📅",
    });
  }

  events.sort((a, b) => a.date.getTime() - b.date.getTime());
  return events;
}

// Module-level cache with time-based expiry (60s) so data stays fresh
// without making excessive API calls
let cachedEvents: ChurchEvent[] | null = null;
let cachePromise: Promise<ChurchEvent[]> | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 60_000; // 60 seconds

function fetchScheduleOnce(): Promise<ChurchEvent[]> {
  const now = Date.now();
  if (cachedEvents && now - cacheTimestamp < CACHE_TTL) {
    return Promise.resolve(cachedEvents);
  }
  if (cachePromise && now - cacheTimestamp < CACHE_TTL) return cachePromise;

  cachePromise = fetch("/api/schedule", { cache: "no-store" })
    .then((res) => {
      if (!res.ok) throw new Error("API error");
      return res.json();
    })
    .then((data) => {
      // The admin Schedule page is the only source: an empty schedule shows
      // as empty. (It used to fall back to a hardcoded list, so events an
      // admin deactivated or deleted kept appearing.)
      cachedEvents = apiToChurchEvents(data);
      cacheTimestamp = Date.now();
      return cachedEvents;
    })
    .catch((err) => {
      cachePromise = null; // allow retry on error
      if (cachedEvents) return cachedEvents;
      throw err;
    });

  return cachePromise;
}

function EventCard({ event }: { event: ChurchEvent }) {
  const daysUntil = getDaysUntil(event.date);
  const isToday = daysUntil === 0;
  const isTomorrow = daysUntil === 1;
  const googleCalUrl = generateGoogleCalendarUrl(event);

  return (
    <motion.article
      variants={cardVariants}
      className="group relative flex flex-col p-6 sm:p-8 border-b border-r border-white/10 hover:bg-white/[0.03] transition-colors duration-300"
    >
      {/* Today gets an orange rule along the top of its cell */}
      <span
        aria-hidden
        className={`absolute top-0 left-0 h-0.5 bg-primary transition-all duration-500 ${
          isToday ? "w-full" : "w-0 group-hover:w-16"
        }`}
      />

      {/* Date + countdown */}
      <div className="flex items-start justify-between gap-4">
        <p className="flex items-center gap-3">
          <span className="sr-only">{formatEventDate(event.date)}</span>
          <span
            aria-hidden
            className="font-display text-6xl leading-none text-white tabular-nums lining-nums"
          >
            {event.date.getDate()}
          </span>
          <span
            aria-hidden
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50 leading-snug"
          >
            {event.date.toLocaleDateString("en-US", { weekday: "short" })}
            <br />
            {event.date.toLocaleDateString("en-US", { month: "short" })}
          </span>
        </p>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.2em] pt-1 shrink-0 ${
            isToday
              ? "text-primary animate-pulse"
              : isTomorrow
                ? "text-primary/80"
                : "text-white/40"
          }`}
        >
          {getCountdownLabel(event.date)}
        </span>
      </div>

      {/* Category */}
      <p className="mt-8 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
        <span aria-hidden>{event.icon}</span>
        {event.category}
      </p>

      {/* Title */}
      <h3 className="mt-3 font-display font-medium text-2xl sm:text-3xl leading-tight text-white group-hover:text-primary transition-colors line-clamp-2">
        {event.title}
      </h3>

      {/* Description */}
      <p className="mt-3 text-sm text-white/55 line-clamp-2 leading-relaxed flex-1">
        {event.description}
      </p>

      {/* Details */}
      <dl className="mt-6 space-y-2 text-sm text-white/60">
        <div className="flex items-center gap-3">
          <dt className="sr-only">Time</dt>
          <Clock className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
          <dd>{event.time}</dd>
        </div>
        <div className="flex items-center gap-3">
          <dt className="sr-only">Location</dt>
          <MapPin className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
          <dd>{event.location}</dd>
        </div>
      </dl>

      {/* Recurrence + Add to Calendar */}
      <div className="mt-6 flex items-center justify-between gap-4 pt-4 border-t border-dashed border-white/15">
        <span className="text-[10px] font-semibold text-white/35 uppercase tracking-[0.2em]">
          {event.recurrence}
        </span>
        <a
          href={googleCalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-white/70 hover:text-primary transition-colors"
          title="Add to Google Calendar"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          Remind Me
        </a>
      </div>
    </motion.article>
  );
}

export default function UpcomingEvents() {
  // null while loading; then exactly what the admin schedule contains.
  const [events, setEvents] = useState<ChurchEvent[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchScheduleOnce()
      .then((result) => {
        if (!cancelled) setEvents(result.slice(0, 6));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="bg-ink">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-32">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={headingVariants}
          className="grid lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-20"
        >
          <div className="lg:col-span-7">
            <WayLabel inverted>This Week &amp; Beyond</WayLabel>
            <h2 className="mt-6 font-display font-medium text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] text-white">
              Upcoming <em className="italic text-primary">Gatherings</em>
            </h2>
          </div>
          <p className="lg:col-span-5 text-lg text-white/60 leading-relaxed">
            Stay connected to our community through weekly services, prayer
            meetings, and special programs throughout the year.
          </p>
        </motion.div>

        {events === null && !failed ? (
          // Loading placeholder, sized like the cards to avoid layout shift.
          <div
            className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/10"
            aria-busy="true"
            aria-label="Loading upcoming gatherings"
          >
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-80 border-b border-r border-white/10 bg-white/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : events && events.length > 0 ? (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={containerVariants}
            className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/10"
          >
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </motion.div>
        ) : (
          <p className="border-t border-white/10 text-white/55 py-12">
            {failed
              ? "We couldn't load the schedule right now. Please check back shortly."
              : "No upcoming gatherings are scheduled yet. Please check back soon."}
          </p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12"
        >
          <Link
            href="/contact"
            className="group inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-white hover:text-primary transition-colors"
          >
            Visit Us This Sunday
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
