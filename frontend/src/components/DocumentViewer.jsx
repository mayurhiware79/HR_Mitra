import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { documentsApi } from '../api/index.js'
import { getToken } from '../api/client.js'

/**
 * DocumentViewer — full-screen modal portal.
 *
 * Rendered via React Portal into document.body so it always sits on top
 * of every layout layer.  PDFs are fetched through the backend /stream
 * endpoint (auth token in header) and turned into a blob: URL so the
 * browser renders them inline without any CORS issues.
 * .md / .txt files are rendered as formatted HTML directly.
 */
export default function DocumentViewer({ documentId, onClose, isOpen }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [blobUrl, setBlobUrl] = useState('')
  const [doc, setDoc] = useState(null)
  const [markdown, setMarkdown] = useState('')
  const [viewMode, setViewMode] = useState('original')
  const prevBlobUrl = useRef('')

  /* ── close on Escape ── */
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  /* ── lock body scroll while open ── */
  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [isOpen])

  /* ── blob URL cleanup ── */
  useEffect(() => {
    return () => { if (prevBlobUrl.current) URL.revokeObjectURL(prevBlobUrl.current) }
  }, [])

  /* ── load document when id / open changes ── */
  useEffect(() => {
    if (documentId && isOpen) loadDocument()
  }, [documentId, isOpen])

  const loadDocument = async () => {
    setLoading(true)
    setError('')
    setBlobUrl('')
    setMarkdown('')
    setViewMode('original')

    try {
      const docData = await documentsApi.get(documentId)
      setDoc(docData)

      const base = import.meta.env.VITE_API_BASE || 'http://localhost:8000'
      const resp = await fetch(`${base}/api/documents/${documentId}/stream`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      })

      if (!resp.ok) {
        const body = await resp.json().catch(() => ({}))
        throw new Error(body.detail || `Failed to load file (${resp.status})`)
      }

      const blob = await resp.blob()
      const ext = (docData.fileName || '').split('.').pop().toLowerCase()

      if (ext === 'md' || ext === 'txt') {
        // Read as text and store as markdown — render it directly, no blob needed
        const text = await blob.text()
        setMarkdown(text)
        setViewMode('rendered')          // skip the blob/iframe path
      } else {
        const mimeMap = {
          pdf: 'application/pdf',
          docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        }
        const mime = mimeMap[ext] || blob.type || 'application/octet-stream'
        if (prevBlobUrl.current) URL.revokeObjectURL(prevBlobUrl.current)
        const url = URL.createObjectURL(new Blob([blob], { type: mime }))
        prevBlobUrl.current = url
        setBlobUrl(url)
        setViewMode('original')
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  /* also load extracted markdown lazily when user switches to that tab */
  const loadExtractedMarkdown = async () => {
    if (markdown) return
    try {
      const res = await documentsApi.markdown(documentId)
      setMarkdown(res.markdown || '')
    } catch (e) {
      setError('Could not load extracted text: ' + e.message)
    }
  }

  useEffect(() => {
    if (viewMode === 'extracted') loadExtractedMarkdown()
  }, [viewMode])

  if (!isOpen) return null

  const isPdf = (doc?.fileName || '').toLowerCase().endsWith('.pdf')
  const isMd = ['md', 'txt'].includes((doc?.fileName || '').split('.').pop().toLowerCase())

  /* ─── inline markdown renderer ─────────────────────────────────────────── */
  const renderMd = (raw = '') => raw.split('\n').map((line, idx) => {
    const t = line.trim()
    if (t.startsWith('# ')) return <h1 key={idx} style={{ fontSize: '1.75rem', fontWeight: 800, margin: '2rem 0 1rem', color: '#0f172a', borderBottom: '2px solid #e0e7ff', paddingBottom: 8 }}>{t.slice(2)}</h1>
    if (t.startsWith('## ')) return <h2 key={idx} style={{ fontSize: '1.3rem', fontWeight: 700, margin: '1.5rem 0 .75rem', color: '#1e293b' }}>{t.slice(3)}</h2>
    if (t.startsWith('### ')) return <h3 key={idx} style={{ fontSize: '1.1rem', fontWeight: 700, margin: '1.2rem 0 .6rem', color: '#4338ca' }}>{t.slice(4)}</h3>
    if (t.startsWith('#### ')) return <h4 key={idx} style={{ fontSize: '1rem', fontWeight: 600, margin: '1rem 0 .5rem', color: '#334155' }}>{t.slice(5)}</h4>
    if (t.match(/^[-*]\s/)) return <div key={idx} style={{ display: 'flex', gap: 10, margin: '5px 0 5px 20px', color: '#334155', lineHeight: 1.65 }}><span style={{ color: '#4f46e5', fontWeight: 700, flexShrink: 0 }}>•</span><span>{t.replace(/^[-*]\s/, '')}</span></div>
    if (t.match(/^\d+\.\s/)) {
      const m = t.match(/^(\d+)\.\s(.+)$/)
      if (m) return <div key={idx} style={{ display: 'flex', gap: 10, margin: '5px 0 5px 20px', color: '#334155', lineHeight: 1.65 }}><span style={{ color: '#4f46e5', fontWeight: 600, minWidth: '1.4rem' }}>{m[1]}.</span><span>{m[2]}</span></div>
    }
    if (t.startsWith('|')) {
      const cells = t.split('|').filter(Boolean)
      if (cells.every(c => /^[-:\s]+$/.test(c))) return null
      return <div key={idx} style={{ display: 'flex', borderBottom: '1px solid #e2e8f0' }}>{cells.map((c, i) => <div key={i} style={{ flex: 1, padding: '6px 10px', fontSize: '0.85rem', color: '#334155', borderRight: '1px solid #e2e8f0' }}>{c.trim()}</div>)}</div>
    }
    if (t.includes('**')) {
      const parts = t.split('**')
      return <p key={idx} style={{ margin: '9px 0', color: '#334155', lineHeight: 1.7 }}>{parts.map((p, i) => i % 2 === 1 ? <strong key={i} style={{ color: '#0f172a' }}>{p}</strong> : p)}</p>
    }
    if (t === '') return <div key={idx} style={{ height: 10 }} />
    return <p key={idx} style={{ margin: '9px 0', color: '#334155', lineHeight: 1.7 }}>{t}</p>
  })

  /* ─────────────────────────────────────────────────────────────────────────
     Portal: renders directly into <body>
  ───────────────────────────────────────────────────────────────────────── */
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={doc?.title || 'Document viewer'}
      style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.85)', padding: 12 }}
      onClick={onClose}
    >
      {/* ── Modal panel 98vw × 97vh ── */}
      <div
        style={{ position: 'relative', display: 'flex', flexDirection: 'column', width: '98vw', height: '97vh', background: '#fff', borderRadius: 14, boxShadow: '0 32px 80px rgba(0,0,0,0.6)', overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >

        {/* ══ HEADER ══════════════════════════════════════════════════════ */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', flexShrink: 0, gap: 12 }}>

          {/* Title */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {loading ? 'Loading…' : (doc?.title || 'Document')}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 2 }}>
              {doc?.fileName}
              {doc?.status && (
                <span style={{ display: 'inline-block', marginLeft: 8, padding: '1px 8px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 600, background: doc.status === 'published' ? '#dcfce7' : '#fef9c3', color: doc.status === 'published' ? '#16a34a' : '#92400e' }}>
                  {doc.status}
                </span>
              )}
            </div>
          </div>

          {/* View-mode tabs */}
          {!loading && !error && (
            <div style={{ display: 'flex', background: '#e2e8f0', borderRadius: 8, padding: 3, gap: 2, flexShrink: 0 }}>
              {/* "Original" tab — PDF shows iframe, MD shows rendered HTML */}
              <button onClick={() => setViewMode(isMd ? 'rendered' : 'original')}
                style={{
                  padding: '5px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
                  background: (viewMode === 'original' || viewMode === 'rendered') ? '#4f46e5' : 'transparent',
                  color: (viewMode === 'original' || viewMode === 'rendered') ? '#fff' : '#475569', transition: 'background .15s'
                }}>
                {isMd ? '📄 Document' : '📄 Original'}
              </button>
              {doc?.hasMarkdown && !isMd && (
                <button onClick={() => setViewMode('extracted')}
                  style={{
                    padding: '5px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
                    background: viewMode === 'extracted' ? '#4f46e5' : 'transparent',
                    color: viewMode === 'extracted' ? '#fff' : '#475569', transition: 'background .15s'
                  }}>
                  📝 Extracted Text
                </button>
              )}
            </div>
          )}

          {/* Download + Close */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            {blobUrl && (
              <a href={blobUrl} download={doc?.fileName} title="Download"
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#475569', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>
                <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" /></svg>
                Download
              </a>
            )}
            {/* BIG red-on-hover close button */}
            <button onClick={onClose} title="Close (Esc)"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 8, border: '2px solid #e2e8f0', background: '#fff', cursor: 'pointer', color: '#64748b', flexShrink: 0, transition: 'background .15s, color .15s, border-color .15s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#ef4444' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0' }}>
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        {/* ══ BODY ════════════════════════════════════════════════════════ */}
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>

          {/* Loading */}
          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16 }}>
              <div style={{ width: 36, height: 36, border: '4px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
              <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Loading document…</p>
              <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 32 }}>
              <div style={{ textAlign: 'center', maxWidth: 420 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>⚠️</div>
                <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8, color: '#0f172a' }}>Error Loading Document</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 16 }}>{error}</p>
                <button onClick={loadDocument} style={{ padding: '8px 20px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>Try Again</button>
              </div>
            </div>
          )}

          {/* PDF — blob iframe */}
          {!loading && !error && viewMode === 'original' && blobUrl && isPdf && (
            <div style={{ width: '100%', height: '100%', background: '#374151' }}>
              <iframe key={blobUrl} src={blobUrl} title={doc?.title} style={{ width: '100%', height: '100%', border: 'none', display: 'block' }} />
            </div>
          )}

          {/* MD / TXT — rendered HTML */}
          {!loading && !error && viewMode === 'rendered' && markdown && (
            <div style={{ height: '100%', overflowY: 'auto', background: '#f8fafc', padding: '32px 24px' }}>
              <div style={{ maxWidth: 900, margin: '0 auto', background: '#fff', borderRadius: 12, padding: '40px 48px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                {renderMd(markdown)}
              </div>
            </div>
          )}

          {/* Extracted markdown (from PDF/DOCX ingestion) */}
          {!loading && !error && viewMode === 'extracted' && (
            <div style={{ height: '100%', overflowY: 'auto', background: '#f8fafc', padding: '32px 24px' }}>
              {markdown ? (
                <div style={{ maxWidth: 900, margin: '0 auto', background: '#fff', borderRadius: 12, padding: '40px 48px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                  {renderMd(markdown)}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <div style={{ width: 36, height: 36, border: '4px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
                </div>
              )}
            </div>
          )}

          {/* DOCX / unknown — download prompt */}
          {!loading && !error && viewMode === 'original' && blobUrl && !isPdf && !isMd && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 32, background: '#f8fafc' }}>
              <div style={{ textAlign: 'center', maxWidth: 380 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📄</div>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 16 }}>
                  This file cannot be rendered inline. Switch to <strong>Extracted Text</strong> or download it.
                </p>
                <a href={blobUrl} download={doc?.fileName}
                  style={{ display: 'inline-block', padding: '8px 20px', background: '#4f46e5', color: '#fff', borderRadius: 8, fontWeight: 600, textDecoration: 'none' }}>
                  Download {doc?.fileName}
                </a>
              </div>
            </div>
          )}
        </div>

        {/* ══ FOOTER ══════════════════════════════════════════════════════ */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', flexShrink: 0, fontSize: '0.78rem', color: '#94a3b8' }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {doc?.fileType && <span>📎 {doc.fileType}</span>}
            {doc?.sectionCount > 0 && <span>📑 {doc.sectionCount} sections</span>}
            {doc?.effectiveDate && <span>📅 Effective {doc.effectiveDate}</span>}
          </div>
          <span style={{ opacity: .7 }}>Press <kbd style={{ background: '#e2e8f0', borderRadius: 4, padding: '1px 5px', fontSize: '0.75rem' }}>Esc</kbd> to close</span>
        </div>

      </div>
    </div>,
    document.body
  )
}
