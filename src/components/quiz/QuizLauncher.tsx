"use client";

import React, { useState, useEffect } from "react";
import { m as motion } from "framer-motion";
import {
  Brain,
  BookOpen,
  GraduationCap,
  Church,
  Sparkles,
  ArrowRight,
  Loader2,
  Flame,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QuizCategory } from "@/types/quiz";

interface QuizLauncherProps {
  onStart: (category: QuizCategory | null) => void;
  loading?: boolean;
  username?: string;
}

// Icon mapping for known categories
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "Sunday Message": <Church className="w-5 h-5" />,
  "Sunday School": <GraduationCap className="w-5 h-5" />,
  "Bible Study": <BookOpen className="w-5 h-5" />,
  "Special Meeting": <Brain className="w-5 h-5" />,
  "Season of the Spirit": <Flame className="w-5 h-5" />,
};

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Sunday Message": "Test your knowledge of Sunday sermons",
  "Sunday School": "Recall Sunday School lessons",
  "Bible Study": "Weekly Bible study teachings",
  "Special Meeting": "Conferences & special meetings",
  "Season of the Spirit": "Review messages from annual SOTS meetings",
};

export default function QuizLauncher({
  onStart,
  loading,
  username,
}: QuizLauncherProps) {
  const [selected, setSelected] = useState<QuizCategory | null>(null);
  const [categoryList, setCategoryList] = useState<
    {
      value: QuizCategory | null;
      label: string;
      icon: React.ReactNode;
      description: string;
    }[]
  >([
    {
      value: null,
      label: "All Categories",
      icon: <Sparkles className="w-5 h-5" />,
      description: "Random mix of all topics",
    },
    {
      value: "Sunday Message",
      label: "Sunday Message",
      icon: CATEGORY_ICONS["Sunday Message"],
      description: CATEGORY_DESCRIPTIONS["Sunday Message"],
    },
    {
      value: "Sunday School",
      label: "Sunday School",
      icon: CATEGORY_ICONS["Sunday School"],
      description: CATEGORY_DESCRIPTIONS["Sunday School"],
    },
    {
      value: "Bible Study",
      label: "Bible Study",
      icon: CATEGORY_ICONS["Bible Study"],
      description: CATEGORY_DESCRIPTIONS["Bible Study"],
    },
    {
      value: "Special Meeting",
      label: "Special Meeting",
      icon: CATEGORY_ICONS["Special Meeting"],
      description: CATEGORY_DESCRIPTIONS["Special Meeting"],
    },
    {
      value: "Season of the Spirit",
      label: "Season of the Spirit",
      icon: CATEGORY_ICONS["Season of the Spirit"],
      description: CATEGORY_DESCRIPTIONS["Season of the Spirit"],
    },
  ]);

  // Fetch dynamic categories from DB
  useEffect(() => {
    fetch("/api/quiz/admin/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { name: string }[] | null) => {
        if (!data || !Array.isArray(data) || data.length === 0) return;
        const items: typeof categoryList = [
          {
            value: null,
            label: "All Categories",
            icon: <Sparkles className="w-5 h-5" />,
            description: "Random mix of all topics",
          },
          ...data.map((c) => ({
            value: c.name as QuizCategory,
            label: c.name,
            icon: CATEGORY_ICONS[c.name] || <Tag className="w-5 h-5" />,
            description:
              CATEGORY_DESCRIPTIONS[c.name] || `Questions from ${c.name}`,
          })),
        ];
        setCategoryList(items);
      })
      .catch(() => {});
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="relative bg-white rounded-sm border border-ink/10 p-6 sm:p-10">
        <span
          aria-hidden
          className="absolute top-0 left-0 h-0.5 w-24 bg-primary"
        />
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full border border-ink/10 flex items-center justify-center mx-auto mb-5">
            <Brain className="w-6 h-6 text-primary" strokeWidth={1.5} />
          </div>
          <h2 className="font-display font-medium text-3xl sm:text-4xl text-ink mb-2">
            Church Knowledge Quiz
          </h2>
          {username && (
            <p className="font-display italic text-xl text-primary mb-1">
              Welcome, {username}
            </p>
          )}
          <p className="text-sm text-ink/55">
            Test what you&rsquo;ve learned from services and messages
          </p>
        </div>

        {/* Category Selection */}
        <div className="mb-8">
          <label className="flex items-center gap-3 text-[11px] font-semibold text-ink/55 uppercase tracking-[0.25em] mb-4">
            <span aria-hidden className="h-px w-8 bg-primary" />
            Choose Category
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 border-t border-ink/10">
            {categoryList.map((cat) => {
              const isSelected =
                selected === cat.value ||
                (selected === null && cat.value === null);
              return (
                <button
                  key={cat.label}
                  onClick={() => setSelected(cat.value)}
                  className={`group relative flex items-start gap-3 py-4 pl-4 pr-2 border-b border-ink/10 text-left transition-colors cursor-pointer ${
                    isSelected ? "bg-paper" : "hover:bg-paper/60"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute left-0 top-3 bottom-3 w-0.5 transition-colors ${isSelected ? "bg-primary" : "bg-transparent"}`}
                  />
                  <span
                    className={`mt-0.5 ${isSelected ? "text-primary" : "text-ink/35 group-hover:text-ink/60"}`}
                  >
                    {cat.icon}
                  </span>
                  <div>
                    <p
                      className={`font-display text-xl leading-tight ${isSelected ? "italic text-primary" : "text-ink"}`}
                    >
                      {cat.label}
                    </p>
                    <p className="text-xs text-ink/50 mt-1">
                      {cat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Start */}
        <Button
          onClick={() => onStart(selected)}
          disabled={loading}
          className="w-full h-12 rounded-full text-xs font-semibold uppercase tracking-[0.15em] hover:bg-ink cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              Start Quiz <ArrowRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}
