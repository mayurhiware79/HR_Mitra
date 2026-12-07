import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { documentsApi } from '../api/index.js'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import ProcessingStatus from '../components/ProcessingStatus.jsx'
import DocumentViewer from '../components/DocumentViewer.jsx'

export default function Documents() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all') // all, published, draft, archived
  const [search, setSearch] = useState('')
  const [viewerDoc, setViewerDoc] = useState(null)

  const load = () => {
    setLoading(true)
    documentsApi
      .list()
      .then((d) => {
        setDocs(d)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message)
        setLoading(false)
      })
  }

  useEffect(load, [])

  if (loading) return <LoadingState label="Loading documents…" />
  if (error) return <ErrorState message={error} onRetry={load} />

  // Filter and search
  const filtered = docs
    .filter((doc) => {
      if (filter !== 'all' && doc.status !== filter) return false
      if (search && !doc.title.toLowerCase().includes(search.toLowerCase()) && 
          !doc.fileName.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    .sort((a, b) => (b.uploadedAt || b.createdAt || '').localeCompare(a.uploadedAt || a.createdAt || ''))

  const counts = {
    all: docs.length,
    published: docs.filter((d) => d.status === 'published').length,
    draft: docs.filter((d) => d.status === 'draft').length,
    archived: docs.filter((d) => d.status === 'archived').length,
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Document Library</h1>
          <p className="page-subtitle">Manage all policy documents</p>
        </div>
        <Link to="/admin/upload" className="btn-primary">
          <span aria-hidden="true">📤</span>
          Upload document
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          {/* Status filter */}
          <div className="flex gap-2">
            {[
              { key: 'all', label: 'All', emoji: '📄' },
              { key: 'published', label: 'Published', emoji: '✓' },
              { key: 'draft', label: 'Drafts', emoji: '📝' },
              { key: 'archived', label: 'Archived', emoji: '📦' },
            ].map(({ key, label, emoji }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  filter === key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span aria-hidden="true">{emoji}</span>
                {label} ({counts[key]})
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="flex-1 min-w-[240px]">
            <input
              type="search"
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 placeholder-slate-400 transition focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
        </div>
      </div>

      {/* Documents table */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-3xl">
            {search ? '🔍' : '📄'}
          </div>
          <p className="text-sm text-slate-500">
            {search ? 'No documents match your search.' : 'No documents in this category.'}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs text-slate-500">
                <tr>
                  {['Title', 'Category', 'Status', 'Processing', 'Uploaded', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((doc) => (
                  <tr key={doc.id} className="transition hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/admin/documents/${doc.id}`}
                        className="font-semibold text-brand-700 hover:text-brand-800 hover:underline"
                      >
                        {doc.title}
                      </Link>
                      <div className="mt-0.5 text-xs text-slate-400">{doc.fileName}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {doc.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`badge ${
                          doc.status === 'published'
                            ? 'bg-green-100 text-green-700'
                            : doc.status === 'archived'
                            ? 'bg-slate-200 text-slate-500'
                            : doc.status === 'failed'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <ProcessingStatus doc={doc} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">
                      {(doc.uploadedAt || doc.createdAt || '').slice(0, 10)}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => setViewerDoc(doc)}
                        className="text-brand-600 hover:text-brand-800 font-medium text-xs underline-offset-2 hover:underline"
                        title="View document"
                      >
                        👁️ View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
