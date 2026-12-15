"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import WayLabel from "./WayLabel";
import { Radio } from "lucide-react";
import Image from "next/image";
import { cloudinaryLoader } from "@/lib/cloudinaryLoader";
import { m as motion, Variants } from "framer-motion";
import {
  isServiceLive,
  getNextService,
  getLiveTitle,
  loadScheduleFromApi,
  isScheduleLoaded,
  type NextServiceInfo,
} from "@/lib/liveSchedule";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const imageVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.8, ease: "easeOut" },
  },
};

function useNextServiceCountdown() {
  const [isLive, setIsLive] = useState(false);
  const [liveTitle, setLiveTitle] = useState("");
  const [nextService, setNextService] = useState<NextServiceInfo | null>(null);
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    loadScheduleFromApi();

    const tick = () => {
      // Nothing to update while the tab is in the background.
      if (document.hidden) return;
      // Wait for the admin schedule rather than counting down to nothing.
      if (!isScheduleLoaded()) {
        void loadScheduleFromApi();
        return;
      }
      const now = new Date();

      if (isServiceLive(now)) {
        setIsLive(true);
        setLiveTitle(getLiveTitle(now));
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        setNextService(null);
        return;
      }

      setIsLive(false);
      setLiveTitle("");
      const next = getNextService(now);
      setNextService(next);

      const diff = Math.max(0, next.date.getTime() - now.getTime());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return { isLive, liveTitle, nextService, ...countdown };
}

export default function WelcomeSection() {
  const { isLive, liveTitle, nextService, days, hours, minutes, seconds } =
    useNextServiceCountdown();

  return (
    <section className="bg-paper">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-32 overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-14 lg:gap-16">
          {/* Letter */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="lg:col-span-6 lg:order-2 lg:pt-6"
          >
            <motion.div variants={itemVariants}>
              <WayLabel>Who We Are</WayLabel>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="mt-8 font-display font-medium text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] text-ink"
            >
              We are The New and{" "}
              <em className="italic text-primary">Living Way</em> Church!
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="mt-8 space-y-5 text-lg text-ink/70 leading-relaxed max-w-xl"
            >
              <p>
                The right place for you to grow in faith, experience God&apos;s
                love, and walk closer with Him.
              </p>
              <p>
                We believe the Lord has amazing plans for you, and we are
                excited to be part of your journey. You are loved, valued, and
                celebrated. Welcome to the family! With an unquenchable love,
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="mt-10 pt-6 border-t border-ink/10 max-w-xl"
            >
              <p className="font-display italic text-2xl sm:text-3xl text-ink">
                Pst. Emeka &amp; Pst. Lilian Egwuchukwu
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/45">
                Senior Pastors, NLWC
              </p>
            </motion.div>

            {/* Next Service Countdown. It mounts only once the admin schedule
                has loaded — after the column's one-time whileInView reveal has
                already run — so it animates itself in. Relying on the parent's
                variants left it stuck in the hidden state (opacity 0). */}
            {(nextService || isLive) && (
              <motion.div
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="mt-12 max-w-xl bg-ink text-white rounded-sm"
              >
                <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-white/10">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
                    {isLive ? "🔴 Now Live" : "Next Up"}
                  </p>
                  <p className="text-sm font-semibold text-white/85 truncate">
                    {isLive ? liveTitle : (nextService?.label ?? "Service")}
                  </p>
                </div>

                {!isLive ? (
                  <div className="grid grid-cols-4 divide-x divide-white/10">
                    {[
                      { value: days, label: "Days" },
                      { value: hours, label: "Hours" },
                      { value: minutes, label: "Mins" },
                      { value: seconds, label: "Secs" },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="flex flex-col items-center justify-center py-4 sm:py-5"
                      >
                        <span
                          suppressHydrationWarning
                          className="font-display font-medium text-4xl sm:text-5xl leading-none tabular-nums lining-nums"
                        >
                          {unit.value.toString().padStart(2, "0")}
                        </span>
                        <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4 px-5 py-5">
                    <div className="flex items-center gap-3">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                      </span>
                      <span className="text-sm font-bold tracking-[0.2em] text-white">
                        LIVE
                      </span>
                    </div>
                    <Link
                      href="/listen-live"
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-white hover:text-ink transition-colors"
                    >
                      <Radio className="w-4 h-4" />
                      Join Live
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>

          {/* Photographs, captioned like a magazine spread */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="lg:col-span-6 lg:order-1 grid grid-cols-6 gap-3 sm:gap-4 content-start pb-12"
          >
            <motion.figure variants={imageVariants} className="col-span-6">
              <div className="relative aspect-16/11 overflow-hidden rounded-sm bg-ink/5">
                <Image
                  src="https://res.cloudinary.com/dj7rh8h6r/image/upload/f_auto,q_auto:eco,w_800/v1774247555/nlwc-ikd-assets/nnjinqr23gen813vyqrn.avif"
                  loader={cloudinaryLoader}
                  alt="NLWC Ikorodu leadership during worship service"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 600px"
                />
              </div>
              <figcaption className="mt-3 flex items-baseline gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                  Our Leadership
                </span>
                <span className="font-display italic text-lg text-ink">
                  Welcome Home
                </span>
              </figcaption>
            </motion.figure>

            <motion.figure variants={imageVariants} className="col-span-3">
              <div className="relative aspect-square overflow-hidden rounded-sm bg-ink/5">
                <Image
                  src="https://res.cloudinary.com/dj7rh8h6r/image/upload/f_auto,q_auto:eco,w_800/v1774247545/nlwc-ikd-assets/yod0s9qidic53wxu5gmt.webp"
                  loader={cloudinaryLoader}
                  alt="Members of NLWC Ikorodu fellowshipping together"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 300px"
                />
              </div>
            </motion.figure>
            <motion.figure
              variants={imageVariants}
              className="col-span-3 translate-y-8 sm:translate-y-12"
            >
              <div className="relative aspect-square overflow-hidden rounded-sm bg-ink/5">
                <Image
                  src="https://res.cloudinary.com/dj7rh8h6r/image/upload/f_auto,q_auto:eco,w_800/v1775202695/community-2_vwupj4.jpg"
                  loader={cloudinaryLoader}
                  alt="Congregation gathered for worship at NLWC Ikorodu"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 300px"
                />
              </div>
            </motion.figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
