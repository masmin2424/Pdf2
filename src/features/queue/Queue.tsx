import { useQuery } from '@tanstack/react-query';
import { queueQuery } from './api.ts';
import type { QueueDocument } from './types.ts';

type QueueProps = {
  selectedId: string | undefined;
  onSelect: (doc: QueueDocument) => void;
};

export default function Queue({ selectedId, onSelect }: QueueProps) {
  const { data: docs, isPending, isError, error, refetch, isFetching } = useQuery(queueQuery);

  if (isPending) return <p className="p-4 text-slate-500">Loading…</p>;
  if (isError) {
    return (
      <div className="space-y-2 p-4">
        <p className="text-red-700">{error.message}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-50 disabled:cursor-default disabled:opacity-40"
        >
          {isFetching ? 'Trying…' : 'Try again'}
        </button>
      </div>
    );
  }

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
