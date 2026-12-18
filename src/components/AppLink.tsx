import Link from "next/link";
import type { ComponentProps } from "react";

export type AppLinkProps = ComponentProps<typeof Link>;

/**
 * 站内统一链接组件：默认关闭视口自动 RSC 预取（prefetch={false}），
 * 减少静态托管下的冗余请求，同时保留标准可抓取的 <a href="..."> 与流畅点击导航。
 */
export function AppLink({ prefetch = false, ...props }: AppLinkProps) {
  return <Link prefetch={prefetch} {...props} />;
}
