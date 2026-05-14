export type WordBreakdown = {
  word: string;
  chinese?: string;
  pinyin: string;
  meaning: string;
  partOfSpeech: string;
  hsk?: string;
};

export type ExampleSentence = {
  chinese: string;
  pinyin: string;
  english: string;
};

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type DifficultyInfo = {
  hsk: string;
  level: DifficultyLevel;
  reason: string;
};

export type GrammarPoint = {
  pattern: string;
  explanation: string;
  example: string;
};

export type LearningMode = "beginner" | "intermediate" | "advanced";

export type SentenceAnalysis = {
  original?: string;
  sentence?: string;
  translation?: string;
  pinyin?: string;
  wordBreakdown?: WordBreakdown[];
  words?: WordBreakdown[];
  grammar?: string | GrammarPoint[];
  sentenceStructure?: string;
  difficulty?: string | DifficultyInfo;
  examples?: ExampleSentence[];
  culturalNotes?: string;
  notes?: string;
  keyVocabulary?: WordBreakdown[];
  modeSpecificExplanation?: string;
};

export type SelectionTranslation = {
  chinese: string;
  pinyin: string;
  meaning: string;
  partOfSpeech?: string;
  explanation: string;
  hsk?: string;
  isSentence: boolean;
  example?: string;
};

export type VocabularyStatus = "new" | "learning" | "mastered";

export type VocabularyItem = {
  id: string;
  chinese: string;
  pinyin: string;
  meaning: string;
  partOfSpeech?: string;
  hsk?: string;
  exampleSentence?: string;
  sourceSentence?: string;
  sourcePdfName?: string;
  createdAt: string;
  status: VocabularyStatus;
};

export type ProgressStats = {
  pdfsUploaded: number;
  pagesRead: number;
  sentencesAnalyzed: number;
  wordsSaved: number;
  wordsMastered: number;
  readingTimeSeconds: number;
  streakDays: number;
  lastActiveDate?: string;
};
