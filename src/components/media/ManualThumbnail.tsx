"use client";

import React from "react";
import Image from "next/image";
import { BookOpen } from "lucide-react";
import { manualBackgroundFor } from "@/utils/manualThumbnail";

interface ManualThumbnailProps {
  title: string;
  className?: string;
}

export default function ManualThumbnail({
  title,
  className = "",
}: ManualThumbnailProps) {
  const bgImage = manualBackgroundFor(title);

  return (
    <div className={`relative aspect-video overflow-hidden ${className}`}>
      {/* Background image */}
      <Image
        src={bgImage}
        alt=""
        fill
        className="object-cover"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/55 to-ink/30" />

      {/* Icon */}
      <div className="absolute top-3 left-3 w-8 h-8 rounded-full border border-white/25 flex items-center justify-center z-10">
        <BookOpen className="w-4 h-4 text-primary" strokeWidth={1.5} />
      </div>

      {/* "Sunday School" label */}
      <span className="absolute top-4 right-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/55 z-10">
        Sunday School Manuals
      </span>

      {/* Full title text */}
      <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
        <p className="text-white font-display font-medium text-lg sm:text-xl leading-snug drop-shadow-lg">
          {title}
        </p>
      </div>
    </div>
  );
}
