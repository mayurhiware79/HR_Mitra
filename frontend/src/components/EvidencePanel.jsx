import { useEffect, useRef, useState } from 'react'
import { documentsApi } from '../api/index.js'

function highlightMarkdown(md, start, end) {
  if (typeof start !== 'number' || typeof end !== 'number' || start >= end) return escapeHtml(md)
  return escapeHtml(md.slice(0, start))
    + '<mark class="evidence">' + escapeHtml(md.slice(start, end)) + '</mark>'
    + escapeHtml(md.slice(end))
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function renderMarkdown(raw) {
  // minimal markdown→html: headings, bold, tables, paragraphs
  let html = raw
  html = html.replace(/^#### (.+)$/gm, '<h4 class="text-sm font-semibold mt-3 mb-1">$1</h4>')
  html = html.replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold mt-4 mb-1 text-brand-700">$1</h3>')
  html = html.replace(/^## (.+)$/gm, '<h2 class="text-lg font-semibold mt-5 mb-1">$1</h2>')
  html = html.replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold mt-4 mb-2">$1</h1>')
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  // tables
  html = html.replace(/^\|(.+)\|$/gm, (row) => {
    const sep = row.replace(/[^|]/g, '').length - 1
    const cells = row.slice(1, -1).split('|')
    if (cells.every((c) => /^[-:\s]+$/.test(c))) return '<tr></tr>'
    return '<tr>' + cells.map((c) => `<td class="border border-slate-200 px-2 py-1 text-sm">${c.trim()}</td>`).join('') + '</tr>'
  })
  html = html.replace(/(<tr>.*<\/tr>\n?)+/g, (block) => `<table class="w-full border-collapse my-3">${block}</table>`)
  // paragraphs
  html = html.replace(/\n\n+/g, '</p><p class="mb-2">')
  return '<p class="mb-2">' + html + '</p>'
}

export default function EvidencePanel({ citation, onClose }) {
  const [md, setMd] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const contentRef = useRef(null)

  useEffect(() => {
    if (!citation) return
    setLoading(true)
    setError('')
    setMd('')
    documentsApi.markdown(citation.document_id)
      .then((res) => { setMd(res.markdown || ''); setLoading(false) })
      .catch((e) => {
        // 403: doc unpublished/archived · 409: not processed · 404: deleted
        const friendly = e.status === 403
          ? 'This document is no longer published, so its full text is unavailable. The supporting passage below is preserved from when the answer was given.'
          : e.status === 409
            ? 'The text of this document is still being processed. The supporting passage below is preserved from when the answer was given.'
            : e.status === 404
              ? 'This document no longer exists. The supporting passage below is preserved from when the answer was given.'
              : (e.message || 'Could not load the document.')
        setError(friendly)
        setLoading(false)
      })
  }, [citation?.document_id])

  // scroll the highlighted passage into view after render
  useEffect(() => {
    if (!loading && contentRef.current) {
      const mark = contentRef.current.querySelector('mark.evidence')
      if (mark) mark.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [loading, md])

  if (!citation) return null

  const highlighted = !loading && !error
    ? highlightMarkdown(md, citation.start, citation.end)
    : null

  return (
    <div className="flex h-full flex-col bg-white">
      {/* header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/60 px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-lg" aria-hidden="true">📄</span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-800">
                {citation.document_name}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                <span>{citation.section_label}</span>
                {citation.page_number && (
                  <>
                    <span>·</span>
                    <span className="rounded bg-slate-200 px-1.5 py-0.5 font-medium">
                      page {citation.page_number}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="ml-3 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:scale-95"
          title="Close"
        >
          ✕
        </button>
      </div>

      {/* evidence excerpt — always visible */}
      <div className="border-b border-amber-200 bg-amber-50/60 px-5 py-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
          <span>✨</span>
          <span>Supporting passage</span>
        </div>
        <blockquote className="rounded-lg border-l-4 border-amber-400 bg-white pl-3 pr-2 py-2 text-sm italic leading-relaxed text-slate-700 shadow-sm">
          "{citation.evidence_text}"
        </blockquote>
      </div>

      {/* full document */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        {loading && (
          <div className="animate-fade-in flex items-center gap-3 text-sm text-slate-400">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />
            Loading document…
          </div>
        )}
        {error && (
          <div className="animate-fade-in rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-800 shadow-sm">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
              <span>⚠️</span>
              <span>Full document unavailable</span>
            </div>
            <p className="leading-relaxed text-amber-700">{error}</p>
          </div>
        )}
        {highlighted && (
          <div
            ref={contentRef}
            className="prose prose-sm max-w-none animate-fade-in text-slate-700"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(highlighted) }}
          />
        )}
      </div>
    </div>
  )
}
