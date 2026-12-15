"use client";

import React from "react";
import PageHeader from "@/components/shared/PageHeader";
import SectionContainer from "@/components/shared/SectionContainer";
import { useFellowshipCenters } from "@/hooks/useFellowshipCenters";
import { m as motion } from "framer-motion";
import {
  MapPin,
  MessageCircle,
  Home,
  ExternalLink,
  User,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function FellowshipPage() {
  // Admin-managed list (Firestore via /api/fellowship); the static centers
  // render immediately as placeholder until it arrives.
  const { centers } = useFellowshipCenters();

  return (
    <div>
      <PageHeader
        title="House Fellowship"
        subtitle="Connect with a family of believers near you. Our house fellowship centers are places of deep fellowship, prayer, and spiritual growth."
        backgroundImage="https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=2070&auto=format&fit=crop"
      />

      <SectionContainer className="bg-paper">
        <div className="grid lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-20">
          <div className="lg:col-span-7">
            <h4 className="flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-ink/55">
              <span aria-hidden className="h-px w-8 bg-primary" />
              Find a Center
            </h4>
            <h2 className="mt-6 font-display font-medium text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.02] tracking-[-0.015em]">
              Fellowship Centers{" "}
              <em className="italic text-primary">Near You</em>
            </h2>
          </div>
          <p className="lg:col-span-5 text-lg text-ink/65 leading-relaxed">
            Our centers are spread across Ikorodu to ensure that every member of
            the congregation has a close-knit community where they can
            fellowship and grow spiritually together
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
          {centers.map((center, index) => (
            <motion.div
              key={center.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="relative h-full rounded-sm border border-ink/10 bg-white shadow-none hover:border-ink/30 transition-colors duration-300 overflow-hidden group">
                <span
                  aria-hidden
                  className="absolute top-0 left-0 h-0.5 w-12 bg-primary transition-all duration-500 group-hover:w-full"
                />
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-11 h-11 rounded-full border border-ink/10 flex items-center justify-center shrink-0">
                      <Home
                        className="w-5 h-5 text-primary"
                        strokeWidth={1.5}
                      />
                    </div>
                    <CardTitle className="font-display font-medium text-3xl text-ink group-hover:text-primary transition-colors">
                      {center.name}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6 pt-5 border-t border-ink/10">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <MapPin
                          className="w-4 h-4 text-primary mt-1 shrink-0"
                          strokeWidth={1.5}
                        />
                        <div>
                          <p className="text-[10px] font-semibold text-ink/45 uppercase tracking-[0.2em]">
                            Address
                          </p>
                          <p className="mt-1 text-ink/80 leading-snug">
                            {center.address}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <User
                          className="w-4 h-4 text-primary mt-1 shrink-0"
                          strokeWidth={1.5}
                        />
                        <div>
                          <p className="text-[10px] font-semibold text-ink/45 uppercase tracking-[0.2em]">
                            Coordinator
                          </p>
                          <p className="mt-1 text-ink/80 leading-snug">
                            {center.coordinator}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <Clock
                          className="w-4 h-4 text-primary mt-1 shrink-0"
                          strokeWidth={1.5}
                        />
                        <div>
                          <p className="text-[10px] font-semibold text-ink/45 uppercase tracking-[0.2em]">
                            Meeting Time
                          </p>
                          <p className="mt-1 text-ink/80 leading-snug">
                            {center.meetingTime}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row gap-2 pt-5 border-t border-dashed border-ink/15">
                    <Link
                      href={center.mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-11 rounded-full border border-ink/15 text-ink text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] hover:border-ink transition-colors flex items-center justify-center gap-1.5 px-2"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Get Directions
                    </Link>
                    <Link
                      href={center.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-11 rounded-full bg-primary text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] hover:bg-ink transition-colors flex items-center justify-center gap-1.5 px-2"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Contact Coordinator
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </SectionContainer>

      {/* Join Section */}
      <SectionContainer className="bg-ink text-white">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="font-display font-medium text-4xl sm:text-5xl leading-[1.05]">
            Couldn&apos;t find a center{" "}
            <em className="italic text-primary">nearby</em>?
          </h2>
          <p className="text-lg sm:text-xl text-white/65 leading-relaxed">
            We are continually exploring new locations for our House Fellowship
            centers. If you cannot find one close to you, please contact us and
            share your location so we can consider starting one in your area.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="https://wa.me/2347066644051"
              className="h-12 px-8 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-[0.15em] hover:bg-white hover:text-ink transition-colors flex items-center gap-2"
            >
              Contact General Coordinator
            </Link>
            {/* <a
              href="https://nlwc.church/fellowship-guidelines"
              target="_blank"
              rel="noopener noreferrer"
              className="h-14 px-10 rounded-full border border-gray-200 bg-white font-bold hover:bg-primary/5 transition-all flex items-center gap-2"
            >
              <FileText className="w-5 h-5" />
              Center Guidelines
            </a> */}
          </div>
        </div>
      </SectionContainer>
    </div>
  );
}
