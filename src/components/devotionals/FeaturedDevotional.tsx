"use client";

import React from "react";
import Link from "next/link";
import { m as motion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { Devotional } from "@/lib/devotionals";

interface FeaturedDevotionalProps {
  devotional: Devotional;
}

export default function FeaturedDevotional({
  devotional,
}: FeaturedDevotionalProps) {
  const formattedDate = devotional.scheduledDate
    .toDate()
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const date = devotional.scheduledDate.toDate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mb-16 sm:mb-20"
    >
      <div className="group relative overflow-hidden rounded-sm bg-ink text-white">
        <div className="relative flex flex-col md:flex-row items-stretch">
          {/* Calendar leaf: the day this word is for */}
          <div className="md:w-2/5 relative flex flex-col justify-between p-8 md:p-12 border-b md:border-b-0 md:border-r border-primary/60">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60">
              <span aria-hidden className="h-px w-8 bg-primary" />
              Latest Devotional
            </p>
            <div className="mt-10 md:mt-0" aria-hidden>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                {date.toLocaleDateString("en-US", { weekday: "long" })}
              </p>
              <p className="font-display text-[7rem] sm:text-[9rem] leading-[0.85] tabular-nums lining-nums">
                {date.getDate()}
              </p>
              <p className="mt-2 font-display italic text-2xl text-white/70">
                {date.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="md:w-3/5 p-8 md:p-12 flex flex-col justify-center">
            <p className="sr-only">{formattedDate}</p>
            <h2 className="font-display font-medium text-4xl md:text-5xl lg:text-6xl leading-[1.04] tracking-[-0.015em] mb-6 group-hover:text-primary transition-colors duration-300">
              {devotional.title}
            </h2>

            <p className="text-white/65 text-lg mb-10 line-clamp-2 md:line-clamp-none max-w-xl leading-relaxed">
              Start your day with spiritual nourishment. Dive into today&apos;s
              word and be strengthened in your walk with God.
            </p>

            <div className="flex flex-wrap gap-3 mt-auto">
              <Link
                href={`/devotionals/${devotional.id}`}
                className="group/btn inline-flex items-center gap-2 h-12 px-7 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-white hover:text-ink transition-colors"
              >
                Read Now
                <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
              </Link>
              <a
                href={devotional.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-12 px-7 rounded-full border border-white/25 text-white/85 text-xs font-semibold uppercase tracking-[0.15em] hover:border-white hover:text-white transition-colors"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
