export default function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="card animate-fade-in-up mx-auto max-w-lg p-10 text-center shadow-md shadow-slate-900/5">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl text-red-500">
        ⚠️
      </div>
      <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
      {message && <p className="mt-2 text-sm leading-relaxed text-slate-500">{message}</p>}
      {onRetry && (
        <button className="btn-primary mt-6" onClick={onRetry}>
          ↻ Try again
        </button>
      )}
    </div>
  )
}
