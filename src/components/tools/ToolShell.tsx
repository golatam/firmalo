"use client";

import { useCallback, useId, useRef, useState } from "react";
import { PdfOpError } from "@/lib/pdf-ops";
import type { ToolUi } from "@/lib/tool-pages";

// Shared building blocks for the four browser-only PDF tools: drop zone,
// reorderable file rows, error + result cards. 44px minimum touch targets,
// aria labels and visible focus throughout.

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
export const BTN_PRIMARY = `inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-primary text-white text-base font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${FOCUS}`;
export const BTN_SECONDARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-border bg-white text-sm font-semibold text-slate-700 hover:border-border-hover hover:bg-surface-alt transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${FOCUS}`;
export const ICON_BTN = `inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-600 hover:bg-primary-light hover:text-primary disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed ${FOCUS}`;

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function errorText(ui: ToolUi, e: unknown): string {
  if (e instanceof PdfOpError) return ui.errors[e.code] ?? ui.errors.generic;
  if (e instanceof RangeError) return ui.errors.memory;
  return ui.errors.generic;
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin ${className}`}
    />
  );
}

export function DropArea({
  ui,
  accept,
  multiple,
  hint,
  onFiles,
  compact = false,
  disabled = false,
}: {
  ui: ToolUi;
  accept: string;
  multiple: boolean;
  hint: string;
  onFiles: (files: File[]) => void;
  compact?: boolean;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const inputId = useId();

  const pick = useCallback(
    (list: FileList | null) => {
      if (!list || list.length === 0) return;
      onFiles(Array.from(list));
    },
    [onFiles],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) pick(e.dataTransfer.files);
      }}
      className={`rounded-2xl border-2 border-dashed text-center transition-colors ${
        dragging ? "border-primary bg-primary-light" : "border-border-hover bg-white"
      } ${compact ? "p-4" : "p-8 sm:p-10"}`}
    >
      {!compact && (
        <>
          <p className="text-lg font-semibold text-text">{ui.dropTitle}</p>
          <p className="mt-1 text-sm text-text-secondary">{hint}</p>
        </>
      )}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        data-testid="tool-file-input"
        onChange={(e) => {
          pick(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className={compact ? BTN_SECONDARY : `${BTN_PRIMARY} ${compact ? "" : "mt-5"}`}
      >
        {compact ? ui.addMore : ui.chooseButton}
      </button>
    </div>
  );
}

export function ErrorMessage({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}
    </p>
  );
}

export function FileRow({
  ui,
  index,
  total,
  name,
  meta,
  error,
  thumbUrl,
  disabled,
  onMove,
  onRemove,
}: {
  ui: ToolUi;
  index: number;
  total: number;
  name: string;
  meta?: string;
  error?: string;
  thumbUrl?: string;
  disabled?: boolean;
  onMove?: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2">
      <span className="w-6 shrink-0 text-center text-sm font-semibold text-text-secondary" aria-hidden="true">
        {index + 1}
      </span>
      {thumbUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumbUrl} alt="" className="w-10 h-10 shrink-0 rounded-md object-cover border border-border" />
      )}
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-sm font-medium text-text" title={name}>
          {name}
        </span>
        {error ? (
          <span className="block text-xs text-red-600">{error}</span>
        ) : (
          meta && <span className="block text-xs text-text-secondary">{meta}</span>
        )}
      </span>
      {onMove && (
        <>
          <button
            type="button"
            className={ICON_BTN}
            disabled={disabled || index === 0}
            onClick={() => onMove(-1)}
            aria-label={`${ui.moveUp}: ${name}`}
          >
            <Arrow dir="up" />
          </button>
          <button
            type="button"
            className={ICON_BTN}
            disabled={disabled || index === total - 1}
            onClick={() => onMove(1)}
            aria-label={`${ui.moveDown}: ${name}`}
          >
            <Arrow dir="down" />
          </button>
        </>
      )}
      <button
        type="button"
        className={ICON_BTN}
        disabled={disabled}
        onClick={onRemove}
        aria-label={`${ui.remove}: ${name}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </li>
  );
}

function Arrow({ dir }: { dir: "up" | "down" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {dir === "up" ? <path d="m6 15 6-6 6 6" /> : <path d="m6 9 6 6 6-6" />}
    </svg>
  );
}

export function ResultCard({
  ui,
  message,
  fileName,
  onDownload,
  onReset,
  children,
}: {
  ui: ToolUi;
  message: string;
  fileName: string;
  onDownload: () => void;
  onReset: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-center" role="status" data-testid="tool-result">
      <p className="text-base font-semibold text-green-800">{message}</p>
      {children}
      <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
        <button type="button" onClick={onDownload} className={BTN_PRIMARY} data-testid="tool-download">
          {ui.download} {fileName}
        </button>
        <button type="button" onClick={onReset} className={BTN_SECONDARY}>
          {ui.startOver}
        </button>
      </div>
    </div>
  );
}

export function ToolFrame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-2xl text-left">{children}</div>;
}
