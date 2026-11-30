import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/dictionaries";
import { getSeoPage, getAllSeoPages, getAlternateSlug } from "@/lib/seo-pages";
import { SeoHero } from "@/components/SeoHero";
import { SeoContent } from "@/components/SeoContent";
import { SeoFaq } from "@/components/SeoFaq";
import { RelatedPages } from "@/components/RelatedPages";
import { Security } from "@/components/Security";
import { TrustFacts } from "@/components/TrustFacts";
import { ComparisonTable } from "@/components/ComparisonTable";
import { softwareApplicationJsonLd } from "@/lib/structured-data";
import { getAllToolPageParams, getToolPageBySlug } from "@/lib/tool-pages";
import { getToolAlternate } from "@/lib/tools";
import { ToolPage } from "@/components/tools/ToolPage";

export async function generateStaticParams() {
  return [...getAllToolPageParams(), ...getAllSeoPages().map(({ lang, slug }) => ({ lang, slug }))];
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const BASE_URL = "https://firmalo.io";

  // Tool pages first (unir-pdf, jpg-a-pdf, …), then SEO landing pages.
  const toolPage = getToolPageBySlug(lang, slug);
  if (toolPage) {
    const alt = getToolAlternate(lang, slug)!;
    const own = `${BASE_URL}/${lang}/${slug}`;
    const other = `${BASE_URL}/${alt.lang}/${alt.slug}`;
    const esUrl = lang === "es" ? own : other;
    const ptUrl = lang === "pt" ? own : other;
    return {
      title: toolPage.content.title,
      description: toolPage.content.metaDescription,
      alternates: {
        canonical: own,
        languages: { es: esUrl, "pt-BR": ptUrl, "x-default": esUrl },
      },
      openGraph: {
        title: toolPage.content.h1,
        description: toolPage.content.metaDescription,
        url: own,
        siteName: "Firmalo",
        locale: lang === "pt" ? "pt_BR" : "es_ES",
        type: "website",
      },
    };
  }

  const pageData = getSeoPage(lang, slug);
  if (!pageData) return {};
  const alternate = getAlternateSlug(lang, slug);

  const languages: Record<string, string> = {
    [lang === "pt" ? "pt-BR" : "es"]: `${BASE_URL}/${lang}/${slug}`,
  };
  if (alternate) {
    const altLangKey = alternate.lang === "pt" ? "pt-BR" : "es";
    languages[altLangKey] = `${BASE_URL}/${alternate.lang}/${alternate.slug}`;
  }
  // x-default → Spanish version (project fallback). Use the ES slug if this
  // page has an ES alternate, otherwise fall back to the current URL.
  languages["x-default"] =
    lang === "es"
      ? `${BASE_URL}/${lang}/${slug}`
      : alternate && alternate.lang === "es"
        ? `${BASE_URL}/${alternate.lang}/${alternate.slug}`
        : `${BASE_URL}/${lang}/${slug}`;

  return {
    title: pageData.title,
    description: pageData.metaDescription,
    alternates: {
      canonical: `${BASE_URL}/${lang}/${slug}`,
      languages,
    },
    openGraph: {
      title: pageData.heroTitle,
      description: pageData.metaDescription,
      url: `${BASE_URL}/${lang}/${slug}`,
      siteName: "Firmalo",
      locale: lang === "pt" ? "pt_BR" : "es_ES",
      type: "website",
    },
  };
}

export default async function SeoPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = rawLang as Locale;

  const toolPage = getToolPageBySlug(lang, slug);
  if (toolPage) return <ToolPage lang={lang} tool={toolPage.tool} content={toolPage.content} />;

  const pageData = getSeoPage(lang, slug);
  if (!pageData) notFound();

  const dict = await getDictionary(lang);

  const faqTitle = lang === "es" ? "Preguntas frecuentes" : "Perguntas frequentes";
  const relatedTitle = lang === "es" ? "Páginas relacionadas" : "Páginas relacionadas";

  // JSON-LD BreadcrumbList
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: lang === "es" ? "Inicio" : "Início",
        item: `https://firmalo.io/${lang}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: pageData.heroTitle,
        item: `https://firmalo.io/${lang}/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationJsonLd(lang)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <SeoHero pageData={pageData} dict={dict} lang={lang} />
      <SeoContent sections={pageData.sections} ctaBlocks={pageData.ctaBlocks} lang={lang} />
      {pageData.comparison && (
        <ComparisonTable comparison={pageData.comparison} lang={lang} />
      )}
      <TrustFacts lang={lang} />
      <SeoFaq faq={pageData.faq} title={faqTitle} />
      <RelatedPages
        relatedSlugs={pageData.relatedSlugs}
        lang={lang}
        title={relatedTitle}
      />
      <Security dict={dict} />
    </>
  );
}
