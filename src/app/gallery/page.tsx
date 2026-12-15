"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { m as motion } from "framer-motion";
import type { DateColumns } from "@/lib/sheets";
import PageHeader from "@/components/shared/PageHeader";
import TabGallery from "@/components/TabGallery";
import AutoScrollGallery from "@/components/AutoScrollGallery";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, RefreshCw, Camera } from "lucide-react";

const fetcher = async (): Promise<{ dates: DateColumns[] }> => {
  const res = await fetch("/api/sheet");
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData?.error || "Failed to fetch Google Sheet data");
  }
  return res.json();
};

export default function GalleryPage() {
  const { data, error, isLoading, refetch, isError } = useQuery({
    queryKey: ["sheet-data"],
    queryFn: fetcher,
    // /api/sheet is regenerated at most every 10 minutes (ISR), so polling
    // more often only re-downloaded the same data.
    refetchInterval: 10 * 60 * 1000,
  });

  const dates = data?.dates || [];

  return (
    <div className="min-h-screen bg-paper">
      <div className="pt-0">
        <PageHeader
          title="Our Worship Experience"
          subtitle="Relive moments from our Church Services and Special Gatherings."
          backgroundImage="https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774247566/nlwc-ikd-assets/zeyif8gq4lxoxw06iull.avif"
        />

        <section className="max-w-7xl mx-auto px-5 sm:px-6 py-14 md:py-20">
          {/* Loading State */}
          {isLoading && (
            <div className="space-y-12">
              <div className="flex gap-6 overflow-hidden border-b border-ink/10 pb-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-8 w-36 rounded-sm flex-shrink-0"
                  />
                ))}
              </div>
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton
                    key={i}
                    className="w-full mb-6 rounded-sm"
                    style={{ height: `${250 + (i % 3) * 120}px` }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Error State */}
          {isError && (
            <div className="flex flex-col items-center justify-center py-28 text-center space-y-6 rounded-sm border border-red-200 px-6">
              <div className="w-16 h-16 rounded-full border border-red-200 flex items-center justify-center text-red-500">
                <AlertCircle className="w-7 h-7" strokeWidth={1.5} />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-3xl sm:text-4xl text-ink">
                  Oops! Something went wrong
                </h3>
                <p className="text-ink/60 max-w-sm mx-auto">
                  {(error as Error).message ||
                    "We couldn't load the gallery at this moment. Please try again soon."}
                </p>
              </div>
              <Button
                onClick={() => refetch()}
                className="gap-2 h-12 px-7 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] shadow-none hover:bg-ink transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Retry Loading Gallery
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && dates.length === 0 && (
            <div className="text-center py-28 rounded-sm border border-dashed border-ink/15 px-6">
              <Camera
                className="w-10 h-10 text-ink/25 mx-auto mb-6"
                strokeWidth={1.25}
              />
              <h3 className="font-display text-3xl text-ink mb-2">
                No Memories Found
              </h3>
              <p className="text-ink/60">
                Our photographers are hard at work! Check back soon for new
                joyful moments.
              </p>
            </div>
          )}

          {/* Gallery Content */}
          {!isLoading && !error && dates.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <TabGallery dates={dates} />
            </motion.div>
          )}
        </section>

        <AutoScrollGallery />
      </div>
    </div>
  );
}
