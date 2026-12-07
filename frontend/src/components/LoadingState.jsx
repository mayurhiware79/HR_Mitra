export default function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center gap-4 py-20">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" />
      <span className="text-sm font-medium text-slate-500">{label}</span>
    </div>
  )
}
