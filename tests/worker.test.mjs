import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../public/_worker.js';

const EXPECTED_LOCALES = [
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

function createRequest(url, headers = {}, method = 'GET') {
  return new Request(url, { method, headers });
}

async function redirectFor(headers = {}, { url = 'https://pdf.toolconv.com/', method = 'GET' } = {}) {
  const req = createRequest(url, headers, method);
  const res = await worker.fetch(req, {
    ASSETS: {
      fetch() {
        throw new Error('根路径不应调用 ASSETS.fetch');
      },
    },
  });
  assert.equal(res.status, 302);
  return res;
}

test('根路径 / 对全部 12 种语言返回 302 及正确响应头', async () => {
  const sampleHeaders = {
    en: 'en-US,en;q=0.9',
    zh: 'zh-CN,zh;q=0.9',
    es: 'es-ES,es;q=0.9',
    ja: 'ja-JP,ja;q=0.9',
    fr: 'fr-FR,fr;q=0.9',
    de: 'de-DE,de;q=0.9',
    pt: 'pt-BR,pt;q=0.9',
    ko: 'ko-KR,ko;q=0.9',
    ru: 'ru-RU,ru;q=0.9',
    ar: 'ar-SA,ar;q=0.9',
    hi: 'hi-IN,hi;q=0.9',
    it: 'it-IT,it;q=0.9',
  };

  for (const locale of EXPECTED_LOCALES) {
    const res = await redirectFor({ 'Accept-Language': sampleHeaders[locale] });
    assert.equal(res.headers.get('location'), `/${locale}/`);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('vary'), 'Accept-Language, Cookie');
  }
});

test('Accept-Language 按 q 权重选择并忽略 q=0、非法权重与通配符', async () => {
  const cases = [
    ['en-US;q=0.5, ja-JP;q=0.9, de;q=0.8', '/ja/'],
    ['zh-CN;q=0, fr-FR;q=0.7, en;q=0.6', '/fr/'],
    ['sv-SE, sv;q=0.9, pt-BR;q=0.8, es;q=0.8', '/pt/'],
    ['ru;q=invalid, hi-IN;q=0.4', '/hi/'],
    ['*;q=0.5', '/en/'],
    ['sv-SE,fi;q=0.8', '/en/'],
    ['zh_TW;q=0.8, en;q=0.7', '/zh/'],
    ['es-419;q=0.6', '/es/'],
  ];
  for (const [acceptLanguage, expected] of cases) {
    const res = await redirectFor({ 'Accept-Language': acceptLanguage });
    assert.equal(res.headers.get('location'), expected, acceptLanguage);
  }
});

test('Cookie 优先于 Accept-Language，支持多 Cookie 名与 URL 编码容错', async () => {
  const cases = [
    [{ Cookie: 'NEXT_LOCALE=ja; toolconv_lang=zh; locale=de', 'Accept-Language': 'fr-FR' }, '/zh/'],
    [{ Cookie: 'foo=1; NEXT_LOCALE=ja; locale=de' }, '/ja/'],
    [{ Cookie: 'lang=fr; locale=es-MX' }, '/es/'],
    [{ Cookie: 'lang=ko-KR' }, '/ko/'],
    [{ Cookie: 'toolconv_lang=zh%2DCN' }, '/zh/'],
    [{ Cookie: 'toolconv_lang=%E0%A4%A; lang=it' }, '/it/'],
    [{ Cookie: 'toolconv_lang=xx; locale=yy' }, '/en/'],
  ];
  for (const [headers, expected] of cases) {
    const res = await redirectFor(headers);
    assert.equal(res.headers.get('location'), expected, JSON.stringify(headers));
  }
});

test('根路径保留查询参数并支持 HEAD', async () => {
  const cookieRes = await redirectFor(
    { Cookie: 'toolconv_lang=de', 'Accept-Language': 'ja-JP,ja;q=0.9' },
    { url: 'https://pdf.toolconv.com/?utm_source=cf' },
  );
  assert.equal(cookieRes.headers.get('location'), '/de/?utm_source=cf');

  const headRes = await redirectFor(
    { 'Accept-Language': 'sv-SE,fi;q=0.8' },
    { method: 'HEAD' },
  );
  assert.equal(headRes.headers.get('location'), '/en/');
  assert.equal(await headRes.text(), '');
});

test('非根路径请求直接透传给 env.ASSETS.fetch', async () => {
  let calledWith = null;
  const req = createRequest('https://pdf.toolconv.com/en/tools/pdf-to-word/');
  const res = await worker.fetch(req, {
    ASSETS: {
      async fetch(incoming) {
        calledWith = incoming.url;
        return new Response('asset-ok', { status: 200 });
      },
    },
  });
  assert.equal(calledWith, 'https://pdf.toolconv.com/en/tools/pdf-to-word/');
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'asset-ok');
});
