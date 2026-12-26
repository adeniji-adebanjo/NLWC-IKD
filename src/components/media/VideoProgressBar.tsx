"use client";

import { useEffect, useState } from "react";
import {
  getMediaProgress,
  formatProgressTime,
  type MediaProgress,
} from "@/lib/mediaProgress";

/** How far through a video the visitor got, along the foot of its thumbnail. */
export function VideoProgressBar({ videoId }: { videoId: string }) {
  const [progress, setProgress] = useState<MediaProgress | null>(null);

  useEffect(() => {
    setProgress(getMediaProgress(videoId));
  }, [videoId]);

  if (!progress || progress.duration <= 0) return null;

  const percent = Math.min(
    (progress.currentTime / progress.duration) * 100,
    100,
  );

  return (
    <div className="absolute bottom-0 left-0 right-0 z-10">
      <div className="h-1 bg-ink/40">
        <div
          className="h-full bg-primary transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="absolute right-2 bottom-2 bg-ink/80 text-white text-[10px] font-semibold tabular-nums px-2 py-0.5 rounded-sm">
        {formatProgressTime(progress.currentTime)} /{" "}
        {formatProgressTime(progress.duration)}
      </div>
    </div>
  );
}
