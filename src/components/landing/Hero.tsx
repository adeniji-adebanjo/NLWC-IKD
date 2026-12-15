"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowDown } from "lucide-react";
import Image from "next/image";
import { cloudinaryLoader } from "@/lib/cloudinaryLoader";

export default function Hero() {
  const scrollToContent = () => {
    window.scrollTo({
      top: window.innerHeight - 100,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative w-full h-[640px] md:h-[820px] overflow-hidden bg-ink text-white">
      {/* Background photo */}
      <div className="absolute inset-0">
        <Image
          src="https://res.cloudinary.com/dj7rh8h6r/image/upload/f_auto,q_auto:eco,w_1920/v1774247833/nlwc-ikd-assets/ygkueoffnv3wvqy4d7ir.avif"
          loader={cloudinaryLoader}
          alt="Congregation worshipping at NLWC Ikorodu during Sunday service"
          fill
          className="object-cover animate-in fade-in zoom-in duration-1500"
          priority
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1920px"
        />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-ink via-ink/70 to-transparent" />
      </div>

      {/* The veil: parts on load ("through the veil", Hebrews 10:20) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 flex"
      >
        <div className="way-veil-left h-full w-1/2 bg-ink border-r border-primary/40" />
        <div className="way-veil-right h-full w-1/2 bg-ink border-l border-primary/40" />
      </div>

      {/* The way: a line drawn down the left edge of the content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 max-w-7xl mx-auto px-5 sm:px-6"
      >
        <div className="way-draw h-full w-px bg-linear-to-b from-primary/0 via-primary to-primary/0" />
      </div>

      <div className="relative z-10 h-full max-w-7xl mx-auto px-5 sm:px-6 flex flex-col justify-end pb-24 md:pb-28">
        <div className="pl-6 sm:pl-10 md:pl-14">
          <h1 className="animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
            <span className="block mb-4 md:mb-6 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.35em] text-white/70 font-sans">
              Welcome to
            </span>{" "}
            <span className="block font-display font-medium text-[2.9rem] leading-[0.95] xs:text-6xl md:text-8xl lg:text-[8.5rem] tracking-[-0.02em] text-white max-w-5xl">
              The New &amp; <em className="italic text-primary">Living</em> Way
              Church
            </span>
          </h1>

          <div className="mt-8 md:mt-12 grid md:grid-cols-12 gap-8 md:gap-10 items-end animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500">
            <p className="md:col-span-5 text-base md:text-lg text-white/75 leading-relaxed max-w-md">
              A community of faith, hope, and love in Ikorodu. Join us as we
              grow together in Christ.
            </p>

            <div className="md:col-span-7 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10 md:justify-end">
              <div className="flex items-center gap-3">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-3 h-12 md:h-13 pl-6 pr-2 rounded-full bg-primary text-white text-sm md:text-base font-semibold hover:bg-white hover:text-ink transition-colors"
                >
                  About Us
                  <span className="w-9 h-9 rounded-full bg-white/20 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
                <Link
                  href="/live"
                  className="inline-flex items-center gap-2 h-12 md:h-13 px-6 rounded-full border border-white/30 text-white text-sm md:text-base font-semibold hover:border-white hover:bg-white/10 transition-colors"
                >
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  Watch Live
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verse + scroll prompt along the bottom edge */}
      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-14 flex items-center justify-between gap-6 text-white/55">
          <p className="hidden sm:block font-display italic text-base md:text-lg truncate">
            &ldquo;By a new and living way, which he hath consecrated for
            us&hellip;&rdquo;
            <span className="not-italic font-sans text-[11px] tracking-[0.2em] uppercase ml-3 text-white/40">
              Heb 10:20
            </span>
          </p>
          <button
            onClick={scrollToContent}
            className="ml-auto inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] hover:text-white transition-colors cursor-pointer"
            aria-label="Scroll to content"
          >
            Explore
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </button>
        </div>
      </div>
    </section>
  );
}
