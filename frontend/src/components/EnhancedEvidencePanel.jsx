import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { documentsApi } from '../api/index.js'
import { getToken } from '../api/client.js'

/* ─── helpers ───────────────────────────────────────────────────────────── */

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Insert a yellow <mark> around the cited span, then render the rest as HTML */
function buildHighlightedHtml(md, start, end) {
  if (typeof start !== 'number' || typeof end !== 'number' || start >= end) {
    return renderMdToHtml(md)
  }
  const before = escHtml(md.slice(0, start))
  const cited = escHtml(md.slice(start, end))
  const after = escHtml(md.slice(end))
  const marked = before
    + `<mark id="cited-evidence" style="background:#fde68a;padding:2px 4px;border-radius:4px;font-weight:600;scroll-margin-top:120px">${cited}</mark>`
    + after
  return applyMdStyles(marked)
}

function renderMdToHtml(md) {
  return applyMdStyles(escHtml(md))
}

function applyMdStyles(html) {
  // headings (applied before we lose line structure)
  html = html.replace(/^#### (.+)$/gm, '<h4 style="font-size:.95rem;font-weight:700;margin:1.1rem 0 .5rem;color:#334155">$1</h4>')
  html = html.replace(/^### (.+)$/gm, '<h3 style="font-size:1.05rem;font-weight:700;margin:1.3rem 0 .6rem;color:#4338ca">$1</h3>')
  html = html.replace(/^## (.+)$/gm, '<h2 style="font-size:1.2rem;font-weight:700;margin:1.5rem 0 .7rem;color:#1e293b">$1</h2>')
  html = html.replace(/^# (.+)$/gm, '<h1 style="font-size:1.4rem;font-weight:800;margin:2rem 0 1rem;color:#0f172a;border-bottom:2px solid #e0e7ff;padding-bottom:6px">$1</h1>')
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong style="font-weight:700;color:#0f172a">$1</strong>')
  html = html.replace(/^[\s]*[-*]\s(.+)$/gm, '<div style="display:flex;gap:8px;margin:4px 0 4px 16px;color:#334155;line-height:1.65"><span style="color:#4f46e5;font-weight:700;flex-shrink:0">•</span><span>$1</span></div>')
  // paragraph breaks
  html = html.replace(/\n{2,}/g, '</p><p style="margin:9px 0;color:#334155;line-height:1.7">')
  return `<div style="color:#334155"><p style="margin:9px 0;line-height:1.7">${html}</p></div>`
}

/* ─── component ─────────────────────────────────────────────────────────── */

export default function EnhancedEvidencePanel({ citation, onClose }) {
  const [md, setMd] = useState('')
  const [blobUrl, setBlobUrl] = useState('')   // for PDF streaming
  const [doc, setDoc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState('split') // 'split' | 'text' | 'pdf'
  const textRef = useRef(null)
  const prevBlob = useRef('')

  /* cleanup blob URL on unmount */
  useEffect(() => () => { if (prevBlob.current) URL.revokeObjectURL(prevBlob.current) }, [])

  /* close on Escape */
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])

  /* lock scroll */
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  useEffect(() => {
    if (!citation) return
    setLoading(true)
    setError('')
    setMd('')
    setBlobUrl('')

    const base = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

    Promise.all([
      documentsApi.markdown(citation.document_id),
      documentsApi.get(citation.document_id),
      // stream the file so we get a real blob URL (works for both PDF and MD)
      fetch(`${base}/api/documents/${citation.document_id}/stream`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      })
    ])
      .then(async ([mdRes, docData, streamResp]) => {
        setMd(mdRes.markdown || '')
        setDoc(docData)

        if (streamResp.ok) {
          const blob = await streamResp.blob()
          const ext = (docData.fileName || '').split('.').pop().toLowerCase()
          const mime = ext === 'pdf' ? 'application/pdf' : blob.type
          if (prevBlob.current) URL.revokeObjectURL(prevBlob.current)
          const url = URL.createObjectURL(new Blob([blob], { type: mime }))
          prevBlob.current = url
          setBlobUrl(url)
        }
        setLoading(false)
      })
      .catch((e) => {
        const friendly = e.status === 403 ? 'This document is no longer published.'
          : e.status === 409 ? 'The text is still being processed.'
            : e.status === 404 ? 'This document no longer exists.'
              : (e.message || 'Could not load the document.')
        setError(friendly)
        setLoading(false)
      })
  }, [citation?.document_id])

  /* scroll cited text into view after render */
  useEffect(() => {
    if (!loading && viewMode !== 'pdf' && textRef.current) {
      setTimeout(() => {
        const mark = document.getElementById('cited-evidence')
        if (mark) mark.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 350)
    }
  }, [loading, md, viewMode])

  if (!citation) return null

  const isPdf = (doc?.fileName || '').toLowerCase().endsWith('.pdf')
  const isMd = !isPdf

  const highlightedHtml = !loading && !error && md
    ? buildHighlightedHtml(md, citation.start, citation.end)
    : null

  /* ── text panel (left in split, full in text mode) ── */
  const TextPanel = ({ style = {} }) => (
    <div ref={textRef} style={{ height: '100%', overflowY: 'auto', background: '#f8fafc', padding: '24px 20px', ...style }}>
      {highlightedHtml ? (
        <div style={{ maxWidth: 820, margin: '0 auto', background: '#fff', borderRadius: 10, padding: '32px 36px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <div style={{ width: 32, height: 32, border: '4px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      )}
    </div>
  )

  /* ── PDF panel (right in split, full in pdf mode) ── */
  const PdfPanel = ({ style = {} }) => (
    <div style={{ height: '100%', background: '#374151', ...style }}>
      {blobUrl && isPdf
        ? <iframe src={blobUrl} title={doc?.title} style={{ width: '100%', height: '100%', border: 'none', display: 'block' }} />
        : isMd && md
          ? <TextPanel />   /* markdown "pdf" tab just mirrors the text panel */
          : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#9ca3af', fontSize: '0.9rem' }}>No preview</div>
      }
    </div>
  )

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.85)', padding: 12 }}
      onClick={onClose}
    >
      <div
        style={{ position: 'relative', display: 'flex', flexDirection: 'column', width: '98vw', height: '97vh', background: '#fff', borderRadius: 14, boxShadow: '0 32px 80px rgba(0,0,0,0.6)', overflow: 'hidden' }}
        onClick={e => e.stopPropagation()}
      >

        {/* ══ HEADER ══════════════════════════════════════════════════════ */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px', borderBottom: '1px solid #e2e8f0', background: 'linear-gradient(to right,#eef2ff,#f5f3ff)', flexShrink: 0 }}>

          {/* doc name + section */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              📄 {citation.document_name}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#6366f1', marginTop: 2, display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontWeight: 600 }}>{citation.section_title || citation.section_label}</span>
              {citation.page_number && (
                <span style={{ background: '#e0e7ff', color: '#4338ca', borderRadius: 20, padding: '1px 8px', fontWeight: 700, fontSize: '0.7rem' }}>
                  Page {citation.page_number}
                </span>
              )}
            </div>
          </div>

          {/* view-mode tabs */}
          <div style={{ display: 'flex', background: '#e2e8f0', borderRadius: 8, padding: 3, gap: 2, flexShrink: 0 }}>
            {[
              ['text', '📝 Text'],
              ['split', '⚡ Split'],
              ...(isPdf ? [['pdf', '📄 PDF']] : [])
            ].map(([mode, label]) => (
              <button key={mode} onClick={() => setViewMode(mode)}
                style={{
                  padding: '5px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
                  background: viewMode === mode ? '#4f46e5' : 'transparent',
                  color: viewMode === mode ? '#fff' : '#475569', transition: 'background .15s'
                }}>
                {label}
              </button>
            ))}
          </div>

          {/* Close */}
          <button onClick={onClose} title="Close (Esc)"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 8, border: '2px solid #c7d2fe', background: '#fff', cursor: 'pointer', color: '#6366f1', flexShrink: 0, transition: 'all .15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#ef4444' }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#6366f1'; e.currentTarget.style.borderColor = '#c7d2fe' }}>
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ══ CITED EVIDENCE BANNER ════════════════════════════════════════ */}
        <div style={{ padding: '10px 20px', borderBottom: '1px solid #fcd34d', background: 'linear-gradient(to right,#fffbeb,#fef9c3)', flexShrink: 0 }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.06em', color: '#92400e', marginBottom: 6 }}>
            ✨ Cited Evidence
          </div>
          <blockquote style={{ margin: 0, padding: '10px 16px', background: '#fff', border: '2px solid #fbbf24', borderRadius: 10, fontSize: '0.88rem', fontStyle: 'italic', color: '#1e293b', lineHeight: 1.6, boxShadow: '0 1px 4px rgba(251,191,36,.2)' }}>
            <span style={{ color: '#f59e0b', fontSize: '1.3rem', lineHeight: 1 }}>"</span>
            {citation.evidence_text}
            <span style={{ color: '#f59e0b', fontSize: '1.3rem', lineHeight: 1 }}>"</span>
          </blockquote>
        </div>

        {/* ══ BODY ════════════════════════════════════════════════════════ */}
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>

          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16 }}>
              <div style={{ width: 36, height: 36, border: '4px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
              <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Loading document…</p>
              <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
          )}

          {!loading && error && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 32 }}>
              <div style={{ textAlign: 'center', maxWidth: 420 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>⚠️</div>
                <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>Document Unavailable</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Text-only */}
              {viewMode === 'text' && <TextPanel style={{ height: '100%' }} />}

              {/* Split: PDF left + text right */}
              {viewMode === 'split' && (
                <div style={{ display: 'flex', height: '100%' }}>
                  {/* LEFT — PDF (or MD full text) */}
                  <div style={{ width: '50%', height: '100%', borderRight: '1px solid #e2e8f0', flexShrink: 0 }}>
                    <PdfPanel style={{ height: '100%' }} />
                  </div>
                  {/* RIGHT — highlighted extracted text */}
                  <div style={{ flex: 1, height: '100%', overflow: 'hidden' }}>
                    <div style={{ padding: '10px 16px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '0.78rem', fontWeight: 700, color: '#4f46e5', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>📝</span> Extracted text — cited passage highlighted in yellow
                    </div>
                    <div style={{ height: 'calc(100% - 37px)' }}>
                      <TextPanel />
                    </div>
                  </div>
                </div>
              )}

              {/* PDF-only */}
              {viewMode === 'pdf' && <PdfPanel style={{ height: '100%' }} />}
            </>
          )}
        </div>

        {/* ══ FOOTER ══════════════════════════════════════════════════════ */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 16px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', flexShrink: 0, fontSize: '0.75rem', color: '#94a3b8' }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span>📊 Section: {citation.section_label}</span>
            {citation.page_number && <span>📄 Page: {citation.page_number}</span>}
            <span style={{ background: '#dcfce7', color: '#16a34a', borderRadius: 20, padding: '2px 10px', fontWeight: 700 }}>✓ Evidence-Backed</span>
          </div>
          <span style={{ opacity: .7 }}>Press <kbd style={{ background: '#e2e8f0', borderRadius: 4, padding: '1px 5px' }}>Esc</kbd> to close</span>
        </div>

      </div>
    </div>,
    document.body
  )
}
