// Cloudflare Pages 静态构建产物门禁脚本
// 检查 out/ 目录的文件总数（默认 15,000 警告 / 18,500 失败）与单文件 25 MiB 上限

import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_WARN_FILES = 15_000;
export const DEFAULT_FAIL_FILES = 18_500;
export const DEFAULT_MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MiB
export const CF_PAGES_HARD_LIMIT_FILES = 20_000;

/**
 * 递归收集目录下所有普通文件的绝对路径
 */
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

/**
 * 评估构建输出目录是否满足 Cloudflare Pages 文件数与单文件大小限制
 */
export function evaluatePagesLimits(outDir, options = {}) {
  const warnFiles = options.warnFiles ?? DEFAULT_WARN_FILES;
  const failFiles = options.failFiles ?? DEFAULT_FAIL_FILES;
  const maxFileBytes = options.maxFileBytes ?? DEFAULT_MAX_FILE_BYTES;

  const files = walkFiles(outDir);
  let totalBytes = 0;
  let maxSize = 0;
  let maxFile = '';
  const byExt = new Map();

  for (const file of files) {
    const size = statSync(file).size;
    totalBytes += size;
    if (size > maxSize) {
      maxSize = size;
      maxFile = path.relative(outDir, file);
    }
    const ext = path.extname(file).toLowerCase() || '(no ext)';
    const current = byExt.get(ext) ?? { count: 0, bytes: 0 };
    current.count += 1;
    current.bytes += size;
    byExt.set(ext, current);
  }

  const totalFiles = files.length;
  const errors = [];
  const warnings = [];

  if (totalFiles === 0) {
    errors.push(`输出目录为空: ${outDir}`);
  }
  if (totalFiles >= failFiles) {
    errors.push(
      `文件总数 ${totalFiles} 达到或超过失败阈值 ${failFiles}（CF Pages 硬上限 ${CF_PAGES_HARD_LIMIT_FILES}）`,
    );
  } else if (totalFiles >= warnFiles) {
    warnings.push(
      `文件总数 ${totalFiles} 已达到预警阈值 ${warnFiles}（距 CF Pages 硬上限 ${CF_PAGES_HARD_LIMIT_FILES} 仅剩 ${CF_PAGES_HARD_LIMIT_FILES - totalFiles} 个文件）`,
    );
  }

  if (maxSize >= maxFileBytes) {
    errors.push(
      `最大单文件 ${maxFile} (${(maxSize / 1024 / 1024).toFixed(2)} MiB) 达到或超过限制 ${(maxFileBytes / 1024 / 1024).toFixed(2)} MiB`,
    );
  }

  const topExtensions = [...byExt.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5)
    .map(([ext, stats]) => ({ ext, ...stats }));

  return {
    outDir,
    totalFiles,
    totalBytes,
    maxFile,
    maxSize,
    warnFiles,
    failFiles,
    maxFileBytes,
    topExtensions,
    warnings,
    errors,
    ok: errors.length === 0,
  };
}

/**
 * 解析可选的正整数环境变量，非法值回落为默认值
 */
function parsePositiveInt(raw, fallback) {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function main() {
  const outDir = path.resolve(process.argv[2] || 'out');
  const warnFiles = parsePositiveInt(process.env.PAGES_WARN_FILES, DEFAULT_WARN_FILES);
  const failFiles = parsePositiveInt(process.env.PAGES_FAIL_FILES, DEFAULT_FAIL_FILES);
  const maxFileBytes = parsePositiveInt(
    process.env.PAGES_MAX_FILE_BYTES,
    DEFAULT_MAX_FILE_BYTES,
  );

  let result;
  try {
    result = evaluatePagesLimits(outDir, { warnFiles, failFiles, maxFileBytes });
  } catch (err) {
    console.error(`[check-pages-limits] 无法读取目录 ${outDir}: ${err.message}`);
    process.exit(1);
  }

  const totalMiB = (result.totalBytes / 1024 / 1024).toFixed(2);
  const maxMiB = (result.maxSize / 1024 / 1024).toFixed(2);
  const extSummary = result.topExtensions
    .map((item) => `${item.ext}:${item.count}`)
    .join(', ');

  console.log(
    `[check-pages-limits] ${result.totalFiles} / ${CF_PAGES_HARD_LIMIT_FILES} 文件 | ${totalMiB} MiB | 最大单文件: ${result.maxFile || '-'} (${maxMiB} MiB) | 扩展名 Top5: ${extSummary}`,
  );

  for (const warning of result.warnings) {
    console.warn(`[check-pages-limits] WARN: ${warning}`);
  }
  for (const error of result.errors) {
    console.error(`[check-pages-limits] FAIL: ${error}`);
  }

  if (!result.ok) {
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
