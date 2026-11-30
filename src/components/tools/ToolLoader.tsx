"use client";

import dynamic from "next/dynamic";
import type { Locale } from "@/lib/i18n";
import type { ToolId } from "@/lib/tool-pages";

// Tools are client-only (pdf-lib / pdf.js / canvas), loaded after hydration —
// same pattern as SigningToolLoader. SEO copy around them renders on the server.
const loading = () => (
  <div className="rounded-2xl border-2 border-dashed border-border-hover bg-white p-12 flex items-center justify-center">
    <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const MergeTool = dynamic(() => import("./MergeTool").then((m) => ({ default: m.MergeTool })), { ssr: false, loading });
const ImagesToPdfTool = dynamic(() => import("./ImagesToPdfTool").then((m) => ({ default: m.ImagesToPdfTool })), { ssr: false, loading });
const SplitTool = dynamic(() => import("./SplitTool").then((m) => ({ default: m.SplitTool })), { ssr: false, loading });
const CompressTool = dynamic(() => import("./CompressTool").then((m) => ({ default: m.CompressTool })), { ssr: false, loading });

export function ToolLoader({ toolId, lang }: { toolId: ToolId; lang: Locale }) {
  switch (toolId) {
    case "merge-pdf":
      return <MergeTool lang={lang} />;
    case "jpg-to-pdf":
      return <ImagesToPdfTool lang={lang} />;
    case "split-pdf":
      return <SplitTool lang={lang} />;
    case "compress-pdf":
      return <CompressTool lang={lang} />;
  }
}
