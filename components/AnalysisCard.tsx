import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AnalysisCardProps = {
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
  title: string;
};

export function AnalysisCard({ children, className, icon, title }: AnalysisCardProps) {
  return (
    <section className={cn("rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950", className)}>
      <div className="mb-3 flex items-center gap-2">
        {icon ? (
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-200">
            {icon}
          </div>
        ) : null}
        <h3 className="text-sm font-bold text-slate-950 dark:text-white">{title}</h3>
      </div>
      {children}
    </section>
  );
}
