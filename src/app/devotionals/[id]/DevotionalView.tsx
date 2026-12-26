"use client";

import Link from "next/link";
import { m as motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, Share2 } from "lucide-react";
import type { DevotionalLink, DevotionalViewData } from "./data";
import PageHeader from "@/components/shared/PageHeader";
import DevotionalSidebar from "@/components/devotionals/DevotionalSidebar";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL, PUBLISHER } from "@/utils/seo";
import { toast } from "sonner";
import PdfViewer from "@/components/devotionals/PdfViewer";

/**
 * The devotional page's content. The server page (page.tsx) loads the
 * devotional and its neighbours once and passes them in as plain data.
 */
export default function DevotionalView({
  devotional,
  prev,
  next,
}: {
  devotional: DevotionalViewData;
  prev: DevotionalLink | null;
  next: DevotionalLink | null;
}) {
  const formattedDate = new Date(devotional.scheduledAt).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    },
  );

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: devotional.title,
          text: `Check out today's devotional: ${devotional.title}`,
          url: window.location.href,
        })
        .catch(console.error);
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const devotionalUrl = `${SITE_URL}/devotionals/${devotional.id}`;
  const devotionalLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: devotional.title,
    datePublished: devotional.scheduledAt,
    dateModified: devotional.scheduledAt,
    inLanguage: "en",
    author: PUBLISHER,
    publisher: PUBLISHER,
    mainEntityOfPage: { "@type": "WebPage", "@id": devotionalUrl },
    url: devotionalUrl,
    ...(devotional.pdfUrl && {
      associatedMedia: {
        "@type": "MediaObject",
        contentUrl: devotional.pdfUrl,
        encodingFormat: "application/pdf",
      },
    }),
  };

  return (
    <div className="bg-paper min-h-screen">
      <JsonLd data={devotionalLd} />
      <PageHeader
        title={devotional.title}
        subtitle="Daily Devotional"
        backgroundImage="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?q=80&w=2070&auto=format&fit=crop"
      />

      <section className="py-12 sm:py-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-12 lg:gap-16 items-start">
            {/* Main Content Area */}
            <div className="space-y-8">
              {/* Breadcrumbs & Actions Row */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold text-primary uppercase tracking-[0.25em]">
                    <span aria-hidden className="h-px w-8 bg-primary" />
                    {formattedDate}
                  </div>
                  <h2 className="mt-3 font-display font-medium text-3xl md:text-4xl lg:text-5xl leading-[1.05] tracking-[-0.015em] text-ink">
                    {devotional.title}
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleShare}
                    className="flex items-center justify-center w-12 h-12 rounded-full border border-ink/15 text-ink/70 hover:border-ink hover:text-ink transition-colors"
                    title="Share Devotional"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                  <a
                    href={devotional.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 h-12 px-6 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink active:scale-95 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </a>
                </div>
              </motion.div>

              {/* Reader Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative rounded-sm overflow-hidden border border-ink/10 bg-white"
              >
                {/* Visual Accent */}
                <div className="h-0.5 w-24 bg-primary" />

                <div className="p-2 sm:p-4">
                  <div
                    className="relative w-full rounded-sm overflow-hidden bg-paper"
                    style={{ height: "85vh", minHeight: "750px" }}
                  >
                    {/* Rendered on the page with PDF.js (falls back to Google's viewer). */}
                    <PdfViewer
                      src={devotional.pdfUrl}
                      title={devotional.title}
                    />

                    {/* Floating Expand Tool */}
                    {/* <div className="absolute top-6 right-6 flex items-center gap-3">
                      <a
                        href={devotional.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/90 backdrop-blur-md border border-white shadow-xl text-sm font-bold text-primary hover:bg-primary hover:text-white transition-all transform hover:scale-105"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Focus Mode
                      </a>
                    </div> */}
                  </div>
                </div>
              </motion.div>

              {/* Navigation Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12 pt-2">
                {prev && (
                  <Link
                    href={`/devotionals/${prev.id}`}
                    className="group flex items-center gap-5 py-5 border-t-2 border-ink/10 hover:border-primary transition-colors"
                  >
                    <div className="w-11 h-11 rounded-full border border-ink/15 group-hover:bg-primary group-hover:border-primary flex items-center justify-center transition-colors shrink-0">
                      <ChevronLeft className="w-5 h-5 text-ink/60 group-hover:text-white transition-colors" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-ink/45 uppercase tracking-[0.2em] mb-1">
                        Previous
                      </p>
                      <h4 className="font-display text-xl text-ink group-hover:text-primary transition-colors truncate">
                        {prev.title}
                      </h4>
                    </div>
                  </Link>
                )}

                {next && (
                  <Link
                    href={`/devotionals/${next.id}`}
                    className="group flex items-center justify-end gap-5 py-5 border-t-2 border-ink/10 hover:border-primary transition-colors text-right ml-auto w-full"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-ink/45 uppercase tracking-[0.2em] mb-1">
                        Next
                      </p>
                      <h4 className="font-display text-xl text-ink group-hover:text-primary transition-colors truncate">
                        {next.title}
                      </h4>
                    </div>
                    <div className="w-11 h-11 rounded-full border border-ink/15 group-hover:bg-primary group-hover:border-primary flex items-center justify-center transition-colors shrink-0">
                      <ChevronRight className="w-5 h-5 text-ink/60 group-hover:text-white transition-colors" />
                    </div>
                  </Link>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="sticky top-28 space-y-12">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <DevotionalSidebar currentId={devotional.id} />
              </motion.div>

              {/* Quick Support / Message Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="p-8 rounded-sm bg-ink text-white relative overflow-hidden"
              >
                <span
                  aria-hidden
                  className="absolute top-0 left-0 h-0.5 w-16 bg-primary"
                />
                <h4 className="font-display text-3xl leading-tight mb-3">
                  Help A Friend <em className="italic text-primary">Grow</em>
                </h4>
                <p className="text-white/65 text-sm leading-relaxed mb-6">
                  If these materials have blessed you, consider sharing with
                  others to spread the word of God.
                </p>
                <button
                  onClick={handleShare}
                  className="w-full h-12 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-white hover:text-ink transition-colors"
                >
                  Spread the Word
                </button>
              </motion.div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
