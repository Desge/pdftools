// ─── SEO Utilities: metadata, JSON-LD, titles ───
import type { Metadata } from "next";
import type { ToolMeta, ConversionPair } from "./types";
import { SUPPORTED_LOCALES, t } from "./i18n";

const SITE_NAME = "toolconv — Free Online PDF Tools";
export const SITE_URL = "https://pdf.toolconv.com";
export const ROOT_SITE_URL = "https://toolconv.com";
const SITE_DESCRIPTION =
  "Free online PDF tools that run entirely in your browser. Merge, split, compress, convert, and edit PDFs — no upload, no sign-up, 100% private.";

/** Default OG image path (for static pages — pricing, about, etc.) */
const OG_IMAGE = `${SITE_URL}/og/default.png`;

/** Tool-specific OG image path — uses slug to generate unique OG images */
function toolOgImage(slug: string): string {
  return `${SITE_URL}/og/${slug}.png`;
}

/** Map locale codes to Open Graph locale values */
export function ogLocale(locale: string): string {
  const map: Record<string, string> = {
    en: "en_US", zh: "zh_CN", ja: "ja_JP", ko: "ko_KR",
    es: "es_ES", fr: "fr_FR", de: "de_DE", pt: "pt_BR",
    ru: "ru_RU", ar: "ar_SA", hi: "hi_IN", it: "it_IT",
  };
  return map[locale] || "en_US";
}

/** Build hreflang alternates for a given path (e.g. "/tools/merge-pdf") */
export function hreflangAlternates(path: string = "", locale: string = "en"): NonNullable<Metadata["alternates"]>["languages"] {
  const languages: Record<string, string> = {
    "x-default": `${SITE_URL}${path}`,
  };
  for (const loc of SUPPORTED_LOCALES) {
    languages[loc] = `${SITE_URL}/${loc}${path}`;
  }
  return languages;
}

/** Base metadata for the entire site */
export function baseMeta(): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: SITE_NAME,
      template: `%s | toolconv`,
    },
    description: SITE_DESCRIPTION,
    keywords: [
      "pdf tools",
      "free pdf editor",
      "merge pdf",
      "compress pdf",
      "pdf converter",
      "online pdf tools",
      "no upload pdf tools",
    ],
    authors: [{ name: "toolconv" }],
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      images: [OG_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: "/favicon.ico",
    },
    // Google Site Verification — replace with your real verification code from Google Search Console
    verification: {
      google: "toolconv-pdf-site",
    },
  };
}

/** 24 个工具页权威归并到根站 toolconv.com：zh 保留语言前缀，其余 11 语回落英文根路径 */
export function toolRootCanonical(locale: string, slug: string) {
  const enUrl = `${ROOT_SITE_URL}/tools/${slug}/`;
  const zhUrl = `${ROOT_SITE_URL}/zh/tools/${slug}/`;
  const isZh = locale === "zh";
  return {
    canonical: isZh ? zhUrl : enUrl,
    languages: {
      "x-default": enUrl,
      en: enUrl,
      zh: zhUrl,
    } as Record<string, string>,
    homeUrl: isZh ? `${ROOT_SITE_URL}/zh/` : `${ROOT_SITE_URL}/`,
  };
}

/** SEO metadata for a tool page */
export function toolMeta(tool: ToolMeta, locale: string = "en"): Metadata {
  const title = tool.title;
  const desc = tool.description;
  const url = `${SITE_URL}/${locale}/tools/${tool.slug}/`;

  return {
    title,
    description: desc,
    keywords: tool.keywords,
    alternates: {
      canonical: url,
      languages: hreflangAlternates(`/tools/${tool.slug}/`, locale),
    },
    openGraph: {
      title: `${title} — Free Online PDF Tool | toolconv`,
      description: desc,
      url,
      locale: ogLocale(locale),
      type: "website",
      images: [{ url: toolOgImage(tool.slug), width: 1200, height: 630 }], // Generate OG images at /public/og/{slug}.png
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [toolOgImage(tool.slug)],
    },
  };
}

const MAX_META_DESCRIPTION_LENGTH = 160;

/**
 * 将 meta description 收敛到 160 字符以内，优先按破折号分句或词边界截断，避免截断单词
 */
function clampMetaDescription(raw: string, max: number = MAX_META_DESCRIPTION_LENGTH): string {
  const text = raw.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;

  const dashIdx = text.lastIndexOf(" — ");
  if (dashIdx > 0 && dashIdx <= max) {
    const head = text.slice(0, dashIdx).trim();
    const withPeriod = /[.!?。！？।]$/.test(head) ? head : `${head}.`;
    if (withPeriod.length <= max) return withPeriod;
    if (head.length <= max) return head;
  }

  const sliced = text.slice(0, max);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > max * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return cut.replace(/[,;:，、—\s-]+$/, "").trim();
}

/** SEO metadata for a locale homepage */
export function homeMeta(locale: string = "en"): Metadata {
  const dict = t(locale);
  const title = dict.site.tagline;
  const fullTitle = `${title} | ${dict.site.name}`;
  const desc = clampMetaDescription(dict.site.description);
  const url = `${SITE_URL}/${locale}/`;

  return {
    // [locale]/page.tsx 与 [locale]/layout.tsx 同段，title.template 不生效，需显式使用 absolute
    title: { absolute: fullTitle },
    description: desc,
    alternates: {
      canonical: url,
      languages: hreflangAlternates("/", locale),
    },
    openGraph: {
      type: "website",
      siteName: dict.site.name,
      title: fullTitle,
      description: desc,
      url,
      locale: ogLocale(locale),
      images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [OG_IMAGE],
    },
  };
}

/** SEO metadata for a locale pricing page */
export function pricingMeta(locale: string = "en"): Metadata {
  const dict = t(locale);
  const title = `${dict.pages.pricing.title} — ${dict.site.tagline}`;
  const fullTitle = `${title} | ${dict.site.name}`;
  const desc = clampMetaDescription(dict.pages.pricing.freeDesc);
  const url = `${SITE_URL}/${locale}/pricing/`;

  return {
    title,
    description: desc,
    alternates: {
      canonical: url,
      languages: hreflangAlternates("/pricing/", locale),
    },
    openGraph: {
      type: "website",
      siteName: dict.site.name,
      title: fullTitle,
      description: desc,
      url,
      locale: ogLocale(locale),
      images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [OG_IMAGE],
    },
  };
}

const MAX_TITLE_LENGTH = 60;

/** 生成带本地化品牌且不超过 60 字符、无重复品牌的标题（区分模板追加与 absolute） */
function buildLocalizedTitle(
  rawTitle: string,
  siteName: string,
  tagline?: string,
): { titleField: Metadata["title"]; fullTitle: string } {
  const hasBrand = rawTitle.includes(siteName);
  if (hasBrand) {
    const withTagline = tagline ? `${rawTitle} — ${tagline}` : rawTitle;
    const fullTitle = withTagline.length <= MAX_TITLE_LENGTH ? withTagline : rawTitle;
    return { titleField: { absolute: fullTitle }, fullTitle };
  }

  const candidate = tagline ? `${rawTitle} — ${tagline}` : rawTitle;
  const candidateFull = `${candidate} | ${siteName}`;
  const title = candidateFull.length <= MAX_TITLE_LENGTH ? candidate : rawTitle;
  return { titleField: title, fullTitle: `${title} | ${siteName}` };
}

/** SEO metadata for the convert listing page (/[locale]/convert/) */
export function convertIndexMeta(locale: string = "en"): Metadata {
  const dict = t(locale);
  const siteName = dict.site.name;
  const primary = `${dict.header.convert} — ${dict.site.tagline}`;
  const fallback = `${dict.header.convert} PDF — ${dict.convert.free}`;
  const title =
    `${primary} | ${siteName}`.length <= MAX_TITLE_LENGTH
      ? primary
      : `${fallback} | ${siteName}`.length <= MAX_TITLE_LENGTH
        ? fallback
        : dict.header.convert;
  const fullTitle = `${title} | ${siteName}`;
  const desc = clampMetaDescription(dict.convert.subtitleGeneric || dict.site.description);
  const url = `${SITE_URL}/${locale}/convert/`;

  return {
    title,
    description: desc,
    alternates: {
      canonical: url,
      languages: hreflangAlternates("/convert/", locale),
    },
    openGraph: {
      type: "website",
      siteName,
      title: fullTitle,
      description: desc,
      url,
      locale: ogLocale(locale),
      images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [OG_IMAGE],
    },
  };
}

export type StaticPageKey = "about" | "contact" | "privacy" | "terms";

/** SEO metadata for static locale pages (about / contact / privacy / terms) */
export function staticPageMeta(page: StaticPageKey, locale: string = "en"): Metadata {
  const dict = t(locale);
  const siteName = dict.site.name;
  const pageDict = dict.pages[page];
  const rawDesc = "subtitle" in pageDict ? pageDict.subtitle : pageDict.intro;
  const desc = clampMetaDescription(rawDesc);
  const { titleField, fullTitle } = buildLocalizedTitle(pageDict.title, siteName, dict.site.tagline);
  const path = `/${page}/`;
  const url = `${SITE_URL}/${locale}${path}`;

  return {
    title: titleField,
    description: desc,
    alternates: {
      canonical: url,
      languages: hreflangAlternates(path, locale),
    },
    openGraph: {
      type: "website",
      siteName,
      title: fullTitle,
      description: desc,
      url,
      locale: ogLocale(locale),
      images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [OG_IMAGE],
    },
  };
}

/** SEO metadata for a conversion page */
export function conversionMeta(pair: ConversionPair, locale: string = "en"): Metadata {
  const dict = t(locale);
  // 品牌后缀由 [locale]/layout.tsx 的 title.template ("%s | toolconv") 统一追加，避免重复
  const title = `${pair.from.name} → ${pair.to.name} ${dict.convert.converter} — ${dict.convert.free}`;
  const fullTitle = `${title} | ${dict.site.name}`;
  const subtitleText = dict.convert.subtitle(pair.from.name, pair.to.ext);
  const sep = /[，、]$/.test(subtitleText) ? "" : " ";
  const endPunct = locale === "zh" || locale === "ja" ? "。" : ".";
  const desc = clampMetaDescription(`${subtitleText}${sep}${dict.convert.noUpload}${endPunct}`);
  const url = `${SITE_URL}/${locale}/convert/${pair.slug}/`;

  return {
    title,
    description: desc,
    keywords: [
      `${pair.from.ext} to ${pair.to.ext}`,
      `${pair.from.name.toLowerCase()} to ${pair.to.name.toLowerCase()} converter`,
      `convert ${pair.from.name.toLowerCase()} to ${pair.to.name.toLowerCase()}`,
      `free ${pair.from.name.toLowerCase()} to ${pair.to.name.toLowerCase()} converter`,
    ],
    alternates: {
      canonical: url,
      languages: hreflangAlternates(`/convert/${pair.slug}/`, locale),
    },
    openGraph: {
      title: fullTitle,
      description: desc,
      url,
      locale: ogLocale(locale),
      type: "website",
      images: [{ url: toolOgImage(pair.slug), width: 1200, height: 630 }], // Generate OG images at /public/og/{slug}.png
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [toolOgImage(pair.slug)],
    },
  };
}

/** JSON-LD SoftwareApplication schema for a tool page */
export function toolJsonLd(tool: ToolMeta, locale: string = "en"): object {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.title,
    description: tool.longDescription,
    url: toolRootCanonical(locale, tool.slug).canonical,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web Browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

/** JSON-LD BreadcrumbList */
export function breadcrumbJsonLd(items: { name: string; url: string }[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** JSON-LD FAQPage schema */
export function faqJsonLd(questions: { q: string; a: string }[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.a,
      },
    })),
  };
}

/** JSON-LD HowTo schema for tool pages */
export function howToJsonLd(name: string, steps: { name: string; text: string }[]): object {
  return {
    "@type": "HowTo",
    name,
    step: steps.map((s) => ({
      "@type": "HowToStep",
      name: s.name,
      text: s.text,
    })),
  };
}

/** JSON-LD WebSite + Organization schemas (for homepage) */
export function siteJsonLd(): object {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "toolconv",
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/en/?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        name: "toolconv",
        url: SITE_URL,
        logo: OG_IMAGE,
        description: SITE_DESCRIPTION,
      },
    ],
  };
}
