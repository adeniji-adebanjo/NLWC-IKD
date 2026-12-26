"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { m as motion } from "framer-motion";
import { BookOpen, ChevronRight, History } from "lucide-react";
import { getPublishedDevotionals, Devotional } from "@/lib/devotionals";

interface DevotionalSidebarProps {
  currentId: string;
}

export default function DevotionalSidebar({
  currentId,
}: DevotionalSidebarProps) {
  const [recent, setRecent] = useState<Devotional[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedDevotionals(5).then((result) => {
      // Filter out the current one
      setRecent(
        result.devotionals.filter((d) => d.id !== currentId).slice(0, 4),
      );
      setLoading(false);
    });
  }, [currentId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55">
          <History className="w-4 h-4 text-primary" strokeWidth={1.5} />
          Recent Devotionals
        </h3>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 border-b border-ink/10 animate-pulse" />
        ))}
      </div>
    );
  }

  if (recent.length === 0) return null;

  return (
    <div className="space-y-6">
      <h3 className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55">
        <History className="w-4 h-4 text-primary" strokeWidth={1.5} />
        Recent Devotionals
      </h3>

      <div className="border-t border-ink/15">
        {recent.map((d, index) => (
          <motion.div
            key={d.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link
              href={`/devotionals/${d.id}`}
              className="group flex items-start gap-4 py-4 border-b border-ink/10"
            >
              <div className="w-12 shrink-0 text-[10px] font-semibold text-primary uppercase tracking-[0.15em] pt-1">
                {d.scheduledDate.toDate().toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </div>
              <h4 className="flex-1 font-display text-lg leading-snug text-ink line-clamp-2 group-hover:text-primary transition-colors">
                {d.title}
              </h4>
              <ChevronRight className="mt-1 w-4 h-4 shrink-0 text-ink/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
            </Link>
          </motion.div>
        ))}
      </div>

      <Link
        href="/devotionals"
        className="flex items-center justify-center gap-2 w-full h-12 rounded-full border border-ink/15 text-xs font-semibold uppercase tracking-[0.15em] text-ink hover:border-ink transition-colors"
      >
        <BookOpen className="w-4 h-4" />
        View All Archive
      </Link>
    </div>
  );
}
