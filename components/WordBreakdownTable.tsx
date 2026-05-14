import { Volume2 } from "lucide-react";
import type { WordBreakdown } from "@/lib/types";
import { IconButton } from "@/components/IconButton";

type WordBreakdownTableProps = {
  onSaveWord?: (word: WordBreakdown) => void;
  words: WordBreakdown[];
};

export function WordBreakdownTable({ onSaveWord, words }: WordBreakdownTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="grid grid-cols-[0.9fr_1fr_1.2fr_76px] bg-slate-50 px-3 py-2 text-xs font-bold text-slate-500 dark:bg-slate-900 dark:text-slate-400">
        <span>Chinese</span>
        <span>Pinyin</span>
        <span>Meaning</span>
        <span />
      </div>
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {words.map((item, index) => (
          <div
            className="grid grid-cols-[0.9fr_1fr_1.2fr_76px] items-center gap-2 px-3 py-2.5 text-sm"
            key={`${item.word}-${index}`}
          >
            <div>
              <p className="font-semibold text-slate-950 dark:text-white">{item.chinese || item.word}</p>
              <p className="text-[11px] text-slate-400">{item.partOfSpeech}</p>
            </div>
            <p className="leading-5 text-slate-600 dark:text-slate-300">{item.pinyin}</p>
            <p className="leading-5 text-slate-700 dark:text-slate-300">{item.meaning}</p>
            <div className="flex gap-1">
              <IconButton aria-label={`Play ${item.word}`} className="h-8 w-8 rounded-lg shadow-none" type="button">
                <Volume2 className="h-3.5 w-3.5" />
              </IconButton>
              {onSaveWord ? (
                <button
                  className="h-8 rounded-lg bg-blue-50 px-2 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-200"
                  onClick={() => onSaveWord(item)}
                  type="button"
                >
                  Save
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
