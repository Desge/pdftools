// 清理 Next.js App Router 静态导出生成的 RSC payload（index.txt 与 __next.*.txt）
// 严格白名单保护 /robots.txt、/ads.txt 及所有非 RSC 文件，降低 Cloudflare Pages 文件数占用

import { readdirSync, statSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const PROTECTED_ROOT_FILES = new Set(['robots.txt', 'ads.txt']);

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
 * 判断相对于 out/ 根目录的文件路径是否为可安全清理的 Next.js RSC payload 文件
 */
export function isRscPayloadFile(relPosixPath) {
  const normalized = relPosixPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (PROTECTED_ROOT_FILES.has(normalized)) {
    return false;
  }
  const baseName = path.posix.basename(normalized);
  if (baseName === 'index.txt') {
    return true;
  }
  if (baseName.startsWith('__next.') && baseName.endsWith('.txt')) {
    return true;
  }
  return false;
}

/**
 * 删除指定输出目录中的 RSC payload 文件并统计释放数量与体积
 */
export function pruneRscPayloads(outDir) {
  const files = walkFiles(outDir);
  let removedCount = 0;
  let removedBytes = 0;
  let keptTxtCount = 0;

  for (const file of files) {
    const relPosix = path.relative(outDir, file).split(path.sep).join('/');
    if (isRscPayloadFile(relPosix)) {
      const size = statSync(file).size;
      unlinkSync(file);
      removedCount += 1;
      removedBytes += size;
    } else if (relPosix.endsWith('.txt')) {
      keptTxtCount += 1;
    }
  }

  return {
    outDir,
    removedCount,
    removedBytes,
    keptTxtCount,
    remainingFiles: files.length - removedCount,
  };
}

function main() {
  const outDir = path.resolve(process.argv[2] || 'out');
  let result;
  try {
    result = pruneRscPayloads(outDir);
  } catch (err) {
    console.error(`[prune-rsc-payloads] 无法清理目录 ${outDir}: ${err.message}`);
    process.exit(1);
  }

  const freedMiB = (result.removedBytes / 1024 / 1024).toFixed(2);
  console.log(
    `[prune-rsc-payloads] 已删除 ${result.removedCount} 个 RSC payload 文件，释放 ${freedMiB} MiB（保留 ${result.keptTxtCount} 个受保护/非 RSC .txt 文件，剩余 ${result.remainingFiles} 个文件）`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
