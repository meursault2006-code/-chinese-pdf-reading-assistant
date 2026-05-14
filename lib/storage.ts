import type { LearningMode, ProgressStats, VocabularyItem, VocabularyStatus } from "@/lib/types";

const VOCAB_KEY = "cpra:vocabulary";
const MODE_KEY = "cpra:learning-mode";
const PROGRESS_KEY = "cpra:progress";

const defaultProgress: ProgressStats = {
  pdfsUploaded: 0,
  pagesRead: 0,
  sentencesAnalyzed: 0,
  wordsSaved: 0,
  wordsMastered: 0,
  readingTimeSeconds: 0,
  streakDays: 0,
};

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getVocabularyItems() {
  return readJson<VocabularyItem[]>(VOCAB_KEY, []);
}

export function saveVocabularyItem(item: Omit<VocabularyItem, "id" | "createdAt" | "status">) {
  const items = getVocabularyItems();
  const existingIndex = items.findIndex((saved) => saved.chinese === item.chinese);
  const nextItem: VocabularyItem = {
    ...item,
    id: existingIndex >= 0 ? items[existingIndex].id : crypto.randomUUID(),
    createdAt: existingIndex >= 0 ? items[existingIndex].createdAt : new Date().toISOString(),
    status: existingIndex >= 0 ? items[existingIndex].status : "new",
  };

  const nextItems =
    existingIndex >= 0
      ? items.map((saved, index) => (index === existingIndex ? { ...saved, ...nextItem } : saved))
      : [nextItem, ...items];

  writeJson(VOCAB_KEY, nextItems);
  updateProgress((progress) => ({ ...progress, wordsSaved: nextItems.length }));
  return nextItem;
}

export function updateVocabularyStatus(id: string, status: VocabularyStatus) {
  const nextItems = getVocabularyItems().map((item) => (item.id === id ? { ...item, status } : item));
  writeJson(VOCAB_KEY, nextItems);
  updateProgress((progress) => ({
    ...progress,
    wordsMastered: nextItems.filter((item) => item.status === "mastered").length,
  }));
  return nextItems;
}

export function deleteVocabularyItem(id: string) {
  const nextItems = getVocabularyItems().filter((item) => item.id !== id);
  writeJson(VOCAB_KEY, nextItems);
  updateProgress((progress) => ({
    ...progress,
    wordsSaved: nextItems.length,
    wordsMastered: nextItems.filter((item) => item.status === "mastered").length,
  }));
  return nextItems;
}

export function getLearningMode(): LearningMode {
  const value = readJson<LearningMode>(MODE_KEY, "beginner");
  return value === "intermediate" || value === "advanced" ? value : "beginner";
}

export function setLearningMode(mode: LearningMode) {
  writeJson(MODE_KEY, mode);
}

export function getProgressStats() {
  return readJson<ProgressStats>(PROGRESS_KEY, defaultProgress);
}

export function updateProgress(updater: (progress: ProgressStats) => ProgressStats) {
  const current = getProgressStats();
  const today = new Date().toISOString().slice(0, 10);
  const next = updater({
    ...current,
    lastActiveDate: today,
    streakDays: current.lastActiveDate === today ? current.streakDays : Math.max(1, current.streakDays || 1),
  });
  writeJson(PROGRESS_KEY, next);
  return next;
}

export function exportVocabularyCsv(items: VocabularyItem[]) {
  const headers = [
    "Chinese",
    "Pinyin",
    "Meaning",
    "Part of Speech",
    "HSK",
    "Example Sentence",
    "Source Sentence",
    "Source PDF",
    "Created Time",
    "Review Status",
  ];
  const rows = items.map((item) => [
    item.chinese,
    item.pinyin,
    item.meaning,
    item.partOfSpeech ?? "",
    item.hsk ?? "",
    item.exampleSentence ?? "",
    item.sourceSentence ?? "",
    item.sourcePdfName ?? "",
    item.createdAt,
    item.status,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
}
