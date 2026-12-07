import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { documentsApi } from '../api/index.js'
import UploadDropzone from '../components/UploadDropzone.jsx'

const CATEGORIES = ['Handbook', 'Leave', 'Travel', 'IT', 'Finance', 'Conduct', 'Benefits', 'Other']

export default function UploadDocument() {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Other')
  const [description, setDescription] = useState('')
  const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().slice(0, 10))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (!file) { setError('Please select a file.'); return }
    if (!title.trim()) { setError('Document title is required.'); return }
    setBusy(true)
    setError('')
    try {
      const res = await documentsApi.upload(file, { title, category, description, effectiveDate })
      navigate(`/admin/documents/${res.documentId}`)
    } catch (err) {
      setError(err.message || 'Upload failed')
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
      <div>
        <h1 className="page-title">Upload policy document</h1>
        <p className="page-subtitle">
          Upload PDF, DOCX, TXT or Markdown — the document is extracted and indexed automatically
        </p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <div className="card p-6 shadow-sm">
          <UploadDropzone onFile={(f) => {
            setFile(f)
            if (!title) setTitle(f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '))
          }} />
        </div>

        <div className="card p-6 space-y-5 shadow-sm">
          <div>
            <label className="label" htmlFor="doc-title">Document title *</label>
            <input
              id="doc-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g., Travel Policy 2026"
            />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="doc-category">Category</label>
              <select
                id="doc-category"
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="doc-effective">Effective date</label>
              <input
                id="doc-effective"
                className="input"
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="doc-description">Description (optional)</label>
            <textarea
              id="doc-description"
              className="input h-24 resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of what this policy covers…"
            />
          </div>
        </div>

        {error && (
          <div className="animate-fade-in rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            ⚠️ {error}
          </div>
        )}

        <div className="flex gap-3 justify-end">
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={busy || !file}>
            {busy ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Uploading…
              </>
            ) : (
              <>
                <span aria-hidden="true">📤</span>
                Upload and process
              </>
            )}
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-brand-200 bg-brand-50/40 px-5 py-4 text-sm text-slate-600 shadow-sm">
        <div className="mb-1 font-semibold text-brand-800">ℹ️ What happens next</div>
        <p className="leading-relaxed">
          After upload, the document is automatically extracted and indexed. You will review the
          extracted text before publishing it to employees.
        </p>
      </div>
    </div>
  )
}
