"use client";

import React, { useRef } from "react";
import PageHeader from "@/components/shared/PageHeader";
import { m as motion, Variants } from "framer-motion";
import { Heart, Flame, BookOpen, MessageSquare } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScriptureProvider } from "@/components/providers/ScriptureProvider";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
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

export default function SalvationPage() {
  // Scripture references get the same in-app KJV tooltip as the transcript
  // and manual pages (ScriptureContent), scoped to this page's content.
  const scriptureScopeRef = useRef<HTMLElement>(null);

  return (
    <div>
      <PageHeader
        title="Become Born-Again Today"
        subtitle="Receive Jesus into your heart and begin your eternal journey with God."
        backgroundImage="https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774640624/salvation_lb2tsf.jpg"
      />

      <ScriptureProvider scopeRef={scriptureScopeRef}>
        <div className="bg-paper">
          <section
            ref={scriptureScopeRef}
            className="max-w-4xl mx-auto px-5 sm:px-6 py-16 sm:py-24"
          >
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={containerVariants}
              className="space-y-16"
            >
              {/* Intro */}
              <motion.div
                variants={itemVariants}
                className="text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-full border border-primary/40 flex items-center justify-center mx-auto mb-8">
                  <Heart className="w-7 h-7 text-primary" strokeWidth={1.5} />
                </div>
                <h2 className="font-display font-medium text-5xl md:text-6xl text-ink leading-[1.02] tracking-[-0.015em]">
                  You Can Pray <em className="italic text-primary">Now!</em>
                </h2>
                <p className="pt-2 text-lg text-ink/65 max-w-2xl mx-auto leading-relaxed">
                  God loves you and wants you to have a personal relationship
                  with Him. The following prayer will guide you into that new
                  life in Christ.
                </p>
              </motion.div>

              {/* Prayer of Salvation */}
              <motion.div
                variants={itemVariants}
                className="relative rounded-sm bg-white border border-ink/10 p-7 sm:p-12 overflow-hidden"
              >
                <span
                  aria-hidden
                  className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
                />

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 rounded-full border border-ink/10 flex items-center justify-center shrink-0">
                    <BookOpen
                      className="w-5 h-5 text-primary"
                      strokeWidth={1.5}
                    />
                  </div>
                  <h3 className="font-display font-medium text-3xl sm:text-4xl text-ink">
                    Prayer of Salvation
                  </h3>
                </div>

                <div
                  data-scripture-content="true"
                  className="no-reftagger max-w-none font-display text-xl sm:text-2xl text-ink/80 leading-relaxed space-y-6"
                >
                  <p className="italic text-ink/70 border-l-2 border-primary pl-6">
                    Heavenly Father, I come to you in the name of Jesus. Your
                    Word says, &ldquo;Whosoever shall call upon the name of the
                    Lord shall be saved&rdquo;{" "}
                    <span className="font-sans text-base font-semibold not-italic text-primary">
                      (Acts 2:21)
                    </span>
                    . I am calling on you.
                  </p>

                  <p>
                    I pray and ask Jesus to come into my heart and be Lord over
                    my life according to{" "}
                    <span className="font-sans text-base font-semibold not-italic text-primary">
                      Romans 10:9-10
                    </span>
                    : &ldquo;If thou shalt confess with thy mouth the Lord
                    Jesus, and shalt believe in thine heart that God hath raised
                    him from the dead, thou shalt be saved. For with the heart
                    man believeth unto righteousness; and with the mouth,
                    confession is made unto salvation.&rdquo;
                  </p>

                  <p className="pt-6 border-t border-ink/10 font-medium text-ink text-2xl sm:text-3xl leading-snug">
                    I do that now. I believe in my heart that God raised Him
                    from the dead. I am now reborn! I am a Christian — a child
                    of the Almighty God. I am saved!
                  </p>
                </div>
              </motion.div>

              {/* Prayer for Holy Ghost Baptism */}
              <motion.div
                variants={itemVariants}
                className="relative rounded-sm bg-ink text-white p-7 sm:p-12 overflow-hidden"
              >
                <span
                  aria-hidden
                  className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
                />

                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center shrink-0">
                      <Flame
                        className="w-5 h-5 text-primary"
                        strokeWidth={1.5}
                      />
                    </div>
                    <h3 className="font-display font-medium text-3xl sm:text-4xl leading-tight">
                      Prayer for Baptism of the Holy Ghost
                    </h3>
                  </div>

                  <div
                    data-scripture-content="true"
                    className="no-reftagger space-y-6 font-display text-xl sm:text-2xl text-white/75 leading-relaxed"
                  >
                    <p className="italic text-white/70 border-l-2 border-primary pl-6">
                      You also said in your Word, &ldquo;If ye then, being evil,
                      know how to give good gifts unto your children: HOW MUCH
                      MORE shall your heavenly Father give the Holy Spirit to
                      them that ask him?&rdquo;{" "}
                      <span className="font-sans text-base font-semibold not-italic text-primary">
                        (Luke 11:13)
                      </span>
                    </p>

                    <p>
                      I&apos;m also asking you to fill me with the Holy Spirit.
                      Holy Spirit, rise up within me as I praise God. I fully
                      expect to speak with other tongues as you give me
                      utterance{" "}
                      <span className="font-sans text-base font-semibold not-italic text-primary">
                        (Acts 2:4)
                      </span>
                      .
                    </p>

                    <p className="pt-6 border-t border-white/10 font-medium text-white text-3xl">
                      In Jesus&apos; name. Amen!
                    </p>

                    <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                      Begin to praise God for filling you with the Holy Spirit!
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* What's Next */}
              <motion.div
                variants={itemVariants}
                className="text-center space-y-6"
              >
                <h3 className="font-display font-medium text-4xl text-ink">
                  What&apos;s <em className="italic text-primary">Next?</em>
                </h3>
                <p className="text-lg text-ink/65 max-w-2xl mx-auto leading-relaxed">
                  Congratulations on making the most important decision of your
                  life! We&apos;d love to walk with you on this journey. Connect
                  with us today.
                </p>

                <div className="flex flex-wrap justify-center gap-4 pt-4">
                  <Button
                    asChild
                    size="lg"
                    className="rounded-full px-7 h-12 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink"
                  >
                    <Link href="/contact" className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5" />
                      Contact Us
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="rounded-full px-7 h-12 text-xs font-semibold uppercase tracking-[0.15em] border-ink/15 bg-transparent hover:bg-transparent hover:border-ink"
                  >
                    <Link href="/sermons">Listen to Messages</Link>
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          </section>
        </div>
      </ScriptureProvider>
    </div>
  );
}
