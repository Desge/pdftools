import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, 'out');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SRC_DIR = path.join(ROOT_DIR, 'src');

const MAX_CF_PAGES_FILES = 20_000;
const MAX_CF_PAGES_FILE_BYTES = 25 * 1024 * 1024; // 25 MiB
const EXPECTED_ADS_TXT = 'google.com, pub-3840385382533387, DIRECT, f08c47fec0942fa0\n';
const EXPECTED_SITEMAP_URLS = 1409;
const EXPECTED_SITEMAP_HREFLANG_URLS = 1337;
const EXPECTED_HTML_PAGES = 1768;

const SUPPORTED_LOCALES = [
  'en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'ar', 'hi', 'it',
];

const TOOL_SLUGS = [
  'merge-pdf', 'split-pdf', 'organize-pdf', 'compress-pdf',
  'pdf-to-word', 'pdf-to-jpg', 'jpg-to-pdf', 'pdf-to-png', 'pdf-to-image', 'pdf-to-text',
  'word-to-pdf', 'excel-to-pdf',
  'edit-pdf', 'watermark-pdf', 'rotate-pdf', 'page-numbers', 'crop-pdf', 'sign-pdf',
  'protect-pdf', 'unlock-pdf',
  'html-to-pdf', 'markdown-to-pdf', 'heic-to-pdf', 'ocr-pdf',
];

const EXPECTED_ALLOWED_BOTS = [
  '*',
  'Googlebot',
  'Google-InspectionTool',
  'Mediapartners-Google',
  'AdsBot-Google',
  'Bingbot',
  'Applebot',
  'DuckDuckBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
];

const EXPECTED_DISALLOWED_BOTS = [
  'meta-webindexer',
  'meta-externalagent',
  'meta-externalfetcher',
  'Bytespider',
  'CCBot',
  'ClaudeBot',
  'anthropic-ai',
  'GPTBot',
  'Google-Extended',
  'Amazonbot',
  'PetalBot',
  'AhrefsBot',
  'SemrushBot',
  'KeenableBot',
  'RiverBot',
  'BacklinksExtendedBot',
  'MJ12bot',
  'DotBot',
  'BLEXBot',
  'DataForSeoBot',
  'Barkrowler',
  'SeznamBot',
  'Sogou',
  'YisouSpider',
  'Scrapy',
];

function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function parseRobotsGroups(content) {
  const groups = [];
  let current = null;
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      if (current && current.agents.length > 0) {
        groups.push(current);
        current = null;
      }
      continue;
    }
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (key === 'user-agent') {
      if (!current || current.allow.length > 0 || current.disallow.length > 0) {
        if (current) groups.push(current);
        current = { agents: [], allow: [], disallow: [] };
      }
      current.agents.push(value);
    } else if (key === 'allow' && current) {
      current.allow.push(value);
    } else if (key === 'disallow' && current) {
      current.disallow.push(value);
    }
  }
  if (current && current.agents.length > 0) {
    groups.push(current);
  }
  return groups;
}

function parseHeadersBlocks(content) {
  const blocks = new Map();
  let currentPath = null;
  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!/^\s/.test(rawLine)) {
      currentPath = trimmed;
      if (!blocks.has(currentPath)) {
        blocks.set(currentPath, new Map());
      }
    } else if (currentPath) {
      const colon = trimmed.indexOf(':');
      assert.notEqual(colon, -1, `无效 _headers 行: ${rawLine}`);
      const name = trimmed.slice(0, colon).trim();
      const value = trimmed.slice(colon + 1).trim();
      blocks.get(currentPath).set(name, value);
    }
  }
  return blocks;
}

function getJsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (match) => JSON.parse(match[1]),
  );
}

test('out/ 构建产物满足 Cloudflare Pages 文件总数、单文件大小与 1,768 个 HTML 页基线', () => {
  const files = walkFiles(OUT_DIR);
  assert.ok(files.length > 0, 'out/ 目录不能为空');
  assert.ok(
    files.length < MAX_CF_PAGES_FILES,
    `out/ 文件总数 ${files.length} 超出 Cloudflare Pages 20,000 上限`,
  );

  const htmlFiles = files.filter((file) => file.endsWith('.html'));
  assert.equal(htmlFiles.length, EXPECTED_HTML_PAGES);

  let maxSize = 0;
  let maxFile = '';
  for (const file of files) {
    const size = statSync(file).size;
    if (size > maxSize) {
      maxSize = size;
      maxFile = file;
    }
  }
  assert.ok(
    maxSize < MAX_CF_PAGES_FILE_BYTES,
    `最大单文件 ${path.relative(ROOT_DIR, maxFile)} (${maxSize} bytes) 超出 25 MiB 限制`,
  );
});

test('out/ads.txt 与线上生产内容逐字一致', () => {
  const content = readFileSync(path.join(OUT_DIR, 'ads.txt'), 'utf8');
  assert.equal(content, EXPECTED_ADS_TXT);
});

test('out/robots.txt 精确包含放行、拦截规则与 Sitemap', () => {
  const content = readFileSync(path.join(OUT_DIR, 'robots.txt'), 'utf8');
  assert.match(
    content,
    /^Sitemap:\s*https:\/\/pdf\.toolconv\.com\/sitemap\.xml$/m,
  );

  const groups = parseRobotsGroups(content);
  const allowedAgents = new Set();
  const disallowedAgents = new Set();

  for (const group of groups) {
    if (group.allow.includes('/')) {
      for (const agent of group.agents) allowedAgents.add(agent);
    }
    if (group.disallow.includes('/')) {
      for (const agent of group.agents) disallowedAgents.add(agent);
    }
  }

  for (const bot of EXPECTED_ALLOWED_BOTS) {
    assert.ok(allowedAgents.has(bot), `robots.txt 缺少放行爬虫: ${bot}`);
    assert.ok(!disallowedAgents.has(bot), `robots.txt 不应拦截放行爬虫: ${bot}`);
  }
  for (const bot of EXPECTED_DISALLOWED_BOTS) {
    assert.ok(disallowedAgents.has(bot), `robots.txt 缺少拦截爬虫: ${bot}`);
    assert.ok(!allowedAgents.has(bot), `robots.txt 不应放行拦截爬虫: ${bot}`);
  }
});

test('out/sitemap.xml 合法且包含精确 1,409 个规范 URL 与 hreflang（排除已归并的 24 个工具详情页）', () => {
  const xml = readFileSync(path.join(OUT_DIR, 'sitemap.xml'), 'utf8');
  assert.ok(xml.startsWith('<?xml'), 'sitemap.xml 必须以 XML 声明开头');
  assert.ok(xml.includes('<urlset') && xml.trimEnd().endsWith('</urlset>'));

  const urlBlocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  assert.equal(urlBlocks.length, EXPECTED_SITEMAP_URLS);

  const locs = new Set();
  let withHreflang = 0;
  for (const [, block] of urlBlocks) {
    const locMatch = block.match(/<loc>([^<]+)<\/loc>/);
    assert.ok(locMatch, '每个 <url> 必须包含 <loc>');
    const loc = locMatch[1];
    assert.match(loc, /^https:\/\/pdf\.toolconv\.com\/[a-z]{2}(?:\/[^/]+)*$/);
    assert.ok(!/\/tools(?:\/|$)/.test(loc), `已归并工具详情页不应出现在 sitemap: ${loc}`);
    assert.ok(!locs.has(loc), `sitemap.xml 存在重复 URL: ${loc}`);
    locs.add(loc);

    if (block.includes('hreflang=')) {
      withHreflang += 1;
      assert.ok(
        block.includes('hreflang="x-default"'),
        `${loc} 缺少 x-default hreflang`,
      );
    }
  }
  assert.equal(locs.size, EXPECTED_SITEMAP_URLS);
  assert.equal(withHreflang, EXPECTED_SITEMAP_HREFLANG_URLS);
});

test('24 个工具详情页（全 12 语种）权威归并到 https://toolconv.com', () => {
  for (const slug of TOOL_SLUGS) {
    const enUrl = `https://toolconv.com/tools/${slug}/`;
    const zhUrl = `https://toolconv.com/zh/tools/${slug}/`;

    for (const locale of SUPPORTED_LOCALES) {
      const isZh = locale === 'zh';
      const expectedUrl = isZh ? zhUrl : enUrl;
      const expectedHome = isZh ? 'https://toolconv.com/zh/' : 'https://toolconv.com/';

      const html = readFileSync(
        path.join(OUT_DIR, locale, 'tools', slug, 'index.html'),
        'utf8',
      );
      assert.equal(
        html.match(/<link rel="canonical" href="([^"]+)"/)?.[1],
        expectedUrl,
        `${locale}/tools/${slug} canonical 不匹配`,
      );
      assert.equal(
        html.match(/<meta property="og:url" content="([^"]+)"/)?.[1],
        expectedUrl,
        `${locale}/tools/${slug} og:url 不匹配`,
      );
      assert.match(
        html,
        /<meta name="robots" content="index, follow"\/>/,
        `${locale}/tools/${slug} robots 应为 index, follow`,
      );

      const hreflangs = Object.fromEntries(
        [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map(
          (match) => [match[1], match[2]],
        ),
      );
      assert.deepEqual(hreflangs, {
        'x-default': enUrl,
        en: enUrl,
        zh: zhUrl,
      });

      const jsonlds = getJsonLd(html).flatMap((item) =>
        Array.isArray(item['@graph']) ? item['@graph'] : [item],
      );
      const app = jsonlds.find((item) => item['@type'] === 'SoftwareApplication');
      assert.equal(app?.url, expectedUrl, `${locale}/tools/${slug} JSON-LD url 不匹配`);

      const breadcrumb = jsonlds.find((item) => item['@type'] === 'BreadcrumbList');
      assert.deepEqual(
        breadcrumb?.itemListElement?.map((item) => item.item),
        [expectedHome, expectedUrl],
        `${locale}/tools/${slug} BreadcrumbList 不匹配`,
      );
    }
  }
});

test('事项 96 红线页 https://pdf.toolconv.com/en/tools/pdf-to-word 保持不变', () => {
  const html = readFileSync(
    path.join(OUT_DIR, 'en', 'tools', 'pdf-to-word', 'index.html'),
    'utf8',
  );
  assert.equal(
    html.match(/<link rel="canonical" href="([^"]+)"/)?.[1],
    'https://toolconv.com/tools/pdf-to-word/',
  );
  assert.equal(
    html.match(/<meta property="og:url" content="([^"]+)"/)?.[1],
    'https://toolconv.com/tools/pdf-to-word/',
  );
  assert.match(html, /<meta name="robots" content="index, follow"\/>/);
  assert.match(html, /<link rel="alternate" hrefLang="x-default" href="https:\/\/toolconv\.com\/tools\/pdf-to-word\/"\/>/);
  assert.match(html, /<link rel="alternate" hrefLang="zh" href="https:\/\/toolconv\.com\/zh\/tools\/pdf-to-word\/"\/>/);
});

test('out/_worker.js、out/_routes.json、out/_headers 均已正确导出并符合规范', async () => {
  const publicWorker = readFileSync(path.join(PUBLIC_DIR, '_worker.js'), 'utf8');
  const outWorker = readFileSync(path.join(OUT_DIR, '_worker.js'), 'utf8');
  assert.equal(outWorker, publicWorker);

  const exportedWorker = (
    await import(pathToFileURL(path.join(OUT_DIR, '_worker.js')).href)
  ).default;
  const res = await exportedWorker.fetch(
    new Request('https://pdf.toolconv.com/', {
      headers: { 'Accept-Language': 'zh-CN,zh;q=0.9' },
    }),
    { ASSETS: { fetch: async () => new Response('should-not-hit') } },
  );
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/zh/');

  const routes = JSON.parse(readFileSync(path.join(OUT_DIR, '_routes.json'), 'utf8'));
  assert.deepEqual(routes, {
    version: 1,
    include: ['/'],
    exclude: [],
  });

  const headersContent = readFileSync(path.join(OUT_DIR, '_headers'), 'utf8');
  const blocks = parseHeadersBlocks(headersContent);

  const globalHeaders = blocks.get('/*');
  assert.ok(globalHeaders, '_headers 缺少全局 /* 规则');
  assert.equal(globalHeaders.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(globalHeaders.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.equal(globalHeaders.get('X-Frame-Options'), 'DENY');

  const expectedSeoCache = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800';
  for (const seoPath of [
    '/robots.txt',
    '/sitemap.xml',
    '/ads.txt',
    '/llms.txt',
    '/llms-full.txt',
    '/manifest.json',
    '/favicon.ico',
    '/og-image.png',
    '/og-image.svg',
    '/pdf.worker.min.mjs',
    '/icons/*',
  ]) {
    const pathHeaders = blocks.get(seoPath);
    assert.ok(pathHeaders, `_headers 缺少 ${seoPath} 缓存规则`);
    assert.equal(pathHeaders.get('Cache-Control'), expectedSeoCache);
  }

  const staticHeaders = blocks.get('/_next/static/*');
  assert.ok(staticHeaders, '_headers 缺少 /_next/static/* 缓存规则');
  assert.equal(staticHeaders.get('Cache-Control'), 'public, max-age=31536000, immutable');
});

test('源码零直接 next/link 导入且统一收口至 AppLink，静态 HTML 保留带尾斜线的标准可抓取 <a>', () => {
  const srcFiles = walkFiles(SRC_DIR).filter((file) => /\.(ts|tsx|js|jsx|mts|mjs)$/.test(file));
  const allowedLinkFile = path.join(SRC_DIR, 'components', 'AppLink.tsx');
  const offenders = [];

  for (const file of srcFiles) {
    const content = readFileSync(file, 'utf8');
    if (/from\s+['"]next\/link['"]|require\(\s*['"]next\/link['"]\s*\)/.test(content)) {
      offenders.push(path.relative(ROOT_DIR, file));
    }
  }
  assert.deepEqual(offenders, [], `发现直接导入 next/link 的文件（应统一使用原生 <a> 版 AppLink）: ${offenders.join(', ')}`);

  const appLinkSource = readFileSync(allowedLinkFile, 'utf8');
  assert.match(appLinkSource, /<a\s+href=\{normalizeInternalHref\(href\)\}/);

  const enHtml = readFileSync(path.join(OUT_DIR, 'en', 'index.html'), 'utf8');
  assert.match(enHtml, /<a\b[^>]*href="\/en\/tools\/pdf-to-word\/"/);
  assert.match(enHtml, /<a\b[^>]*href="\/en\/tools\/merge-pdf\/"/);
  assert.match(enHtml, /<a\b[^>]*href="\/en\/"[^>]*>/);

  // 确认 header 内经 AppLink 渲染的站内页面链接均已补齐规范尾斜线
  const headerHtml = enHtml.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
  assert.ok(headerHtml, 'en/index.html 缺少 <header>');
  assert.doesNotMatch(headerHtml, /<a\b[^>]*href="\/en\/tools\/merge-pdf"/);
  assert.doesNotMatch(headerHtml, /<a\b[^>]*href="\/en\/convert\/pdf-to-jpg"/);

  // 确认 out/ 中不再残留 Next.js RSC payload 文件，且 robots.txt / ads.txt 完好
  const allOutFiles = walkFiles(OUT_DIR).map((file) => path.relative(OUT_DIR, file).split(path.sep).join('/'));
  const leftoverRsc = allOutFiles.filter((rel) => {
    const base = path.posix.basename(rel);
    return base === 'index.txt' || (base.startsWith('__next.') && base.endsWith('.txt'));
  });
  assert.deepEqual(leftoverRsc, [], `out/ 仍残留 RSC payload 文件: ${leftoverRsc.slice(0, 5).join(', ')}`);
  assert.ok(allOutFiles.includes('robots.txt'));
  assert.ok(allOutFiles.includes('ads.txt'));
});

function decodeHtmlEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}

function extractSeoTags(html) {
  const lang = html.match(/<html[^>]*\blang="([^"]+)"/i)?.[1] ?? null;
  const dir = html.match(/<html[^>]*\bdir="([^"]+)"/i)?.[1] ?? null;
  const title = decodeHtmlEntities(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '');
  const description = decodeHtmlEntities(
    html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1] ?? '',
  );
  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/i)?.[1] ?? null;
  const ogTitle = decodeHtmlEntities(
    html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/i)?.[1] ?? '',
  );
  const ogUrl = html.match(/<meta[^>]*property="og:url"[^>]*content="([^"]*)"/i)?.[1] ?? null;
  const hreflangs = Object.fromEntries(
    [...html.matchAll(/<link[^>]*rel="alternate"[^>]*hrefLang="([^"]+)"[^>]*href="([^"]+)"/gi)].map(
      (match) => [match[1], match[2]],
    ),
  );
  return { lang, dir, title, description, canonical, ogTitle, ogUrl, hreflangs };
}

test('全部 12 语种静态页面输出正确的 <html lang> 与 dir 属性', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const expectedDir = locale === 'ar' ? 'rtl' : 'ltr';
    const htmlFiles = walkFiles(path.join(OUT_DIR, locale)).filter((file) =>
      file.endsWith('.html'),
    );
    assert.ok(htmlFiles.length > 0, `${locale}/ 下不应为空`);
    for (const file of htmlFiles) {
      const html = readFileSync(file, 'utf8');
      const rel = path.relative(OUT_DIR, file);
      assert.equal(
        html.match(/<html[^>]*\blang="([^"]+)"/i)?.[1],
        locale,
        `${rel} <html lang> 应为 ${locale}`,
      );
      assert.equal(
        html.match(/<html[^>]*\bdir="([^"]+)"/i)?.[1],
        expectedDir,
        `${rel} <html dir> 应为 ${expectedDir}`,
      );
    }
  }
});

test('12 语种首页、定价页与 1,284 个转换页具备规范 canonical、hreflang、本地化标题与描述', () => {
  const homeTitles = new Set();
  const pricingTitles = new Set();

  for (const locale of SUPPORTED_LOCALES) {
    // 首页
    const homeUrl = `https://pdf.toolconv.com/${locale}/`;
    const home = extractSeoTags(readFileSync(path.join(OUT_DIR, locale, 'index.html'), 'utf8'));
    assert.equal(home.canonical, homeUrl, `${locale}/ canonical 必须自引用`);
    assert.equal(home.ogUrl, homeUrl, `${locale}/ og:url 必须自引用`);
    assert.equal(Object.keys(home.hreflangs).length, 13, `${locale}/ hreflang 应为 13 项`);
    assert.equal(home.hreflangs[locale], homeUrl, `${locale}/ hreflang 必须含 self`);
    assert.ok(home.title.length > 0 && home.title.length <= 60, `${locale}/ title 长度异常: ${home.title}`);
    assert.equal((home.title.match(/toolconv/g) || []).length, 1, `${locale}/ title 品牌重复: ${home.title}`);
    assert.equal((home.ogTitle.match(/toolconv/g) || []).length, 1, `${locale}/ og:title 品牌重复: ${home.ogTitle}`);
    assert.ok(home.description.length > 0 && home.description.length <= 160, `${locale}/ description 过长`);
    assert.ok(!homeTitles.has(home.title), `${locale}/ 首页 title 与其他语种重复: ${home.title}`);
    homeTitles.add(home.title);

    // 定价页
    const pricingUrl = `https://pdf.toolconv.com/${locale}/pricing/`;
    const pricing = extractSeoTags(
      readFileSync(path.join(OUT_DIR, locale, 'pricing', 'index.html'), 'utf8'),
    );
    assert.equal(pricing.canonical, pricingUrl, `${locale}/pricing/ canonical 必须自引用`);
    assert.equal(pricing.ogUrl, pricingUrl, `${locale}/pricing/ og:url 必须自引用`);
    assert.equal(Object.keys(pricing.hreflangs).length, 13, `${locale}/pricing/ hreflang 应为 13 项`);
    assert.equal(pricing.hreflangs[locale], pricingUrl, `${locale}/pricing/ hreflang 必须含 self`);
    assert.ok(pricing.title.length > 0 && pricing.title.length <= 60, `${locale}/pricing/ title 长度异常: ${pricing.title}`);
    assert.equal((pricing.title.match(/toolconv/g) || []).length, 1, `${locale}/pricing/ title 品牌重复: ${pricing.title}`);
    assert.equal((pricing.ogTitle.match(/toolconv/g) || []).length, 1, `${locale}/pricing/ og:title 品牌重复: ${pricing.ogTitle}`);
    assert.ok(pricing.description.length > 0 && pricing.description.length <= 160, `${locale}/pricing/ description 过长`);
    assert.ok(!pricingTitles.has(pricing.title), `${locale}/pricing/ title 与其他语种重复: ${pricing.title}`);
    assert.ok(!homeTitles.has(pricing.title), `${locale}/pricing/ title 与首页冲突: ${pricing.title}`);
    pricingTitles.add(pricing.title);

    // 转换页
    const convRoot = path.join(OUT_DIR, locale, 'convert');
    const slugs = readdirSync(convRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    for (const slug of slugs) {
      const convUrl = `https://pdf.toolconv.com/${locale}/convert/${slug}/`;
      const conv = extractSeoTags(readFileSync(path.join(convRoot, slug, 'index.html'), 'utf8'));
      assert.equal(conv.canonical, convUrl, `${locale}/convert/${slug}/ canonical 必须自引用`);
      assert.equal(Object.keys(conv.hreflangs).length, 13, `${locale}/convert/${slug}/ hreflang 应为 13 项`);
      assert.equal(conv.hreflangs[locale], convUrl, `${locale}/convert/${slug}/ hreflang 必须含 self`);
      assert.ok(conv.title.length > 0 && conv.title.length <= 60, `${locale}/convert/${slug}/ title 过长: ${conv.title}`);
      assert.equal((conv.title.match(/toolconv/g) || []).length, 1, `${locale}/convert/${slug}/ title 品牌重复: ${conv.title}`);
      assert.equal((conv.ogTitle.match(/toolconv/g) || []).length, 1, `${locale}/convert/${slug}/ og:title 品牌重复: ${conv.ogTitle}`);
      assert.ok(conv.description.length > 0 && conv.description.length <= 160, `${locale}/convert/${slug}/ description 过长: ${conv.description.length}`);
      if (locale !== 'en') {
        assert.ok(!conv.title.includes('Free Online'), `${locale}/convert/${slug}/ 标题含英文残留: ${conv.title}`);
      }
    }
  }
});

test('12 语种转换列表页、指南列表页与 about/contact/privacy/terms 静态页具备规范元数据', () => {
  const pageKeys = ['convert', 'guides', 'about', 'contact', 'privacy', 'terms'];
  const titleSets = Object.fromEntries(pageKeys.map((key) => [key, new Set()]));
  const homeAndPricingTitles = new Set();

  for (const locale of SUPPORTED_LOCALES) {
    const home = extractSeoTags(readFileSync(path.join(OUT_DIR, locale, 'index.html'), 'utf8'));
    const pricing = extractSeoTags(readFileSync(path.join(OUT_DIR, locale, 'pricing', 'index.html'), 'utf8'));
    homeAndPricingTitles.add(home.title);
    homeAndPricingTitles.add(pricing.title);

    const localeTitles = new Set();
    for (const pageKey of pageKeys) {
      const pageUrl = `https://pdf.toolconv.com/${locale}/${pageKey}/`;
      const tags = extractSeoTags(
        readFileSync(path.join(OUT_DIR, locale, pageKey, 'index.html'), 'utf8'),
      );
      assert.equal(tags.lang, locale, `${locale}/${pageKey}/ html lang 应为 ${locale}`);
      assert.equal(tags.canonical, pageUrl, `${locale}/${pageKey}/ canonical 必须自引用`);
      assert.equal(tags.ogUrl, pageUrl, `${locale}/${pageKey}/ og:url 必须与 canonical 一致`);
      assert.equal(Object.keys(tags.hreflangs).length, 13, `${locale}/${pageKey}/ hreflang 应为 13 项`);
      assert.equal(tags.hreflangs[locale], pageUrl, `${locale}/${pageKey}/ hreflang 必须含 self`);
      assert.ok(tags.title.length > 0 && tags.title.length <= 60, `${locale}/${pageKey}/ title 长度异常: ${tags.title}`);
      assert.equal((tags.title.match(/toolconv/g) || []).length, 1, `${locale}/${pageKey}/ title 品牌重复: ${tags.title}`);
      assert.equal((tags.ogTitle.match(/toolconv/g) || []).length, 1, `${locale}/${pageKey}/ og:title 品牌重复: ${tags.ogTitle}`);
      assert.ok(tags.description.length > 0 && tags.description.length <= 160, `${locale}/${pageKey}/ description 长度异常: ${tags.description.length}`);
      assert.ok(!titleSets[pageKey].has(tags.title), `${locale}/${pageKey}/ title 与其他语种重复: ${tags.title}`);
      assert.ok(!localeTitles.has(tags.title), `${locale}/${pageKey}/ title 与同语种其他页重复: ${tags.title}`);
      assert.ok(!homeAndPricingTitles.has(tags.title), `${locale}/${pageKey}/ title 与首页/定价页冲突: ${tags.title}`);
      if (locale !== 'en') {
        assert.ok(!tags.title.includes('Free Online'), `${locale}/${pageKey}/ title 含英文残留: ${tags.title}`);
      }
      titleSets[pageKey].add(tags.title);
      localeTitles.add(tags.title);
    }
  }
});

test('out/llms.txt 与 out/llms-full.txt 已正确导出且不包含未实现服务端转换声明', () => {
  const llms = readFileSync(path.join(OUT_DIR, 'llms.txt'), 'utf8');
  const llmsFull = readFileSync(path.join(OUT_DIR, 'llms-full.txt'), 'utf8');
  assert.ok(llms.includes('# toolconv PDF (pdf.toolconv.com)'));
  assert.ok(llms.includes('https://pdf.toolconv.com/en/convert/'));
  assert.ok(llms.includes('https://pdf.toolconv.com/en/guides/'));
  assert.ok(llms.includes('https://pdf.toolconv.com/llms-full.txt'));
  assert.ok(llms.includes('https://pdf.toolconv.com/sitemap.xml'));
  assert.ok(llmsFull.includes('107'));
  assert.ok(llmsFull.includes('https://pdf.toolconv.com/en/convert/pdf-to-jpg/'));
  assert.ok(!llmsFull.includes('/convert/pdf-to-ppt/'));
  assert.ok(!llmsFull.includes('/convert/pdf-to-excel/'));
});
