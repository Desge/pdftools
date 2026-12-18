import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://pdf.toolconv.com";

// 显式放行的主流搜索、广告审核与实时问答检索爬虫
const ALLOWED_BOTS = [
  "Googlebot",
  "Google-InspectionTool",
  "Mediapartners-Google",
  "AdsBot-Google",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
];

// 显式拦截的高消耗、无头抓取、模型训练与 SEO 外链爬虫
const DISALLOWED_BOTS = [
  "meta-webindexer",
  "meta-externalagent",
  "meta-externalfetcher",
  "Bytespider",
  "CCBot",
  "ClaudeBot",
  "anthropic-ai",
  "GPTBot",
  "Google-Extended",
  "Amazonbot",
  "PetalBot",
  "AhrefsBot",
  "SemrushBot",
  "KeenableBot",
  "RiverBot",
  "BacklinksExtendedBot",
  "MJ12bot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
  "Barkrowler",
  "SeznamBot",
  "Sogou",
  "YisouSpider",
  "Scrapy",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
      {
        userAgent: ALLOWED_BOTS,
        allow: "/",
      },
      {
        userAgent: DISALLOWED_BOTS,
        disallow: "/",
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
