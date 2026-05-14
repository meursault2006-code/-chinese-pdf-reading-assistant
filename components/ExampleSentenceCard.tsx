import type { ExampleSentence } from "@/lib/types";

type ExampleSentenceCardProps = {
  example: ExampleSentence;
};

export function ExampleSentenceCard({ example }: ExampleSentenceCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
      <p className="text-sm font-semibold leading-6 text-slate-950 dark:text-white">{example.chinese}</p>
      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{example.pinyin}</p>
      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{example.english}</p>
    </div>
  );
}
