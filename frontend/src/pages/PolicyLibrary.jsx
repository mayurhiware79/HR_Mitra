import { useEffect, useState } from 'react'
import { documentsApi } from '../api/index.js'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import DocumentViewer from '../components/DocumentViewer.jsx'

export default function PolicyLibrary() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [viewerDoc, setViewerDoc] = useState(null)

  const load = () => {
    setLoading(true)
    documentsApi.list()
      .then((d) => {
        // Filter only published documents for employees
        const published = d.filter(doc => doc.status === 'published')
        setDocs(published)
        setLoading(false)
      })
      .catch((e) => { setError(e.message); setLoading(false) })
  }

  useEffect(load, [])

  const visible = docs.filter(
    (d) => !q || d.title.toLowerCase().includes(q.toLowerCase()) ||
      d.category?.toLowerCase().includes(q.toLowerCase())
  )

  if (loading) return <LoadingState label="Loading policies…" />
  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="animate-fade-in-up space-y-6">
      <div>
        <h1 className="page-title">Policy library</h1>
        <p className="page-subtitle">Browse all published company policies</p>
      </div>

      <input
        className="input max-w-md"
        placeholder="Search policies by title or category…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {visible.length === 0 ? (
        <div className="card p-10 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-3xl">
            📚
          </div>
          <p className="text-sm text-slate-500">
            No published policies available.
          </p>
        </div>
      ) : (
        <div className="stagger-children grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((doc) => (
            <div key={doc.id} className="card card-hover flex flex-col gap-4 p-6">
              <div>
                <div className="flex items-start gap-2">
                  <span className="text-2xl" aria-hidden="true">📄</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-semibold text-slate-800">{doc.title}</div>
                    <div className="mt-0.5 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 inline-block">
                      {doc.category}
                    </div>
                  </div>
                </div>
              </div>
              {doc.description && (
                <p className="line-clamp-3 text-sm leading-relaxed text-slate-500">{doc.description}</p>
              )}
              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-400">
                  Effective: {doc.effectiveDate || 'N/A'}
                </span>
                <button
                  className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-800 hover:underline"
                  onClick={() => setViewerDoc(doc)}
                >
                  <span>👁️</span>
                  View Document
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Document Viewer Modal */}
      {viewerDoc && (
        <DocumentViewer
          isOpen={!!viewerDoc}
          onClose={() => setViewerDoc(null)}
          documentId={viewerDoc.id}
          title={viewerDoc.title}
          fileName={viewerDoc.fileName}
        />
      )}
    </div>
  )
}
