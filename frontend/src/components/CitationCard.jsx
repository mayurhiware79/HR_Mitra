export default function CitationCard({ citation, onOpenEvidence }) {
  return (
    <button
      onClick={() => onOpenEvidence?.(citation)}
      className="group w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-left transition-all hover:border-brand-400 hover:bg-brand-50/60 hover:shadow-sm active:scale-[0.99]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">
          {citation.section_label || `${citation.section_id} ${citation.section_title}`}
        </span>
        {citation.page_number && (
          <span className="badge bg-slate-200 text-slate-600">p. {citation.page_number}</span>
        )}
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
        <span>📄</span>
        <span>{citation.document_name}</span>
        {citation.kind === 'table_row' && (
          <>
            <span>·</span>
            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium">table</span>
          </>
        )}
      </div>
      <p className="mt-2.5 line-clamp-3 text-xs italic leading-relaxed text-slate-600">
        "{citation.evidence_text}"
      </p>
      <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 transition-colors group-hover:text-brand-800">
        <span>Open original & highlight</span>
        <span className="transition-transform group-hover:translate-x-0.5">→</span>
      </span>
    </button>
  )
}
