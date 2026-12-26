"use client";

import React from "react";
import WayLabel from "@/components/landing/WayLabel";
import { m as motion, Variants } from "framer-motion";
import Image from "next/image";
import { cloudinaryLoader } from "@/lib/cloudinaryLoader";
import { BookOpen, Users, Church, Heart } from "lucide-react";

const textVariants: Variants = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } },
};

const imageVariants: Variants = {
  hidden: { opacity: 0, x: 30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const whatWeStandFor = [
  {
    icon: Church,
    title: "A Mission Church",
    description:
      "Taking the word of righteousness to believers in the body of Christ through outreaches, evangelism, crusades, and church planting.",
  },
  {
    icon: BookOpen,
    title: "Discipleship",
    description:
      "We disciple believers through the Sunday school platform, grounding them in the word of God.",
  },
  {
    icon: Users,
    title: "Teaching & Preaching",
    description:
      "We build believers by the teaching and preaching of the word of righteousness.",
  },
  {
    icon: Heart,
    title: "Strong Families",
    description:
      "We believe families and marriages should be strengthened for the building of healthy local assemblies.",
  },
];

const mission = [
  {
    term: "Mission",
    text: "Taking the word of righteousness to believers in the body of Christ through outreaches.",
  },
  {
    term: "Evangelism & Crusades",
    text: "Reaching the lost and Church Planting.",
  },
  {
    term: "Sunday School",
    text: "Discipling the saints in the word of God.",
  },
  {
    term: "Family Ministry",
    text: "Building strong marriages and family life for a strong local Assembly.",
  },
];

export default function StorySection() {
  return (
    <>
      <section className="bg-paper">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-32">
          <div className="grid lg:grid-cols-12 gap-14 lg:gap-16">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={textVariants}
              className="lg:col-span-7"
            >
              <WayLabel>Who We Are</WayLabel>
              <h2 className="mt-8 font-display font-medium text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] text-ink">
                A New Testament <em className="italic text-primary">Church</em>,{" "}
                <br className="hidden sm:block" />
                Built on <em className="italic text-primary">Truth</em>
              </h2>

              <p className="mt-8 text-lg text-ink/70 leading-relaxed max-w-xl">
                The New and Living Way Church is a New Testament church whose
                doctrine is built upon the truth of the holy scriptures of the
                New Testament Apostles and Prophets. The church is built on the
                tenets of the Word of Righteousness doctrine.
              </p>

              {/* Vision: the church's own words carry the "within the veil"
                  idea the whole design is built on, so it gets the stage. */}
              <figure className="mt-14 relative pl-6 sm:pl-8 border-l-2 border-primary">
                <figcaption className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/45">
                  Our Vision
                </figcaption>
                <blockquote className="mt-4 font-display text-2xl sm:text-3xl leading-snug text-ink">
                  The Lord, by the Spirit through the Lead Pastor, ordained the
                  New and Living Way Church to be a church that can take any
                  believer from any level of growth to experience{" "}
                  <em className="italic text-primary">life within the veil</em>
                  —the fullness of God&apos;s Life in the Most Holy Place.
                </blockquote>
              </figure>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={imageVariants}
              className="lg:col-span-5 lg:pt-4 flex flex-col"
            >
              {/* On desktop the photo stretches to the height of the text
                  column, so neither side leaves a gap. */}
              <figure className="flex-1 flex flex-col">
                <div className="relative h-[360px] sm:h-[560px] lg:h-auto lg:min-h-[480px] lg:flex-1 rounded-sm overflow-hidden bg-ink">
                  <Image
                    src="https://res.cloudinary.com/dj7rh8h6r/image/upload/v1774247540/nlwc-ikd-assets/zq1kz50plmzpptw5rcdn.jpg"
                    loader={cloudinaryLoader}
                    alt="Church Community"
                    fill
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/45">
                  <span>The Family</span>
                  <span>Ikorodu, Lagos</span>
                </figcaption>
              </figure>
            </motion.div>
          </div>

          {/* Mission: its own full-width row under both columns */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={cardVariants}
            className="mt-20 sm:mt-24 pt-10 border-t border-ink/15 grid lg:grid-cols-12 gap-10 lg:gap-16"
          >
            <div className="lg:col-span-3">
              <h3 className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55">
                <span aria-hidden className="h-px w-8 bg-primary" />
                Our Mission
              </h3>
              <p className="mt-5 font-display text-2xl sm:text-3xl leading-snug text-ink">
                This shall be realized through:
              </p>
            </div>
            <ul className="lg:col-span-9 grid sm:grid-cols-2 xl:grid-cols-4 gap-x-8 gap-y-8">
              {mission.map((item) => (
                <li
                  key={item.term}
                  className="sm:border-l sm:border-ink/10 sm:pl-6"
                >
                  <strong className="block font-display font-semibold text-xl text-ink">
                    {item.term}
                  </strong>
                  <span className="mt-2 block text-ink/65 leading-relaxed">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* What We Stand For */}
      <section className="bg-white border-y border-ink/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-28">
          <div className="grid lg:grid-cols-12 gap-8 items-end mb-14">
            <div className="lg:col-span-7">
              <WayLabel>Our Identity</WayLabel>
              <h2 className="mt-6 font-display font-medium text-4xl sm:text-5xl leading-[1.05] tracking-[-0.015em] text-ink">
                What We <em className="italic text-primary">Stand For</em>
              </h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 sm:gap-y-12 lg:gap-x-10">
            {whatWeStandFor.map((item, index) => (
              <motion.div
                key={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={cardVariants}
                transition={{ delay: index * 0.1 }}
                className="group border-t border-ink/15 pb-10 sm:pb-4"
              >
                <span className="block -mt-px h-0.5 w-8 bg-primary transition-all duration-500 group-hover:w-16" />
                <item.icon
                  className="mt-8 w-6 h-6 text-primary"
                  strokeWidth={1.5}
                />
                <h3 className="mt-6 font-display font-semibold text-2xl text-ink">
                  {item.title}
                </h3>
                <p className="mt-3 text-ink/65 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
