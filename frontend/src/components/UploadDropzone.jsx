import { useRef, useState } from 'react'

const ALLOWED = ['.pdf', '.docx', '.txt', '.md']
const MAX_MB = 20

export default function UploadDropzone({ onFile }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const accept = (file) => {
    setError('')
    const ext = '.' + (file.name.split('.').pop() || '').toLowerCase()
    if (!ALLOWED.includes(ext)) {
      setError(`Unsupported file type "${ext}". Allowed: PDF, DOCX, TXT, MD.`)
      return
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`File is larger than ${MAX_MB} MB.`)
      return
    }
    setName(file.name)
    onFile(file)
  }

  return (
    <div>
      <div
        className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 text-center transition-all
          ${dragging
            ? 'scale-[1.02] border-brand-500 bg-brand-50/60 shadow-lg'
            : 'border-slate-300 bg-slate-50 hover:border-brand-400 hover:bg-slate-100'
          }`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (e.dataTransfer.files?.[0]) accept(e.dataTransfer.files[0])
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
      >
        <div className={`mb-3 text-5xl transition-transform ${dragging ? 'scale-110' : 'group-hover:scale-105'}`}>
          📄
        </div>
        <p className="text-base font-semibold text-slate-700">
          Drag & drop a policy document, or click to browse
        </p>
        <p className="mt-1.5 text-sm text-slate-400">
          PDF, DOCX, TXT or Markdown · Maximum {MAX_MB} MB
        </p>
        <div className="mt-4 rounded-lg bg-white px-3 py-1.5 text-xs text-slate-500 shadow-sm">
          Supported formats: <strong className="font-semibold">PDF</strong>, <strong className="font-semibold">DOCX</strong>, <strong className="font-semibold">TXT</strong>, <strong className="font-semibold">MD</strong>
        </div>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,.docx,.txt,.md"
          onChange={(e) => e.target.files?.[0] && accept(e.target.files[0])}
        />
      </div>
      {error && (
        <p className="mt-3 animate-fade-in rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          ⚠️ {error}
        </p>
      )}
      {name && !error && (
        <div className="mt-3 animate-fade-in flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-700">
          <span>✓</span>
          <span className="font-medium">Selected:</span>
          <span className="truncate">{name}</span>
        </div>
      )}
    </div>
  )
}
