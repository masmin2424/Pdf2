import { queryOptions, useQueries } from '@tanstack/react-query';
import { readPageContent, type PageContent, type PDFDocumentProxy } from '../../lib/pdf.ts';

/**
 * What a page is made of (image, text or both) and its text. Read once, when
 * the page is first shown, then kept: a page never changes.
 */
export function pageContentQuery(pdf: PDFDocumentProxy, pageNo: number) {
  return queryOptions({
    // pdf.js gives every PDF file a fingerprint: same file, same answer.
    queryKey: ['pdf', pdf.fingerprints[0], 'page', pageNo, 'content'],
    queryFn: () => readPageContent(pdf, pageNo),
    staleTime: Infinity,
    retry: false, // reading the same bytes again would fail the same way
  });
}

/** The content of several pages, in the same order (undefined while reading). */
export function usePageContents(pdf: PDFDocumentProxy, pageNos: number[]): (PageContent | undefined)[] {
  return useQueries({
    queries: pageNos.map((pageNo) => pageContentQuery(pdf, pageNo)),
    combine: (results) => results.map((result) => result.data),
  });
}
