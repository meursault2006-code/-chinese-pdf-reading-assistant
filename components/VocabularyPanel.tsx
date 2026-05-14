"use client";

import { CheckCircle2, Copy, Download, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { VocabularyItem, VocabularyStatus } from "@/lib/types";
import { Badge } from "@/components/Badge";
import { IconButton } from "@/components/IconButton";
import { deleteVocabularyItem, exportVocabularyCsv, updateVocabularyStatus } from "@/lib/storage";

type VocabularyPanelProps = {
  items: VocabularyItem[];
  onClose: () => void;
  onItemsChange: (items: VocabularyItem[]) => void;
  open: boolean;
};

type Filter = "all" | VocabularyStatus;

export function VocabularyPanel({ items, onClose, onItemsChange, open }: VocabularyPanelProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [hskFilter, setHskFilter] = useState("all");

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const statusMatches = filter === "all" || item.status === filter;
        const hskMatches = hskFilter === "all" || item.hsk === hskFilter;
        return statusMatches && hskMatches;
      }),
    [filter, hskFilter, items],
  );

  const hskLevels = Array.from(new Set(items.map((item) => item.hsk).filter(Boolean))) as string[];

  if (!open) return null;

  function handleExport() {
    const csv = exportVocabularyCsv(items);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "chinese-vocabulary.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/30 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <aside
        className="ml-auto flex h-full w-full max-w-3xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-950 dark:text-white">Vocabulary Notebook</h2>
            <p className="mt-1 text-sm text-slate-500">Saved words from selections and word breakdowns</p>
          </div>
          <IconButton aria-label="Close vocabulary" onClick={onClose} type="button">
            <X className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
          {(["all", "new", "learning", "mastered"] as Filter[]).map((value) => (
            <button
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                filter === value
                  ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-500/10 dark:text-blue-200"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
              }`}
              key={value}
              onClick={() => setFilter(value)}
              type="button"
            >
              {value === "all" ? "All" : value[0].toUpperCase() + value.slice(1)}
            </button>
          ))}

          <select
            className="h-9 rounded-full border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 outline-none transition focus:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            onChange={(event) => setHskFilter(event.target.value)}
            value={hskFilter}
          >
            <option value="all">All HSK</option>
            {hskLevels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>

          <button
            className="ml-auto inline-flex h-9 items-center gap-2 rounded-xl bg-blue-600 px-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            onClick={handleExport}
            type="button"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 reader-scrollbar">
          {filteredItems.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredItems.map((item) => (
                <article
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
                  key={item.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-950 dark:text-white">{item.chinese}</h3>
                      <p className="mt-1 text-sm text-slate-500">{item.pinyin}</p>
                    </div>
                    <Badge tone={item.status === "mastered" ? "green" : item.status === "learning" ? "amber" : "blue"}>
                      {item.status}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm font-semibold leading-6 text-slate-800 dark:text-slate-200">
                    {item.meaning}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.hsk ? <Badge>{item.hsk}</Badge> : null}
                    {item.partOfSpeech ? <Badge>{item.partOfSpeech}</Badge> : null}
                  </div>
                  {item.sourceSentence ? (
                    <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-500">{item.sourceSentence}</p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      onClick={() => onItemsChange(updateVocabularyStatus(item.id, "mastered"))}
                      type="button"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mastered
                    </button>
                    <button
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      onClick={() => void navigator.clipboard.writeText(`${item.chinese} - ${item.meaning}`)}
                      type="button"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </button>
                    <button
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 px-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-200 dark:hover:bg-red-500/10"
                      onClick={() => onItemsChange(deleteVocabularyItem(item.id))}
                      type="button"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex min-h-80 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-center dark:border-slate-800 dark:bg-slate-900/60">
              <div>
                <Search className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-3 font-semibold text-slate-700 dark:text-slate-200">No saved words yet</p>
                <p className="mt-1 text-sm text-slate-500">Select Chinese text or save words from the breakdown table.</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
