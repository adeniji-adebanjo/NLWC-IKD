"use client";

import React from "react";
import Image from "next/image";
import { cloudinaryImageProps } from "@/lib/cloudinaryLoader";
import Link from "next/link";
import { m as motion } from "framer-motion";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  showBreadcrumbs?: boolean;
}

// Map paths to readable names
const PATH_NAMES: Record<string, string> = {
  about: "About Us",
  contact: "Contact Us",
  devotionals: "Daily Devotionals",
  fellowship: "House Fellowship",
  gallery: "Church Gallery",
  live: "Video Broadcast",
  "listen-live": "Audio Broadcast",
  media: "Media Resources",
  salvation: "Prayer of Salvation",
  testimonies: "Testimonies",
};

export default function PageHeader({
  title,
  subtitle,
  backgroundImage = "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=2073&auto=format&fit=crop",
  showBreadcrumbs = true,
}: PageHeaderProps) {
  const pathname = usePathname();

  // Generate breadcrumbs from pathname
  const generateBreadcrumbs = () => {
    const paths = pathname.split("/").filter(Boolean);

    return paths.map((path, index) => {
      const href = "/" + paths.slice(0, index + 1).join("/");
      const name =
        PATH_NAMES[path] || path.charAt(0).toUpperCase() + path.slice(1);
      const isLast = index === paths.length - 1;

      return { name, href, isLast };
    });
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <section className="relative h-[340px] md:h-[480px] flex items-end overflow-hidden bg-ink text-white">
      {/* Background Image */}
      <motion.div
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute inset-0"
      >
        <Image
          src={backgroundImage}
          {...cloudinaryImageProps(backgroundImage)}
          alt={title}
          fill
          className="object-cover"
          priority
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1200px"
        />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-ink via-ink/70 to-transparent" />
      </motion.div>

      {/* The way: a line drawn down the left edge of the content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 max-w-7xl mx-auto px-5 sm:px-6"
      >
        <div className="way-draw h-full w-px bg-linear-to-b from-primary/0 via-primary to-primary/0" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 pb-10 md:pb-14">
        <div className="pl-6 sm:pl-10 md:pl-14">
          {/* Breadcrumbs */}
          {showBreadcrumbs && breadcrumbs.length > 0 && (
            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-wrap items-center gap-1.5 md:gap-2 mb-4 md:mb-6 text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.25em]"
              aria-label="Breadcrumb"
            >
              <Link
                href="/"
                className="flex items-center gap-1.5 text-white/55 hover:text-white transition-colors"
              >
                <Home className="w-3 h-3" />
                <span>Home</span>
              </Link>

              {breadcrumbs.map((crumb) => (
                <React.Fragment key={crumb.href}>
                  <ChevronRight className="w-3 h-3 text-white/30" />
                  {crumb.isLast ? (
                    <span className="text-primary">{crumb.name}</span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="text-white/55 hover:text-white transition-colors"
                    >
                      {crumb.name}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </motion.nav>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="font-display font-medium text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-[-0.02em] max-w-5xl"
          >
            {title}
          </motion.h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-4 md:mt-6 text-base md:text-lg text-white/70 max-w-2xl leading-relaxed"
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      </div>
    </section>
  );
}
