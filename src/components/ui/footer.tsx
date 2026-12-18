// ─── Site Footer (locale-aware, server component) ───
import { AppLink } from "@/components/AppLink";
import type { LangDict, Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { FooterSection } from "@/components/ui/FriendlyLinks";

export function Footer({
  locale = "en" as Locale,
  dict: _dict,
}: {
  locale?: string;
  dict?: LangDict;
}) {
  const safeLocale = locale as Locale;
  const dict = _dict ?? t(safeLocale);
  const prefix = `/${safeLocale}`;

  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {/* Product */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 uppercase dark:text-white">{dict.footer.product}</h3>
            <ul className="space-y-2">
              <li><AppLink href={prefix} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">{dict.footer.home}</AppLink></li>
              <li><AppLink href={`${prefix}/#all-tools`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">{dict.footer.allTools}</AppLink></li>
              <li><AppLink href={`${prefix}/pricing`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">{dict.footer.pricing}</AppLink></li>
            </ul>
          </div>

          {/* Popular Tools */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 uppercase dark:text-white">{dict.footer.popularTools}</h3>
            <ul className="space-y-2">
              <li><AppLink href={`${prefix}/tools/merge-pdf`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">{dict.toolItems["merge-pdf"]?.title || "Merge PDF"}</AppLink></li>
              <li><AppLink href={`${prefix}/tools/compress-pdf`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">{dict.toolItems["compress-pdf"]?.title || "Compress PDF"}</AppLink></li>
              <li><AppLink href={`${prefix}/tools/pdf-to-word`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">{dict.toolItems["pdf-to-word"]?.title || "PDF to Word"}</AppLink></li>
              <li><AppLink href={`${prefix}/tools/jpg-to-pdf`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">{dict.toolItems["jpg-to-pdf"]?.title || "JPG to PDF"}</AppLink></li>
            </ul>
          </div>

          {/* Convert */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900 uppercase dark:text-white">{dict.footer.convert}</h3>
            <ul className="space-y-2">
              <li><AppLink href={`${prefix}/convert/pdf-to-jpg`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">PDF to JPG</AppLink></li>
              <li><AppLink href={`${prefix}/convert/heic-to-pdf`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">HEIC to PDF</AppLink></li>
              <li><AppLink href={`${prefix}/convert/md-to-pdf`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">Markdown to PDF</AppLink></li>
              <li><AppLink href={`${prefix}/convert/html-to-pdf`} className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">HTML to PDF</AppLink></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar: friendly links + legal + copyright */}
        <div className="mt-8 border-t border-gray-200 pt-8 dark:border-gray-800">
          <FooterSection
            locale={safeLocale}
            currentSite="pdf"
            siteName="PDFTools"
            variant="card"
            themeMode="tailwind-dark"
          />
        </div>
      </div>
    </footer>
  );
}
