import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { evaluatePagesLimits } from '../scripts/check-pages-limits.mjs';

function withTempDir(count, extraWriter, fn) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'pages-limits-test-'));
  try {
    for (let i = 0; i < count; i += 1) {
      writeFileSync(path.join(dir, `file-${i}.html`), '<html></html>');
    }
    if (extraWriter) extraWriter(dir);
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('低于预警阈值时通过且无警告', () => {
  withTempDir(3, null, (dir) => {
    const result = evaluatePagesLimits(dir, { warnFiles: 5, failFiles: 10 });
    assert.equal(result.ok, true);
    assert.equal(result.totalFiles, 3);
    assert.equal(result.warnings.length, 0);
    assert.equal(result.errors.length, 0);
  });
});

test('达到预警阈值但低于失败阈值时输出警告并保持通过', () => {
  withTempDir(5, null, (dir) => {
    const result = evaluatePagesLimits(dir, { warnFiles: 5, failFiles: 10 });
    assert.equal(result.ok, true);
    assert.equal(result.warnings.length, 1);
    assert.equal(result.errors.length, 0);
  });
});

test('达到失败阈值时判定失败', () => {
  withTempDir(10, null, (dir) => {
    const result = evaluatePagesLimits(dir, { warnFiles: 5, failFiles: 10 });
    assert.equal(result.ok, false);
    assert.equal(result.errors.length, 1);
  });
});

test('单文件达到上限时判定失败', () => {
  withTempDir(
    1,
    (dir) => {
      writeFileSync(path.join(dir, 'big.bin'), Buffer.alloc(1024));
    },
    (dir) => {
      const result = evaluatePagesLimits(dir, {
        warnFiles: 10,
        failFiles: 20,
        maxFileBytes: 1024,
      });
      assert.equal(result.ok, false);
      assert.match(result.errors[0], /big\.bin/);
    },
  );
});
