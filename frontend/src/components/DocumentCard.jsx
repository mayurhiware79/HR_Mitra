import { Link } from 'react-router-dom'
import ProcessingStatus from './ProcessingStatus.jsx'

const STATUS_COLORS = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-amber-100 text-amber-700',
  archived: 'bg-slate-200 text-slate-500',
  failed: 'bg-red-100 text-red-700'
}

export default function DocumentCard({ doc }) {
  const color = STATUS_COLORS[doc.status] || 'bg-slate-100 text-slate-500'
  return (
    <div className="card card-hover flex flex-col gap-3 p-5 animate-item">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-slate-800">{doc.title}</h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium">{doc.category}</span>
            <span>·</span>
            <span className="truncate">{doc.fileName}</span>
          </p>
        </div>
        <span className={`badge flex-shrink-0 ${color}`}>{doc.status}</span>
      </div>
      {doc.description && (
        <p className="line-clamp-2 text-sm leading-relaxed text-slate-500">{doc.description}</p>
      )}
      <ProcessingStatus doc={doc} />
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
        {doc.effectiveDate && (
          <span className="text-xs text-slate-400">
            Effective: {doc.effectiveDate}
          </span>
        )}
        <Link
          to={`/admin/documents/${doc.id}`}
          className="ml-auto text-xs font-semibold text-brand-600 hover:text-brand-800 hover:underline"
        >
          View details →
        </Link>
      </div>
    </div>
  )
}
