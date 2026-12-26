"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Menu,
  Heart,
  Youtube,
  Facebook,
  Instagram,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDecodedContact } from "@/components/ObfuscatedContact";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import BibleSearch from "@/components/BibleSearch";

interface NavLink {
  label: string;
  href: string;
  isExternal?: boolean;
}

interface NavItem {
  label: string;
  href?: string;
  children?: NavLink[];
}

const NAVIGATION_DATA: NavItem[] = [
  { label: "About Us", href: "/about" },
  {
    label: "Live Streaming",
    children: [
      {
        label: "Audio Broadcast",
        href: "/listen-live",
      },
      {
        label: "Video Broadcast",
        href: "/live",
      },
    ],
  },
  {
    label: "Media",
    children: [
      {
        label: "Audio Messages",
        href: "/sermons",
      },
      {
        label: "Video Messages",
        href: "/video-messages",
      },
      {
        label: "Church Gallery",
        href: "/gallery",
      },
    ],
  },
  {
    label: "Spiritual Resources",
    children: [
      {
        label: "Daily Devotionals",
        href: "/devotionals",
      },
      {
        label: "Sunday School Manual",
        href: "/manuals",
      },
      {
        label: "Message Transcripts",
        href: "/transcripts",
      },
    ],
  },
  {
    label: "Connect",
    children: [
      {
        label: "House Fellowship",
        href: "/fellowship",
      },
      {
        label: "Testimonies",
        href: "/testimonies",
      },
      {
        label: "Blog",
        href: "https://nlwc.church/blog/",
        isExternal: true,
      },
    ],
  },
  { label: "Contact Us", href: "/contact" },
];

const SOCIAL_LINKS = [
  { icon: Facebook, href: "https://facebook.com/nlwclife", label: "Facebook" },
  {
    icon: Instagram,
    href: "https://www.instagram.com/nlwclife/",
    label: "Instagram",
  },
  {
    icon: Youtube,
    href: "https://www.youtube.com/@nlwclife",
    label: "YouTube",
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const phone = useDecodedContact("phone");
  const email = useDecodedContact("email");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Hide Navbar on admin and offline routes
  if (pathname?.startsWith("/admin") || pathname === "/offline") return null;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        isScrolled
          ? "bg-paper/90 backdrop-blur-xl py-3 border-b border-ink/10"
          : "bg-paper/70 backdrop-blur-md py-3 border-b border-transparent",
      )}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="relative z-10 transition-opacity hover:opacity-80"
          >
            <Image
              src="/logo-512x512-transparent.png"
              alt="NLWC Logo"
              width={110}
              height={44}
              className="h-auto w-auto transition-all duration-500 brightness-100"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden xl:flex items-center gap-1">
            {NAVIGATION_DATA.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setActiveDropdown(item.label)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                {item.href ? (
                  <Link
                    href={item.href}
                    className={cn(
                      "relative px-3.5 py-2 text-[13px] font-medium tracking-wide transition-colors group",
                      isScrolled
                        ? pathname === item.href
                          ? "text-ink"
                          : "text-ink/65 hover:text-primary"
                        : pathname === item.href
                          ? "text-ink"
                          : "text-ink/75 hover:text-primary",
                    )}
                  >
                    {item.label}
                    {pathname === item.href && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute left-3.5 right-3.5 -bottom-0.5 h-0.5 bg-primary"
                        transition={{
                          type: "spring",
                          bounce: 0.3,
                          duration: 0.6,
                        }}
                      />
                    )}
                  </Link>
                ) : (
                  <div className="relative">
                    <button
                      aria-haspopup="menu"
                      aria-expanded={
                        activeDropdown === item.label ? "true" : "false"
                      }
                      suppressHydrationWarning
                      className={cn(
                        "flex items-center gap-1 px-3.5 py-2 text-[13px] font-medium tracking-wide transition-colors",
                        isScrolled
                          ? activeDropdown === item.label
                            ? "text-primary"
                            : "text-ink/65 hover:text-primary"
                          : activeDropdown === item.label
                            ? "text-primary"
                            : "text-ink/75 hover:text-primary",
                      )}
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          "w-3.5 h-3.5 opacity-60 transition-transform duration-300",
                          activeDropdown === item.label && "rotate-180",
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {activeDropdown === item.label && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="absolute top-full left-0 pt-2 z-50"
                        >
                          <div className="relative w-64 bg-white rounded-sm shadow-xl shadow-ink/5 border border-ink/10 py-2 overflow-hidden">
                            <span
                              aria-hidden
                              className="absolute left-0 top-0 h-0.5 w-12 bg-primary"
                            />
                            {item.children?.map((child) => (
                              <Link
                                key={child.label}
                                href={child.href}
                                target={child.isExternal ? "_blank" : undefined}
                                rel={
                                  child.isExternal
                                    ? "noopener noreferrer"
                                    : undefined
                                }
                                className={cn(
                                  "block px-5 py-2.5 font-display text-lg transition-colors hover:bg-paper hover:text-primary",
                                  pathname === child.href
                                    ? "italic text-primary"
                                    : "text-ink",
                                )}
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {/* CTA Button */}
            <Link
              href="/give"
              className={cn(
                "hidden sm:flex items-center gap-2 h-10 px-5 rounded-full text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors active:scale-95",
                isScrolled
                  ? "bg-primary text-white hover:bg-ink"
                  : "bg-primary text-white hover:bg-ink",
              )}
            >
              <Heart className="w-3.5 h-3.5" />
              Give Now
            </Link>

            {/* Mobile Menu Trigger */}
            <div className="xl:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <button
                    aria-label="Open menu"
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border transition-colors active:scale-90",
                      isScrolled
                        ? "border-ink/15 text-ink hover:border-primary hover:text-primary"
                        : "border-ink/15 text-ink hover:border-primary hover:text-primary",
                    )}
                  >
                    <Menu className="w-5 h-5" />
                  </button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="w-full sm:w-[420px] p-0 border-none bg-paper flex flex-col"
                >
                  <SheetHeader className="p-6 border-b border-ink/10">
                    <div className="flex items-center justify-between">
                      <SheetTitle>
                        <Link href="/">
                          <Image
                            src="/logo-512x512-transparent.png"
                            alt="NLWC Logo"
                            width={100}
                            height={40}
                            className="h-auto w-auto"
                          />
                        </Link>
                      </SheetTitle>
                    </div>
                  </SheetHeader>

                  <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                    <Accordion
                      type="single"
                      collapsible
                      className="w-full border-t border-ink/10"
                    >
                      {NAVIGATION_DATA.map((item, idx) => (
                        <motion.div
                          key={item.label}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                        >
                          {item.href ? (
                            <Link
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                "flex w-full py-4 font-display text-3xl border-b border-ink/10 transition-colors",
                                pathname === item.href
                                  ? "italic text-primary"
                                  : "text-ink hover:text-primary",
                              )}
                            >
                              {item.label}
                            </Link>
                          ) : (
                            <AccordionItem
                              value={`item-${idx}`}
                              className="border-b border-ink/10"
                            >
                              <AccordionTrigger className="font-display text-3xl font-normal text-ink py-4 hover:no-underline hover:text-primary data-[state=open]:italic data-[state=open]:text-primary">
                                {item.label}
                              </AccordionTrigger>
                              <AccordionContent className="pb-4">
                                <div className="grid gap-0.5 ml-1 border-l border-primary/40 pl-5">
                                  {item.children?.map((child) => (
                                    <Link
                                      key={child.label}
                                      href={child.href}
                                      onClick={() => setMobileOpen(false)}
                                      className={cn(
                                        "block py-2 text-base font-medium transition-colors",
                                        pathname === child.href
                                          ? "text-primary"
                                          : "text-ink/65 hover:text-primary",
                                      )}
                                    >
                                      {child.label}
                                    </Link>
                                  ))}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          )}
                        </motion.div>
                      ))}
                    </Accordion>

                    <div className="mt-10 space-y-4">
                      <div className="p-6 rounded-sm bg-ink text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-5 opacity-30">
                          <Heart
                            className="w-8 h-8 text-primary"
                            strokeWidth={1.25}
                          />
                        </div>
                        <h4 className="font-display text-2xl text-white mb-2">
                          Support Our Mission
                        </h4>
                        <p className="font-display text-base italic text-white/65 mb-5">
                          Honour the Lord with your substance and firstfruits.
                        </p>
                        <Link
                          href="/give"
                          onClick={() => setMobileOpen(false)}
                          className="inline-flex items-center h-11 px-6 rounded-full bg-primary text-white text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-white hover:text-ink transition-colors active:scale-95"
                        >
                          Give Now
                        </Link>
                      </div>

                      <div className="p-6 rounded-sm bg-white border border-ink/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-5 opacity-40">
                          <MapPin
                            className="w-8 h-8 text-primary"
                            strokeWidth={1.25}
                          />
                        </div>
                        <h4 className="font-display text-2xl text-ink mb-2">
                          Visit Us This Sunday
                        </h4>
                        <p className="text-sm text-ink/60 mb-5 tabular-nums">
                          8:00 AM @ Church Auditorium, Ikorodu
                        </p>
                        <Link
                          href="/contact"
                          onClick={() => setMobileOpen(false)}
                          className="inline-flex items-center h-11 px-6 rounded-full border border-ink/20 text-ink text-[11px] font-semibold uppercase tracking-[0.15em] hover:border-primary hover:text-primary transition-colors active:scale-95"
                        >
                          Get Directions
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-6">
                        <a
                          href={phone ? `tel:${phone.raw}` : "#"}
                          className="flex items-center gap-3 p-3.5 rounded-sm bg-white border border-ink/10 hover:border-primary transition-colors"
                        >
                          <div className="w-9 h-9 rounded-full border border-ink/15 flex items-center justify-center text-primary">
                            <Phone className="w-4 h-4" />
                          </div>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-ink">
                            Call Us
                          </span>
                        </a>
                        <a
                          href={email ? `mailto:${email.raw}` : "#"}
                          className="flex items-center gap-3 p-3.5 rounded-sm bg-white border border-ink/10 hover:border-primary transition-colors"
                        >
                          <div className="w-9 h-9 rounded-full border border-ink/15 flex items-center justify-center text-primary">
                            <Mail className="w-4 h-4" />
                          </div>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-ink">
                            Email
                          </span>
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 border-t border-dashed border-ink/15 bg-paper">
                    <div className="flex items-center justify-center gap-3">
                      {SOCIAL_LINKS.map((social) => (
                        <a
                          key={social.label}
                          aria-label={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-11 h-11 rounded-full border border-ink/15 flex items-center justify-center text-ink/70 hover:border-primary hover:text-primary transition-colors active:scale-90"
                        >
                          <social.icon className="w-4 h-4" />
                        </a>
                      ))}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Scripture Search (appended last; self-contained overlay) */}
            <BibleSearch />
          </div>
        </div>
      </nav>
    </header>
  );
}
