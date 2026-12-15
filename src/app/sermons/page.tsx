import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { BrainCircuit } from "lucide-react";

// ISR: Revalidate every 10 minutes (matches cache duration)
export const revalidate = 600;
import PageHeader from "@/components/shared/PageHeader";
import SectionContainer from "@/components/shared/SectionContainer";
import SermonsPageContent from "@/components/media/SermonsPageContent";

export const metadata: Metadata = {
  title: "Audio Messages",
  description:
    "Listen to life-changing messages from New and Living Way Church, Ikorodu. Search by speaker, category, or topic to find exactly what you need for your spiritual growth.",
  keywords: [
    "NLWC sermons",
    "audio messages Ikorodu",
    "church messages Lagos",
    "Christian sermons Nigeria",
    "Bible teaching Lagos",
  ],
  openGraph: {
    title: "Audio Messages | NLWC Ikorodu",
    description:
      "Listen to life-changing messages from NLWC Ikorodu. Search by speaker, topic, or category.",
    url: "https://ikorodu.nlwc.church/sermons",
  },
  alternates: { canonical: "https://ikorodu.nlwc.church/sermons" },
};

export default function SermonsPage() {
  return (
    <div>
      <PageHeader
        title="Audio Messages"
        subtitle="Listen and Listen Again! Play and download spiritually edifying messages. Search by speaker, category, or topic to find the message you need."
        backgroundImage="https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=2070&auto=format&fit=crop"
      />

      {/* Quiz Banner */}
      <div className="bg-ink text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrainCircuit
              className="hidden sm:block w-8 h-8 text-primary shrink-0"
              strokeWidth={1.5}
            />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl leading-tight">
                Test Your <em className="italic text-primary">Knowledge</em>
              </h2>
              <p className="mt-1 text-sm text-white/60">
                Take a quiz based on our recent audio messages.
              </p>
            </div>
          </div>
          <Link
            href="/sermons/quiz"
            className="group inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-white hover:text-ink transition-colors w-full sm:w-auto whitespace-nowrap"
          >
            Start Quiz
            <span
              aria-hidden
              className="transition-transform group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
        </div>
      </div>

      <SectionContainer className="bg-paper pt-10 sm:pt-16">
        <Suspense fallback={null}>
          <SermonsPageContent />
        </Suspense>
      </SectionContainer>
    </div>
  );
}
