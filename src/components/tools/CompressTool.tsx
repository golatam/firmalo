"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { trackEvent, fileSizeBucket } from "@/lib/analytics";
import {
  PdfOpError,
  checkSize,
  compressPdf,
  downloadBlob,
  formatBytes,
  getPageCount,
  isPdfFile,
  pdfBlob,
  type CompressQuality,
} from "@/lib/pdf-ops";
import { getToolUi } from "@/lib/tool-pages";
import { BTN_PRIMARY, BTN_SECONDARY, DropArea, ErrorMessage, FileRow, Spinner, ToolFrame, errorText, fill } from "./ToolShell";

export function CompressTool({ lang }: { lang: Locale }) {
  const ui = getToolUi(lang);
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState(0);
  const [quality, setQuality] = useState<CompressQuality>("medium");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<[number, number] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob } | null>(null);

  async function onFiles(files: File[]) {
    setError(null);
    setResult(null);
    const f = files[0];
    try {
      if (!isPdfFile(f)) throw new PdfOpError("badType");
      checkSize(f);
      setPages(await getPageCount(await f.arrayBuffer()));
      setFile(f);
    } catch (e) {
      setError(errorText(ui, e));
    }
  }

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(null);
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    setProgress([0, pages]);
    try {
      const out = await compressPdf(await file.arrayBuffer(), quality, (d, t) => setProgress([d, t]));
      const blob = pdfBlob(out);
      setResult({ blob });
      trackEvent("tool_used", {
        tool_id: "compress-pdf",
        quality,
        size_bucket: fileSizeBucket(file.size),
        smaller: blob.size < file.size ? "yes" : "no",
      });
    } catch (e) {
      setError(errorText(ui, e));
      if (!(e instanceof PdfOpError)) trackEvent("tool_error", { tool_id: "compress-pdf" });
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const smaller = result && file ? result.blob.size < file.size : false;
  const pct = result && file && smaller ? Math.round((1 - result.blob.size / file.size) * 100) : 0;
  const q: { id: CompressQuality; label: string }[] = [
    { id: "low", label: ui.compress.low },
    { id: "medium", label: ui.compress.medium },
    { id: "high", label: ui.compress.high },
  ];

  return (
    <ToolFrame>
      {!file ? (
        <>
          <DropArea ui={ui} accept="application/pdf,.pdf" multiple={false} hint={ui.dropHintPdf} onFiles={onFiles} />
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{ui.compress.textWarning}</p>
          <ErrorMessage message={error} />
        </>
      ) : (
        <div>
          <ul>
            <FileRow ui={ui} index={0} total={1} name={file.name} meta={`${formatBytes(file.size)} · ${fill(ui.pagesCount, { n: pages })}`} disabled={busy} onRemove={reset} />
          </ul>

          <fieldset className="mt-4" disabled={busy}>
            <legend className="text-sm font-semibold text-text">{ui.compress.qualityLabel}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {q.map((o) => (
                <label
                  key={o.id}
                  className={`flex items-center gap-3 min-h-[48px] rounded-xl border p-3 cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                    quality === o.id ? "border-primary bg-primary-light" : "border-border bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="compress-quality"
                    value={o.id}
                    checked={quality === o.id}
                    onChange={() => {
                      setQuality(o.id);
                      setResult(null);
                    }}
                    className="w-4 h-4 accent-[var(--color-primary)]"
                  />
                  <span className="text-sm font-semibold text-text">{o.label}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-text-secondary">{ui.compress.qualityHint}</p>
          </fieldset>

          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{ui.compress.textWarning}</p>

          <ErrorMessage message={error} />

          {result ? (
            <div
              role="status"
              data-testid="tool-result"
              className={`mt-4 rounded-2xl border p-5 text-center ${smaller ? "border-green-200 bg-green-50" : "border-amber-300 bg-amber-50"}`}
            >
              <dl className="flex justify-center gap-8 text-sm">
                <div>
                  <dt className="text-text-secondary">{ui.compress.before}</dt>
                  <dd className="text-lg font-bold text-text" data-testid="size-before">{formatBytes(file.size)}</dd>
                </div>
                <div>
                  <dt className="text-text-secondary">{ui.compress.after}</dt>
                  <dd className="text-lg font-bold text-text" data-testid="size-after">{formatBytes(result.blob.size)}</dd>
                </div>
              </dl>
              {smaller ? (
                <p className="mt-3 text-base font-semibold text-green-800">{fill(ui.compress.saved, { p: pct })}</p>
              ) : (
                <>
                  <p className="mt-3 text-base font-semibold text-amber-900">{ui.compress.biggerTitle}</p>
                  <p className="mt-1 text-sm text-amber-900">{ui.compress.biggerText}</p>
                </>
              )}
              <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
                {smaller ? (
                  <button type="button" className={BTN_PRIMARY} data-testid="tool-download" onClick={() => downloadBlob(result.blob, ui.compress.fileName)}>
                    {ui.download} {ui.compress.fileName}
                  </button>
                ) : (
                  <>
                    <button type="button" className={BTN_PRIMARY} data-testid="tool-download-original" onClick={() => downloadBlob(file, file.name)}>
                      {ui.compress.keepOriginal}
                    </button>
                    <button type="button" className={BTN_SECONDARY} data-testid="tool-download" onClick={() => downloadBlob(result.blob, ui.compress.fileName)}>
                      {ui.compress.downloadAnyway}
                    </button>
                  </>
                )}
                <button type="button" className={BTN_SECONDARY} onClick={reset}>
                  {ui.startOver}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={run} disabled={busy} className={`${BTN_PRIMARY} mt-4 w-full`} data-testid="tool-run">
              {busy ? (
                <>
                  <Spinner /> {ui.working} {progress ? `${progress[0]}/${progress[1]}` : ""}
                </>
              ) : (
                ui.compress.action
              )}
            </button>
          )}
        </div>
      )}
    </ToolFrame>
  );
}
