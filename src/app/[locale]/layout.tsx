import "../globals.css";
import type { Metadata } from "next";
import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import { SwRegistration } from "@/components/ui/sw-registration";
import { AdSenseScript } from "@/components/ui/adsense-script";
import { baseMeta, hreflangAlternates } from "@/lib/seo";
import { SUPPORTED_LOCALES, t } from "@/lib/i18n";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang = SUPPORTED_LOCALES.find((l) => l === locale) ?? "en";
  return {
    ...baseMeta(),
    alternates: {
      languages: {
        ...hreflangAlternates("/"),
        ...(lang === "en"
          ? { zh: "https://pdf.toolconv.com/zh/" }
          : { en: "https://pdf.toolconv.com/en/" }),
      },
    },
    other: {
      "preconnect-to": [],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const lang = SUPPORTED_LOCALES.find((l) => l === locale) ?? "en";
  const dict = t(lang);
  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <html lang={lang} dir={dir} className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* 渲染前应用深色模式，避免页面闪烁 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`,
          }}
        />

        {/* 跨子域共享语言 Cookie 重定向 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var m=document.cookie.match(/(^|;)\\s*toolconv_lang\\s*=\\s*([^;]+)/);if(m){var L=m[2],p=window.location.pathname.split("/"),u=p[1],v=["en","zh","ja","ko","es","fr","de","pt","ru","ar","hi","it"];if(v.includes(L)&&L!==u){p[1]=L;window.location.replace(p.join("/")+window.location.search)}}})()`,
          }}
        />

        {/* PWA — manifest */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#7c3aed" />

        {/* PWA — iOS home screen icon */}
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />

        {/* Preconnect to sibling domains */}
        <link rel="preconnect" href="https://image.toolconv.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://unit.toolconv.com" crossOrigin="anonymous" />

        {/* DNS prefetch */}
        <link rel="dns-prefetch" href="https://image.toolconv.com" />
        <link rel="dns-prefetch" href="https://unit.toolconv.com" />

        {/* Prefetch the PDF worker */}
        <link rel="prefetch" href="/pdf.worker.min.mjs" as="script" crossOrigin="anonymous" />
      </head>
      <body className="flex min-h-full flex-col bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
        {/* Google AdSense */}
        <AdSenseScript />

        <Header locale={locale} />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} dict={dict} />
        <SwRegistration />
      </body>
    </html>
  );
}
