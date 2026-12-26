"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import { SETTINGS_SECTIONS } from "./sections";

/**
 * Settings hub — groups the admin's operational tools (schedule, audit log)
 * under one nav entry with a shared sub-nav. Auth is handled by the parent
 * /admin layout; this only adds the section switcher above each page.
 */
export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isOverview = pathname === "/admin/settings";

  return (
    <div className="min-h-screen">
      <div className="px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6 lg:pt-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <Link
            href="/admin/settings"
            className={`flex items-center gap-2 font-display text-lg transition-colors ${
              isOverview ? "text-gray-900" : "text-gray-500 hover:text-primary"
            }`}
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
          <nav
            aria-label="Settings sections"
            className="overflow-x-auto hide-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0"
          >
            <div className="flex items-center gap-1 border-b border-gray-200 w-max">
              {SETTINGS_SECTIONS.map((section) => {
                const active = pathname.startsWith(section.href);
                return (
                  <Link
                    key={section.slug}
                    href={section.href}
                    className={`-mb-px flex items-center gap-1.5 px-3 sm:px-4 py-2.5 border-b-2 text-[11px] font-semibold uppercase tracking-[0.15em] whitespace-nowrap transition-colors ${
                      active
                        ? "border-primary text-primary"
                        : "border-transparent text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    <section.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    {section.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
      {children}
    </div>
  );
}
