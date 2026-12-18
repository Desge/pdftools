/**
 * FriendlyLinks — ToolConv 全站通用底部组件
 *
 * 包含：
 *   1. 友链卡片区（FriendlyLinks）— 跨站推荐
 *   2. 法律链接区（LegalLinks）— 博客/隐私/条款/关于/联系
 *   3. 版权区（Copyright）
 *
 * 特性：
 *   - 双主题适配：CSS 变量模式 (--var) + Tailwind dark: 模式
 *   - 12 语言 i18n 支持
 *   - 友链两种布局：card（卡片网格）/ inline（行内链接）
 *   - 自动排除当前站点（传入 currentSite）
 *   - 法律链接支持可选项目（如 blog）
 *   - 纯服务端组件，零客户端 JS
 *
 * 用法：
 *   <FooterSection locale="en" currentSite="image" themeMode="css-var" />
 *   <FooterSection locale="en" currentSite="pdf" themeMode="tailwind-dark" showBlog />
 */

import type { JSX } from 'react';

// ─── 站点数据 ───
export interface SiteInfo {
  key: string;
  name: Record<string, string>;
  emoji: string;
  url: string;
  description?: Record<string, string>;
}

export const TOOLCONV_SITES: SiteInfo[] = [
  {
    key: 'unit',
    emoji: '🔄',
    url: 'https://unit.toolconv.com',
    name: {
      en: 'Unit Converter', zh: '单位转换器', ja: '単位変換', ko: '단위 변환기',
      es: 'Convertidor de Unidades', pt: 'Conversor de Unidades',
      fr: "Convertisseur d'Unités", de: 'Einheitenumrechner',
      ru: 'Конвертер единиц', ar: 'محول الوحدات', hi: 'इकाई परिवर्तक', it: 'Convertitore di Unità',
    },
    description: {
      en: 'Convert between 100+ units instantly', zh: '100+ 单位即时转换',
      ja: '100以上の単位を即座に変換', ko: '100개 이상 단위 즉시 변환',
      es: 'Convierte entre 100+ unidades al instante', pt: 'Converta entre 100+ unidades instantaneamente',
      fr: 'Convertissez entre 100+ unités instantanément', de: 'Sofortige Umrechnung zwischen 100+ Einheiten',
      ru: 'Мгновенная конвертация 100+ единиц', ar: 'تحويل بين أكثر من 100 وحدة فوراً',
      hi: '100+ इकाइयों के बीच तुरंत रूपांतरण', it: 'Converti tra 100+ unità istantaneamente',
    },
  },
  {
    key: 'image',
    emoji: '🖼️',
    url: 'https://image.toolconv.com',
    name: {
      en: 'Image Tools', zh: '图片工具', ja: '画像ツール', ko: '이미지 도구',
      es: 'Herramientas de Imagen', pt: 'Ferramentas de Imagem',
      fr: "Outils d'Image", de: 'Bildwerkzeuge',
      ru: 'Инструменты для изображений', ar: 'أدوات الصور', hi: 'छवि उपकरण', it: 'Strumenti per Immagini',
    },
    description: {
      en: 'Compress, resize & convert images', zh: '压缩、调整和转换图片',
      ja: '画像の圧縮・リサイズ・変換', ko: '이미지 압축, 리사이즈, 변환',
      es: 'Comprime, redimensiona y convierte imágenes', pt: 'Comprima, redimensione e converta imagens',
      fr: 'Compressez, redimensionnez et convertissez des images', de: 'Bilder komprimieren, skalieren und konvertieren',
      ru: 'Сжатие, изменение размера и конвертация изображений', ar: 'ضغط وتغيير حجم وتحويل الصور',
      hi: 'छवियों को संपीड़ित, पुनआकार और रूपांतरित करें', it: 'Comprimi, ridimensiona e converti immagini',
    },
  },
  {
    key: 'pdf',
    emoji: '📄',
    url: 'https://pdf.toolconv.com',
    name: {
      en: 'PDF Tools', zh: 'PDF 工具', ja: 'PDFツール', ko: 'PDF 도구',
      es: 'Herramientas PDF', pt: 'Ferramentas PDF',
      fr: 'Outils PDF', de: 'PDF-Werkzeuge',
      ru: 'Инструменты PDF', ar: 'أدوات PDF', hi: 'PDF उपकरण', it: 'Strumenti PDF',
    },
    description: {
      en: 'Merge, compress & convert PDFs', zh: '合并、压缩和转换 PDF',
      ja: 'PDFの結合・圧縮・変換', ko: 'PDF 병합, 압축, 변환',
      es: 'Fusionar, comprimir y convertir PDFs', pt: 'Mescle, comprima e converta PDFs',
      fr: 'Fusionnez, compressez et convertissez des PDF', de: 'PDFs zusammenführen, komprimieren und konvertieren',
      ru: 'Объединение, сжатие и конвертация PDF', ar: 'دمج وضغط وتحويل ملفات PDF',
      hi: 'PDF मर्ज, संपीड़न और रूपांतरण', it: 'Unisci, comprimi e converti PDF',
    },
  },
  {
    key: 'audio',
    emoji: '🎵',
    url: 'https://audio.toolconv.com',
    name: {
      en: 'Audio Tools', zh: '音频工具', ja: '音声ツール', ko: '오디오 도구',
      es: 'Herramientas de Audio', pt: 'Ferramentas de Áudio',
      fr: 'Outils Audio', de: 'Audiowerkzeuge',
      ru: 'Аудиоинструменты', ar: 'أدوات صوتية', hi: 'ऑडियो उपकरण', it: 'Strumenti Audio',
    },
    description: {
      en: 'Convert, trim & edit audio files', zh: '转换、裁剪和编辑音频',
      ja: '音声の変換・トリム・編集', ko: '오디오 변환, 트림, 편집',
      es: 'Convierte, recorta y edita archivos de audio', pt: 'Converta, corte e edite arquivos de áudio',
      fr: 'Convertissez, découpez et éditez des fichiers audio', de: 'Audiodateien konvertieren, schneiden und bearbeiten',
      ru: 'Конвертация, обрезка и редактирование аудио', ar: 'تحويل وقص وتحرير الملفات الصوتية',
      hi: 'ऑडियो फ़ाइलें रूपांतरित, ट्रिम और संपादित करें', it: 'Converti, taglia e modifica file audio',
    },
  },
  {
    key: 'video',
    emoji: '🎬',
    url: 'https://video.toolconv.com',
    name: {
      en: 'Video Tools', zh: '视频工具', ja: '動画ツール', ko: '비디오 도구',
      es: 'Herramientas de Vídeo', pt: 'Ferramentas de Vídeo',
      fr: 'Outils Vidéo', de: 'Videowerkzeuge',
      ru: 'Видеоинструменты', ar: 'أدوات فيديو', hi: 'वीडियो उपकरण', it: 'Strumenti Video',
    },
    description: {
      en: 'Convert, compress & edit videos', zh: '转换、压缩和编辑视频',
      ja: '動画の変換・圧縮・編集', ko: '비디오 변환, 압축, 편집',
      es: 'Convierte, comprime y edita vídeos', pt: 'Converta, comprima e edite vídeos',
      fr: 'Convertissez, compressez et éditez des vidéos', de: 'Videos konvertieren, komprimieren und bearbeiten',
      ru: 'Конвертация, сжатие и редактирование видео', ar: 'تحويل وضغط وتحرير مقاطع الفيديو',
      hi: 'वीडियो रूपांतरण, संपीड़न और संपादन', it: 'Converti, comprimi e modifica video',
    },
  },
];

// ─── 法律链接 i18n ───
interface LegalLinkDef {
  key: string;         // 路径段：blog / privacy / terms / about / contact
  label: Record<string, string>;
}

const LEGAL_LINKS: LegalLinkDef[] = [
  {
    key: 'blog',
    label: {
      en: 'Blog', zh: '博客', ja: 'ブログ', ko: '블로그',
      es: 'Blog', pt: 'Blog', fr: 'Blog', de: 'Blog',
      ru: 'Блог', ar: 'مدونة', hi: 'ब्लॉग', it: 'Blog',
    },
  },
  {
    key: 'privacy',
    label: {
      en: 'Privacy Policy', zh: '隐私政策', ja: 'プライバシーポリシー', ko: '개인정보 처리방침',
      es: 'Política de Privacidad', pt: 'Política de Privacidade',
      fr: 'Politique de confidentialité', de: 'Datenschutzrichtlinie',
      ru: 'Политика конфиденциальности', ar: 'سياسة الخصوصية', hi: 'गोपनीयता नीति', it: 'Informativa sulla Privacy',
    },
  },
  {
    key: 'terms',
    label: {
      en: 'Terms of Service', zh: '服务条款', ja: '利用規約', ko: '이용약관',
      es: 'Términos de Servicio', pt: 'Termos de Serviço',
      fr: "Conditions d'utilisation", de: 'Nutzungsbedingungen',
      ru: 'Условия использования', ar: 'شروط الخدمة', hi: 'सेवा की शर्तें', it: 'Termini di Servizio',
    },
  },
  {
    key: 'about',
    label: {
      en: 'About Us', zh: '关于我们', ja: '私たちについて', ko: '소개',
      es: 'Sobre Nosotros', pt: 'Sobre Nós',
      fr: 'À propos', de: 'Über uns',
      ru: 'О нас', ar: 'من نحن', hi: 'हमारे बारे में', it: 'Chi Siamo',
    },
  },
  {
    key: 'contact',
    label: {
      en: 'Contact Us', zh: '联系我们', ja: 'お問い合わせ', ko: '문의하기',
      es: 'Contáctenos', pt: 'Contate-nos',
      fr: 'Contactez-nous', de: 'Kontakt',
      ru: 'Связаться с нами', ar: 'اتصل بنا', hi: 'संपर्क करें', it: 'Contattaci',
    },
  },
];

// ─── 版权 i18n ───
const COPYRIGHT: Record<string, string> = {
  en: 'All rights reserved.', zh: '保留所有权利。', ja: '無断複写・転載を禁じます。', ko: '모든 권리 보유.',
  es: 'Todos los derechos reservados.', pt: 'Todos os direitos reservados.',
  fr: 'Tous droits réservés.', de: 'Alle Rechte vorbehalten.',
  ru: 'Все права защищены.', ar: 'جميع الحقوق محفوظة.', hi: 'सर्वाधिकार सुरक्षित।', it: 'Tutti i diritti riservati.',
};

// ─── 友链区 i18n ───
const LABELS: Record<string, { alsoTry: string; exploreMore: string }> = {
  en: { alsoTry: 'Also try', exploreMore: 'Explore more tools' },
  zh: { alsoTry: '试试这些', exploreMore: '探索更多工具' },
  ja: { alsoTry: 'こちらもどうぞ', exploreMore: '他のツールを探す' },
  ko: { alsoTry: '이것도 해보세요', exploreMore: '더 많은 도구 탐색' },
  es: { alsoTry: 'Prueba también', exploreMore: 'Explora más herramientas' },
  pt: { alsoTry: 'Experimente também', exploreMore: 'Explore mais ferramentas' },
  fr: { alsoTry: 'Essayez aussi', exploreMore: "Explorez plus d'outils" },
  de: { alsoTry: 'Probieren Sie auch', exploreMore: 'Entdecken Sie mehr Werkzeuge' },
  ru: { alsoTry: 'Попробуйте также', exploreMore: 'Больше инструментов' },
  ar: { alsoTry: 'جرّب أيضاً', exploreMore: 'استكشف المزيد من الأدوات' },
  hi: { alsoTry: 'यह भी आज़माएं', exploreMore: 'और उपकरण खोजें' },
  it: { alsoTry: 'Prova anche', exploreMore: 'Scopri più strumenti' },
};

type Locale = string;
type ThemeMode = 'css-var' | 'tailwind-dark';
type Variant = 'card' | 'inline';

function getLocalText(map: Record<string, string>, locale: string): string {
  return map[locale] || map.en || Object.values(map)[0] || '';
}

// ═══════════════════════════════════════
// 友链卡片区
// ═══════════════════════════════════════

function CardLinks({
  sites, locale, themeMode, className,
}: {
  sites: SiteInfo[]; locale: string; themeMode: ThemeMode; className?: string;
}) {
  const labels = LABELS[locale] || LABELS.en;

  if (themeMode === 'tailwind-dark') {
    return (
      <div className={className}>
        <h3 className="mb-4 text-center text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {labels.exploreMore}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {sites.map((site) => (
            <a
              key={site.key}
              href={`${site.url}/${locale}/`}
              rel="external noopener"
              className="group flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3.5 transition-all hover:border-brand-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-brand-600"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xl group-hover:bg-brand-50 group-hover:scale-110 transition-all dark:bg-gray-700 dark:group-hover:bg-brand-900/30">
                {site.emoji}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400 truncate">
                  {getLocalText(site.name, locale)}
                </div>
                {site.description && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {getLocalText(site.description, locale)}
                  </div>
                )}
              </div>
            </a>
          ))}
        </div>
      </div>
    );
  }

  // CSS 变量模式
  return (
    <div className={className}>
      <style dangerouslySetInnerHTML={{ __html: `
        .friendly-links-card:hover { border-color: var(--brand-color) !important; }
        .friendly-links-card:hover .friendly-links-icon { background-color: color-mix(in srgb, var(--brand-color) 10%, var(--bg-tertiary)) !important; }
      `}} />
      <h3
        className="mb-4 text-center text-sm font-semibold uppercase tracking-wider"
        style={{ color: 'var(--text-tertiary)' }}
      >
        {labels.exploreMore}
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {sites.map((site) => (
          <a
            key={site.key}
            href={`${site.url}/${locale}/`}
            rel="external noopener"
            className="friendly-links-card group flex items-center gap-3 rounded-xl border p-3.5 transition-all hover:shadow-md"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-card, var(--bg-primary))',
            }}
          >
            <span
              className="friendly-links-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xl group-hover:scale-110 transition-all"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              {site.emoji}
            </span>
            <div className="min-w-0">
              <div
                className="text-sm font-semibold truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {getLocalText(site.name, locale)}
              </div>
              {site.description && (
                <div
                  className="text-xs truncate"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {getLocalText(site.description, locale)}
                </div>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

function InlineLinks({
  sites, locale, themeMode, className,
}: {
  sites: SiteInfo[]; locale: string; themeMode: ThemeMode; className?: string;
}) {
  const labels = LABELS[locale] || LABELS.en;

  if (themeMode === 'tailwind-dark') {
    return (
      <div className={`flex flex-wrap items-center justify-center gap-3 text-sm ${className || ''}`}>
        <span className="font-semibold text-gray-700 dark:text-gray-300">{labels.alsoTry}:</span>
        {sites.map((site, i) => (
          <span key={site.key} className="inline-flex items-center gap-1">
            {i > 0 && <span className="text-gray-300 dark:text-gray-600">·</span>}
            <a
              href={`${site.url}/${locale}/`}
              rel="external noopener"
              className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 hover:underline transition-colors"
            >
              {site.emoji} {getLocalText(site.name, locale)}
            </a>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 text-sm ${className || ''}`}>
      <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
        {labels.alsoTry}:
      </span>
      {sites.map((site, i) => (
        <span key={site.key} className="inline-flex items-center gap-1">
          {i > 0 && <span style={{ color: 'var(--border-color)' }}>·</span>}
          <a
            href={`${site.url}/${locale}/`}
            rel="external noopener"
            className="font-medium hover:underline transition-colors"
            style={{ color: 'var(--brand-color, var(--text-link))' }}
          >
            {site.emoji} {getLocalText(site.name, locale)}
          </a>
        </span>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════
// 法律链接区
// ═══════════════════════════════════════

function LegalLinksSection({
  locale, themeMode, showBlog, linkPrefix,
}: {
  locale: string; themeMode: ThemeMode; showBlog?: boolean; linkPrefix: string;
}) {
  const links = LEGAL_LINKS.filter((l) => showBlog || l.key !== 'blog');

  if (themeMode === 'tailwind-dark') {
    return (
      <nav aria-label="Legal links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
        {links.map((link) => (
          <a
            key={link.key}
            href={`${linkPrefix}/${link.key}`}
            className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
          >
            {getLocalText(link.label, locale)}
          </a>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Legal links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
      {links.map((link) => (
        <a
          key={link.key}
          href={`${linkPrefix}/${link.key}`}
          className="hover:underline transition-colors"
          style={{ color: 'var(--text-tertiary)' }}
        >
          {getLocalText(link.label, locale)}
        </a>
      ))}
    </nav>
  );
}

// ═══════════════════════════════════════
// 版权区
// ═══════════════════════════════════════

function CopyrightSection({
  locale, themeMode, siteName,
}: {
  locale: string; themeMode: ThemeMode; siteName: string;
}) {
  const text = COPYRIGHT[locale] || COPYRIGHT.en;

  if (themeMode === 'tailwind-dark') {
    return (
      <p className="text-center text-xs text-gray-400">
        © {new Date().getFullYear()} {siteName}. {text}
      </p>
    );
  }

  return (
    <p className="text-center text-xs" style={{ color: 'var(--text-tertiary)' }}>
      © {new Date().getFullYear()} {siteName}. {text}
    </p>
  );
}

// ═══════════════════════════════════════
// 主组件：完整底部区
// ═══════════════════════════════════════

interface FooterSectionProps {
  locale: Locale;
  currentSite: string;
  siteName: string;          // 版权署名，如 'UnitConvert' / 'PDFTools'
  variant?: Variant;         // 友链布局，默认 'card'
  themeMode?: ThemeMode;
  showBlog?: boolean;        // 是否显示博客链接，默认 false
  /** 法律链接路径前缀，默认 '/${locale}' */
  linkPrefix?: string;
  className?: string;
}

export function FooterSection({
  locale,
  currentSite,
  siteName,
  variant = 'card',
  themeMode = 'css-var',
  showBlog = false,
  linkPrefix,
  className,
}: FooterSectionProps) {
  const sites = TOOLCONV_SITES.filter((s) => s.key !== currentSite);
  const prefix = linkPrefix || `/${locale}`;

  if (themeMode === 'tailwind-dark') {
    return (
      <div className={className}>
        {/* 友链区 */}
        {variant === 'inline' ? (
          <InlineLinks sites={sites} locale={locale} themeMode={themeMode} />
        ) : (
          <CardLinks sites={sites} locale={locale} themeMode={themeMode} />
        )}

        {/* 法律链接 */}
        <div className="mt-6">
          <LegalLinksSection locale={locale} themeMode={themeMode} showBlog={showBlog} linkPrefix={prefix} />
        </div>

        {/* 版权 */}
        <div className="mt-4">
          <CopyrightSection locale={locale} themeMode={themeMode} siteName={siteName} />
        </div>
      </div>
    );
  }

  // CSS 变量模式
  return (
    <div className={className}>
      {/* 友链区 */}
      {variant === 'inline' ? (
        <InlineLinks sites={sites} locale={locale} themeMode={themeMode} />
      ) : (
        <CardLinks sites={sites} locale={locale} themeMode={themeMode} />
      )}

      {/* 法律链接 */}
      <div className="mt-6">
        <LegalLinksSection locale={locale} themeMode={themeMode} showBlog={showBlog} linkPrefix={prefix} />
      </div>

      {/* 版权 */}
      <div className="mt-4">
        <CopyrightSection locale={locale} themeMode={themeMode} siteName={siteName} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
// 单独导出友链组件（向后兼容）
// ═══════════════════════════════════════

interface FriendlyLinksProps {
  locale: Locale;
  currentSite: string;
  variant?: Variant;
  themeMode?: ThemeMode;
  className?: string;
}

export function FriendlyLinks({
  locale,
  currentSite,
  variant = 'card',
  themeMode = 'css-var',
  className,
}: FriendlyLinksProps) {
  const sites = TOOLCONV_SITES.filter((s) => s.key !== currentSite);

  if (variant === 'inline') {
    return <InlineLinks sites={sites} locale={locale} themeMode={themeMode} className={className} />;
  }

  return <CardLinks sites={sites} locale={locale} themeMode={themeMode} className={className} />;
}

export default FooterSection;
