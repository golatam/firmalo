import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { ToolDef } from "@/lib/tools";
import { PAGE_TOOLS, FEATURED_TOOL, toolHref } from "@/lib/tools";
import { getToolUi, type ToolId, type ToolPageContent } from "@/lib/tool-pages";
import { toolApplicationJsonLd } from "@/lib/structured-data";
import { SeoFaq } from "@/components/SeoFaq";
import { ToolIcon } from "@/components/ToolIcon";
import { ToolLoader } from "./ToolLoader";

export function ToolPage({
  lang,
  tool,
  content,
}: {
  lang: Locale;
  tool: ToolDef;
  content: ToolPageContent;
}) {
  const ui = getToolUi(lang);
  const slug = tool.slug![lang];
  const others = PAGE_TOOLS.filter((t) => t.id !== tool.id);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: ui.breadcrumbHome, item: `https://firmalo.io/${lang}` },
      { "@type": "ListItem", position: 2, name: tool.name[lang], item: `https://firmalo.io/${lang}/${slug}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            toolApplicationJsonLd(lang, { name: `Firmalo — ${tool.name[lang]}`, description: content.metaDescription, slug }),
          ),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <section className="py-10 sm:py-16 bg-gradient-to-b from-primary-light to-surface">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">{content.h1}</h1>
          <p className="mt-4 text-base sm:text-lg text-text-secondary max-w-2xl mx-auto">{content.subtitle}</p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            {ui.trustBadge}
          </div>
          <div className="mt-8">
            <ToolLoader toolId={tool.id as ToolId} lang={lang} />
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-surface" aria-labelledby="tool-how">
        <div className="max-w-3xl mx-auto px-4">
          <h2 id="tool-how" className="text-xl sm:text-2xl font-bold text-center text-text">{ui.howTitle}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {content.steps.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-2xl border border-border bg-surface-alt p-5">
                <span className="w-9 h-9 shrink-0 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-base font-semibold text-text">{s.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-text-secondary">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-surface-alt" aria-labelledby="tool-why">
        <div className="max-w-3xl mx-auto px-4">
          <h2 id="tool-why" className="text-xl sm:text-2xl font-bold text-center text-text">{ui.whyTitle}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {content.why.map((w) => (
              <li key={w.title} className="rounded-2xl border border-border bg-surface p-5">
                <span className="block text-base font-semibold text-text">{w.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-text-secondary">{w.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SeoFaq faq={content.faq} title={ui.faqTitle} />

      <section className="py-12 sm:py-16 bg-surface" aria-labelledby="tool-others">
        <div className="max-w-3xl mx-auto px-4">
          <h2 id="tool-others" className="text-xl sm:text-2xl font-bold text-center text-text">{ui.othersTitle}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {[FEATURED_TOOL, ...others].map((t) => (
              <li key={t.id}>
                <Link
                  href={toolHref(t, lang)!}
                  className="flex h-full items-start gap-3 rounded-2xl border border-border bg-surface-alt p-4 hover:border-border-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="w-10 h-10 shrink-0 rounded-xl bg-primary-light text-primary flex items-center justify-center">
                    <ToolIcon paths={t.icon} size={20} />
                  </span>
                  <span>
                    <span className="block text-base font-semibold text-text">{t.name[lang]}</span>
                    <span className="mt-0.5 block text-sm text-text-secondary">{t.description[lang]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
