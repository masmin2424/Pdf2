import { useState } from 'react';
import Queue from './features/queue/Queue.jsx';
import PdfViewer from './features/viewer/PdfViewer.jsx';

export default function App() {
  const [doc, setDoc] = useState(null);

  return (
    <div className="grid h-dvh grid-cols-[280px_1fr] bg-slate-100 text-sm text-slate-900">
      <aside className="overflow-y-auto border-r border-slate-200 bg-white">
        <h1 className="border-b border-slate-200 px-4 py-3.5 font-semibold">To repair</h1>
        <Queue selectedId={doc?.id} onSelect={setDoc} />
      </aside>

      <main className="flex min-h-0 min-w-0 flex-col">
        {doc ? (
          <PdfViewer key={doc.id} url={doc.pdfUrl} title={doc.fileName} />
        ) : (
          <p className="p-4 text-slate-500">Select a document in the queue.</p>
        )}
      </main>
    </div>
  );
}
