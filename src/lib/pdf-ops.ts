// Pure, browser-only PDF operations behind the free tools (merge, images → PDF,
// split, compress). Everything runs in the user's browser: nothing here does a
// network request. pdf-lib / pdfjs-dist / jszip are imported lazily so they
// never weigh on pages that don't use them.

import type { PDFDocument } from "pdf-lib";

export const MAX_FILE_BYTES = 100 * 1024 * 1024; // 100 MB per file
export const MAX_MERGE_FILES = 30;

export type PdfOpErrorCode =
  | "encrypted"
  | "corrupt"
  | "tooLarge"
  | "badType"
  | "badRange"
  | "empty"
  | "imageFailed"
  | "memory";

export class PdfOpError extends Error {
  code: PdfOpErrorCode;
  constructor(code: PdfOpErrorCode) {
    super(code);
    this.code = code;
  }
}

/** Copy into a fresh ArrayBuffer-backed array (pdf.js transfers/detaches its input). */
function toU8(buf: ArrayBuffer | Uint8Array): Uint8Array {
  return buf instanceof Uint8Array ? buf.slice() : new Uint8Array(buf.slice(0));
}

export function isPdfFile(file: File): boolean {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}

export function checkSize(file: File) {
  if (file.size > MAX_FILE_BYTES) throw new PdfOpError("tooLarge");
}

async function loadPdf(bytes: ArrayBuffer | Uint8Array): Promise<PDFDocument> {
  const { PDFDocument, EncryptedPDFError } = await import("pdf-lib");
  try {
    return await PDFDocument.load(toU8(bytes));
  } catch (e) {
    if (e instanceof EncryptedPDFError) throw new PdfOpError("encrypted");
    throw new PdfOpError("corrupt");
  }
}

/** Page count of a PDF; throws PdfOpError("encrypted" | "corrupt"). */
export async function getPageCount(bytes: ArrayBuffer | Uint8Array): Promise<number> {
  const doc = await loadPdf(bytes);
  return doc.getPageCount();
}

// ---------------------------------------------------------------- merge

export async function mergePdfs(
  inputs: (ArrayBuffer | Uint8Array)[],
  onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
  if (inputs.length === 0) throw new PdfOpError("empty");
  const { PDFDocument } = await import("pdf-lib");
  const out = await PDFDocument.create();
  for (let i = 0; i < inputs.length; i++) {
    const src = await loadPdf(inputs[i]);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
    onProgress?.(i + 1, inputs.length);
  }
  return out.save();
}

// ---------------------------------------------------------------- split

/**
 * Parses "1-3,5" into zero-based page indices (order kept, duplicates removed).
 * Throws PdfOpError("badRange") for anything malformed or out of bounds.
 */
export function parsePageRanges(input: string, total: number): number[] {
  const parts = input
    .split(/[,;]/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) throw new PdfOpError("badRange");
  const seen = new Set<number>();
  const result: number[] = [];
  for (const part of parts) {
    const m = /^(\d+)\s*(?:[-–]\s*(\d+))?$/.exec(part);
    if (!m) throw new PdfOpError("badRange");
    const from = Number(m[1]);
    const to = m[2] ? Number(m[2]) : from;
    if (from < 1 || to < from || to > total) throw new PdfOpError("badRange");
    for (let n = from; n <= to; n++) {
      if (!seen.has(n)) {
        seen.add(n);
        result.push(n - 1);
      }
    }
  }
  return result;
}

export async function extractPages(
  bytes: ArrayBuffer | Uint8Array,
  indices: number[],
): Promise<Uint8Array> {
  if (indices.length === 0) throw new PdfOpError("empty");
  const { PDFDocument } = await import("pdf-lib");
  const src = await loadPdf(bytes);
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, indices);
  pages.forEach((p) => out.addPage(p));
  return out.save();
}

/** Every page as its own PDF, zipped. `prefix` → `prefix-001.pdf`. */
export async function splitToZip(
  bytes: ArrayBuffer | Uint8Array,
  prefix: string,
  onProgress?: (done: number, total: number) => void,
): Promise<Blob> {
  const [{ default: JSZip }, { PDFDocument }] = await Promise.all([import("jszip"), import("pdf-lib")]);
  const src = await loadPdf(bytes);
  const total = src.getPageCount();
  const pad = Math.max(3, String(total).length);
  const zip = new JSZip();
  for (let i = 0; i < total; i++) {
    const out = await PDFDocument.create();
    const [page] = await out.copyPages(src, [i]);
    out.addPage(page);
    zip.file(`${prefix}-${String(i + 1).padStart(pad, "0")}.pdf`, await out.save());
    onProgress?.(i + 1, total);
    // Let the UI repaint on big documents.
    if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0));
  }
  return zip.generateAsync({ type: "blob", compression: "STORE" });
}

// ---------------------------------------------------------------- images → PDF

export type PageMode = "fit" | "a4";

const A4 = { w: 595.28, h: 841.89 };
const A4_MARGIN = 36;
const MAX_IMAGE_SIDE = 6000; // canvas safety cap

/** Reads the EXIF orientation (1–8) from a JPEG, or 1 when absent. */
function jpegOrientation(bytes: Uint8Array): number {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let off = 2;
  while (off + 4 < view.byteLength) {
    if (view.getUint8(off) !== 0xff) return 1;
    const marker = view.getUint8(off + 1);
    const size = view.getUint16(off + 2);
    if (marker === 0xe1 && view.getUint32(off + 4) === 0x45786966) {
      const tiff = off + 10;
      const little = view.getUint16(tiff) === 0x4949;
      const ifd = tiff + view.getUint32(tiff + 4, little);
      const entries = view.getUint16(ifd, little);
      for (let i = 0; i < entries; i++) {
        const e = ifd + 2 + i * 12;
        if (view.getUint16(e, little) === 0x0112) return view.getUint16(e + 8, little);
      }
      return 1;
    }
    if (marker === 0xda) return 1;
    off += 2 + size;
  }
  return 1;
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new PdfOpError("imageFailed"))), type, quality),
  );
}

/** Decodes any browser-supported image via canvas (EXIF rotation applied) → PNG or JPEG bytes. */
async function reencodeViaCanvas(file: File, asPng: boolean): Promise<{ bytes: Uint8Array; png: boolean }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new PdfOpError("imageFailed");
  }
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PdfOpError("memory");
  if (!asPng) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = asPng ? await canvasToBlob(canvas, "image/png") : await canvasToBlob(canvas, "image/jpeg", 0.92);
  canvas.width = canvas.height = 0;
  return { bytes: new Uint8Array(await blob.arrayBuffer()), png: asPng };
}

export async function imagesToPdf(
  files: File[],
  mode: PageMode,
  onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
  if (files.length === 0) throw new PdfOpError("empty");
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const raw = new Uint8Array(await file.arrayBuffer());
    const isPng = file.type === "image/png" || (raw[0] === 0x89 && raw[1] === 0x50);
    const isJpg = file.type === "image/jpeg" || (raw[0] === 0xff && raw[1] === 0xd8);

    let image;
    try {
      if (isPng) {
        image = await doc.embedPng(raw);
      } else if (isJpg && jpegOrientation(raw) === 1) {
        image = await doc.embedJpg(raw);
      } else {
        // WebP/GIF/BMP/AVIF… or a rotated JPEG: decode in the browser, then embed.
        const hasAlpha = !isJpg && /webp|gif|avif/.test(file.type);
        const re = await reencodeViaCanvas(file, hasAlpha);
        image = re.png ? await doc.embedPng(re.bytes) : await doc.embedJpg(re.bytes);
      }
    } catch (e) {
      if (e instanceof PdfOpError) throw e;
      throw new PdfOpError("imageFailed");
    }

    if (mode === "fit") {
      // 1 px = 0.75 pt (96 dpi); keeps the image at its natural look.
      const w = image.width * 0.75;
      const h = image.height * 0.75;
      const page = doc.addPage([w, h]);
      page.drawImage(image, { x: 0, y: 0, width: w, height: h });
    } else {
      const landscape = image.width > image.height;
      const pw = landscape ? A4.h : A4.w;
      const ph = landscape ? A4.w : A4.h;
      const page = doc.addPage([pw, ph]);
      const maxW = pw - A4_MARGIN * 2;
      const maxH = ph - A4_MARGIN * 2;
      const k = Math.min(maxW / image.width, maxH / image.height, 1 / 0.75);
      const w = image.width * k;
      const h = image.height * k;
      page.drawImage(image, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
    }
    onProgress?.(i + 1, files.length);
  }
  return doc.save();
}

// ---------------------------------------------------------------- compress

export type CompressQuality = "low" | "medium" | "high";

// scale = render resolution relative to the PDF's 72 dpi; q = JPEG quality.
const QUALITY: Record<CompressQuality, { scale: number; q: number }> = {
  low: { scale: 1, q: 0.5 },
  medium: { scale: 1.5, q: 0.65 },
  high: { scale: 2, q: 0.8 },
};
const MAX_CANVAS_PIXELS = 16_000_000;

/**
 * Re-renders every page to a JPEG and rebuilds the PDF from those images.
 * The text layer is lost (pages become pictures) — fine for scans/photos.
 */
export async function compressPdf(
  bytes: ArrayBuffer | Uint8Array,
  quality: CompressQuality,
  onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
  await import("@/lib/pdf-worker");
  const { getDocument } = await import("pdfjs-dist");
  const { PDFDocument } = await import("pdf-lib");
  const { scale, q } = QUALITY[quality];

  let pdf;
  try {
    pdf = await getDocument({ data: toU8(bytes) }).promise;
  } catch (e) {
    if ((e as { name?: string })?.name === "PasswordException") throw new PdfOpError("encrypted");
    throw new PdfOpError("corrupt");
  }

  const out = await PDFDocument.create();
  const canvas = document.createElement("canvas");
  try {
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const base = page.getViewport({ scale: 1 });
      let s = scale;
      const px = base.width * s * (base.height * s);
      if (px > MAX_CANVAS_PIXELS) s *= Math.sqrt(MAX_CANVAS_PIXELS / px);
      const viewport = page.getViewport({ scale: s });
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new PdfOpError("memory");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      const blob = await canvasToBlob(canvas, "image/jpeg", q);
      const img = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      const p = out.addPage([base.width, base.height]);
      p.drawImage(img, { x: 0, y: 0, width: base.width, height: base.height });
      page.cleanup();
      onProgress?.(n, pdf.numPages);
    }
  } finally {
    canvas.width = canvas.height = 0;
    await pdf.destroy();
  }
  return out.save();
}

// ---------------------------------------------------------------- helpers

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
