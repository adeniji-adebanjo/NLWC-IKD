"use client";

import Link from "next/link";
import { m as motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Home, Search, ArrowLeft } from "lucide-react";

export default function NotFoundContent() {
  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center px-5 py-24 overflow-hidden bg-paper">
      {/* A single thread of the way, dropping in from the top */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-28 w-px -translate-x-1/2 bg-primary/60"
      />

      <div className="relative z-10 flex flex-col items-center max-w-2xl text-center">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55"
        >
          <span className="h-px w-8 bg-primary" />
          Page Not Found
          <span className="h-px w-8 bg-primary" />
        </motion.div>

        {/* Big 404 Text */}
        <motion.h1
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-display text-[9rem] md:text-[13rem] leading-[0.85] text-ink lining-nums tabular-nums"
        >
          4<em className="italic text-primary">0</em>4
        </motion.h1>

        {/* Informative Text */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 space-y-4 px-2"
        >
          <h2 className="font-display text-3xl md:text-4xl text-ink">
            Oops! This path doesn&apos;t{" "}
            <em className="italic text-primary">exist</em>.
          </h2>
          <p className="text-base leading-relaxed text-ink/65 max-w-md mx-auto">
            It seems you&apos;ve wandered into a quiet corner of the church. The
            page you&apos;re looking for might have moved or is still being
            prepared.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-10 flex flex-col sm:flex-row gap-3"
        >
          <Button
            asChild
            size="lg"
            className="h-12 rounded-full bg-primary px-7 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-none hover:bg-ink transition-colors"
          >
            <Link href="/" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              Return Home
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 rounded-full border border-ink/20 bg-transparent px-7 text-xs font-semibold uppercase tracking-[0.15em] text-ink shadow-none hover:border-primary hover:bg-transparent hover:text-primary transition-colors"
          >
            <Link href="/sermons" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Search Sermons
            </Link>
          </Button>
        </motion.div>

        {/* Go Back Link */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          onClick={() => window.history.back()}
          className="mt-10 flex items-center gap-2 border-t border-dashed border-ink/20 pt-6 font-display text-base italic text-ink/55 hover:text-primary transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Go back to previous page
        </motion.button>
      </div>
    </div>
  );
}
