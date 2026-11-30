import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { Dictionary } from "@/lib/dictionaries";
import { TOOLS, toolHref } from "@/lib/tools";
import { Chevron, ToolIcon } from "./ToolIcon";

const SOON_BADGE =
  "inline-flex items-center h-[22px] px-2 rounded-full bg-slate-100 border border-border text-[11.5px] font-semibold text-text-secondary whitespace-nowrap";

// Every tool is an equal card: active ones link to their page, "soon" ones are
// muted with a badge. Built from the registry, so a new tool is one entry there.
export function ToolsGrid({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  return (
    <section className="py-10 sm:py-14" aria-labelledby="tools-heading">
      <div className="max-w-5xl mx-auto px-4">
        <div className="text-xs font-semibold tracking-[0.06em] uppercase text-primary">{dict.tools.tag}</div>
        <h2 id="tools-heading" className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-text">
          {dict.tools.title}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{dict.tools.subtitle}</p>

        <ul className="mt-6 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => {
            const href = toolHref(tool, lang);
            const cls = "h-full flex flex-col rounded-2xl border border-border bg-surface-alt p-5";
            const body = (
              <>
                <span className="flex items-start justify-between gap-2">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                      href ? "bg-primary-light text-primary" : "bg-slate-100 text-text-secondary"
                    }`}
                  >
                    <ToolIcon paths={tool.icon} size={20} />
                  </span>
                  {!href && <span className={SOON_BADGE}>{dict.tools.soon}</span>}
                </span>
                <span className={`mt-4 text-[17px] font-bold ${href ? "text-text" : "text-slate-700"}`}>{tool.name[lang]}</span>
                <span className="mt-1 text-sm leading-normal text-slate-600">{tool.description[lang]}</span>
                {href && (
                  <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                    {dict.tools.available}
                    <Chevron dir="right" size={16} />
                  </span>
                )}
              </>
            );
            return (
              <li key={tool.id}>
                {href ? (
                  <Link
                    href={href}
                    className={`${cls} hover:border-primary hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
                  >
                    {body}
                  </Link>
                ) : (
                  <div aria-disabled="true" className={cls}>
                    {body}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
