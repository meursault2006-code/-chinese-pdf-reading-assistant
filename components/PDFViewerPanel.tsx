"use client";

import type { RefObject } from "react";
import { ChevronLeft, ChevronRight, FileText, Loader2, Upload, ZoomIn, ZoomOut } from "lucide-react";
import { Badge } from "@/components/Badge";
import { IconButton } from "@/components/IconButton";

type PDFViewerPanelProps = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  fileName: string | null;
  hasPdf: boolean;
  isLoading: boolean;
  onNextPage: () => void;
  onPreviousPage: () => void;
  onUploadClick: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  pageNumber: number;
  totalPages: number;
  textLayerRef: RefObject<HTMLDivElement | null>;
};

export function PDFViewerPanel({
  canvasRef,
  fileName,
  hasPdf,
  isLoading,
  onNextPage,
  onPreviousPage,
  onUploadClick,
  onZoomIn,
  onZoomOut,
  pageNumber,
  textLayerRef,
  totalPages,
}: PDFViewerPanelProps) {
  return (
    <section className="flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">Original PDF</h2>
            <div className="mt-2 flex min-w-0 items-center gap-2 text-sm text-slate-500">
              <FileText className="h-4 w-4 shrink-0 text-blue-600" />
              <span className="truncate">{fileName ?? "No PDF uploaded"}</span>
            </div>
          </div>
          <Badge tone={hasPdf ? "blue" : "gray"}>
            {hasPdf ? `${pageNumber} / ${totalPages}` : "0 / 0"}
          </Badge>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <IconButton
            aria-label="Previous page"
            disabled={!hasPdf || pageNumber <= 1}
            onClick={onPreviousPage}
            title="Previous page"
            type="button"
          >
            <ChevronLeft className="h-4 w-4" />
          </IconButton>
          <IconButton
            aria-label="Next page"
            disabled={!hasPdf || pageNumber >= totalPages}
            onClick={onNextPage}
            title="Next page"
            type="button"
          >
            <ChevronRight className="h-4 w-4" />
          </IconButton>
          <div className="mx-1 h-6 w-px bg-slate-200 dark:bg-slate-800" />
          <IconButton aria-label="Zoom out" disabled={!hasPdf} onClick={onZoomOut} title="Zoom out" type="button">
            <ZoomOut className="h-4 w-4" />
          </IconButton>
          <IconButton aria-label="Zoom in" disabled={!hasPdf} onClick={onZoomIn} title="Zoom in" type="button">
            <ZoomIn className="h-4 w-4" />
          </IconButton>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto bg-slate-100 p-5 reader-scrollbar dark:bg-slate-900/60">
        <div className="flex min-h-full items-start justify-center">
          {isLoading ? (
            <div className="mt-16 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              Loading and extracting PDF text...
            </div>
          ) : hasPdf ? (
            <div className="pdf-page-shell relative rounded-xl bg-white p-2 shadow-lg shadow-slate-900/12 dark:bg-slate-800">
              <canvas className="pdf-canvas rounded-lg bg-white" ref={canvasRef} />
              <div className="pdf-text-layer" ref={textLayerRef} />
            </div>
          ) : (
            <div className="mx-auto mt-10 w-full max-w-xl rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm dark:border-slate-700 dark:bg-slate-950">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-200">
                <Upload className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-slate-950 dark:text-white">Upload a Chinese PDF</h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                The reader will render the PDF, extract readable Chinese text, and create a sentence list for AI analysis.
              </p>
              <button
                className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
                onClick={onUploadClick}
                type="button"
              >
                <Upload className="h-4 w-4" />
                Choose PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
