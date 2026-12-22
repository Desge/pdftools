import type { AnchorHTMLAttributes, Ref } from "react";
import { normalizeInternalHref } from "@/lib/internal-href";

export type AppLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
  // 兼容原 next/link 可选 props，渲染原生 <a> 时剥离避免传递至 DOM
  prefetch?: boolean | null;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  passHref?: boolean;
  legacyBehavior?: boolean;
  locale?: string | false;
};

/**
 * 站内统一链接组件：直接渲染原生 <a href="..."> 并自动补齐同源页面路径尾斜线，
 * 避免静态托管（CF Pages）下 next/link 触发冗余 RSC payload 请求与 404/308 回退。
 */
export function AppLink({
  href,
  prefetch: _prefetch,
  replace: _replace,
  scroll: _scroll,
  shallow: _shallow,
  passHref: _passHref,
  legacyBehavior: _legacyBehavior,
  locale: _locale,
  ...props
}: AppLinkProps) {
  return <a href={normalizeInternalHref(href)} {...props} />;
}
