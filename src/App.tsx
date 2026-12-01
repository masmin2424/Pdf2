import ScanViewer from './features/scan-viewer/ScanViewer.tsx';

// One document for this example. Later the id comes from the repair queue.
const DOCUMENT_ID = 'DOC-000001';

export default function App() {
  return (
    <div className="h-dvh bg-slate-100 text-sm text-slate-900">
      <ScanViewer key={DOCUMENT_ID} documentId={DOCUMENT_ID} />
    </div>
  );
}
