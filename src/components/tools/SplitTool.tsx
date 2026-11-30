"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { trackEvent, fileSizeBucket } from "@/lib/analytics";
import {
  PdfOpError,
  checkSize,
  downloadBlob,
  extractPages,
  formatBytes,
  getPageCount,
  isPdfFile,
  parsePageRanges,
  pdfBlob,
  splitToZip,
} from "@/lib/pdf-ops";
import { getToolUi } from "@/lib/tool-pages";
import { BTN_PRIMARY, DropArea, ErrorMessage, FOCUS, FileRow, ResultCard, Spinner, ToolFrame, errorText, fill } from "./ToolShell";

type Mode = "range" | "each";

export function SplitTool({ lang }: { lang: Locale }) {
  const ui = getToolUi(lang);
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [pages, setPages] = useState(0);
  const [mode, setMode] = useState<Mode>("range");
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; name: string; message: string } | null>(null);

  async function onFiles(files: File[]) {
    setError(null);
    setResult(null);
    const f = files[0];
    try {
      if (!isPdfFile(f)) throw new PdfOpError("badType");
      checkSize(f);
      const buf = await f.arrayBuffer();
      const n = await getPageCount(buf);
      setFile(f);
      setBytes(buf);
      setPages(n);
      setRange("");
    } catch (e) {
      setError(errorText(ui, e));
    }
  }

  function reset() {
    setFile(null);
    setBytes(null);
    setResult(null);
    setError(null);
  }

  async function run() {
    if (!bytes || !file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      if (mode === "range") {
        const idx = parsePageRanges(range, pages);
        const out = await extractPages(bytes, idx);
        setResult({ blob: pdfBlob(out), name: ui.split.fileNameRange, message: fill(ui.split.resultRange, { n: idx.length }) });
      } else {
        const zip = await splitToZip(bytes, ui.split.zipPrefix);
        setResult({ blob: zip, name: ui.split.fileNameZip, message: fill(ui.split.resultEach, { n: pages }) });
      }
      trackEvent("tool_used", { tool_id: "split-pdf", split_mode: mode, size_bucket: fileSizeBucket(file.size) });
    } catch (e) {
      setError(errorText(ui, e));
      if (!(e instanceof PdfOpError)) trackEvent("tool_error", { tool_id: "split-pdf" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame>
      {!file ? (
        <>
          <DropArea ui={ui} accept="application/pdf,.pdf" multiple={false} hint={ui.dropHintPdf} onFiles={onFiles} />
          <ErrorMessage message={error} />
        </>
      ) : (
        <div>
          <ul>
            <FileRow ui={ui} index={0} total={1} name={file.name} meta={`${formatBytes(file.size)} · ${fill(ui.split.totalPages, { n: pages })}`} disabled={busy} onRemove={reset} />
          </ul>

          <fieldset className="mt-4" disabled={busy}>
            <legend className="text-sm font-semibold text-text">{ui.split.modeLabel}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(["range", "each"] as const).map((m) => (
                <label
                  key={m}
                  className={`flex items-center gap-3 min-h-[48px] rounded-xl border p-3 cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                    mode === m ? "border-primary bg-primary-light" : "border-border bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="split-mode"
                    value={m}
                    checked={mode === m}
                    onChange={() => {
                      setMode(m);
                      setResult(null);
                      setError(null);
                    }}
                    className="w-4 h-4 accent-[var(--color-primary)]"
                  />
                  <span className="text-sm font-semibold text-text">{m === "range" ? ui.split.modeRange : ui.split.modeEach}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {mode === "range" && (
            <div className="mt-4">
              <label htmlFor="split-range" className="block text-sm font-semibold text-text">
                {ui.split.rangeLabel}
              </label>
              <input
                id="split-range"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={range}
                disabled={busy}
                onChange={(e) => {
                  setRange(e.target.value);
                  setResult(null);
                  setError(null);
                }}
                placeholder={ui.split.rangePlaceholder}
                aria-describedby="split-range-help"
                className={`mt-1.5 w-full min-h-[48px] rounded-xl border border-border-hover bg-white px-4 text-base text-text ${FOCUS}`}
              />
              <p id="split-range-help" className="mt-1.5 text-xs text-text-secondary">
                {ui.split.rangeHelp}
              </p>
            </div>
          )}

          <ErrorMessage message={error} />
          {result ? (
            <div className="mt-4">
              <ResultCard ui={ui} message={result.message} fileName={result.name} onDownload={() => downloadBlob(result.blob, result.name)} onReset={reset} />
            </div>
          ) : (
            <button
              type="button"
              onClick={run}
              disabled={busy || (mode === "range" && range.trim() === "")}
              className={`${BTN_PRIMARY} mt-4 w-full`}
              data-testid="tool-run"
            >
              {busy ? (
                <>
                  <Spinner /> {ui.working}
                </>
              ) : mode === "range" ? (
                ui.split.actionRange
              ) : (
                ui.split.actionEach
              )}
            </button>
          )}
        </div>
      )}
    </ToolFrame>
  );
}
