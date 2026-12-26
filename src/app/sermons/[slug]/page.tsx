import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessageTranscriptBySlug } from "@/lib/wordpress";
import SectionContainer from "@/components/shared/SectionContainer";
import ShareButton from "@/components/shared/ShareButton";
import TranscriptContent from "@/components/shared/TranscriptContent";
import { Calendar, User, ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import {
  SITE_URL,
  OG_IMAGE,
  PUBLISHER,
  stripHtml,
  metaDescription,
  toIsoDate,
} from "@/utils/seo";
import JsonLd from "@/components/seo/JsonLd";

interface Props {
  params: Promise<{ slug: string }>;
}

// ISR: cache rendered pages for 5 minutes, then regenerate in background
export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const sermon = await getMessageTranscriptBySlug(slug);

  if (!sermon) {
    return {
      title: "Sermon Not Found",
    };
  }

  const title = stripHtml(sermon.title);
  const description = metaDescription(
    sermon.excerpt || `Read the message "${title}" from NLWC Ikorodu.`,
  );
  const url = `${SITE_URL}/sermons/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      publishedTime: sermon.date,
      images: [{ url: OG_IMAGE, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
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

export default async function SermonPage({ params }: Props) {
  const { slug } = await params;
  const sermon = await getMessageTranscriptBySlug(slug);

  if (!sermon) {
    notFound();
  }

  const cleanTitle = stripHtml(sermon.title);
  const pageUrl = `${SITE_URL}/sermons/${slug}`;
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: cleanTitle,
    description: metaDescription(
      sermon.excerpt || `Read the Sunday message "${cleanTitle}".`,
    ),
    datePublished: toIsoDate(sermon.date),
    dateModified: toIsoDate(sermon.date),
    inLanguage: "en",
    author: sermon.speaker
      ? { "@type": "Person", name: sermon.speaker }
      : PUBLISHER,
    publisher: PUBLISHER,
    image: OG_IMAGE,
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
        name: "Sermons",
        item: `${SITE_URL}/sermons`,
      },
      { "@type": "ListItem", position: 3, name: cleanTitle, item: pageUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-paper">
      <JsonLd data={[articleLd, breadcrumbLd]} />
      {/* Header */}
      <div className="bg-paper border-b border-ink/10">
        <SectionContainer className="py-10 md:py-16">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <Link
              href="/sermons"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/50 hover:text-primary transition-colors mb-10"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sermons
            </Link>

            {/* Type Badge */}
            <div className="flex items-center gap-3 mb-5">
              <div className="text-primary text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] flex items-center gap-3">
                <span aria-hidden className="h-px w-8 bg-primary" />
                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                Sunday Message
              </div>
            </div>

            {/* Title */}
            <h1 className="font-display font-medium text-4xl sm:text-5xl lg:text-6xl text-ink mb-8 leading-[1.05] tracking-[-0.015em] wrap-break-word">
              {sermon.title}
            </h1>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-ink/60 pt-6 border-t border-ink/10">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" strokeWidth={1.5} />
                {sermon.formattedDate}
              </div>
              {sermon.speaker && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  {sermon.speaker}
                </div>
              )}
              <div className="w-full sm:w-auto mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-ink/10 flex sm:block justify-end sm:ml-auto">
                <ShareButton title={sermon.title} url={sermon.link} />
              </div>
            </div>
          </div>
        </SectionContainer>
      </div>

      {/* Content */}
      <SectionContainer className="py-10 sm:py-16">
        <article className="max-w-4xl mx-auto bg-white rounded-sm border border-ink/10 p-5 sm:p-8 md:p-14 overflow-hidden">
          <TranscriptContent content={sermon.content} />
        </article>
      </SectionContainer>

      {/* Related Navigation */}
      <SectionContainer className="pb-16 pt-0">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <Link
            href="/sermons"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full border border-ink/15 text-ink text-xs font-semibold uppercase tracking-[0.15em] hover:border-ink transition-colors active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            All Sermons
          </Link>
          {/* <a
            href={sermon.link}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-primary text-white font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all active:scale-95"
          >
            View on Website
          </a> */}
        </div>
      </SectionContainer>
    </div>
  );
}
