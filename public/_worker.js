// Cloudflare Pages 根路径多语言 302 重定向 Worker
// 配合 _routes.json 仅拦截根路径 "/"，其余静态资源直出以保持零 Worker 调用计费

const SUPPORTED_LOCALES = [
  'en',
  'zh',
  'es',
  'ja',
  'fr',
  'de',
  'pt',
  'ko',
  'ru',
  'ar',
  'hi',
  'it',
];

const DEFAULT_LOCALE = 'en';

const SUPPORTED_SET = new Set(SUPPORTED_LOCALES);
// 优先匹配 toolconv 全站共享语言 Cookie，再兼容常见语言 Cookie 名
const LOCALE_COOKIE_NAMES = ['toolconv_lang', 'NEXT_LOCALE', 'locale', 'lang'];

/**
 * 将语言标签规范化为受支持的 locale 代码（如 "zh-CN" -> "zh"）
 */
function normalizeLocale(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase().replace(/_/g, '-');
  if (!cleaned || cleaned === '*') return null;
  if (SUPPORTED_SET.has(cleaned)) return cleaned;
  const primary = cleaned.split('-')[0];
  return SUPPORTED_SET.has(primary) ? primary : null;
}

/**
 * 从 Cookie 请求头中按优先级提取用户偏好语言
 */
function detectLocaleFromCookie(cookieHeader) {
  if (!cookieHeader || typeof cookieHeader !== 'string') return null;
  const cookieMap = new Map();
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const name = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    if (!name || cookieMap.has(name)) continue;
    let decoded = rawValue;
    try {
      decoded = decodeURIComponent(rawValue);
    } catch {
      decoded = rawValue;
    }
    cookieMap.set(name, decoded);
  }

  for (const cookieName of LOCALE_COOKIE_NAMES) {
    const candidate = cookieMap.get(cookieName);
    const locale = normalizeLocale(candidate);
    if (locale) return locale;
  }
  return null;
}

/**
 * 解析 Accept-Language 请求头，按 q 权重降序选择首个受支持的语言
 */
function detectLocaleFromAcceptLanguage(acceptLanguageHeader) {
  if (!acceptLanguageHeader || typeof acceptLanguageHeader !== 'string') return null;
  const candidates = [];
  const parts = acceptLanguageHeader.split(',');

  for (let index = 0; index < parts.length; index += 1) {
    const segment = parts[index].trim();
    if (!segment) continue;

    const [tagPart, ...params] = segment.split(';');
    const tag = tagPart.trim();
    if (!tag) continue;

    let q = 1;
    let invalidQ = false;
    for (const param of params) {
      const [key, value] = param.split('=');
      if (key && key.trim().toLowerCase() === 'q') {
        const parsed = Number.parseFloat((value || '').trim());
        if (Number.isNaN(parsed) || parsed < 0 || parsed > 1) {
          invalidQ = true;
        } else {
          q = parsed;
        }
        break;
      }
    }

    if (invalidQ || q <= 0) continue;
    candidates.push({ tag, q, index });
  }

  candidates.sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index));

  for (const item of candidates) {
    const locale = normalizeLocale(item.tag);
    if (locale) return locale;
  }
  return null;
}

/**
 * 综合 Cookie、Accept-Language 与默认语言解析目标 locale
 */
function resolveLocale(request) {
  const fromCookie = detectLocaleFromCookie(request.headers.get('cookie'));
  if (fromCookie) return fromCookie;

  const fromHeader = detectLocaleFromAcceptLanguage(
    request.headers.get('accept-language'),
  );
  if (fromHeader) return fromHeader;

  return DEFAULT_LOCALE;
}

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/') {
      const locale = resolveLocale(request);
      const location = `/${locale}/${url.search}`;
      return new Response(null, {
        status: 302,
        headers: {
          Location: location,
          'Cache-Control': 'no-store',
          Vary: 'Accept-Language, Cookie',
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
