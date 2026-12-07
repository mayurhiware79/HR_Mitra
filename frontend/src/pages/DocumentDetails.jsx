import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { documentsApi } from '../api/index.js'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import ProcessingPipeline from '../components/ProcessingPipeline.jsx'
import DocumentViewer from '../components/DocumentViewer.jsx'

export default function DocumentDetails() {
  const { id } = useParams()
  const [doc, setDoc] = useState(null)
  const [versions, setVersions] = useState([])
  const [status, setStatus] = useState(null)
  const [md, setMd] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [viewerOpen, setViewerOpen] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([
      documentsApi.get(id),
      documentsApi.versions(id),
      documentsApi.status(id)
    ])
      .then(([d, v, s]) => { setDoc(d); setVersions(v); setStatus(s); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }

  useEffect(load, [id])

  // poll while processing
  useEffect(() => {
    const running = status?.document?.processingStatus
    if (!running || ['review_required', 'published', 'failed', 'archived'].includes(running)) return
    const t = setTimeout(async () => {
      try {
        const s = await documentsApi.status(id)
        setStatus(s)
        setDoc((d) => ({ ...d, ...s.document }))
      } catch { }
    }, 2000)
    return () => clearTimeout(t)
  }, [status, id])

  const action = async (fn, label, successMsg) => {
    setBusy(label)
    setMsg('')
    try {
      await fn(id)
      setMsg(successMsg)
      load()
    } catch (e) {
      setMsg(e.message)
    } finally {
      setBusy('')
    }
  }

  const previewMarkdown = async () => {
    try {
      const res = await documentsApi.markdown(id)
      setMd(res.markdown || '')
    } catch (e) {
      setMsg(e.message)
    }
  }

  if (loading) return <LoadingState label="Loading document…" />
  if (error) return <ErrorState message={error} onRetry={load} />

  const ps = status?.document || doc
  const reviewable = ps?.processingStatus === 'review_required'
  const publishable = reviewable
  const archivable = doc?.status === 'published' || doc?.status === 'draft'
  const reprocessable = ['failed', 'review_required', 'published', 'archived'].includes(ps?.processingStatus)

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">{doc?.title}</h1>
          <p className="page-subtitle">{doc?.fileName} · {doc?.category}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={() => setViewerOpen(true)}>
            <span aria-hidden="true">👁️</span> View Document
          </button>
          {publishable && (
            <button className="btn-primary" disabled={!!busy}
              onClick={() => action(documentsApi.publish, 'publish', 'Document published.')}>
              {busy === 'publish' ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Publishing…
                </>
              ) : (
                <>✓ Publish</>
              )}
            </button>
          )}
          {archivable && (
            <button className="btn-danger" disabled={!!busy}
              onClick={() => action(documentsApi.archive, 'archive', 'Document archived.')}>
              {busy === 'archive' ? 'Archiving…' : '📦 Archive'}
            </button>
          )}
          {reprocessable && (
            <button className="btn-secondary" disabled={!!busy}
              onClick={() => action(documentsApi.reprocess, 'reprocess', 'Reprocessing started.')}>
              {busy === 'reprocess' ? 'Starting…' : '↻ Reprocess'}
            </button>
          )}
          <button
            className="btn-danger !ml-2"
            disabled={!!busy}
            onClick={async () => {
              if (window.confirm(`Are you sure you want to delete "${doc?.title}"? This action cannot be undone.`)) {
                setBusy('delete')
                setMsg('')
                try {
                  await documentsApi.delete(id)
                  setMsg('Document deleted successfully. Redirecting...')
                  setTimeout(() => window.location.href = '/admin/documents', 1500)
                } catch (e) {
                  setMsg(`Error: ${e.message}`)
                } finally {
                  setBusy('')
                }
              }
            }}
          >
            {busy === 'delete' ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Deleting…
              </>
            ) : (
              <>🗑️ Delete</>
            )}
          </button>
        </div>
      </div>

      {msg && (
        <div className={`animate-fade-in rounded-xl border px-4 py-3 text-sm ${msg.includes('error') || msg.includes('failed')
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-brand-200 bg-brand-50 text-brand-800'
          }`}>
          {msg}
        </div>
      )}

      <div className="grid gap-5">
        {/* Processing Pipeline - Full Width */}
        <ProcessingPipeline
          status={ps?.processingStatus || 'uploaded'}
          progress={
            ps?.processingStatus === 'uploaded' ? 10 :
              ps?.processingStatus === 'validating' ? 25 :
                ps?.processingStatus === 'extracting' ? 50 :
                  ps?.processingStatus === 'indexing' ? 75 :
                    ps?.processingStatus === 'review_required' ? 90 :
                      ps?.processingStatus === 'published' ? 100 :
                        ps?.processingStatus === 'failed' ? 100 : 0
          }
          errorMessage={ps?.errorMessage}
        />

        {/* Document Info Grid */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="card p-6 space-y-3 shadow-sm">
            <h2 className="text-base font-semibold text-slate-700">Document info</h2>
            {[
              ['Title', doc?.title],
              ['Category', doc?.category],
              ['File', doc?.fileName],
              ['Effective date', doc?.effectiveDate],
              ['Uploaded by', doc?.uploadedBy],
              ['Status', doc?.status]
            ].map(([k, v]) => v && (
              <div key={k} className="flex justify-between border-b border-slate-100 pb-2 text-sm last:border-0 last:pb-0">
                <span className="text-slate-500">{k}</span>
                <span className="font-semibold text-slate-700">{v}</span>
              </div>
            ))}
            {ps?.sectionCount > 0 && (
              <div className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700">
                ✓ {ps.sectionCount} sections extracted
              </div>
            )}
            {ps?.lastProcessedAt && (
              <p className="mt-2 text-xs text-slate-400">
                Last processed: {ps.lastProcessedAt.slice(0, 19).replace('T', ' ')}
              </p>
            )}
          </div>

          {/* Storage Info */}
          <div className="card p-6 space-y-3 shadow-sm">
            <h2 className="text-base font-semibold text-slate-700">Storage</h2>
            {[
              ['Provider', doc?.storage?.provider === 'cloudinary' ? 'Cloudinary ☁️' : 'Local 💾'],
              ['Resource Type', doc?.storage?.resourceType],
              ['File Type', doc?.fileType],
              ['Has Markdown', doc?.hasMarkdown ? 'Yes ✓' : 'Processing...'],
            ].map(([k, v]) => v && (
              <div key={k} className="flex justify-between border-b border-slate-100 pb-2 text-sm last:border-0 last:pb-0">
                <span className="text-slate-500">{k}</span>
                <span className="font-semibold text-slate-700">{v}</span>
              </div>
            ))}
            <div className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
              {doc?.storage?.provider === 'cloudinary' ?
                '☁️ Stored on Cloudinary Cloud' :
                '💾 Stored locally'
              }
            </div>
          </div>
        </div>
      </div>

      {versions.length > 0 && (
        <div className="card p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-700">Version history</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  {['Version', 'Effective date', 'Uploaded by', 'Status'].map((h) => (
                    <th key={h} className="px-3 py-2 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...versions].sort((a, b) => b.versionNumber - a.versionNumber).map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/60">
                    <td className="px-3 py-2.5 font-medium">v{v.versionNumber}</td>
                    <td className="px-3 py-2.5 text-slate-600">{v.effectiveDate}</td>
                    <td className="px-3 py-2.5 text-slate-600">{v.uploadedBy}</td>
                    <td className="px-3 py-2.5">
                      <span className={`badge ${v.status === 'published' ? 'bg-green-100 text-green-700' :
                        v.status === 'superseded' ? 'bg-slate-200 text-slate-500' :
                          'bg-amber-100 text-amber-700'
                        }`}>{v.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Extracted text preview (HR only, review before publishing) */}
      {reviewable && (
        <div className="card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-700">Extracted text preview</h2>
            {!md && (
              <button className="btn-secondary !py-1.5" onClick={previewMarkdown}>
                Show extracted text
              </button>
            )}
          </div>
          {md && (
            <pre className="max-h-[32rem] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600 whitespace-pre-wrap leading-relaxed">
              {md}
            </pre>
          )}
        </div>
      )}

      {/* Document Viewer Modal */}
      {doc && (
        <DocumentViewer
          isOpen={viewerOpen}
          onClose={() => setViewerOpen(false)}
          documentId={doc.id}
          title={doc.title}
          fileName={doc.fileName}
        />
      )}
    </div>
  )
}
