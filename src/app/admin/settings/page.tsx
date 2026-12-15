"use client";

import React from "react";
import Link from "next/link";
import { m as motion } from "framer-motion";
import { ArrowRight, Settings } from "lucide-react";
import { SETTINGS_SECTIONS } from "./sections";

export default function SettingsOverviewPage() {
  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-200">
        <div className="w-11 h-11 rounded-full border border-gray-300 flex items-center justify-center">
          <Settings className="w-5 h-5 text-primary" strokeWidth={1.75} />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-gray-900">
            Settings
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Operational tools for the admin: the live schedule and the change
            history
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {SETTINGS_SECTIONS.map((section, i) => (
          <motion.div
            key={section.slug}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link
              href={section.href}
              className="group relative flex items-start gap-4 p-6 rounded-sm bg-white border border-gray-200 hover:border-primary/40 transition-colors h-full"
            >
              <div className="w-11 h-11 rounded-full border border-gray-200 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-colors">
                <section.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl text-gray-900 flex items-center gap-2">
                  {section.label}
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {section.description}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
