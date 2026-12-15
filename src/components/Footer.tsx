"use client";

import Link from "next/link";
import {
  Youtube,
  Facebook,
  Instagram,
  Twitter,
  MessageCircle,
  Mail,
  Phone,
  ArrowUpRight,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { usePathname } from "next/navigation";
import ObfuscatedContact from "@/components/ObfuscatedContact";

// Social media links - update these with actual URLs
const SOCIAL_LINKS = {
  youtube: "https://www.youtube.com/@nlwclife",
  facebook: "https://facebook.com/nlwclife",
  instagram: "https://www.instagram.com/nlwclife/",
  twitter: "https://x.com/nlwclife",
  whatsapp: "https://wa.me/2348137436770",
};

const QUICK_LINKS = [
  { label: "About", href: "/about" },
  { label: "Audio Messages", href: "/sermons" },
  { label: "Listen Live", href: "/listen-live" },
  { label: "Watch Live", href: "/live" },
  { label: "Church Gallery", href: "/gallery" },
];

const RESOURCES_LINKS = [
  { label: "Daily Devotionals", href: "/devotionals" },
  { label: "Sunday School Manuals", href: "/manuals" },
  { label: "Message Transcripts", href: "/transcripts" },
  { label: "Become Born-Again", href: "/salvation" },
  { label: "Take Quiz", href: "/sermons/quiz" },
];

const CONNECT_LINKS = [
  { label: "House Fellowships", href: "/fellowship" },
  { label: "Testimonies", href: "/testimonies" },
  { label: "Blog", href: "https://nlwc.church/blog/", external: true },
  { label: "Contact Us", href: "/contact" },
  { label: "Give", href: "/give" },
];

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Hide Footer on admin and offline routes
  if (pathname?.startsWith("/admin") || pathname === "/offline") return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message);
        setEmail("");
      } else {
        toast.error(data.error || "Failed to subscribe");
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  const year = new Date().getFullYear();

  const socials = [
    { href: SOCIAL_LINKS.youtube, label: "YouTube", icon: Youtube },
    { href: SOCIAL_LINKS.facebook, label: "Facebook", icon: Facebook },
    { href: SOCIAL_LINKS.instagram, label: "Instagram", icon: Instagram },
    { href: SOCIAL_LINKS.twitter, label: "Twitter", icon: Twitter },
    { href: SOCIAL_LINKS.whatsapp, label: "WhatsApp", icon: MessageCircle },
  ];

  const columns = [
    { title: "Quick Links", links: QUICK_LINKS, hideOnMobile: true },
    { title: "Resources", links: RESOURCES_LINKS, hideOnMobile: false },
    { title: "Connect", links: CONNECT_LINKS, hideOnMobile: false },
  ];

  return (
    <footer className="w-full bg-ink text-white">
      {/* Hairline with the short orange "way" segment */}
      <div className="max-w-7xl mx-auto px-5 sm:px-6">
        <div className="h-px bg-white/10">
          <span aria-hidden className="block h-px w-24 bg-primary" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-6 pt-16 pb-14 sm:pt-20 grid lg:grid-cols-12 gap-x-12 gap-y-14">
        {/* Identity */}
        <div className="lg:col-span-4">
          <Link href="/" className="inline-block">
            <Image
              src="/logo-200-x-80.png"
              alt="NLWC logo"
              width={200}
              height={80}
              style={{ width: "auto", height: "auto" }}
            />
          </Link>
          <p className="mt-6 text-sm text-white/60 leading-relaxed max-w-sm">
            The New and Living Way Church (NLWC) is an amiable community of
            believers who are focused on inheriting the promise of Eternal Life
            in its fullness. Day after day we are learning to walk by the Spirit
            as we grow in the faith of the precious Son of God.
          </p>
          <p className="mt-8 font-display italic text-xl text-white/85 max-w-sm leading-snug">
            &ldquo;By a new and living way, which he hath consecrated for
            us&hellip;&rdquo;
          </p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">
            Hebrews 10:20
          </p>
        </div>

        {/* Link columns */}
        <nav
          aria-label="Footer"
          className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-10"
        >
          {columns.map((col) => (
            <div
              key={col.title}
              className={col.hideOnMobile ? "hidden sm:block" : undefined}
            >
              <h3 className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/45">
                <span aria-hidden className="h-px w-5 bg-primary" />
                {col.title}
              </h3>
              <ul className="mt-6 space-y-3">
                {col.links.map((link) => {
                  const external = "external" in link && link.external === true;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        {...(external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className="group inline-flex items-center gap-1.5 text-sm text-white/75 hover:text-primary transition-colors"
                      >
                        <span className="transition-transform duration-300 group-hover:translate-x-1">
                          {link.label}
                        </span>
                        {external && (
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Follow & contact */}
        <div className="lg:col-span-3">
          <h3 className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/45">
            <span aria-hidden className="h-px w-5 bg-primary" />
            Follow Us
          </h3>
          <p className="mt-6 text-sm text-white/60">
            Don&apos;t miss our future updates. Follow us today!
          </p>

          {/* <form onSubmit={handleSubscribe} className="space-y-3 mb-6">
            <div className="relative">
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-12 pl-4 pr-16 rounded-full bg-gray-700 border border-gray-600 text-white placeholder:text-gray-400 focus:outline-none focus:border-primary transition-colors text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-1 top-1 h-10 px-4 rounded-full bg-primary text-white font-bold text-xs hover:bg-opacity-90 transition-all disabled:opacity-50"
              >
                {loading ? "..." : "JOIN"}
              </button>
            </div>
          </form> */}

          <div className="mt-5 flex items-center gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-white/75 hover:bg-primary hover:border-primary hover:text-white transition-colors"
                aria-label={s.label}
              >
                <s.icon size={16} strokeWidth={1.75} />
              </a>
            ))}
          </div>

          <ul className="mt-8 space-y-3 text-sm text-white/75">
            <li className="flex items-center gap-3">
              <Mail
                className="w-4 h-4 text-primary shrink-0"
                strokeWidth={1.5}
              />
              <ObfuscatedContact
                type="email"
                className="hover:text-primary transition-colors break-all"
              />
            </li>
            <li className="flex items-center gap-3">
              <Phone
                className="w-4 h-4 text-primary shrink-0"
                strokeWidth={1.5}
              />
              <ObfuscatedContact
                type="phone"
                className="hover:text-primary transition-colors"
              />
            </li>
          </ul>
        </div>
      </div>

      {/* All rights reserved section */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
          <div>© {year} NLWC Ikorodu. All rights Reserved.</div>
          <div className="flex items-center gap-6">
            <Link
              href="/about"
              className="hover:text-primary transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/contact"
              className="hover:text-primary transition-colors"
            >
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
