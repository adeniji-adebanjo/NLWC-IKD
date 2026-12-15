"use client";

import React, { useRef, useState } from "react";
import WayLabel from "./WayLabel";
import {
  m as motion,
  useMotionValueEvent,
  useScroll,
  Variants,
} from "framer-motion";
import { Cross, Heart, Anchor } from "lucide-react";

const pillars = [
  {
    title: "Faith",
    icon: Cross,
    verse:
      "An unrelenting desire to live daily by the Faith of the Son of God, who loved us, and gave Himself for us.",
    reference: "Galatians 2:20",
    color: "from-primary/20 to-primary/5",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    title: "Hope",
    icon: Anchor,
    verse:
      "We seek the hope of Eternal life, which God, that cannot lie, promised before the world began.",
    reference: "Titus 1:2",
    color: "from-amber-500/20 to-amber-500/5",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600",
  },
  {
    title: "Charity",
    icon: Heart,
    verse:
      "And above all these things put on charity, which is the bond of perfectness.",
    reference: "Colossians 3:14",
    color: "from-rose-500/20 to-rose-500/5",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-600",
  },
];

const headingVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

/**
 * Faith, Hope and Charity, one at a time: the section pins to the screen
 * and scrolling through it moves the spotlight from one pillar to the next.
 * All three verses stay in the page (for screen readers and search); only
 * which one is shown changes.
 */
export default function OurJourney() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(pillars.length - 1, Math.floor(p * pillars.length));
    setActive((prev) => (prev === next ? prev : Math.max(0, next)));
  });

  /** Jump to a pillar's stretch of the scroll. */
  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + (span * (i + 0.5)) / pillars.length,
      behavior: "smooth",
    });
  };

  return (
    <section className="bg-paper border-t border-ink/10">
      {/* Tall track: its height is the scroll distance the pillars take */}
      <div ref={trackRef} className="relative h-[300vh]">
        <div className="sticky top-0 h-svh overflow-hidden flex flex-col">
          {/* Faint giant word behind the active pillar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-end overflow-hidden"
          >
            {pillars.map((p, i) => (
              <span
                key={p.title}
                className={`absolute right-[-0.05em] font-display italic font-medium leading-none text-[38vw] lg:text-[26vw] text-transparent [-webkit-text-stroke:1px_rgb(0_0_0/0.07)] transition-all duration-700 ease-out ${
                  i === active
                    ? "opacity-100 translate-y-0"
                    : i < active
                      ? "opacity-0 -translate-y-16"
                      : "opacity-0 translate-y-16"
                }`}
              >
                {p.title}
              </span>
            ))}
          </div>

          <div className="relative max-w-7xl w-full mx-auto px-5 sm:px-6 pt-24 sm:pt-28 pb-10 flex-1 flex flex-col justify-center">
            {/* Heading: the active word lights up */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={headingVariants}
              className="space-y-5"
            >
              <WayLabel>Our Journey</WayLabel>
              <h2 className="font-display font-medium text-4xl xs:text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-[-0.02em]">
                {pillars.map((p, i) => (
                  <React.Fragment key={p.title}>
                    {i > 0 && <span className="text-ink/20"> · </span>}
                    <span
                      className={`transition-colors duration-500 ${
                        i === active ? "italic text-primary" : "text-ink/20"
                      }`}
                    >
                      {p.title}
                    </span>
                  </React.Fragment>
                ))}
              </h2>
              <p className="text-base sm:text-lg text-ink/60 max-w-md leading-relaxed">
                The pillars that guide our walk with Christ and define who we
                are as a church family.
              </p>
            </motion.div>

            {/* Rail + spotlight */}
            <div className="mt-10 sm:mt-14 grid grid-cols-[auto_1fr] gap-6 sm:gap-12 items-start">
              {/* The way: fills as you scroll, a station per pillar */}
              <div className="relative w-4 h-36 sm:h-44 mt-1 flex flex-col justify-between">
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 -translate-x-1/2 top-2 bottom-2 w-px bg-ink/10"
                />
                <motion.span
                  aria-hidden="true"
                  style={{ scaleY: scrollYProgress }}
                  className="absolute left-1/2 -translate-x-1/2 top-2 bottom-2 w-px bg-primary origin-top"
                />
                {pillars.map((p, i) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Show ${p.title}`}
                    aria-current={i === active ? "step" : undefined}
                    className={`relative z-10 w-4 h-4 rounded-full border-2 transition-all duration-300 cursor-pointer ${
                      i <= active
                        ? "border-primary bg-primary"
                        : "border-ink/20 bg-paper hover:border-primary"
                    } ${i === active ? "scale-125 ring-4 ring-primary/15" : ""}`}
                  />
                ))}
              </div>

              {/* Pillars stacked in one cell; only the active one shows */}
              <ol className="grid">
                {pillars.map((p, i) => {
                  const isActive = i === active;
                  return (
                    <li
                      key={p.title}
                      aria-hidden={!isActive}
                      className={`[grid-area:1/1] transition-all duration-700 ease-out ${
                        isActive
                          ? "opacity-100 translate-y-0"
                          : i < active
                            ? "opacity-0 -translate-y-8 pointer-events-none"
                            : "opacity-0 translate-y-8 pointer-events-none"
                      }`}
                    >
                      <p.icon
                        aria-hidden="true"
                        className="w-6 h-6 text-primary"
                      />
                      <h3 className="mt-3 font-display font-medium text-7xl sm:text-8xl lg:text-9xl leading-[0.9] tracking-[-0.03em] text-ink">
                        {p.title}
                      </h3>
                      <blockquote className="mt-6 max-w-3xl font-display text-2xl sm:text-3xl lg:text-4xl leading-snug text-ink/80">
                        &ldquo;{p.verse}&rdquo;
                      </blockquote>
                      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                        {p.reference}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
