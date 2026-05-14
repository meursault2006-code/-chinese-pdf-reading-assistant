import { Bookmark } from "lucide-react";
import type { DifficultyInfo } from "@/lib/types";
import { Badge } from "@/components/Badge";
import { getDifficultyTone } from "@/lib/analysis";
import { cn } from "@/lib/utils";

type SentenceCardProps = {
  index: number;
  difficulty?: DifficultyInfo;
  isSelected: boolean;
  onSelect: () => void;
  sentence: string;
};

export function SentenceCard({ difficulty, index, isSelected, onSelect, sentence }: SentenceCardProps) {
  return (
    <button
      className={cn(
        "group grid w-full grid-cols-[28px_1fr_24px] gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-blue-200 hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10",
        isSelected && "border-blue-600 bg-blue-50 ring-1 ring-blue-600/10 dark:border-blue-500 dark:bg-blue-500/10",
      )}
      onClick={onSelect}
      type="button"
    >
      <span
        className={cn(
          "mt-0.5 flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400",
          isSelected && "bg-blue-600 text-white",
        )}
      >
        {index + 1}
      </span>
      <span className="space-y-2">
        <span className="block text-sm leading-6 text-slate-800 dark:text-slate-200">{sentence}</span>
        {difficulty ? (
          <span className="block">
            <Badge tone={getDifficultyTone(difficulty.level)}>{difficulty.hsk}</Badge>
          </span>
        ) : null}
      </span>
      <Bookmark
        className={cn(
          "mt-1 h-4 w-4 text-slate-300 transition group-hover:text-blue-500",
          isSelected && "fill-blue-600 text-blue-600",
        )}
      />
    </button>
  );
}
