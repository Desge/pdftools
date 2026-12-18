// ─── ToolWorkspaceLoader ───
// Client component wrapper: routes each tool slug to the correct workspace component.
// All components are dynamically imported with ssr:false to avoid DOMMatrix SSR issues.
"use client";

import dynamic from "next/dynamic";

const LoadingSkeleton = () => (
  <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-12 text-center dark:border-gray-800 dark:bg-gray-900" aria-busy="true" role="status">
    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-purple-600" />
    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Preparing the local PDF workspace</p>
    <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-gray-500 dark:text-gray-400">
      The instructions, FAQ, privacy notes, and related tools are already available while the browser-only editor initializes.
    </p>
  </div>
);

const GenericWorkspace = dynamic(
  () => import("@/components/tools/tool-workspace").then((m) => ({ default: m.ToolWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const SplitPdfWorkspace = dynamic(
  () => import("@/components/tools/split-pdf-workspace").then((m) => ({ default: m.SplitPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const OrganizePdfWorkspace = dynamic(
  () => import("@/components/tools/organize-pdf-workspace").then((m) => ({ default: m.OrganizePdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const CropPdfWorkspace = dynamic(
  () => import("@/components/tools/crop-pdf-workspace").then((m) => ({ default: m.CropPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const SignPdfWorkspace = dynamic(
  () => import("@/components/tools/sign-pdf-workspace").then((m) => ({ default: m.SignPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const EditPdfWorkspace = dynamic(
  () => import("@/components/tools/edit-pdf-workspace").then((m) => ({ default: m.EditPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const RotatePdfWorkspace = dynamic(
  () => import("@/components/tools/rotate-pdf-workspace").then((m) => ({ default: m.RotatePdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const WatermarkPdfWorkspace = dynamic(
  () => import("@/components/tools/watermark-pdf-workspace").then((m) => ({ default: m.WatermarkPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const ProtectPdfWorkspace = dynamic(
  () => import("@/components/tools/protect-pdf-workspace").then((m) => ({ default: m.ProtectPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const UnlockPdfWorkspace = dynamic(
  () => import("@/components/tools/unlock-pdf-workspace").then((m) => ({ default: m.UnlockPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const PdfToImage = dynamic(
  () => import("@/components/tools/pdf-to-image").then((m) => ({ default: m.PdfToImage })),
  { ssr: false, loading: LoadingSkeleton }
);

const CompressPdfWorkspace = dynamic(
  () => import("@/components/tools/compress-pdf-workspace").then((m) => ({ default: m.CompressPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const MergePdfWorkspace = dynamic(
  () => import("@/components/tools/merge-pdf-workspace").then((m) => ({ default: m.MergePdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const WordToPdfWorkspace = dynamic(
  () => import("@/components/tools/word-to-pdf-workspace").then((m) => ({ default: m.WordToPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const ExcelToPdfWorkspace = dynamic(
  () => import("@/components/tools/excel-to-pdf-workspace").then((m) => ({ default: m.ExcelToPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const HtmlToPdfWorkspace = dynamic(
  () => import("@/components/tools/html-to-pdf-workspace").then((m) => ({ default: m.HtmlToPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const MarkdownToPdfWorkspace = dynamic(
  () => import("@/components/tools/markdown-to-pdf-workspace").then((m) => ({ default: m.MarkdownToPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const PdfToJpgWorkspace = dynamic(
  () => import("@/components/tools/pdf-to-jpg-workspace").then((m) => ({ default: m.PdfToJpgWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const PdfToPngWorkspace = dynamic(
  () => import("@/components/tools/pdf-to-png-workspace").then((m) => ({ default: m.PdfToPngWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const JpgToPdfWorkspace = dynamic(
  () => import("@/components/tools/jpg-to-pdf-workspace").then((m) => ({ default: m.JpgToPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const PageNumbersWorkspace = dynamic(
  () => import("@/components/tools/page-numbers-workspace").then((m) => ({ default: m.PageNumbersWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const HeicToPdfWorkspace = dynamic(
  () => import("@/components/tools/heic-to-pdf-workspace").then((m) => ({ default: m.HeicToPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const OcrPdfWorkspace = dynamic(
  () => import("@/components/tools/ocr-pdf-workspace").then((m) => ({ default: m.OcrPdfWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

const PdfToWordWorkspace = dynamic(
  () => import("@/components/tools/pdf-to-word-workspace").then((m) => ({ default: m.PdfToWordWorkspace })),
  { ssr: false, loading: LoadingSkeleton }
);

// ─── Slug → Component mapping ───

interface WorkspaceProps {
  slug: string;
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
}

const WORKSPACES = {
  "split-pdf": SplitPdfWorkspace,
  "organize-pdf": OrganizePdfWorkspace,
  "crop-pdf": CropPdfWorkspace,
  "sign-pdf": SignPdfWorkspace,
  "edit-pdf": EditPdfWorkspace,
  "rotate-pdf": RotatePdfWorkspace,
  "watermark-pdf": WatermarkPdfWorkspace,
  "protect-pdf": ProtectPdfWorkspace,
  "unlock-pdf": UnlockPdfWorkspace,
  "pdf-to-image": PdfToImage,
  "compress-pdf": CompressPdfWorkspace,
  "merge-pdf": MergePdfWorkspace,
  "word-to-pdf": WordToPdfWorkspace,
  "excel-to-pdf": ExcelToPdfWorkspace,
  "html-to-pdf": HtmlToPdfWorkspace,
  "markdown-to-pdf": MarkdownToPdfWorkspace,
  "pdf-to-jpg": PdfToJpgWorkspace,
  "pdf-to-png": PdfToPngWorkspace,
  "jpg-to-pdf": JpgToPdfWorkspace,
  "page-numbers": PageNumbersWorkspace,
  "heic-to-pdf": HeicToPdfWorkspace,
  "ocr-pdf": OcrPdfWorkspace,
  "pdf-to-word": PdfToWordWorkspace,
} as unknown as Record<string, React.ComponentType<WorkspaceProps>>;

export function ToolWorkspaceLoader(props: WorkspaceProps) {
  const Workspace = WORKSPACES[props.slug] ?? GenericWorkspace;
  return <Workspace {...props} />;
}
