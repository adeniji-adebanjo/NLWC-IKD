"use client";

import React, { useRef, useState } from "react";
import WayLabel from "@/components/landing/WayLabel";
import { ScriptureProvider } from "@/components/providers/ScriptureProvider";
import { m as motion, AnimatePresence } from "framer-motion";
import { Plus, BookOpen } from "lucide-react";

const beliefs = [
  {
    title: "One God, One Lord, One Spirit",
    content: "One God, One Lord, One Spirit, One baptism and One Body.",
    scripture: "Ephesians 4:4–6; 1 Corinthians 12:13",
  },
  {
    title: "The Virgin Birth of Jesus",
    content: "We believe in the virgin birth of Jesus.",
    scripture: "Isaiah 7:14; Matthew 1:18–23",
  },
  {
    title: "Death, Resurrection & Ascension",
    content:
      "We believe Jesus died on the cross, rose on the third day and ascended to the right hand of the Father.",
    scripture: "1 Corinthians 15:3–4; Acts 1:9",
  },
  {
    title: "New Birth by Grace",
    content:
      "We believe in new birth as the work of grace through faith in the death, burial and resurrection of Jesus from the dead.",
    scripture: "Ephesians 2:8–9; Romans 6:4",
  },
  {
    title: "Baptism of the Holy Ghost",
    content:
      "We believe in the baptism of the Holy Ghost, an experience that all believers should have after the new birth experience, with the evidence of speaking in tongues. We believe in the nine gifts of the Spirit as a tool for edifying the church.",
    scripture: "Acts 2:4; Acts 10:44–46; Acts 19:6; 1 Corinthians 12",
  },
  {
    title: "Divine Healing",
    content:
      "We believe in divine healing through Faith in the word and the gifts of the spirit (gift of special kind of faith, gift of healings and working of miracle) as contained in the Holy scriptures.",
    scripture: "1 Corinthians 12:1–9",
  },
  {
    title: "The Fivefold Ministry",
    content:
      "We believe in the perfecting of the saints through the fivefold ministry.",
    scripture: "Ephesians 4:11–12",
  },
  {
    title: "The Nature of Man",
    content: "We believe man is a spirit, he has a soul and lives in the body.",
    scripture: "1 Thessalonians 5:23; Hebrews 4:12",
  },
  {
    title: "The Faith of the Son",
    content:
      "We believe in the Faith of the Son as the provision of God in the scriptures for the formation of Christ in the believers through the ministry of the Holy Spirit.",
    scripture: "Galatians 2:20",
  },
  {
    title: "Salvation of the Soul",
    content: "We believe in the Salvation of the Soul as the end of our Faith.",
    scripture: "1 Peter 1:9; Hebrews 10:39",
  },
  {
    title: "The Second Coming of Jesus",
    content:
      "We believe in the second coming of Jesus to His Church and for His Church.",
    scripture: "John 14:3; 1 Thessalonians 4:16–17; Titus 2:13",
  },
  {
    title: "Resurrection of the Dead",
    content: "We believe in the resurrection of the dead.",
    scripture: "1 Corinthians 15:52; John 5:28–29",
  },
  {
    title: "Eternal Judgment",
    content:
      "We believe in eternal judgment and eternal damnation for those who refuse the gift of salvation through faith in the death and resurrection of Jesus Christ.",
    scripture: "Hebrews 9:27; Matthew 25:46; Revelation 20:12–15",
  },
];

export default function BeliefsAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Split beliefs into two groups for a true two-column "flow"
  // This prevents layout gaps caused by grid row alignment
  const halfway = Math.ceil(beliefs.length / 2);
  const leftColumn = beliefs.slice(0, halfway);
  const rightColumn = beliefs.slice(halfway);

  return (
    <section className="bg-white border-t border-ink/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-32">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-20"
        >
          <div className="lg:col-span-7">
            <WayLabel>Pillars of Faith</WayLabel>
            <h2 className="mt-6 font-display font-medium text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] text-ink">
              Our Foundation &amp;{" "}
              <em className="italic text-primary">Beliefs</em>
            </h2>
          </div>
          <p className="lg:col-span-5 text-lg text-ink/65 leading-relaxed">
            Rooted in the Holy Scriptures, our beliefs guide our journey of
            faith and our commitment to living out the Gospel in its fullness.
          </p>
        </motion.div>

        {/* Two-Column Independent Layout */}
        <div className="grid lg:grid-cols-2 gap-x-12 items-start">
          {/* Left Column */}
          <div className="flex flex-col border-t border-ink/15">
            {leftColumn.map((belief, idx) => (
              <AccordionItem
                key={idx}
                belief={belief}
                isOpen={openIndex === idx}
                onToggle={() => setOpenIndex(openIndex === idx ? null : idx)}
              />
            ))}
          </div>

          {/* Right Column */}
          <div className="flex flex-col border-t border-ink/15">
            {rightColumn.map((belief, idx) => {
              const globalIdx = idx + halfway;
              return (
                <AccordionItem
                  key={globalIdx}
                  belief={belief}
                  isOpen={openIndex === globalIdx}
                  onToggle={() =>
                    setOpenIndex(openIndex === globalIdx ? null : globalIdx)
                  }
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Scripture line with the same in-app KJV tooltips as transcripts. Logos
 * RefTagger only scans once on page load, so it never sees accordion content
 * that mounts on toggle; a scoped ScriptureProvider tags it as it appears.
 */
function ScriptureReferences({ scripture }: { scripture: string }) {
  const scopeRef = useRef<HTMLSpanElement>(null);

  return (
    <ScriptureProvider scopeRef={scopeRef}>
      <span
        ref={scopeRef}
        className="no-reftagger text-[11px] font-semibold text-ink/55 tracking-[0.2em] uppercase"
        data-scripture-content
      >
        {scripture}
      </span>
    </ScriptureProvider>
  );
}

function AccordionItem({
  belief,
  isOpen,
  onToggle,
}: {
  belief: (typeof beliefs)[0];
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group border-b border-ink/15"
    >
      <button
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-6 py-6 sm:py-7 text-left"
        aria-expanded={isOpen}
      >
        <span
          className={`font-display text-2xl sm:text-[1.7rem] leading-tight transition-colors duration-300 ${
            isOpen ? "italic text-primary" : "text-ink group-hover:text-primary"
          }`}
        >
          {belief.title}
        </span>
        <span
          className={`mt-1 shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-500 ${
            isOpen
              ? "bg-primary border-primary text-white rotate-45"
              : "border-ink/15 text-ink/50 group-hover:border-primary group-hover:text-primary"
          }`}
        >
          <Plus className="w-4 h-4" />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
          >
            <div className="pb-8 pr-12">
              <div className="space-y-5 border-l-2 border-primary pl-5">
                <p className="text-ink/70 leading-relaxed text-base md:text-lg max-w-2xl">
                  {belief.content}
                </p>
                <div className="flex items-center gap-3">
                  <BookOpen
                    className="w-4 h-4 text-primary shrink-0"
                    strokeWidth={1.5}
                  />
                  <ScriptureReferences scripture={belief.scripture} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
