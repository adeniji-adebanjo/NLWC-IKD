"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type ReactNode } from "react";

type FallbackImageProps = Omit<ImageProps, "src" | "onError"> & {
  src?: string | null;
  /** Shown when there is no src, or when the image fails to load. */
  fallback: ReactNode;
};

/**
 * next/image that swaps to `fallback` when the address is empty or the image
 * can't be loaded (deleted file, closed image host), so visitors see the
 * designed placeholder instead of a broken-image icon.
 */
export function FallbackImage({
  src,
  fallback,
  alt,
  ...rest
}: FallbackImageProps) {
  // Remember which address failed, so a new src gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) return <>{fallback}</>;

  return (
    <Image {...rest} src={src} alt={alt} onError={() => setFailedSrc(src)} />
  );
}
