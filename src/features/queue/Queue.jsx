import { useQuery } from '@tanstack/react-query';
import { queueQuery } from './api.js';

export default function Queue({ selectedId, onSelect }) {
  const { data: docs, isPending, error } = useQuery(queueQuery);

  if (isPending) return <p className="p-4 text-slate-500">Loading…</p>;
  if (error) return <p className="p-4 text-red-700">{error.message}</p>;

  return (
    <ul className="space-y-0.5 p-1.5">
      {docs.map((doc) => (
        <li key={doc.id}>
          <button
            type="button"
            aria-current={doc.id === selectedId}
            onClick={() => onSelect(doc)}
            className="block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 aria-[current=true]:bg-blue-50"
          >
            <span className="block font-semibold">{doc.fileName}</span>
            <span className="block text-xs text-orange-700">{doc.reason}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
