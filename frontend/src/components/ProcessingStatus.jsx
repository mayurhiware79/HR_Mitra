const STAGES = [
  ['uploaded', 'Uploaded', '📤'],
  ['validating', 'Validating', '🔍'],
  ['extracting', 'Extracting text', '📝'],
  ['indexing', 'Indexing', '⚡'],
  ['review_required', 'Awaiting review', '👀'],
  ['published', 'Published', '✓']
]

const FAILED = 'failed'

export default function ProcessingStatus({ doc }) {
  const status = doc?.processingStatus || doc?.status || 'uploaded'
  const failed = status === FAILED || doc?.status === 'archived'
  const activeIndex = STAGES.findIndex(([key]) => key === status)
  const archived = doc?.status === 'archived'

  return (
    <div>
      <ol className="flex flex-wrap items-center gap-1.5">
        {STAGES.map(([key, label, icon], i) => {
          const done = activeIndex >= 0 && i < activeIndex
          const active = i === activeIndex
          return (
            <li key={key} className="flex items-center gap-1.5">
              <span
                className={`badge flex items-center gap-1 transition-all ${failed && active ? 'bg-red-100 text-red-700 shadow-sm' :
                    done ? 'bg-green-100 text-green-700' :
                      active ? 'bg-brand-100 text-brand-700 shadow-sm shadow-brand-200' :
                        archived ? 'bg-slate-100 text-slate-400' :
                          'bg-slate-100 text-slate-400'
                  }`}
              >
                {done ? '✓' : icon && <span aria-hidden="true">{icon}</span>}
                <span>{label}</span>
              </span>
              {i < STAGES.length - 1 && (
                <span className="text-slate-300" aria-hidden="true">→</span>
              )}
            </li>
          )
        })}
        {failed && activeIndex < 0 && (
          <li className="badge bg-red-100 text-red-700 shadow-sm">❌ Failed</li>
        )}
        {archived && <li className="badge bg-slate-200 text-slate-500">📦 Archived</li>}
      </ol>
      {doc?.errorMessage && (
        <div className="mt-3 animate-fade-in rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-700">
          <div className="mb-1 font-semibold">Processing error:</div>
          {doc.errorMessage}
        </div>
      )}
      {doc?.extractionWarnings?.length > 0 && (
        <ul className="mt-3 animate-fade-in space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-700">
          <div className="mb-1 font-semibold">Extraction warnings:</div>
          {doc.extractionWarnings.map((w, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <span className="mt-0.5">⚠</span>
              <span>{w}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
