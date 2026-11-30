"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { trackEvent, fileSizeBucket } from "@/lib/analytics";
import { MAX_MERGE_FILES, PdfOpError, checkSize, downloadBlob, formatBytes, imagesToPdf, pdfBlob, type PageMode } from "@/lib/pdf-ops";
import { getToolUi } from "@/lib/tool-pages";
import { BTN_PRIMARY, DropArea, ErrorMessage, FOCUS, FileRow, ResultCard, Spinner, ToolFrame, errorText, fill } from "./ToolShell";

interface Item {
  id: string;
  file: File;
  url: string;
}

let seq = 0;
const isImage = (f: File) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name);

export function ImagesToPdfTool({ lang }: { lang: Locale }) {
  const ui = getToolUi(lang);
  const [items, setItems] = useState<Item[]>([]);
  const [mode, setMode] = useState<PageMode>("fit");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; pages: number } | null>(null);
  const urls = useRef<string[]>([]);

  useEffect(() => {
    const list = urls.current;
    return () => list.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  function addFiles(files: File[]) {
    setError(null);
    setResult(null);
    const room = MAX_MERGE_FILES - items.length;
    let err: string | null = files.length > room ? ui.errors.tooMany : null;
    const fresh: Item[] = [];
    for (const file of files.slice(0, Math.max(0, room))) {
      try {
        if (!isImage(file)) throw new PdfOpError("badType");
        checkSize(file);
        const url = URL.createObjectURL(file);
        urls.current.push(url);
        fresh.push({ id: `i${++seq}`, file, url });
      } catch (e) {
        err = errorText(ui, e);
      }
    }
    setError(err);
    setItems((cur) => [...cur, ...fresh]);
  }

  function move(i: number, dir: -1 | 1) {
    setResult(null);
    setItems((cur) => {
      const next = cur.slice();
      [next[i], next[i + dir]] = [next[i + dir], next[i]];
      return next;
    });
  }

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const bytes = await imagesToPdf(items.map((i) => i.file), mode);
      setResult({ blob: pdfBlob(bytes), pages: items.length });
      trackEvent("tool_used", {
        tool_id: "jpg-to-pdf",
        file_count: items.length,
        page_mode: mode,
        size_bucket: fileSizeBucket(items.reduce((n, i) => n + i.file.size, 0)),
      });
    } catch (e) {
      setError(errorText(ui, e));
      if (!(e instanceof PdfOpError)) trackEvent("tool_error", { tool_id: "jpg-to-pdf" });
    } finally {
      setBusy(false);
    }
  }

  const accept = "image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,.jpg,.jpeg,.png,.webp";

  return (
    <ToolFrame>
      {items.length === 0 ? (
        <>
          <DropArea ui={ui} accept={accept} multiple hint={ui.dropHintImages} onFiles={addFiles} />
          <ErrorMessage message={error} />
        </>
      ) : (
        <div>
          <ul aria-label={ui.images.listLabel} className="space-y-2">
            {items.map((it, i) => (
              <FileRow
                key={it.id}
                ui={ui}
                index={i}
                total={items.length}
                name={it.file.name}
                meta={formatBytes(it.file.size)}
                thumbUrl={it.url}
                disabled={busy}
                onMove={(d) => move(i, d)}
                onRemove={() => {
                  setResult(null);
                  setItems((cur) => cur.filter((c) => c.id !== it.id));
                }}
              />
            ))}
          </ul>
          <div className="mt-3">
            <DropArea ui={ui} accept={accept} multiple hint="" onFiles={addFiles} compact disabled={busy || items.length >= MAX_MERGE_FILES} />
            {items.length >= MAX_MERGE_FILES && <p className="mt-2 text-xs text-text-secondary">{ui.filesLimit}</p>}
          </div>

          <fieldset className="mt-4" disabled={busy}>
            <legend className="text-sm font-semibold text-text">{ui.images.pageSize}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(["fit", "a4"] as const).map((m) => (
                <label
                  key={m}
                  className={`flex items-start gap-3 min-h-[56px] rounded-xl border p-3 cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                    mode === m ? "border-primary bg-primary-light" : "border-border bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="page-mode"
                    value={m}
                    checked={mode === m}
                    onChange={() => {
                      setMode(m);
                      setResult(null);
                    }}
                    className="mt-1 w-4 h-4 accent-[var(--color-primary)]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-text">{m === "fit" ? ui.images.fit : ui.images.a4}</span>
                    <span className="block text-xs text-text-secondary">{m === "fit" ? ui.images.fitHint : ui.images.a4Hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <ErrorMessage message={error} />
          {result ? (
            <div className="mt-4">
              <ResultCard
                ui={ui}
                message={fill(ui.images.result, { n: result.pages })}
                fileName={ui.images.fileName}
                onDownload={() => downloadBlob(result.blob, ui.images.fileName)}
                onReset={() => {
                  setItems([]);
                  setResult(null);
                }}
              />
            </div>
          ) : (
            <button type="button" onClick={run} disabled={busy} className={`${BTN_PRIMARY} ${FOCUS} mt-4 w-full`} data-testid="tool-run">
              {busy ? (
                <>
                  <Spinner /> {ui.working}
                </>
              ) : (
                ui.images.action
              )}
            </button>
          )}
        </div>
      )}
    </ToolFrame>
  );
}
