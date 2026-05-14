"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { AppHeader } from "@/components/AppHeader";
import { BilingualViewPanel } from "@/components/BilingualViewPanel";
import { PDFViewerPanel } from "@/components/PDFViewerPanel";
import { ProgressStatsBar } from "@/components/ProgressStatsBar";
import { SentenceAnalysisPanel } from "@/components/SentenceAnalysisPanel";
import { SentenceListPanel } from "@/components/SentenceListPanel";
import { SelectionTranslationPopup } from "@/components/SelectionTranslationPopup";
import { VocabularyPanel } from "@/components/VocabularyPanel";
import { estimateSentenceDifficulty, getDifficultyInfo } from "@/lib/analysis";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  getLearningMode,
  getProgressStats,
  getVocabularyItems,
  saveVocabularyItem,
  setLearningMode,
  updateProgress,
} from "@/lib/storage";
import type {
  DifficultyInfo,
  LearningMode,
  ProgressStats,
  SelectionTranslation,
  SentenceAnalysis,
  VocabularyItem,
  WordBreakdown,
} from "@/lib/types";

type PdfJsModule = typeof import("pdfjs-dist/legacy/build/pdf.mjs");
type PdfDocument = Awaited<ReturnType<PdfJsModule["getDocument"]>["promise"]>;

let pdfjsPromise: Promise<PdfJsModule> | null = null;

function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist/legacy/build/pdf.mjs").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

function splitChineseSentences(text: string) {
  const normalized = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();

  const segments: string[] = [];
  const boundaries = new Set(["。", "！", "？", "；", "：", "!", "?", ";", ":", "\n"]);
  let buffer = "";

  for (const char of normalized) {
    buffer += char;
    if (boundaries.has(char)) {
      segments.push(buffer.trim());
      buffer = "";
    }
  }

  if (buffer.trim()) {
    segments.push(buffer.trim());
  }

  return segments
    .flatMap((segment) => splitLongChineseSegment(segment))
    .map((sentence) => sentence.replace(/\s+/g, " ").trim())
    .filter((sentence) => /[\u3400-\u9fff]/.test(sentence) && sentence.length > 1)
    .slice(0, 500);
}

function splitLongChineseSegment(segment: string) {
  const maxLength = 80;
  if (segment.length <= maxLength) return [segment];

  const chunks: string[] = [];
  let remaining = segment;

  while (remaining.length > maxLength) {
    const windowText = remaining.slice(0, maxLength);
    const splitAt = Math.max(
      windowText.lastIndexOf("，"),
      windowText.lastIndexOf(","),
      windowText.lastIndexOf("、"),
      windowText.lastIndexOf(" "),
    );
    const cut = splitAt > 20 ? splitAt + 1 : maxLength;
    chunks.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
}

function getPdfErrorMessage(error: unknown) {
  if (error instanceof Error) {
    if (error.name === "PasswordException") {
      return "This PDF is password-protected. Please remove the password and upload it again.";
    }

    if (error.name === "InvalidPDFException") {
      return "This file is not a valid PDF or it is corrupted. Try opening it in a PDF viewer and exporting a fresh copy.";
    }

    if (error.name === "MissingPDFException") {
      return "The PDF file could not be read from the browser. Please choose it again.";
    }

    return `This PDF could not be opened or parsed: ${error.message}`;
  }

  return "This PDF could not be opened or parsed. Try another file or an OCR version.";
}

const loginMessage = "Please log in to upload PDFs and analyze Chinese sentences.";

export function ReadingAssistant() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const textLayerTaskRef = useRef<{ cancel: () => void } | null>(null);
  const supabase = useMemo(() => {
    try {
      return createBrowserSupabaseClient();
    } catch {
      return null;
    }
  }, []);

  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authPrompt, setAuthPrompt] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PdfDocument | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.05);
  const [sentences, setSentences] = useState<string[]>([]);
  const [selectedSentence, setSelectedSentence] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<SentenceAnalysis | null>(null);
  const [analysisCache, setAnalysisCache] = useState<Record<string, SentenceAnalysis>>({});
  const [bilingualView, setBilingualView] = useState(false);
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [mode, setMode] = useState<LearningMode>("beginner");
  const [vocabularyOpen, setVocabularyOpen] = useState(false);
  const [vocabularyItems, setVocabularyItems] = useState<VocabularyItem[]>([]);
  const [progress, setProgress] = useState<ProgressStats>({
    pdfsUploaded: 0,
    pagesRead: 0,
    sentencesAnalyzed: 0,
    wordsSaved: 0,
    wordsMastered: 0,
    readingTimeSeconds: 0,
    streakDays: 0,
  });
  const [selectionText, setSelectionText] = useState("");
  const [selectionPosition, setSelectionPosition] = useState<{ x: number; y: number } | null>(null);
  const [selectionTranslation, setSelectionTranslation] = useState<SelectionTranslation | null>(null);
  const [selectionLoading, setSelectionLoading] = useState(false);
  const [selectionError, setSelectionError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      setUser(data.session?.user ?? null);
      setAccessToken(data.session?.access_token ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAccessToken(session?.access_token ?? null);
      setAuthLoading(false);
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  const requestProtectedAccess = useCallback(() => {
    if (user && accessToken) return true;
    setAuthPrompt(loginMessage);
    setAnalysisError(loginMessage);
    return false;
  }, [accessToken, user]);

  const getAuthHeaders = useCallback(() => {
    if (!accessToken) return null;
    return {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    };
  }, [accessToken]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    setMode(getLearningMode());
    setVocabularyItems(getVocabularyItems());
    setProgress(getProgressStats());
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress(updateProgress((current) => ({
        ...current,
        readingTimeSeconds: current.readingTimeSeconds + 15,
      })));
    }, 15_000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!pdfDoc) return;
    setProgress(updateProgress((current) => ({
      ...current,
      pagesRead: Math.max(current.pagesRead, pageNumber),
    })));
  }, [pageNumber, pdfDoc]);

  useEffect(() => {
    let isCancelled = false;

    async function renderPage() {
      if (!pdfDoc || !canvasRef.current) return;

      renderTaskRef.current?.cancel();
      textLayerTaskRef.current?.cancel();
      const page = await pdfDoc.getPage(pageNumber);
      if (isCancelled || !canvasRef.current) return;

      const viewport = page.getViewport({ scale });
      const pixelRatio = window.devicePixelRatio || 1;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      if (!context) return;

      canvas.width = Math.floor(viewport.width * pixelRatio);
      canvas.height = Math.floor(viewport.height * pixelRatio);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      if (textLayerRef.current) {
        const textLayer = textLayerRef.current;
        textLayer.replaceChildren();
        textLayer.style.width = `${Math.floor(viewport.width)}px`;
        textLayer.style.height = `${Math.floor(viewport.height)}px`;
        textLayer.style.setProperty("--scale-factor", `${scale}`);
      }

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const renderTask = page.render({ canvasContext: context, viewport });
      renderTaskRef.current = renderTask;

      try {
        if (textLayerRef.current) {
          const pdfjs = await loadPdfJs();
          const textContent = await page.getTextContent();
          const textLayer = new pdfjs.TextLayer({
            container: textLayerRef.current,
            textContentSource: textContent,
            viewport,
          });
          textLayerTaskRef.current = textLayer;
          await textLayer.render();
        }
        await renderTask.promise;
      } catch (error) {
        if (error instanceof Error && error.name !== "RenderingCancelledException") {
          setPdfError("PDF rendering failed. Please try another file.");
        }
      }
    }

    void renderPage();
    return () => {
      isCancelled = true;
      renderTaskRef.current?.cancel();
      textLayerTaskRef.current?.cancel();
    };
  }, [pageNumber, pdfDoc, scale]);

  const extractText = useCallback(async (doc: PdfDocument) => {
    const collected: string[] = [];

    for (let pageIndex = 1; pageIndex <= doc.numPages; pageIndex += 1) {
      const page = await doc.getPage(pageIndex);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join("\n");
      collected.push(pageText);
    }

    return splitChineseSentences(collected.join("\n"));
  }, []);

  const translateSelection = useCallback(
    async (text: string, position: { x: number; y: number }) => {
      setSelectionText(text);
      setSelectionPosition(position);
      setSelectionTranslation(null);
      setSelectionError(null);

      const authHeaders = getAuthHeaders();
      if (!authHeaders) {
        setSelectionError(loginMessage);
        return;
      }

      setSelectionLoading(true);

      try {
        const response = await fetch("/api/selection-translate", {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ text, sourceSentence: selectedSentence }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error || "Selection translation failed.");
        setSelectionTranslation(data as SelectionTranslation);
      } catch (error) {
        setSelectionError(error instanceof Error ? error.message : "Selection translation failed.");
      } finally {
        setSelectionLoading(false);
      }
    },
    [getAuthHeaders, selectedSentence],
  );

  useEffect(() => {
    let timer: number | undefined;

    function handleSelection() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const selection = window.getSelection();
        const text = selection?.toString().trim() ?? "";
        if (!text || !/[\u3400-\u9fff]/.test(text)) return;

        if (!user || !accessToken) {
          setAuthPrompt(loginMessage);
          return;
        }

        const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
        const rect = range?.getBoundingClientRect();
        if (!rect || (rect.width === 0 && rect.height === 0)) return;

        void translateSelection(text.slice(0, 400), {
          x: Math.max(12, rect.left),
          y: Math.max(12, rect.bottom),
        });
      }, 220);
    }

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-selection-popup]")) return;
      setSelectionPosition(null);
    }

    document.addEventListener("mouseup", handleSelection);
    document.addEventListener("keyup", handleSelection);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseup", handleSelection);
      document.removeEventListener("keyup", handleSelection);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [accessToken, translateSelection, user]);

  const handleFile = useCallback(
    async (file: File) => {
      if (!requestProtectedAccess()) return;

      setIsLoadingPdf(true);
      setPdfError(null);
      setAnalysisError(null);
      setAuthPrompt(null);
      setSelectedSentence(null);
      setAnalysis(null);
      setSentences([]);
      setPageNumber(1);
      setFileName(file.name);

      try {
        const pdfjs = await loadPdfJs();
        const buffer = await file.arrayBuffer();
        const doc = await pdfjs.getDocument({
          data: new Uint8Array(buffer),
          disableAutoFetch: false,
          disableRange: true,
          disableStream: true,
          isEvalSupported: false,
          useSystemFonts: true,
        }).promise;
        setPdfDoc(doc);
        setProgress(updateProgress((current) => ({
          ...current,
          pdfsUploaded: current.pdfsUploaded + 1,
          pagesRead: Math.max(current.pagesRead, 1),
        })));

        const extracted = await extractText(doc);
        if (!extracted.length) {
          setPdfError("No readable Chinese text was found. Try an OCR version of this PDF.");
        }
        setSentences(extracted);
      } catch (error) {
        console.error(error);
        setPdfDoc(null);
        setPdfError(getPdfErrorMessage(error));
      } finally {
        setIsLoadingPdf(false);
      }
    },
    [extractText, requestProtectedAccess],
  );

  const analyzeSentence = useCallback(async (sentence: string, force = false, modeOverride?: LearningMode) => {
    setSelectedSentence(sentence);
    setAnalysis(null);
    setAnalysisError(null);

    const authHeaders = getAuthHeaders();
    if (!authHeaders) {
      setAnalysisError(loginMessage);
      setAuthPrompt(loginMessage);
      setIsAnalyzing(false);
      return;
    }

    setIsAnalyzing(true);
    setAuthPrompt(null);

    const cached = force ? undefined : analysisCache[sentence];
    if (cached) {
      setAnalysis(cached);
      setIsAnalyzing(false);
      return;
    }

    try {
      const response = await fetch("/api/analyze-sentence", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ sentence, targetLanguage: "English", mode: modeOverride ?? mode }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "The AI request failed.");
      }

      const nextAnalysis = data as SentenceAnalysis;
      setAnalysis(nextAnalysis);
      setAnalysisCache((current) => ({ ...current, [sentence]: nextAnalysis }));
      setProgress(updateProgress((current) => ({
        ...current,
        sentencesAnalyzed: current.sentencesAnalyzed + 1,
      })));
    } catch (error) {
      setAnalysisError(
        error instanceof Error
          ? error.message
          : "AI analysis failed. Please try again in a moment.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [analysisCache, getAuthHeaders, mode]);

  const totalPages = pdfDoc?.numPages ?? 0;
  const sentenceDifficulties = useMemo<Record<string, DifficultyInfo>>(() => {
    return sentences.reduce<Record<string, DifficultyInfo>>((acc, sentence) => {
      acc[sentence] = getDifficultyInfo(analysisCache[sentence]) ?? estimateSentenceDifficulty(sentence);
      return acc;
    }, {});
  }, [analysisCache, sentences]);

  function handleModeChange(nextMode: LearningMode) {
    setMode(nextMode);
    setLearningMode(nextMode);
    if (selectedSentence) {
      setAnalysisCache((current) => {
        const next = { ...current };
        delete next[selectedSentence];
        return next;
      });
      void analyzeSentence(selectedSentence, true, nextMode);
    }
  }

  function handleSaveVocabularyFromWord(word: WordBreakdown) {
    if (!requestProtectedAccess()) return null;

    const saved = saveVocabularyItem({
      chinese: word.chinese || word.word,
      pinyin: word.pinyin,
      meaning: word.meaning,
      partOfSpeech: word.partOfSpeech,
      hsk: word.hsk,
      sourceSentence: selectedSentence ?? undefined,
      sourcePdfName: fileName ?? undefined,
      exampleSentence: analysis?.examples?.[0]?.chinese,
    });
    setVocabularyItems(getVocabularyItems());
    setProgress(getProgressStats());
    return saved;
  }

  function handleSaveSelection() {
    if (!requestProtectedAccess()) return;
    if (!selectionTranslation) return;
    saveVocabularyItem({
      chinese: selectionTranslation.chinese || selectionText,
      pinyin: selectionTranslation.pinyin,
      meaning: selectionTranslation.meaning,
      partOfSpeech: selectionTranslation.partOfSpeech,
      hsk: selectionTranslation.hsk,
      sourceSentence: selectedSentence ?? undefined,
      sourcePdfName: fileName ?? undefined,
      exampleSentence: selectionTranslation.example,
    });
    setVocabularyItems(getVocabularyItems());
    setProgress(getProgressStats());
  }

  async function handleLogout() {
    await supabase?.auth.signOut();
    setUser(null);
    setAccessToken(null);
    setSelectedSentence(null);
    setAnalysis(null);
    setAnalysisError(null);
    setAuthPrompt(loginMessage);
    window.location.href = "/";
  }

  function handleUploadClick() {
    if (!requestProtectedAccess()) return;
    fileInputRef.current?.click();
  }

  return (
    <main className="min-h-screen bg-[#F5F7FB] text-slate-950 dark:bg-slate-950 dark:text-white">
      <input
        accept="application/pdf"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file && user && accessToken) void handleFile(file);
          event.currentTarget.value = "";
        }}
        ref={fileInputRef}
        type="file"
      />

      <AppHeader
        authLoading={authLoading}
        isDark={isDark}
        onLogout={() => void handleLogout()}
        onToggleVocabulary={() => setVocabularyOpen((open) => !open)}
        onToggleTheme={() => setIsDark((value) => !value)}
        onUploadClick={handleUploadClick}
        userEmail={user?.email ?? null}
        vocabularyCount={vocabularyItems.length}
      />

      <ProgressStatsBar stats={progress} />

      {!user || authPrompt ? (
        <div className="px-4 pt-3">
          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800 shadow-sm dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-100">
            {authPrompt ?? loginMessage}
          </div>
        </div>
      ) : null}

      {bilingualView ? (
        <div className="px-4 pt-3">
          <BilingualViewPanel
            onSelectSentence={(sentence) => void analyzeSentence(sentence)}
            selectedSentence={selectedSentence}
            sentences={sentences}
            translationCache={analysisCache}
          />
        </div>
      ) : null}

      <section className="grid min-h-[calc(100vh-9.5rem)] gap-4 p-4 xl:h-[calc(100vh-9.5rem)] xl:grid-cols-[45%_22%_33%] xl:overflow-hidden">
        <PDFViewerPanel
          canvasRef={canvasRef}
          fileName={fileName}
          hasPdf={Boolean(pdfDoc)}
          isLoading={isLoadingPdf}
          onNextPage={() => setPageNumber((page) => Math.min(totalPages, page + 1))}
          onPreviousPage={() => setPageNumber((page) => Math.max(1, page - 1))}
          onUploadClick={handleUploadClick}
          onZoomIn={() => setScale((value) => Math.min(2.2, Number((value + 0.1).toFixed(2))))}
          onZoomOut={() => setScale((value) => Math.max(0.7, Number((value - 0.1).toFixed(2))))}
          pageNumber={pageNumber}
          textLayerRef={textLayerRef}
          totalPages={totalPages}
        />

        <SentenceListPanel
          error={pdfError}
          isLoading={isLoadingPdf}
          onSelectSentence={(sentence) => void analyzeSentence(sentence)}
          onToggleBilingualView={() => setBilingualView((value) => !value)}
          selectedSentence={selectedSentence}
          sentenceDifficulties={sentenceDifficulties}
          showBilingualView={bilingualView}
          sentences={sentences}
        />

        <SentenceAnalysisPanel
          analysis={analysis}
          error={analysisError}
          isLoading={isAnalyzing}
          mode={mode}
          accessToken={accessToken}
          onModeChange={handleModeChange}
          onSaveWord={handleSaveVocabularyFromWord}
          selectedSentence={selectedSentence}
        />
      </section>

      {selectionPosition ? (
        <div data-selection-popup>
          <SelectionTranslationPopup
            error={selectionError}
            isLoading={selectionLoading}
            onAnalyzeSentence={(sentence) => void analyzeSentence(sentence)}
            onClose={() => setSelectionPosition(null)}
            onSaveWord={handleSaveSelection}
            position={selectionPosition}
            selectedText={selectionText}
            translation={selectionTranslation}
          />
        </div>
      ) : null}

      <VocabularyPanel
        items={vocabularyItems}
        onClose={() => setVocabularyOpen(false)}
        onItemsChange={(items) => {
          setVocabularyItems(items);
          setProgress(getProgressStats());
        }}
        open={vocabularyOpen}
      />
    </main>
  );
}
