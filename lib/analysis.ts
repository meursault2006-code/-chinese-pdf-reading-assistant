import type { DifficultyInfo, DifficultyLevel, GrammarPoint, SentenceAnalysis, WordBreakdown } from "@/lib/types";

export function getAnalysisSentence(analysis: SentenceAnalysis | null, fallback?: string | null) {
  return analysis?.sentence || analysis?.original || fallback || "";
}

export function getAnalysisWords(analysis: SentenceAnalysis | null): WordBreakdown[] {
  const words = analysis?.words ?? analysis?.wordBreakdown ?? [];
  return words.map((word) => ({
    ...word,
    word: word.word || word.chinese || "",
    chinese: word.chinese || word.word,
  }));
}

export function getDifficultyInfo(analysis: SentenceAnalysis | null): DifficultyInfo | null {
  const difficulty = analysis?.difficulty;
  if (!difficulty) return null;

  if (typeof difficulty === "string") {
    return {
      hsk: difficulty,
      level: inferDifficultyLevel(difficulty),
      reason: "Estimated from vocabulary, grammar, and sentence structure.",
    };
  }

  return difficulty;
}

export function inferDifficultyLevel(hsk = ""): DifficultyLevel {
  if (/advanced/i.test(hsk) || /HSK\s*[56]/i.test(hsk)) return "Advanced";
  if (/HSK\s*[34]/i.test(hsk)) return "Intermediate";
  return "Beginner";
}

export function getDifficultyTone(level?: string) {
  if (level === "Advanced") return "red";
  if (level === "Intermediate") return "amber";
  return "green";
}

export function getGrammarPoints(analysis: SentenceAnalysis | null): GrammarPoint[] {
  if (!analysis?.grammar) return [];
  if (Array.isArray(analysis.grammar)) return analysis.grammar;

  return [
    {
      pattern: analysis.sentenceStructure || "Sentence pattern",
      explanation: analysis.grammar,
      example: getAnalysisSentence(analysis),
    },
  ];
}

export function estimateSentenceDifficulty(sentence: string): DifficultyInfo {
  const length = sentence.length;
  if (length > 45 || /然而|因此|一旦|尽管|不仅|此外|倘若|从而/.test(sentence)) {
    return {
      hsk: "Advanced",
      level: "Advanced",
      reason: "Estimated from length, connectors, and formal or abstract wording. AI analysis can refine this.",
    };
  }

  if (length > 22 || /因为|所以|虽然|但是|如果|就|已经|需要/.test(sentence)) {
    return {
      hsk: "HSK 3-4",
      level: "Intermediate",
      reason: "Estimated from sentence length and common compound structures. AI analysis can refine this.",
    };
  }

  return {
    hsk: "HSK 1-2",
    level: "Beginner",
    reason: "Estimated from short length and simple structure. AI analysis can refine this.",
  };
}
