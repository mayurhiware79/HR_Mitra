import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { documentsApi } from '../api/index.js'
import DocumentCard from '../components/DocumentCard.jsx'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'

export default function DocumentLibrary() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')

  const load = () => {
    setLoading(true)
    documentsApi.list()
      .then((d) => { setDocs(d); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }
  useEffect(load, [])

  const statuses = ['all', ...new Set(docs.map((d) => d.status))]
  const visible = docs.filter(
    (d) => (filter === 'all' || d.status === filter) &&
      (!q || d.title.toLowerCase().includes(q.toLowerCase()) ||
        d.category?.toLowerCase().includes(q.toLowerCase()))
  )

  if (loading) return <LoadingState label="Loading document library…" />
  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Document library</h1>
          <p className="page-subtitle">All policy documents across every status</p>
        </div>
        <Link to="/admin/upload" className="btn-primary">
          <span aria-hidden="true">📤</span>
          Upload document
        </Link>
      </div>

      <div className="card flex flex-wrap items-center gap-3 p-4 shadow-sm">
        <input
          className="input max-w-sm flex-1"
          placeholder="Search by title or category…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="flex flex-wrap gap-1.5">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-xl px-3 py-1.5 text-sm font-medium capitalize transition active:scale-95 ${filter === s
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-600 hover:border-brand-400 hover:bg-brand-50'
                }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="card animate-fade-in-up p-10 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-3xl">
            🔍
          </div>
          <p className="text-sm text-slate-500">
            No documents match your filter.
          </p>
        </div>
      ) : (
        <div className="stagger-children grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((doc) => <DocumentCard key={doc.id} doc={doc} />)}
        </div>
      )}
    </div>
  )
}
