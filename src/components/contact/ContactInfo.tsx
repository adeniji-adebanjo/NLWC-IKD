"use client";

import React from "react";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
} from "lucide-react";
import { m as motion } from "framer-motion";
import { useDecodedContact } from "@/components/ObfuscatedContact";

const contactDetails = [
  {
    icon: MapPin,
    title: "Our Location",
    content:
      "15, Alhaji Jimoh Olosugbo Close, Off Kokoro Abu Street, Grammar School Bus Stop, Off Obafemi Awolowo way, Ikorodu.",
  },
  {
    icon: Phone,
    title: "Phone Number",
    content: null,
  },
  {
    icon: Mail,
    title: "Email Address",
    content: null,
  },
];

const socials = [
  { icon: Facebook, href: "https://facebook.com/nlwclife", label: "Facebook" },
  { icon: Twitter, href: "https://x.com/nlwclife", label: "X (Twitter)" },
  {
    icon: Instagram,
    href: "https://www.instagram.com/nlwclife/",
    label: "Instagram",
  },
  {
    icon: Youtube,
    href: "https://www.youtube.com/@nlwclife",
    label: "Youtube",
  },
];

export function SocialConnect() {
  return (
    <div className="relative p-6 xs:p-8 md:p-10 rounded-sm bg-ink text-white">
      <span
        aria-hidden
        className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
      />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-12">
        <div className="max-w-md">
          <h3 className="font-display font-medium text-3xl md:text-4xl mb-3 md:mb-4">
            Connect on Social Media
          </h3>
          <p className="text-sm md:text-base text-white/60 leading-relaxed">
            Follow us for daily inspirations, live updates, and community news
            across all our social platforms.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 sm:gap-3 md:gap-4 justify-start">
          {socials.map((social, index) => (
            <motion.a
              key={index}
              href={social.href}
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.9 }}
              className="w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/20 text-white/80 flex items-center justify-center hover:bg-primary hover:border-primary hover:text-white transition-colors shrink-0"
              aria-label={social.label}
            >
              <social.icon className="w-5 h-5" strokeWidth={1.5} />
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ContactInfo() {
  const phone = useDecodedContact("phone");
  const email = useDecodedContact("email");

  return (
    <div className="flex flex-col border-t border-ink/15">
      {contactDetails.map((item, index) => {
        let displayContent = item.content;
        let href: string | undefined;

        if (item.title === "Phone Number" && phone) {
          displayContent = phone.display;
          href = `tel:${phone.raw}`;
        } else if (item.title === "Email Address" && email) {
          displayContent = email.display;
          href = `mailto:${email.raw}`;
        }

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="group relative flex items-center gap-5 py-5 border-b border-ink/10"
          >
            <div className="relative shrink-0">
              <div className="w-11 h-11 rounded-full border border-ink/10 flex items-center justify-center group-hover:border-primary transition-colors">
                <item.icon className="w-5 h-5 text-primary" strokeWidth={1.5} />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-[10px] font-semibold text-ink/45 uppercase tracking-[0.2em] mb-1">
                {item.title}
              </h3>

              {href ? (
                <a
                  href={href}
                  className={`block font-display text-xl sm:text-2xl text-ink group-hover:text-primary transition-colors ${item.title === "Email Address" ? "break-all" : "wrap-break-word"}`}
                >
                  {displayContent}
                </a>
              ) : (
                <p className="font-display text-xl sm:text-2xl text-ink leading-snug">
                  {displayContent || "Loading..."}
                </p>
              )}
            </div>

            <span
              aria-hidden
              className="absolute bottom-0 left-0 h-px w-0 bg-primary transition-all duration-500 group-hover:w-full"
            />
          </motion.div>
        );
      })}
    </div>
  );
}
