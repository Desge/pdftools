import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { isRscPayloadFile, pruneRscPayloads } from '../scripts/prune-rsc-payloads.mjs';
import { normalizeInternalHref } from '../src/lib/internal-href.ts';

function withTempOut(files, fn) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'prune-rsc-test-'));
  try {
    for (const [rel, content] of Object.entries(files)) {
      const fullPath = path.join(dir, rel);
      mkdirSync(path.dirname(fullPath), { recursive: true });
      writeFileSync(fullPath, content);
    }
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('isRscPayloadFile 精确识别 RSC payload 并保护白名单与非 RSC 文件', () => {
  assert.equal(isRscPayloadFile('index.txt'), true);
  assert.equal(isRscPayloadFile('en/tools/merge-pdf/index.txt'), true);
  assert.equal(isRscPayloadFile('en/__next._full.txt'), true);
  assert.equal(isRscPayloadFile('en/convert/pdf-to-jpg/__next.$d$locale.convert.$c$formats.__PAGE__.txt'), true);
  assert.equal(isRscPayloadFile('robots.txt'), false);
  assert.equal(isRscPayloadFile('ads.txt'), false);
  assert.equal(isRscPayloadFile('.well-known/security.txt'), false);
  assert.equal(isRscPayloadFile('en/custom-note.txt'), false);
  assert.equal(isRscPayloadFile('en/index.html'), false);
  assert.equal(isRscPayloadFile('pdf.worker.min.mjs'), false);
});

test('pruneRscPayloads 删除全部 RSC payload 并完整保留白名单与业务文件', () => {
  withTempOut(
    {
      'robots.txt': 'User-agent: *\nAllow: /\n',
      'ads.txt': 'google.com, pub-123, DIRECT, f08c47fec0942fa0\n',
      'custom.txt': 'keep me',
      'index.txt': 'root-rsc',
      'index.html': '<html></html>',
      'en/index.html': '<html>en</html>',
      'en/index.txt': 'en-rsc-payload',
      'en/__next._full.txt': 'en-full',
      'en/__next._tree.txt': 'en-tree',
      'en/tools/merge-pdf/index.html': '<html>merge</html>',
      'en/tools/merge-pdf/index.txt': 'merge-rsc',
      'en/tools/merge-pdf/__next.$d$locale.tools.$d$slug.__PAGE__.txt': 'merge-page',
      'pdf.worker.min.mjs': 'worker',
    },
    (dir) => {
      const result = pruneRscPayloads(dir);
      assert.equal(result.removedCount, 6);
      assert.equal(result.keptTxtCount, 3);
      assert.equal(result.remainingFiles, 7);
      assert.ok(result.removedBytes > 0);

      // 白名单与非 RSC 文件必须保留
      for (const keep of ['robots.txt', 'ads.txt', 'custom.txt', 'index.html', 'en/index.html', 'en/tools/merge-pdf/index.html', 'pdf.worker.min.mjs']) {
        assert.equal(existsSync(path.join(dir, keep)), true, `不应删除 ${keep}`);
      }
      // RSC 文件必须删除
      for (const gone of [
        'index.txt',
        'en/index.txt',
        'en/__next._full.txt',
        'en/__next._tree.txt',
        'en/tools/merge-pdf/index.txt',
        'en/tools/merge-pdf/__next.$d$locale.tools.$d$slug.__PAGE__.txt',
      ]) {
        assert.equal(existsSync(path.join(dir, gone)), false, `应已删除 ${gone}`);
      }
    },
  );
});

test('normalizeInternalHref 仅补齐同源页面路径尾斜线并保留 query 与 hash', () => {
  assert.equal(normalizeInternalHref('/'), '/');
  assert.equal(normalizeInternalHref('/en'), '/en/');
  assert.equal(normalizeInternalHref('/en/'), '/en/');
  assert.equal(normalizeInternalHref('/en/tools/merge-pdf'), '/en/tools/merge-pdf/');
  assert.equal(normalizeInternalHref('/en/tools/merge-pdf/'), '/en/tools/merge-pdf/');
  assert.equal(normalizeInternalHref('/en/tools/merge-pdf?from=nav#top'), '/en/tools/merge-pdf/?from=nav#top');
  assert.equal(normalizeInternalHref('/en#all-tools'), '/en/#all-tools');
  assert.equal(normalizeInternalHref('/en/#all-tools'), '/en/#all-tools');
  assert.equal(normalizeInternalHref('#all-tools'), '#all-tools');
  assert.equal(normalizeInternalHref('?tab=1'), '?tab=1');
  assert.equal(normalizeInternalHref('https://toolconv.com/tools/merge-pdf'), 'https://toolconv.com/tools/merge-pdf');
  assert.equal(normalizeInternalHref('http://example.com/a'), 'http://example.com/a');
  assert.equal(normalizeInternalHref('//cdn.example.com/a'), '//cdn.example.com/a');
  assert.equal(normalizeInternalHref('mailto:hi@toolconv.com'), 'mailto:hi@toolconv.com');
  assert.equal(normalizeInternalHref('tel:+1234567890'), 'tel:+1234567890');
  assert.equal(normalizeInternalHref('/robots.txt'), '/robots.txt');
  assert.equal(normalizeInternalHref('/pdf.worker.min.mjs?v=1'), '/pdf.worker.min.mjs?v=1');
});
