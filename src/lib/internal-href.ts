/**
 * 为站内同源页面路径规范化补齐尾斜线，跳过外部 URL、特殊协议、纯锚点与带扩展名文件，
 * 并妥善保留 ?query 与 #hash，与 Next.js trailingSlash: true 静态导出目录结构对齐。
 */
export function normalizeInternalHref(href: string): string {
  if (!href || typeof href !== "string") return href;

  // 跳过纯锚点、纯查询、协议相对 URL 与含 scheme 的外部/特殊协议 URL（http/https/mailto/tel 等）
  if (
    href.startsWith("#") ||
    href.startsWith("?") ||
    href.startsWith("//") ||
    /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(href)
  ) {
    return href;
  }

  // 仅处理以 "/" 开头的站内绝对路径
  if (!href.startsWith("/")) {
    return href;
  }

  const hashIndex = href.indexOf("#");
  const withoutHash = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : href.slice(hashIndex);

  const queryIndex = withoutHash.indexOf("?");
  const pathname = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);
  const search = queryIndex === -1 ? "" : withoutHash.slice(queryIndex);

  if (!pathname || pathname.endsWith("/")) {
    return href;
  }

  // 最后一段路径包含 "." 视为静态资源文件（如 /robots.txt、/pdf.worker.min.mjs）
  const lastSegment = pathname.slice(pathname.lastIndexOf("/") + 1);
  if (lastSegment.includes(".")) {
    return href;
  }

  return `${pathname}/${search}${hash}`;
}
