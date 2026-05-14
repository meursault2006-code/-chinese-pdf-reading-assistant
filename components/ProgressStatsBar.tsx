"use client";

import { BookOpen, Clock, FileText, MessageSquareText, Trophy } from "lucide-react";
import type { ProgressStats } from "@/lib/types";

type ProgressStatsBarProps = {
  stats: ProgressStats;
};

export function ProgressStatsBar({ stats }: ProgressStatsBarProps) {
  const minutes = Math.max(0, Math.round(stats.readingTimeSeconds / 60));
  const cards = [
    { label: "PDFs", value: stats.pdfsUploaded, icon: FileText },
    { label: "Pages", value: stats.pagesRead, icon: BookOpen },
    { label: "Sentences", value: stats.sentencesAnalyzed, icon: MessageSquareText },
    { label: "Words", value: stats.wordsSaved, icon: Trophy },
    { label: "Min", value: minutes, icon: Clock },
  ];

  return (
    <div className="mx-4 mt-3 flex min-h-10 items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white px-2 py-1.5 shadow-sm reader-scrollbar dark:border-slate-800 dark:bg-slate-950">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            className="flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1 text-slate-600 dark:text-slate-300"
            key={card.label}
          >
            <Icon className="h-3.5 w-3.5 text-blue-600 dark:text-blue-300" />
            <span className="text-sm font-bold text-slate-950 dark:text-white">{card.value}</span>
            <span className="text-xs font-semibold text-slate-400">{card.label}</span>
          </div>
        );
      })}
    </div>
  );
}
