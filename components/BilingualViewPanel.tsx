"use client";

import type { SentenceAnalysis } from "@/lib/types";

type BilingualViewPanelProps = {
  onSelectSentence: (sentence: string) => void;
  selectedSentence: string | null;
  sentences: string[];
  translationCache: Record<string, SentenceAnalysis>;
};

export function BilingualViewPanel({
  onSelectSentence,
  selectedSentence,
  sentences,
  translationCache,
}: BilingualViewPanelProps) {
  return (
    <section className="min-h-0 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 p-4 dark:border-slate-800">
        <h2 className="text-base font-bold text-slate-950 dark:text-white">Bilingual Reading View</h2>
        <p className="mt-1 text-xs text-slate-500">Chinese on the left, cached English translation on the right</p>
      </div>
      <div className="max-h-[520px] overflow-y-auto p-3 reader-scrollbar">
        {sentences.length ? (
          <div className="space-y-2">
            {sentences.map((sentence, index) => (
              <button
                className={`grid w-full gap-3 rounded-xl border p-3 text-left transition md:grid-cols-2 ${
                  selectedSentence === sentence
                    ? "border-blue-600 bg-blue-50 dark:border-blue-500 dark:bg-blue-500/10"
                    : "border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
                }`}
                key={`${sentence}-${index}`}
                onClick={() => onSelectSentence(sentence)}
                type="button"
              >
                <span className="text-sm leading-6 text-slate-900 dark:text-slate-100">{sentence}</span>
                <span className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {translationCache[sentence]?.translation || "Click to generate translation"}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/60">
            Upload a readable Chinese PDF to use bilingual view.
          </p>
        )}
      </div>
    </section>
  );
}
