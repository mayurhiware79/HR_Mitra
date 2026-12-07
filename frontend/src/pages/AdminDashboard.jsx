import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { documentsApi } from '../api/index.js'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import ProcessingStatus from '../components/ProcessingStatus.jsx'

function StatCard({ label, value, sub, accent, icon, trend }) {
  return (
    <div className="card card-hover p-5 animate-item">
      <div className="flex items-center justify-between">
        <div className={`text-3xl font-bold tracking-tight ${accent || 'text-brand-600'}`}>
          {value}
        </div>
        {icon && <span className="text-2xl opacity-40" aria-hidden="true">{icon}</span>}
      </div>
      <div className="mt-2 text-sm font-medium text-slate-700">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-400">{sub}</div>}
      {trend && (
        <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'
          }`}>
          <span>{trend > 0 ? '↗' : '↘'}</span>
          <span>{Math.abs(trend)}% vs last month</span>
        </div>
      )}
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([documentsApi.stats(), documentsApi.list()])
      .then(([s, d]) => { setStats(s); setDocs(d); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }

  useEffect(load, [])

  if (loading) return <LoadingState label="Loading dashboard…" />
  if (error) return <ErrorState message={error} onRetry={load} />

  const recent = [...docs].sort((a, b) =>
    (b.uploadedAt || b.createdAt || '').localeCompare(a.uploadedAt || a.createdAt || '')
  ).slice(0, 5)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">HR Admin Dashboard</h1>
          <p className="page-subtitle">Policy documents and processing overview</p>
        </div>
        <Link to="/admin/upload" className="btn-primary">
          <span aria-hidden="true">📤</span>
          Upload document
        </Link>
      </div>

      {/* stats */}
      <div className="stagger-children grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total documents" value={stats?.totalDocuments ?? 0} icon="📄" trend={12} />
        <StatCard label="Published" value={stats?.published ?? 0} accent="text-green-600" icon="✓" trend={8} />
        <StatCard label="Drafts" value={stats?.draft ?? 0} accent="text-amber-600" icon="📝" />
        <StatCard label="Archived" value={stats?.archived ?? 0} accent="text-slate-500" icon="📦" />
        <StatCard label="Failed jobs" value={stats?.failedJobs ?? 0} accent="text-red-600" icon="⚠" />
        <StatCard label="Conversations" value={stats?.conversations ?? 0} icon="💬" trend={24} />
      </div>

      {/* Quick Actions */}
      <div className="card p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-700">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/admin/upload" className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-brand-400 hover:bg-brand-50 hover:shadow-md">
            <span className="text-2xl">📤</span>
            <div>
              <div className="text-sm font-semibold text-slate-700 group-hover:text-brand-700">Upload Document</div>
              <div className="text-xs text-slate-500">Add new policy</div>
            </div>
          </Link>
          <Link to="/admin/documents" className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-brand-400 hover:bg-brand-50 hover:shadow-md">
            <span className="text-2xl">🗂️</span>
            <div>
              <div className="text-sm font-semibold text-slate-700 group-hover:text-brand-700">Document Library</div>
              <div className="text-xs text-slate-500">Manage all docs</div>
            </div>
          </Link>
          <Link to="/admin/users" className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-brand-400 hover:bg-brand-50 hover:shadow-md">
            <span className="text-2xl">👥</span>
            <div>
              <div className="text-sm font-semibold text-slate-700 group-hover:text-brand-700">Manage Users</div>
              <div className="text-xs text-slate-500">Coming soon</div>
            </div>
          </Link>
          <button className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-brand-400 hover:bg-brand-50 hover:shadow-md">
            <span className="text-2xl">📊</span>
            <div>
              <div className="text-sm font-semibold text-slate-700 group-hover:text-brand-700">View Analytics</div>
              <div className="text-xs text-slate-500">Coming soon</div>
            </div>
          </button>
        </div>
      </div>

      {/* recent documents */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-700">Recent documents</h2>
          <Link to="/admin/documents" className="text-sm font-medium text-brand-600 hover:text-brand-800 hover:underline">
            View all documents →
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="card animate-fade-in-up p-10 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-3xl">
              📄
            </div>
            <p className="text-sm text-slate-500">
              No documents yet.{' '}
              <Link to="/admin/upload" className="font-medium text-brand-600 hover:underline">
                Upload the first one
              </Link>
            </p>
          </div>
        ) : (
          <div className="card animate-fade-in-up overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/60 text-xs text-slate-500">
                  <tr>
                    {['Title', 'Category', 'Status', 'Processing', 'Uploaded'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recent.map((doc) => (
                    <tr key={doc.id} className="transition hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <Link to={`/admin/documents/${doc.id}`}
                          className="font-semibold text-brand-700 hover:text-brand-800 hover:underline">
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
                        <span className={`badge ${doc.status === 'published' ? 'bg-green-100 text-green-700' :
                          doc.status === 'archived' ? 'bg-slate-200 text-slate-500' :
                            doc.status === 'failed' ? 'bg-red-100 text-red-700' :
                              'bg-amber-100 text-amber-700'
                          }`}>{doc.status}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <ProcessingStatus doc={doc} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-400">
                        {(doc.uploadedAt || doc.createdAt || '').slice(0, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
