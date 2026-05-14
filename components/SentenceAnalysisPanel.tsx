"use client";

import { AlertCircle, BookOpen, Brain, Languages, MessageSquareText, MousePointer2, Pin, Send, Sparkles, Star } from "lucide-react";
import { useState } from "react";
import type { LearningMode, SentenceAnalysis, WordBreakdown } from "@/lib/types";
import { AnalysisCard } from "@/components/AnalysisCard";
import { Badge } from "@/components/Badge";
import { ExampleSentenceCard } from "@/components/ExampleSentenceCard";
import { IconButton } from "@/components/IconButton";
import { WordBreakdownTable } from "@/components/WordBreakdownTable";
import {
  getAnalysisSentence,
  getAnalysisWords,
  getDifficultyInfo,
  getDifficultyTone,
  getGrammarPoints,
} from "@/lib/analysis";

type SentenceAnalysisPanelProps = {
  accessToken: string | null;
  analysis: SentenceAnalysis | null;
  error: string | null;
  isLoading: boolean;
  mode: LearningMode;
  onModeChange: (mode: LearningMode) => void;
  onSaveWord: (word: WordBreakdown) => void;
  selectedSentence: string | null;
};

function SkeletonAnalysis() {
  return (
    <div className="space-y-3">
      {[96, 72, 168, 120].map((height, index) => (
        <div
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
          key={height + index}
          style={{ minHeight: height }}
        >
          <div className="h-4 w-36 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800/70" />
          <div className="mt-2 h-3 w-3/4 rounded-full bg-slate-100 dark:bg-slate-800/70" />
        </div>
      ))}
    </div>
  );
}

const suggestedQuestions = [
  "Why is 就 used here?",
  "Is this formal or casual?",
  "Explain this more simply.",
  "Give me 3 similar sentences.",
];

function AskSentenceBox({
  accessToken,
  analysis,
  selectedSentence,
}: {
  accessToken: string | null;
  analysis: SentenceAnalysis | null;
  selectedSentence: string;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function askAi(nextQuestion = question) {
    const trimmed = nextQuestion.trim();
    if (!trimmed) return;

    setQuestion(trimmed);
    setAnswer("");
    setError(null);
    setIsAsking(true);

    try {
      if (!accessToken) {
        throw new Error("Please log in to upload PDFs and analyze Chinese sentences.");
      }

      const response = await fetch("/api/ask-sentence", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sentence: selectedSentence,
          question: trimmed,
          analysis,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "AI tutor question failed.");
      setAnswer(data.answer);
    } catch (askError) {
      setError(askError instanceof Error ? askError.message : "AI tutor question failed.");
    } finally {
      setIsAsking(false);
    }
  }

  return (
    <AnalysisCard icon={<MessageSquareText className="h-4 w-4" />} title="Ask AI About This Sentence">
      <div className="flex flex-wrap gap-2">
        {suggestedQuestions.map((chip) => (
          <button
            className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
            key={chip}
            onClick={() => void askAi(chip)}
            type="button"
          >
            {chip}
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-blue-500/20"
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void askAi();
          }}
          placeholder="Ask about grammar, tone, meaning..."
          value={question}
        />
        <IconButton disabled={isAsking || !question.trim()} onClick={() => void askAi()} type="button">
          <Send className="h-4 w-4" />
        </IconButton>
      </div>
      {isAsking ? <p className="mt-3 text-sm text-slate-500">AI tutor is thinking...</p> : null}
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      {answer ? (
        <div className="mt-3 rounded-xl bg-blue-50 p-3 text-sm leading-6 text-slate-700 dark:bg-blue-500/10 dark:text-slate-200">
          {answer}
        </div>
      ) : null}
    </AnalysisCard>
  );
}

export function SentenceAnalysisPanel({
  accessToken,
  analysis,
  error,
  isLoading,
  mode,
  onModeChange,
  onSaveWord,
  selectedSentence,
}: SentenceAnalysisPanelProps) {
  const displayedSentence = getAnalysisSentence(analysis, selectedSentence);
  const difficulty = getDifficultyInfo(analysis);
  const words = getAnalysisWords(analysis);
  const grammarPoints = getGrammarPoints(analysis);
  const notes = analysis?.notes || analysis?.culturalNotes;

  return (
    <section className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">Sentence Analysis</h2>
            <Badge tone={isLoading ? "amber" : "blue"}>{isLoading ? "AI Analyzing..." : "AI Tutor"}</Badge>
          </div>
          <p className="mt-1 text-xs text-slate-500">Translation, pinyin, grammar, examples, and notes</p>
        </div>
        <IconButton aria-label="Save analysis" className="h-9 w-9 rounded-xl shadow-none" type="button">
          <Star className="h-4 w-4" />
        </IconButton>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 reader-scrollbar">
        {!selectedSentence ? (
          <div className="flex h-full min-h-96 items-center justify-center text-center">
            <div className="max-w-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-200">
                <MousePointer2 className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-950 dark:text-white">Start learning from the text</h3>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Click a sentence from the middle panel or select Chinese text in the PDF to start learning.
              </p>
              <div className="mt-5 grid gap-2 text-left">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <BookOpen className="h-4 w-4 text-blue-600" />
                  Sentence cards open full AI analysis
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Text selection opens a quick dictionary tooltip
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex rounded-2xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              {(["beginner", "intermediate", "advanced"] as LearningMode[]).map((nextMode) => (
                <button
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold capitalize transition ${
                    mode === nextMode
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                  key={nextMode}
                  onClick={() => onModeChange(nextMode)}
                  type="button"
                >
                  {nextMode}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-200">
                  Selected Sentence
                </p>
                {difficulty ? <Badge tone={getDifficultyTone(difficulty.level)}>{difficulty.hsk}</Badge> : null}
              </div>
              <p className="text-lg font-semibold leading-8 text-slate-950 dark:text-white">{displayedSentence}</p>
            </div>

            {isLoading ? (
              <SkeletonAnalysis />
            ) : error ? (
              <div className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-bold">Analysis unavailable</p>
                  <p className="mt-1">{error}</p>
                </div>
              </div>
            ) : analysis ? (
              <>
                <AnalysisCard icon={<Languages className="h-4 w-4" />} title="English Translation">
                  <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{analysis.translation}</p>
                </AnalysisCard>

                {mode === "beginner" ? (
                  <AnalysisCard icon={<Pin className="h-4 w-4" />} title="Pinyin">
                    <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{analysis.pinyin}</p>
                  </AnalysisCard>
                ) : null}

                <AnalysisCard icon={<MessageSquareText className="h-4 w-4" />} title="Word Breakdown">
                  <WordBreakdownTable onSaveWord={onSaveWord} words={words} />
                </AnalysisCard>

                <AnalysisCard icon={<Brain className="h-4 w-4" />} title="Grammar">
                  <div className="space-y-3">
                    {grammarPoints.map((point, index) => (
                      <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900" key={`${point.pattern}-${index}`}>
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{point.pattern}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-300">
                          {point.explanation}
                        </p>
                        {point.example ? (
                          <p className="mt-2 text-xs leading-5 text-slate-500">{point.example}</p>
                        ) : null}
                      </div>
                    ))}
                    {analysis.sentenceStructure ? (
                      <div className="rounded-xl bg-blue-50 p-3 dark:bg-blue-500/10">
                        <p className="text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-200">
                          Sentence Structure
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {analysis.sentenceStructure}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </AnalysisCard>

                {difficulty ? (
                  <AnalysisCard icon={<Sparkles className="h-4 w-4" />} title="Difficulty">
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={getDifficultyTone(difficulty.level)}>{difficulty.hsk}</Badge>
                      <Badge tone={getDifficultyTone(difficulty.level)}>{difficulty.level}</Badge>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-300">{difficulty.reason}</p>
                  </AnalysisCard>
                ) : null}

                {analysis.examples?.length ? (
                  <AnalysisCard icon={<MessageSquareText className="h-4 w-4" />} title="Similar Example Sentences">
                    <div className="space-y-2">
                      {analysis.examples.map((example, index) => (
                        <ExampleSentenceCard example={example} key={`${example.chinese}-${index}`} />
                      ))}
                    </div>
                  </AnalysisCard>
                ) : null}

                {analysis.modeSpecificExplanation ? (
                  <AnalysisCard icon={<Brain className="h-4 w-4" />} title={`${mode[0].toUpperCase()}${mode.slice(1)} Mode Notes`}>
                    <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                      {analysis.modeSpecificExplanation}
                    </p>
                  </AnalysisCard>
                ) : null}

                {mode === "advanced" && notes ? (
                  <AnalysisCard icon={<Sparkles className="h-4 w-4" />} title="Cultural Notes">
                    <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{notes}</p>
                  </AnalysisCard>
                ) : null}

                <AskSentenceBox accessToken={accessToken} analysis={analysis} selectedSentence={displayedSentence} />
              </>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
