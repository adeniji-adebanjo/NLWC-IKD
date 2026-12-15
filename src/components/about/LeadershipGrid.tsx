"use client";

import React from "react";
import WayLabel from "@/components/landing/WayLabel";
import { team } from "@/data/team";
import { m as motion, Variants } from "framer-motion";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function LeadershipGrid() {
  const groups = [
    {
      heading: "Meet Our Lead Pastors",
      members: team.filter((member) => member.role.includes("Lead Pastor")),
      reversed: false,
    },
    {
      heading: "Meet Our Resident Pastors",
      members: team.filter((member) => member.role.includes("Resident Pastor")),
      reversed: true,
    },
  ];

  return (
    <section className="bg-paper">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-20 sm:py-32">
        <div className="grid lg:grid-cols-12 gap-8 items-end mb-16 sm:mb-24">
          <div className="lg:col-span-7">
            <WayLabel>Our Leadership</WayLabel>
            <h2 className="mt-6 font-display font-medium text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] text-ink">
              Meet Our <em className="italic text-primary">Pastors</em>
            </h2>
          </div>
          <p className="lg:col-span-5 text-lg text-ink/65 leading-relaxed">
            Dedicated leaders committed to serving our community and helping you
            grow in your spiritual journey.
          </p>
        </div>

        <div className="space-y-24 sm:space-y-32">
          {groups.map((group) =>
            group.members.map((member) => (
              <motion.article
                key={member.id}
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center"
              >
                {/* Portrait */}
                <figure
                  className={`lg:col-span-6 ${group.reversed ? "lg:order-2" : ""}`}
                >
                  <div className="relative bg-white rounded-sm overflow-hidden border border-ink/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-auto max-h-[600px] object-contain"
                    />
                  </div>
                </figure>

                {/* Letter */}
                <div
                  className={`lg:col-span-6 ${group.reversed ? "lg:order-1" : ""}`}
                >
                  <h3 className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                    <span aria-hidden className="h-px w-8 bg-primary" />
                    {group.heading}
                  </h3>
                  <div className="mt-8 space-y-4 text-lg text-ink/70 leading-relaxed">
                    {member.bio.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className={
                          idx === 0
                            ? "font-display text-2xl sm:text-3xl leading-snug text-ink"
                            : undefined
                        }
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  <div className="mt-10 pt-6 border-t border-ink/10">
                    <h4 className="font-display italic text-2xl sm:text-3xl text-ink">
                      {member.name}
                    </h4>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/45">
                      {member.role}
                    </p>
                  </div>
                </div>
              </motion.article>
            )),
          )}
        </div>
      </div>
    </section>
  );
}
