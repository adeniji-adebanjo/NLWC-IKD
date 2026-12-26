"use client";

import React from "react";
import WayLabel from "./WayLabel";
import { useQuery } from "@tanstack/react-query";
import { latestImages, type DateColumns } from "@/lib/sheets";
import Link from "next/link";
import { ArrowRight, Heart, ZoomIn } from "lucide-react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { sizedGoogleImage, toGoogleImageURL } from "@/utils/driveImage";
import { m as motion, Variants } from "framer-motion";

const fetcher = async (): Promise<{ dates: DateColumns[] }> => {
  const res = await fetch("/api/sheet");
  if (!res.ok) {
    throw new Error("Failed to fetch gallery data");
  }
  return res.json();
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const imageVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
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

export default function GalleryPreview() {
  const { data, isLoading } = useQuery({
    queryKey: ["sheet-data"],
    queryFn: fetcher,
  });

  // The 8 most recent photos (newest upload date first).
  const previewImages = latestImages(data?.dates ?? [], 8);

  return (
    <section className="bg-ink text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-32 overflow-hidden">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={headingVariants}
          className="grid lg:grid-cols-12 gap-8 items-end mb-12 sm:mb-16"
        >
          <div className="lg:col-span-8 space-y-6">
            <WayLabel inverted>Our Gallery</WayLabel>
            <h2 className="font-display font-medium text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-[-0.02em]">
              Our Worship <em className="italic text-primary">Experience</em>
            </h2>
            <p className="text-lg text-white/60 max-w-xl leading-relaxed">
              Relive moments from our Church Services and Special Gatherings.
            </p>
          </div>

          <div className="lg:col-span-4 hidden md:flex lg:justify-end">
            <Link
              href="/gallery"
              className="group inline-flex items-center gap-3 h-12 pl-6 pr-2 rounded-full border border-white/25 text-sm font-semibold hover:bg-white hover:text-ink transition-colors"
            >
              View Full Gallery
              <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Skeleton
                key={i}
                className="aspect-square rounded-sm bg-white/10"
              />
            ))}
          </div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6"
          >
            {previewImages.map((src, i) => (
              <motion.figure
                key={i}
                variants={imageVariants}
                className={`group cursor-pointer ${
                  i === 0 ? "col-span-2 row-span-2" : ""
                }`}
              >
                <div
                  className={`relative overflow-hidden rounded-sm bg-white/5 ${
                    i === 0
                      ? "aspect-square md:aspect-auto md:h-full"
                      : "aspect-square"
                  }`}
                >
                  <Image
                    src={sizedGoogleImage(
                      toGoogleImageURL(src),
                      i === 0 ? 1200 : 600,
                    )}
                    alt={`Church Memory ${i}`}
                    fill
                    sizes={
                      i === 0
                        ? "(max-width: 768px) 100vw, 640px"
                        : "(max-width: 768px) 50vw, 300px"
                    }
                    className="object-cover grayscale-[35%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/30 transition-colors duration-300 flex items-center justify-center">
                    <ZoomIn className="text-white w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                </div>
              </motion.figure>
            ))}
            {previewImages.length === 0 && (
              <motion.div
                variants={imageVariants}
                className="col-span-full py-20 text-center border border-dashed border-white/15 rounded-sm text-white/50"
              >
                <Heart className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>No photos uploaded yet.</p>
              </motion.div>
            )}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 md:hidden"
        >
          <Link
            href="/gallery"
            className="flex items-center justify-center gap-2 h-12 w-full rounded-full bg-primary text-white font-semibold"
          >
            View Full Gallery <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
