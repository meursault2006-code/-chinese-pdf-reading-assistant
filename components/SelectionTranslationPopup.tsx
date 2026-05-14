"use client";

import { AlertCircle, Loader2, MessageSquareText, Save, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { SelectionTranslation } from "@/lib/types";
import { Badge } from "@/components/Badge";

type SelectionTranslationPopupProps = {
  error: string | null;
  isLoading: boolean;
  onAnalyzeSentence: (sentence: string) => void;
  onClose: () => void;
  onSaveWord: () => void;
  position: { x: number; y: number };
  selectedText: string;
  translation: SelectionTranslation | null;
};

export function SelectionTranslationPopup({
  error,
  isLoading,
  onAnalyzeSentence,
  onClose,
  onSaveWord,
  position,
  selectedText,
  translation,
}: SelectionTranslationPopupProps) {
  const [showMore, setShowMore] = useState(false);
  const popupPosition = useMemo(() => {
    const width = 280;
    const height = showMore ? 280 : 190;
    return {
      left: Math.max(8, Math.min(position.x - width / 2, window.innerWidth - width - 8)),
      top: Math.max(8, Math.min(position.y + 8, window.innerHeight - height - 8)),
    };
  }, [position.x, position.y, showMore]);

  return (
    <div
      className="fixed z-50 w-[280px] animate-in fade-in zoom-in-95 rounded-xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/15 dark:border-slate-700 dark:bg-slate-950"
      style={popupPosition}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-bold leading-5 text-slate-950 dark:text-white">
            {translation?.chinese || selectedText}
          </p>
          {translation?.pinyin ? <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{translation.pinyin}</p> : null}
        </div>
        <button className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" onClick={onClose} type="button">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-2 min-h-14">
        {isLoading ? (
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-500 dark:bg-slate-900">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
            Translating selection...
          </div>
        ) : error ? (
          <div className="flex gap-2 rounded-lg bg-red-50 p-2 text-xs text-red-700 dark:bg-red-500/10 dark:text-red-200">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </div>
        ) : translation ? (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {translation.hsk ? <Badge tone="blue">{translation.hsk}</Badge> : null}
              {translation.partOfSpeech ? <Badge>{translation.partOfSpeech}</Badge> : null}
            </div>
            <p className="text-sm font-semibold leading-5 text-slate-800 dark:text-slate-200">{translation.meaning}</p>
            {showMore ? (
              <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">{translation.explanation}</p>
            ) : translation.explanation ? (
              <button
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                onClick={() => setShowMore(true)}
                type="button"
              >
                More
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          className="inline-flex h-7 items-center justify-center gap-1 rounded-lg bg-blue-600 px-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          disabled={!translation}
          onClick={onSaveWord}
          type="button"
        >
          <Save className="h-3.5 w-3.5" />
          Save
        </button>
        {translation?.isSentence || selectedText.length > 8 ? (
          <button
            className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            onClick={() => onAnalyzeSentence(selectedText)}
            type="button"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            Analyze
          </button>
        ) : null}
      </div>
    </div>
  );
}
