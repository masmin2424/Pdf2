import { useQuery } from '@tanstack/react-query';
import { Image as ImageIcon, ScanText, Type, type LucideIcon } from 'lucide-react';
import type { PageKind, PDFDocumentProxy } from '../../lib/pdf.ts';
import { pageContentQuery } from './usePageContents.ts';

const KINDS: Record<PageKind, { label: string; hint: string; icon: LucideIcon; colors: string }> = {
  image: {
    label: 'Image',
    hint: 'A picture of the page (a scan). There is no text to copy.',
    icon: ImageIcon,
    colors: 'bg-orange-50 text-orange-800 ring-orange-200',
  },
  text: {
    label: 'Text',
    hint: 'Real text, made by software. The text can be copied.',
    icon: Type,
    colors: 'bg-teal-50 text-teal-800 ring-teal-200',
  },
  mixed: {
    label: 'Image + text',
    hint: 'A picture with text: a scan with OCR text, or text with a logo or a stamp. The text can be copied.',
    icon: ScanText,
    colors: 'bg-violet-50 text-violet-800 ring-violet-200',
  },
};

type PageKindBadgeProps = {
  pdf: PDFDocumentProxy;
  pageNo: number;
};

// Shows what a page is made of: "Image", "Text" or "Image + text".
export default function PageKindBadge({ pdf, pageNo }: PageKindBadgeProps) {
  const { data: content } = useQuery(pageContentQuery(pdf, pageNo));
  if (!content) return null;

  const { label, hint, icon: Icon, colors } = KINDS[content.kind];
  return (
    <span
      title={hint}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium tracking-normal normal-case ring-1 ring-inset ${colors}`}
    >
      <Icon className="size-3.5" />
      {label}
    </span>
  );
}
