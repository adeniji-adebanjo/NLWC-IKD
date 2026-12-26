"use client";

// Note: This is a client component with dynamic filters,
// so ISR revalidate doesn't apply. Client-side fetching with
// HTTP Cache-Control headers handles cache management.

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import PageHeader from "@/components/shared/PageHeader";
import SectionContainer from "@/components/shared/SectionContainer";
import MediaFilters from "@/components/media/MediaFilters";
import ResourceList from "@/components/media/ResourceList";
import { useAudioSermons } from "@/hooks/useAudioSermons";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, m as motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Play,
  Headphones,
  FileText,
  BookOpen,
  Heart,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import {
  fetchVideoMessages,
  VIDEO_MESSAGES_QUERY_KEY,
} from "@/lib/videoMessagesClient";

// ─── Types ────────────────────────────────────────────────────────────────────
interface MediaItem {
  id: string;
  title: string;
  speaker: string;
  date: string;
  thumbnail?: string;
  type: "audio" | "video";
  href: string;
}

// ─── Card ─────────────────────────────────────────────────────────────────────
function LiveMediaCard({ item }: { item: MediaItem }) {
  const thumb =
    item.thumbnail ||
    (item.type === "video"
      ? `https://img.youtube.com/vi/${item.id}/mqdefault.jpg`
      : undefined);

  return (
    <Link href={item.href}>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className="group cursor-pointer"
      >
        <div className="relative aspect-video rounded-sm overflow-hidden mb-4 bg-ink">
          {thumb ? (
            <Image
              src={thumb}
              alt={item.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-ink">
              <Headphones className="w-12 h-12 text-primary" strokeWidth={1} />
            </div>
          )}
          <div className="absolute inset-0 bg-ink/15 group-hover:bg-ink/45 transition-colors duration-300" />
          <span
            aria-hidden
            className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"
          />

          {/* Badge */}
          <div className="absolute top-3 left-3 bg-ink/85 px-2.5 py-1 rounded-sm text-[10px] font-semibold text-white flex items-center gap-1.5 uppercase tracking-[0.2em]">
            {item.type === "video" ? (
              <Play className="w-3 h-3" />
            ) : (
              <Headphones className="w-3 h-3" />
            )}
            {item.type}
          </div>

          {/* Play overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-primary uppercase tracking-[0.2em]">
            {item.date}
          </p>
          <h3 className="font-display font-medium text-2xl text-ink group-hover:text-primary transition-colors line-clamp-2 leading-tight">
            {item.title}
          </h3>
          <p className="text-sm text-ink/55">{item.speaker}</p>
        </div>
      </motion.div>
    </Link>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function MediaSkeleton() {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-video w-full rounded-sm" />
          <Skeleton className="h-3 w-1/4" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function MediaPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Real audio sermons — WordPress / S3
  const {
    sermons: audioSermons,
    isLoading: audioLoading,
    error: audioError,
  } = useAudioSermons({ page: 1, perPage: 6, order: "DESC" });

  // Real video messages — Google Sheets / WordPress
  const {
    data: rawVideos = [],
    isLoading: videoLoading,
    error: videoError,
  } = useQuery({
    queryKey: VIDEO_MESSAGES_QUERY_KEY,
    queryFn: fetchVideoMessages,
    staleTime: 5 * 60 * 1000,
  });

  const isLoading = audioLoading || videoLoading;
  const hasError = !isLoading && Boolean(audioError || videoError);

  // Merge: top 3 video + top 3 audio = up to 6 blended cards
  const allMedia = useMemo((): MediaItem[] => {
    const audioItems: MediaItem[] = audioSermons.map((s) => ({
      id: String(s.id),
      title: s.title,
      speaker: s.speaker,
      date: s.date,
      thumbnail: s.thumbnailUrl,
      type: "audio",
      href: "/sermons",
    }));

    const videoItems: MediaItem[] = rawVideos.map((v) => ({
      id: v.id,
      title: v.title || "Video Message",
      speaker: v.minister || "NLWC Ikorodu",
      date: v.date,
      type: "video",
      href: "/video-messages",
    }));

    return [...videoItems.slice(0, 3), ...audioItems.slice(0, 3)];
  }, [audioSermons, rawVideos]);

  // Filter
  const filteredMedia = useMemo(() => {
    return allMedia.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        item.title.toLowerCase().includes(q) ||
        item.speaker.toLowerCase().includes(q);
      const matchesTab = activeTab === "all" || item.type === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [allMedia, activeTab, searchQuery]);

  // Resources section — links to real app pages
  const contentSections = [
    {
      icon: FileText,
      label: "Message Transcripts",
      description:
        "Read full written transcripts of Sunday messages, Bible studies, and special teachings.",
      href: "/transcripts",
      iconBg: "bg-primary/10 text-primary",
      image:
        "https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774247564/nlwc-ikd-assets/zaxi2cv9e51ooer7uvrl.jpg",
    },
    {
      icon: BookOpen,
      label: "Sunday School Manuals",
      description:
        "Download quarterly study manuals used in our Sunday School and group Bible study sessions.",
      href: "/manuals",
      iconBg: "bg-primary/10 text-primary",
      image:
        "https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774247566/nlwc-ikd-assets/zeyif8gq4lxoxw06iull.avif",
    },
    {
      icon: Heart,
      label: "Daily Devotionals",
      description:
        "Start each day with a word from God. Browse our full devotional archive anytime.",
      href: "/devotionals",
      iconBg: "bg-primary/10 text-primary",
      image:
        "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?q=80&w=800&auto=format&fit=crop",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Media Resources"
        subtitle="Grow in your faith with our collection of sermon videos, audio messages, and spiritual study resources."
        backgroundImage="https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774247833/nlwc-ikd-assets/ygkueoffnv3wvqy4d7ir.avif"
      />

      <SectionContainer className="bg-paper pt-10 sm:pt-16">
        <div className="space-y-12">
          <MediaFilters
            activeTab={activeTab}
            onTabChange={setActiveTab}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <AnimatePresence mode="wait">
            {activeTab === "resources" ? (
              <ResourceList key="resources" />
            ) : isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <MediaSkeleton />
              </motion.div>
            ) : hasError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-24 text-center space-y-4 rounded-sm border border-red-200"
              >
                <AlertCircle className="w-10 h-10 text-red-400" />
                <p className="text-ink/65">
                  Could not load media at this time. Please try again later.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
              >
                {filteredMedia.map((item) => (
                  <LiveMediaCard key={`${item.type}-${item.id}`} item={item} />
                ))}

                {filteredMedia.length === 0 && (
                  <div className="col-span-full py-28 text-center rounded-sm border border-dashed border-ink/15 text-ink/55">
                    <p className="font-display text-3xl text-ink">
                      No results found matching your search.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setActiveTab("all");
                      }}
                      className="mt-5 text-xs font-semibold uppercase tracking-[0.15em] text-primary hover:text-ink transition-colors"
                    >
                      Reset all filters
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </SectionContainer>

      {/* ── Spiritual Resources ───────────────────────────────────────────── */}
      <SectionContainer className="bg-white border-t border-ink/10">
        <div className="grid lg:grid-cols-12 gap-8 items-end mb-14">
          <div className="lg:col-span-7">
            <h4 className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55">
              <span aria-hidden className="h-px w-8 bg-primary" />
              More From Us
            </h4>
            <h2 className="mt-6 font-display font-medium text-4xl sm:text-5xl leading-[1.05] tracking-[-0.015em] text-ink">
              Spiritual <em className="italic text-primary">Resources</em>
            </h2>
          </div>
          <p className="lg:col-span-5 text-ink/65 text-lg leading-relaxed">
            Curated materials to help you dig deeper into the Word, grow in your
            faith, and keep the fire burning every day.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {contentSections.map((section) => (
            <Link key={section.href} href={section.href}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="group relative rounded-sm overflow-hidden cursor-pointer bg-paper border border-ink/10 hover:border-ink/30 transition-colors duration-300"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={section.image}
                    alt={section.label}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-ink/25 group-hover:bg-ink/10 transition-colors duration-500" />
                  <span
                    aria-hidden
                    className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"
                  />
                  <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-ink/85 text-primary flex items-center justify-center">
                    <section.icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                </div>

                <div className="p-6 space-y-2">
                  <h3 className="font-display font-medium text-2xl text-ink group-hover:text-primary transition-colors flex items-center gap-2">
                    {section.label}
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                  </h3>
                  <p className="text-sm text-ink/60 leading-relaxed">
                    {section.description}
                  </p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </SectionContainer>
    </div>
  );
}
