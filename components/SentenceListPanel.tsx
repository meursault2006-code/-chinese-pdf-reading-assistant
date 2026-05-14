"use client";

import { AlertCircle, Columns2, Filter, Loader2 } from "lucide-react";
import { Badge } from "@/components/Badge";
import { IconButton } from "@/components/IconButton";
import { SentenceCard } from "@/components/SentenceCard";
import type { DifficultyInfo } from "@/lib/types";

type SentenceListPanelProps = {
  error: string | null;
  isLoading: boolean;
  onSelectSentence: (sentence: string) => void;
  onToggleBilingualView: () => void;
  selectedSentence: string | null;
  sentenceDifficulties: Record<string, DifficultyInfo>;
  sentences: string[];
  showBilingualView: boolean;
};

export function SentenceListPanel({
  error,
  isLoading,
  onSelectSentence,
  onToggleBilingualView,
  selectedSentence,
  sentenceDifficulties,
  showBilingualView,
  sentences,
}: SentenceListPanelProps) {
  return (
    <section className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">Sentence List</h2>
            <p className="mt-1 text-xs text-slate-500">Click a sentence to analyze it</p>
          </div>
          <div className="flex items-center gap-2">
            <IconButton
              active={showBilingualView}
              aria-label="Toggle bilingual view"
              className="h-9 w-9 rounded-xl shadow-none"
              onClick={onToggleBilingualView}
              title="Bilingual View"
              type="button"
            >
              <Columns2 className="h-4 w-4" />
            </IconButton>
            <IconButton aria-label="Filter sentences" className="h-9 w-9 rounded-xl shadow-none" type="button">
              <Filter className="h-4 w-4" />
            </IconButton>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Badge tone="blue">All</Badge>
          <Badge>Saved</Badge>
          <Badge tone="amber">New Words</Badge>
          {showBilingualView ? <Badge tone="blue">Bilingual</Badge> : null}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3 reader-scrollbar">
        {isLoading ? (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            Extracting readable Chinese sentences...
          </div>
        ) : null}

        {error ? (
          <div className="mb-3 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {sentences.length ? (
          <div className="space-y-2">
            {sentences.map((sentence, index) => (
              <SentenceCard
                difficulty={sentenceDifficulties[sentence]}
                index={index}
                isSelected={selectedSentence === sentence}
                key={`${sentence}-${index}`}
                onSelect={() => onSelectSentence(sentence)}
                sentence={sentence}
              />
            ))}
          </div>
        ) : !isLoading ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            Extracted sentences will appear here after upload.
          </div>
        ) : null}
      </div>

      <div className="border-t border-slate-200 px-4 py-3 text-sm font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
        {sentences.length} extracted sentences
      </div>
    </section>
  );
}
