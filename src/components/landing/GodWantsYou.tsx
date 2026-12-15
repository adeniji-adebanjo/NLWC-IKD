"use client";

import React from "react";
import Link from "next/link";
import { Headphones, Flame, ArrowRight } from "lucide-react";
import { m as motion, Variants } from "framer-motion";
import WayLabel from "./WayLabel";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

export default function GodWantsYou() {
  return (
    <section className="relative bg-ink text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-16 sm:py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={containerVariants}
        >
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <motion.div variants={itemVariants} className="lg:col-span-7">
              <WayLabel inverted>A Message For You</WayLabel>

              {/* Poster headline */}
              <h2 className="mt-6 font-display font-medium leading-[0.9] tracking-[-0.03em] text-6xl xs:text-7xl lg:text-8xl">
                God <em className="italic text-primary">Wants</em> You
              </h2>

              <p className="mt-6 text-lg sm:text-xl text-white/70 leading-relaxed max-w-xl">
                He wants to be a major part of your life, that is why He is
                raising sons and daughters strengthened and revitalized by the
                truths found in His word and He longs to make you one of them.
              </p>

              <Link
                href="/sermons"
                className="group mt-8 inline-flex items-center gap-3 h-13 pl-6 pr-2 rounded-full bg-primary text-white font-semibold hover:bg-white hover:text-ink transition-colors"
              >
                <Headphones className="w-5 h-5" />
                Find the Truth
                <span className="w-9 h-9 rounded-full bg-white/20 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </motion.div>

            {/* Invitation card */}
            <motion.div
              variants={itemVariants}
              className="lg:col-span-5 border border-primary/50 p-1.5"
            >
              <div className="border border-primary/25 px-7 py-8 sm:px-10 sm:py-9 text-center">
                <Flame className="w-6 h-6 text-primary mx-auto" />
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/50">
                  You are invited
                </p>
                <h3 className="mt-3 font-display font-medium text-4xl sm:text-5xl tracking-tight">
                  Get <em className="italic text-primary">Saved</em> Today
                </h3>
                <div className="mx-auto my-6 h-px w-12 bg-primary/60" />
                <p className="text-white/80 leading-relaxed text-lg">
                  Get saved and receive the Holy Ghost baptism too!
                </p>
                <p className="mt-2 text-white/50 leading-relaxed">
                  Receive Jesus into your heart and also get baptized in the
                  Holy Ghost.
                </p>

                <Link
                  href="/salvation"
                  className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-white hover:text-primary transition-colors"
                >
                  <Flame className="w-4 h-4" />
                  Learn More
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
