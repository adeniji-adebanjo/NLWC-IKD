"use client";

import React, { useRef } from "react";
import {
  MapPin,
  Clock,
  ChevronLeft,
  ChevronRight,
  LucideIcon,
} from "lucide-react";
import { m as motion, Variants } from "framer-motion";
import Image from "next/image";
import WayLabel from "./WayLabel";
import { useQuery } from "@tanstack/react-query";
import {
  annualMeetings,
  annualVisual,
  formatServiceHour,
  type AdminAnnualMeeting,
  serviceDayLabel,
  serviceVisual,
} from "@/data/services";
import type { RecurringService } from "@/lib/scheduleService";
import {
  GATHERINGS_QUERY_KEY,
  toGatherings,
  type Gatherings,
} from "@/lib/gatherings";

/** One card in the carousel: a weekly service (admin schedule) or an annual meeting. */
interface GatheringCard {
  id: string;
  name: string;
  /** Badge on the image, e.g. "Every Sunday" / "Annual". */
  badge: string;
  description: string;
  timeLabel: string;
  timeValue: string;
  icon: LucideIcon;
  color: string;
  iconColor: string;
  image?: string;
}

// The home page prefetches this on the server (app/page.tsx), so the cards
// are in the first HTML; this fetch only runs when that data goes stale.
async function fetchGatherings(): Promise<Gatherings> {
  const res = await fetch("/api/schedule");
  if (!res.ok) throw new Error(`Schedule request failed (${res.status})`);
  return toGatherings(
    (await res.json()) as {
      recurring?: RecurringService[];
      annual?: AdminAnnualMeeting[];
    },
  );
}

function weeklyCard(s: RecurringService): GatheringCard {
  const v = serviceVisual(s);
  return {
    id: s.id ?? `${s.dayOfWeek}-${s.startHour}`,
    name: s.label,
    badge: serviceDayLabel(s),
    description: s.description?.trim() || v.description,
    timeLabel: "Time",
    timeValue: formatServiceHour(s.startHour),
    icon: v.icon,
    color: v.color,
    iconColor: v.iconColor,
    // Admin images may be Cloudinary public IDs; only use full URLs here.
    image: s.imageUrl?.startsWith("http") ? s.imageUrl : v.image,
  };
}

function annualCard(m: AdminAnnualMeeting): GatheringCard {
  const v = annualVisual(m);
  return {
    id: m.id ?? m.name,
    name: m.name,
    badge: "Annual",
    description: m.description?.trim() || v.description,
    timeLabel: "When",
    timeValue: m.period,
    icon: v.icon,
    color: v.color,
    iconColor: v.iconColor,
    image: m.imageUrl?.startsWith("http") ? m.imageUrl : v.image,
  };
}

/** Built-in annual meetings, until the admin-managed ones load. */
const ANNUAL_CARDS: GatheringCard[] = annualMeetings.map((m) => ({
  id: m.id,
  name: m.name,
  badge: "Annual",
  description: m.description,
  timeLabel: "When",
  timeValue: m.period,
  icon: m.icon,
  color: m.color,
  iconColor: m.iconColor,
  image: m.image,
}));

/**
 * Hosts next.config allows for optimised images. An admin can paste an image
 * link from anywhere; next/image throws for other hosts, so those are shown
 * unoptimised instead of breaking the section.
 */
const OPTIMISED_HOSTS = new Set([
  "res.cloudinary.com",
  "ikdadmin.nlwc.church",
  "ikorodu.nlwc.church",
  "lh3.googleusercontent.com",
  "images.unsplash.com",
]);

function isOptimisedImage(src: string): boolean {
  try {
    return OPTIMISED_HOSTS.has(new URL(src).hostname);
  } catch {
    return false;
  }
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const headingVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export default function ServiceTimes() {
  const scrollRef = useRef<HTMLDivElement>(null);
  // Same source as the admin Schedule page and the live-service countdowns.
  const { data, isLoading } = useQuery({
    queryKey: GATHERINGS_QUERY_KEY,
    queryFn: fetchGatherings,
    staleTime: 5 * 60 * 1000,
  });
  const cards = [
    ...(data?.weekly ?? []).map(weeklyCard),
    ...(data?.annual ? data.annual.map(annualCard) : ANNUAL_CARDS),
  ];

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.8;
      const scrollTo =
        direction === "left"
          ? scrollLeft - scrollAmount
          : scrollLeft + scrollAmount;

      scrollRef.current.scrollTo({
        left: scrollTo,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="bg-paper border-t border-ink/10 py-20 sm:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-6">
        {/* Heading + arrows */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={headingVariants}
          className="grid lg:grid-cols-12 gap-8 items-end mb-12 sm:mb-16"
        >
          <div className="lg:col-span-8 space-y-6">
            <WayLabel>Join Our Community</WayLabel>
            <h2 className="font-display font-medium text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-[-0.02em] text-ink">
              Fellowship <em className="italic text-primary">Gatherings</em>
            </h2>
            <p className="text-lg text-ink/60 max-w-xl leading-relaxed">
              Experience the warmth of community and the power of faith at our
              regular meetings.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-6">
            <p className="flex items-start gap-2 text-sm text-ink/70 lg:text-right lg:max-w-[16rem]">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5 lg:order-2" />
              <span>All meetings hold at the Church Auditorium, Ikorodu</span>
            </p>
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => scroll("left")}
                className="w-12 h-12 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors flex items-center justify-center cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => scroll("right")}
                className="w-12 h-12 rounded-full border border-ink/15 text-ink hover:bg-ink hover:text-white hover:border-ink transition-colors flex items-center justify-center cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Scrollable row of tickets */}
        <motion.div
          ref={scrollRef}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={containerVariants}
          className="flex overflow-x-auto gap-5 sm:gap-6 scroll-smooth snap-x snap-mandatory scroll-px-5 sm:scroll-px-0 scrollbar-hide pb-6 -mx-5 px-5 sm:mx-0 sm:px-0"
        >
          {isLoading &&
            [0, 1, 2].map((i) => (
              <div
                key={`placeholder-${i}`}
                aria-hidden="true"
                className="shrink-0 w-[84vw] max-w-[420px] sm:w-[340px] h-[470px] bg-white rounded-md animate-pulse"
              />
            ))}
          {cards.map((service) => (
            <motion.article
              key={service.id}
              variants={cardVariants}
              className="snap-start shrink-0 w-[84vw] max-w-[420px] sm:w-[340px] bg-white rounded-md shadow-[0_1px_0_rgba(0,0,0,0.04),0_12px_30px_-18px_rgba(0,0,0,0.25)] hover:-translate-y-1 transition-transform duration-300 group flex flex-col"
            >
              {/* Photo */}
              <div className="relative h-56 sm:h-48 m-2 mb-0 overflow-hidden rounded-sm">
                {service.image ? (
                  <Image
                    src={service.image}
                    alt={service.name}
                    fill
                    unoptimized={!isOptimisedImage(service.image)}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 84vw, 340px"
                  />
                ) : (
                  <div className={`w-full h-full ${service.color}`} />
                )}
                <div className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center">
                  <service.icon className="w-4 h-4 text-ink" />
                </div>
              </div>

              {/* Name + description */}
              <div className="px-6 pt-6 pb-7 grow">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
                  {service.badge}
                </p>
                <h3 className="mt-2 font-display font-medium text-3xl leading-tight tracking-tight text-ink">
                  {service.name}
                </h3>
                <p className="mt-3 text-ink/60 leading-relaxed line-clamp-3 sm:line-clamp-2 text-base sm:text-[0.95rem]">
                  {service.description}
                </p>
              </div>

              {/* Tear line with punched notches */}
              <div aria-hidden="true" className="relative h-5">
                <span className="absolute -left-2.5 top-0 w-5 h-5 rounded-full bg-paper" />
                <span className="absolute -right-2.5 top-0 w-5 h-5 rounded-full bg-paper" />
                <span className="absolute left-5 right-5 top-1/2 border-t-2 border-dashed border-ink/10" />
              </div>

              {/* Stub */}
              <div className="px-6 pt-4 pb-6 flex items-end justify-between gap-4">
                <div>
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-ink/40">
                    <Clock className="w-3 h-3" />
                    {service.timeLabel}
                  </p>
                  <p className="mt-1 font-display font-semibold text-2xl leading-none text-ink tabular-nums lining-nums">
                    {service.timeValue}
                  </p>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink/30 [writing-mode:vertical-rl] rotate-180 leading-none">
                  NLWC
                </span>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
