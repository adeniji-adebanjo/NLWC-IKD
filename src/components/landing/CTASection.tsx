"use client";

import React from "react";
import Link from "next/link";
import { MessageSquare, Heart, MapPin, ArrowUpRight } from "lucide-react";
import { m as motion, Variants } from "framer-motion";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const headingVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const steps = [
  { href: "/contact", label: "Get In Touch", icon: MessageSquare },
  { href: "/give", label: "Give Online", icon: Heart },
  { href: "/contact", label: "Visit Us", icon: MapPin },
];

export default function CTASection() {
  return (
    <section className="bg-primary text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-end">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={headingVariants}
            className="lg:col-span-6"
          >
            <h2 className="font-display font-medium text-5xl sm:text-6xl lg:text-7xl leading-[0.98] tracking-[-0.015em]">
              Ready to Take the <br className="hidden sm:block" />
              <em className="italic text-ink">Next Step</em>?
            </h2>
            <p className="mt-8 text-lg sm:text-xl text-white/90 max-w-xl leading-relaxed">
              Whether you have questions, need prayer, or want to join a
              ministry, we&apos;re here for you. Find your place in our church
              family.
            </p>
          </motion.div>

          <motion.ul
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={containerVariants}
            className="lg:col-span-6 border-t border-white/35"
          >
            {steps.map((step) => (
              <motion.li
                key={step.label}
                variants={itemVariants}
                className="border-b border-white/35"
              >
                <Link
                  href={step.href}
                  className="group flex items-center gap-5 py-5 sm:py-6"
                >
                  <step.icon
                    className="w-5 h-5 shrink-0 text-white/80"
                    strokeWidth={1.5}
                  />
                  <span className="flex-1 font-display text-3xl sm:text-4xl leading-none transition-transform duration-300 group-hover:translate-x-2">
                    {step.label}
                  </span>
                  <span className="w-10 h-10 rounded-full border border-white/50 flex items-center justify-center transition-colors duration-300 group-hover:bg-ink group-hover:border-ink">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-16 flex flex-wrap gap-x-8 gap-y-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-white/80"
        >
          <span className="flex items-center gap-3">
            <span aria-hidden className="h-px w-8 bg-white/70" />
            Sunday @ 8:00 AM
          </span>
          <span className="flex items-center gap-3">
            <span aria-hidden className="h-px w-8 bg-white/70" />
            Ikorodu, Lagos
          </span>
        </motion.div>
      </div>
    </section>
  );
}
