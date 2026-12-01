import { useQuery } from '@tanstack/react-query';
import { documentPdfQuery } from '../../api/documents.ts';
import PdfViewer from '../pdf-viewer/PdfViewer.tsx';
import { usePdfDocument } from '../pdf-viewer/usePdfDocument.ts';

const button =
  'cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:opacity-40';

type ScanViewerProps = {
  documentId: string;
};

// Gets the scan from the backend and opens it in the viewer.
// Use it with key={documentId} so that another document starts fresh.
export default function ScanViewer({ documentId }: ScanViewerProps) {
  const { data: bytes, isPending, isError, error, refetch, isFetching } = useQuery(documentPdfQuery(documentId));
  const { pdf, error: openError } = usePdfDocument(bytes);

  if (isPending) return <p className="p-4 text-slate-500">Loading the scan…</p>;
  if (isError) {
    return (
      <div className="space-y-2 p-4">
        <p className="text-red-700">{error.message}</p>
        <button type="button" className={button} onClick={() => void refetch()} disabled={isFetching}>
          {isFetching ? 'Trying…' : 'Try again'}
        </button>
      </div>
    );
  }
  if (openError) return <p className="p-4 text-red-700">The PDF could not be opened: {openError}</p>;
  if (!pdf) return <p className="p-4 text-slate-500">Opening…</p>;

  return <PdfViewer pdf={pdf} title={documentId} />;
}
