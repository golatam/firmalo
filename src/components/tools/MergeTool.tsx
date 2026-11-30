"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { trackEvent, fileSizeBucket } from "@/lib/analytics";
import {
  MAX_MERGE_FILES,
  PdfOpError,
  checkSize,
  downloadBlob,
  formatBytes,
  getPageCount,
  isPdfFile,
  mergePdfs,
  pdfBlob,
} from "@/lib/pdf-ops";
import { getToolUi } from "@/lib/tool-pages";
import { BTN_PRIMARY, DropArea, ErrorMessage, FileRow, ResultCard, Spinner, ToolFrame, errorText, fill } from "./ToolShell";

interface Item {
  id: string;
  file: File;
  pages?: number;
  error?: string;
}

let seq = 0;

export function MergeTool({ lang }: { lang: Locale }) {
  const ui = getToolUi(lang);
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; pages: number } | null>(null);

  async function addFiles(files: File[]) {
    setError(null);
    setResult(null);
    const room = MAX_MERGE_FILES - items.length;
    if (files.length > room) setError(ui.errors.tooMany);
    const accepted = files.slice(0, Math.max(0, room));
    const fresh: Item[] = accepted.map((file) => {
      let err: string | undefined;
      if (!isPdfFile(file)) err = ui.errors.badType;
      else
        try {
          checkSize(file);
        } catch (e) {
          err = errorText(ui, e);
        }
      return { id: `m${++seq}`, file, error: err };
    });
    setItems((cur) => [...cur, ...fresh]);
    // Read page counts (also catches encrypted / corrupt files early).
    for (const it of fresh) {
      if (it.error) continue;
      try {
        const pages = await getPageCount(await it.file.arrayBuffer());
        setItems((cur) => cur.map((c) => (c.id === it.id ? { ...c, pages } : c)));
      } catch (e) {
        setItems((cur) => cur.map((c) => (c.id === it.id ? { ...c, error: errorText(ui, e) } : c)));
      }
    }
  }

  function move(i: number, dir: -1 | 1) {
    setResult(null);
    setItems((cur) => {
      const next = cur.slice();
      [next[i], next[i + dir]] = [next[i + dir], next[i]];
      return next;
    });
  }

  function remove(id: string) {
    setResult(null);
    setError(null);
    setItems((cur) => cur.filter((c) => c.id !== id));
  }

  const hasErrors = items.some((i) => i.error);
  const pending = items.some((i) => !i.error && i.pages === undefined);
  const canRun = items.length >= 2 && !hasErrors && !pending && !busy;

  async function run() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const buffers = [];
      for (const it of items) buffers.push(await it.file.arrayBuffer());
      const bytes = await mergePdfs(buffers);
      const pages = items.reduce((n, i) => n + (i.pages ?? 0), 0);
      setResult({ blob: pdfBlob(bytes), pages });
      trackEvent("tool_used", {
        tool_id: "merge-pdf",
        file_count: items.length,
        size_bucket: fileSizeBucket(items.reduce((n, i) => n + i.file.size, 0)),
      });
    } catch (e) {
      setError(errorText(ui, e));
      if (!(e instanceof PdfOpError)) trackEvent("tool_error", { tool_id: "merge-pdf" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame>
      {items.length === 0 ? (
        <DropArea ui={ui} accept="application/pdf,.pdf" multiple hint={ui.dropHintPdf} onFiles={addFiles} />
      ) : (
        <div>
          <ul aria-label={ui.merge.listLabel} className="space-y-2">
            {items.map((it, i) => (
              <FileRow
                key={it.id}
                ui={ui}
                index={i}
                total={items.length}
                name={it.file.name}
                meta={[formatBytes(it.file.size), it.pages ? fill(ui.pagesCount, { n: it.pages }) : ""].filter(Boolean).join(" · ")}
                error={it.error}
                disabled={busy}
                onMove={(d) => move(i, d)}
                onRemove={() => remove(it.id)}
              />
            ))}
          </ul>
          <div className="mt-3">
            <DropArea ui={ui} accept="application/pdf,.pdf" multiple hint="" onFiles={addFiles} compact disabled={busy || items.length >= MAX_MERGE_FILES} />
            {items.length >= MAX_MERGE_FILES && <p className="mt-2 text-xs text-text-secondary">{ui.filesLimit}</p>}
          </div>
          {items.length < 2 && <p className="mt-3 text-sm text-text-secondary">{ui.merge.minFiles}</p>}
          <ErrorMessage message={error} />
          {result ? (
            <div className="mt-4">
              <ResultCard
                ui={ui}
                message={fill(ui.merge.result, { n: result.pages })}
                fileName={ui.merge.fileName}
                onDownload={() => downloadBlob(result.blob, ui.merge.fileName)}
                onReset={() => {
                  setItems([]);
                  setResult(null);
                }}
              />
            </div>
          ) : (
            <button type="button" onClick={run} disabled={!canRun} className={`${BTN_PRIMARY} mt-4 w-full`} data-testid="tool-run">
              {busy ? (
                <>
                  <Spinner /> {ui.working}
                </>
              ) : (
                ui.merge.action
              )}
            </button>
          )}
        </div>
      )}
    </ToolFrame>
  );
}
