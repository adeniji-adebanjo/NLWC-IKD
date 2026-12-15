"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { m as motion } from "framer-motion";
import { BookMarked, Calendar, Clock, ArrowRight } from "lucide-react";
import type { SundaySchoolManual } from "@/lib/wordpress";

interface FeaturedManualProps {
  manual: SundaySchoolManual;
}

/**
 * Open-Bible photograph used when a manual carries no featured image — which is
 * the norm, since manuals are published from Word documents without one. It sits
 * on the same Cloudinary account as the ManualThumbnail backgrounds, so it is
 * already covered by the `res.cloudinary.com` entry in next.config.ts.
 */
const BIBLE_IMAGE =
  "https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774247571/nlwc-ikd-assets/xebxdhjcdfayfvunrps6.png";

/**
 * "This Week's Lesson" hero — gives the most-recent manual a large, engaging
 * treatment (mirrors FeaturedDevotional on the devotionals page). Surfaces the
 * parsed theme and lesson so the newest study reads as a curated lesson, not
 * one more grid card.
 */
export default function FeaturedManual({ manual }: FeaturedManualProps) {
  const plainTitle = manual.title.replace(/<[^>]*>/g, "");

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mb-14"
    >
      <Link
        href={`/manuals/${manual.slug}`}
        className="group block relative overflow-hidden rounded-sm bg-ink text-white"
      >
        <div className="relative flex flex-col md:flex-row items-stretch">
          {/* Visual side */}
          <div className="md:w-2/5 relative min-h-[220px] md:min-h-[380px] overflow-hidden bg-ink">
            <Image
              src={manual.thumbnail || BIBLE_IMAGE}
              /* The Bible photo is decorative — the lesson title sits beside it
                 in the content column — so it takes an empty alt. A real
                 featured image is content and keeps the title as its alt. */
              alt={manual.thumbnail ? plainTitle : ""}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              /* The hero sits above the fold and is now always an image, so it
                 is the page's LCP element — load it eagerly. */
              priority
              className="object-cover opacity-80 group-hover:scale-[1.03] transition-transform duration-700"
            />

            <div className="absolute inset-0 bg-linear-to-t from-ink/70 to-transparent md:bg-linear-to-l md:from-ink md:via-ink/20" />

            <div className="absolute bottom-6 left-6 md:top-8 md:left-8">
              <span className="inline-flex items-center gap-3 text-white text-[11px] font-semibold uppercase tracking-[0.25em]">
                <span aria-hidden className="h-px w-8 bg-primary" />
                This Week&apos;s Lesson
              </span>
            </div>
          </div>

          {/* Content side */}
          <div className="md:w-3/5 p-7 sm:p-8 md:p-12 flex flex-col justify-center border-t-2 md:border-t-0 md:border-l-2 border-primary">
            {manual.theme && (
              <span className="inline-flex items-center gap-2 self-start mb-4 text-primary text-[11px] font-semibold uppercase tracking-[0.25em]">
                <BookMarked className="w-3.5 h-3.5" strokeWidth={1.5} />
                {manual.theme}
              </span>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-5 text-white/60">
              <span className="inline-flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-primary" strokeWidth={1.5} />
                {manual.formattedDate}
              </span>
              <span className="inline-flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-primary" strokeWidth={1.5} />
                {manual.readingTime} min read
              </span>
            </div>

            <h2 className="font-display font-medium text-3xl md:text-5xl text-white mb-5 leading-[1.05] tracking-[-0.01em] group-hover:text-primary transition-colors duration-300 line-clamp-3">
              {manual.title}
            </h2>

            {manual.lesson && (
              <p className="font-display italic text-xl text-primary mb-3">
                Lesson: {manual.lesson}
              </p>
            )}

            <p className="text-white/65 text-base md:text-lg mb-8 line-clamp-2 max-w-xl leading-relaxed">
              {manual.excerpt ||
                "Dive into this week's Sunday School lesson and grow in the Word."}
            </p>

            <span className="inline-flex items-center gap-2 self-start h-12 px-7 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] group-hover:bg-white group-hover:text-ink active:scale-95 transition-colors">
              Read Now
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
