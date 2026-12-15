import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getManualBySlug, getAdjacentManuals } from "@/lib/wordpress";
import SectionContainer from "@/components/shared/SectionContainer";
import ShareButton from "@/components/shared/ShareButton";
import TranscriptContent from "@/components/shared/TranscriptContent";
import SearchHighlightBanner from "@/components/shared/SearchHighlightBanner";
import ReadingProgressBar from "@/components/shared/ReadingProgressBar";
import {
  Calendar,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Clock,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import BackToListLink from "@/components/shared/BackToListLink";
import JsonLd from "@/components/seo/JsonLd";
import { sharpShareImage } from "@/services/shareImageUpscale";
import {
  SITE_URL,
  manualShareImage,
  ogImageEntry,
  PUBLISHER,
  stripHtml,
  metaDescription,
  toIsoDate,
} from "@/utils/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

// ISR: cache rendered pages for 5 minutes, then regenerate in background
export const revalidate = 300;

/**
 * Reading treatment for the manual body.
 *
 * Block-level selectors are DIRECT-child variants (`&>p`, `&>h2`, …) on
 * purpose: `formatMemoryTrack` injects its own pre-styled markup (memory track
 * cards, INTRODUCTION/CONCLUSION headers) as nested elements, so scoping to
 * direct children leaves those cards untouched and restyles only the raw
 * WordPress copy around them. List items, emphasis and images use descendant
 * variants because the injected markup contains none of them.
 */
const MANUAL_PROSE = [
  // Body copy stays justified (the shared default) — only size, leading and
  // rhythm change here.
  "[&>p]:text-[1.0625rem] sm:[&>p]:text-[1.125rem] [&>p]:leading-[1.9] [&>p]:text-ink/80 [&>p]:mb-6",
  // Drop cap opens the lesson. Only fires when the body actually starts with a
  // paragraph, so manuals that open with a heading or image are unaffected.
  "[&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mr-3",
  "[&>p:first-child]:first-letter:mt-1 [&>p:first-child]:first-letter:font-display",
  "[&>p:first-child]:first-letter:text-[4rem] [&>p:first-child]:first-letter:font-semibold",
  "[&>p:first-child]:first-letter:leading-[0.78] [&>p:first-child]:first-letter:text-primary",
  // Headings get an accent rule so sections are scannable
  "[&>h2]:mt-12 [&>h2]:mb-4 [&>h2]:border-l-2 [&>h2]:border-primary [&>h2]:pl-4",
  "[&>h2]:font-display [&>h2]:text-2xl sm:[&>h2]:text-3xl [&>h2]:font-semibold [&>h2]:text-ink",
  "[&>h3]:mt-9 [&>h3]:mb-3 [&>h3]:text-base sm:[&>h3]:text-lg [&>h3]:font-bold",
  "[&>h3]:uppercase [&>h3]:tracking-[0.15em] [&>h3]:text-primary",
  // Quotes read as pull-quotes rather than indented copy
  "[&>blockquote]:my-8 [&>blockquote]:rounded-sm [&>blockquote]:border-l-2",
  "[&>blockquote]:border-primary [&>blockquote]:bg-paper [&>blockquote]:px-6 [&>blockquote]:py-5",
  "[&>blockquote_p]:m-0 [&>blockquote_p]:font-display [&>blockquote_p]:text-xl [&>blockquote_p]:italic",
  "[&>blockquote_p]:leading-relaxed [&>blockquote_p]:text-ink",
  // Lists: orange markers, roomier lines
  "[&_li]:my-2 [&_li]:leading-[1.8] [&_li]:marker:font-bold [&_li]:marker:text-primary",
  // Ornamental section breaks
  "[&>hr]:my-12 [&>hr]:h-px [&>hr]:border-0 [&>hr]:bg-linear-to-r",
  "[&>hr]:from-transparent [&>hr]:via-primary/50 [&>hr]:to-transparent",
  // Figures. Deliberately nothing targeting <strong> or other inline elements:
  // scripture references are wrapped in-place by ScriptureProvider and often
  // sit inside bolded text, so this layer stays off inline content entirely.
  "[&_img]:rounded-sm",
].join(" ");

// Calculate read time from HTML content (~200 words per minute)
function calculateReadTime(htmlContent: string): number {
  const textContent = htmlContent
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = textContent.split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const manual = await getManualBySlug(slug);

  if (!manual) {
    return {
      title: "Manual Not Found",
    };
  }

  const title = stripHtml(manual.title);
  const description = metaDescription(
    manual.excerpt ||
      `Read the Sunday School manual "${title}" from NLWC Ikorodu.`,
  );
  const url = `${SITE_URL}/manuals/${slug}`;
  // The image the manual's card shows on /manuals (featured or placeholder).
  const image = manualShareImage(
    slug,
    manual.shareImage && (await sharpShareImage(manual.shareImage)),
  );

  return {
    title: `${title} | Sunday School Manuals`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      publishedTime: manual.date,
      images: [ogImageEntry(image, title)],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}

export async function generateStaticParams() {
  // Nothing is pre-built at deploy time: each page is generated on its first
  // visit and then cached (ISR, see `revalidate`). Pre-building fetched from
  // WordPress during the Vercel build, and its host's rate limiting (429)
  // failed whole deploys.
  return [];
}

export default async function ManualPage({ params }: Props) {
  const { slug } = await params;
  const manual = await getManualBySlug(slug);

  if (!manual) {
    notFound();
  }

  const readTime = calculateReadTime(manual.content);

  // Fetch adjacent manuals for navigation
  const adjacent = await getAdjacentManuals(manual.date, manual.slug);

  const cleanTitle = stripHtml(manual.title);
  const pageUrl = `${SITE_URL}/manuals/${slug}`;
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: cleanTitle,
    description: metaDescription(
      manual.excerpt || `Read the Sunday School manual "${cleanTitle}".`,
    ),
    datePublished: toIsoDate(manual.date),
    dateModified: toIsoDate(manual.date),
    inLanguage: "en",
    author: PUBLISHER,
    publisher: PUBLISHER,
    image: manualShareImage(
      slug,
      manual.shareImage && (await sharpShareImage(manual.shareImage)),
    ).url,
    articleSection: "Sunday School Manual",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    url: pageUrl,
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Sunday School Manuals",
        item: `${SITE_URL}/manuals`,
      },
      { "@type": "ListItem", position: 3, name: cleanTitle, item: pageUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-paper">
      <JsonLd data={[articleLd, breadcrumbLd]} />

      {/* Reading Progress Bar */}
      <ReadingProgressBar />

      {/* Search Highlight Banner */}
      {/* Shown only when arriving from a search (?q=) — read in the browser
          so this page stays cacheable. */}
      <SearchHighlightBanner backHref="/manuals" backLabel="manuals" />

      {/* ===== HERO HEADER ===== */}
      <div className="relative overflow-hidden bg-ink">
        {/* The orange "way" line down the left of the header */}
        <span
          aria-hidden
          className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary"
        />

        <SectionContainer className="py-10 md:py-16 relative z-10">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <BackToListLink
              fallbackHref="/manuals"
              storageKey="manuals"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55 hover:text-primary transition-colors mb-10 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Manuals
            </BackToListLink>

            {/* Type Badge + Read Time */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <div className="text-primary text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] flex items-center gap-3">
                <span aria-hidden className="h-px w-8 bg-primary" />
                Sunday School Manual
              </div>
              <div className="text-white/55 text-xs flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
                {readTime} min read
              </div>
            </div>

            {/* Title */}
            <h1 className="font-display font-medium text-4xl sm:text-5xl lg:text-6xl text-white mb-8 leading-[1.05] tracking-[-0.015em]">
              {manual.title}
            </h1>

            {/* Meta Info Row */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-white/65 pt-6 border-t border-white/10">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" strokeWidth={1.5} />
                {manual.formattedDate}
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" strokeWidth={1.5} />
                {readTime} minute{readTime > 1 ? "s" : ""} reading
              </div>
              <div className="ml-auto">
                <ShareButton
                  title={manual.title}
                  url={manual.link}
                  variant="light"
                />
              </div>
            </div>
          </div>
        </SectionContainer>
      </div>

      {/* ===== CONTENT ===== */}
      {/* Narrower than the hero on purpose: max-w-3xl keeps the line length in
          the comfortable 65–75 character range instead of running the full
          hero width. */}
      <SectionContainer className="py-10 sm:py-16">
        <article className="max-w-3xl mx-auto bg-white rounded-sm border border-ink/10 overflow-hidden">
          {/* Accent edge ties the page back to the hero */}
          <div className="h-0.5 w-24 bg-primary" />

          <div className="p-5 sm:p-8 md:p-14">
            <TranscriptContent
              content={manual.content}
              accentColor="primary"
              className={MANUAL_PROSE}
            />

            {/* End-of-lesson ornament — a clear finish line for the reader */}
            <div
              className="mt-12 flex items-center justify-center gap-3 text-primary"
              aria-hidden="true"
            >
              <span className="h-px w-12 bg-ink/15" />
              <BookMarked className="w-4 h-4" strokeWidth={1.5} />
              <span className="h-px w-12 bg-ink/15" />
            </div>
          </div>
        </article>
      </SectionContainer>

      {/* ===== ADJACENT NAVIGATION ===== */}
      <SectionContainer className="pb-16 pt-0">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Previous Manual */}
            {adjacent.previous ? (
              <Link
                href={`/manuals/${adjacent.previous.slug}`}
                className="group flex items-center gap-4 p-5 rounded-sm bg-white border border-ink/10 hover:border-ink/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-full border border-ink/15 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:border-primary group-hover:text-white text-ink/60 transition-colors">
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-ink/45 font-semibold uppercase tracking-[0.2em] mb-1">
                    Previous
                  </p>
                  <p className="font-display text-lg text-ink group-hover:text-primary transition-colors line-clamp-1">
                    {adjacent.previous.title}
                  </p>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {/* Next Manual */}
            {adjacent.next ? (
              <Link
                href={`/manuals/${adjacent.next.slug}`}
                className="group flex items-center gap-4 p-5 rounded-sm bg-white border border-ink/10 hover:border-ink/30 transition-colors sm:flex-row-reverse sm:text-right"
              >
                <div className="w-10 h-10 rounded-full border border-ink/15 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:border-primary group-hover:text-white text-ink/60 transition-colors">
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-ink/45 font-semibold uppercase tracking-[0.2em] mb-1">
                    Next
                  </p>
                  <p className="font-display text-lg text-ink group-hover:text-primary transition-colors line-clamp-1">
                    {adjacent.next.title}
                  </p>
                </div>
              </Link>
            ) : (
              <div />
            )}
          </div>

          {/* Back to All Manuals */}
          <div className="flex justify-center mt-8">
            <BackToListLink
              fallbackHref="/manuals"
              storageKey="manuals"
              className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full border border-ink/15 text-ink text-xs font-semibold uppercase tracking-[0.15em] hover:border-ink transition-colors active:scale-95"
            >
              <BookMarked className="w-4 h-4" />
              All Manuals
            </BackToListLink>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
