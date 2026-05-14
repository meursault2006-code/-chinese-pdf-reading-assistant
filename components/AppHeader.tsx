"use client";

import { BookMarked, LogOut, Moon, Search, Settings, Sun, Upload, UserCircle } from "lucide-react";
import Link from "next/link";
import { IconButton } from "@/components/IconButton";

type AppHeaderProps = {
  authLoading: boolean;
  isDark: boolean;
  onLogout: () => void;
  onToggleVocabulary: () => void;
  onToggleTheme: () => void;
  onUploadClick: () => void;
  userEmail: string | null;
  vocabularyCount: number;
};

export function AppHeader({
  authLoading,
  isDark,
  onLogout,
  onToggleTheme,
  onToggleVocabulary,
  onUploadClick,
  userEmail,
  vocabularyCount,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/88">
      <div className="flex min-h-20 items-center justify-between gap-5 px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white shadow-sm shadow-blue-600/20">
            CN
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-normal text-slate-950 dark:text-white">
              Chinese PDF Reading Assistant
            </h1>
            <p className="mt-0.5 hidden truncate text-sm text-slate-500 sm:block">
              PDF reading, sentence translation, pinyin, grammar, and vocabulary for English speakers
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
            onClick={onUploadClick}
            type="button"
          >
            <Upload className="h-4 w-4" />
            Upload PDF
          </button>
          <IconButton aria-label="Search" title="Search" type="button">
            <Search className="h-4 w-4" />
          </IconButton>
          <button
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
            onClick={onToggleVocabulary}
            type="button"
          >
            <BookMarked className="h-4 w-4" />
            Vocabulary
            {vocabularyCount ? (
              <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[11px] leading-none text-white">
                {vocabularyCount}
              </span>
            ) : null}
          </button>
          <IconButton aria-label="Settings" title="Settings" type="button">
            <Settings className="h-4 w-4" />
          </IconButton>
          <IconButton aria-label="Toggle theme" onClick={onToggleTheme} title="Toggle theme" type="button">
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </IconButton>
          {authLoading ? (
            <div className="hidden h-10 w-32 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800 lg:block" />
          ) : userEmail ? (
            <>
              <div className="hidden h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 lg:flex">
                <UserCircle className="h-4 w-4 text-slate-400" />
                <span className="max-w-36 truncate">{userEmail}</span>
              </div>
              <IconButton aria-label="Sign out" onClick={onLogout} title="Sign out" type="button">
                <LogOut className="h-4 w-4" />
              </IconButton>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
                href="/login"
              >
                Login
              </Link>
              <Link
                className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
                href="/signup"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
