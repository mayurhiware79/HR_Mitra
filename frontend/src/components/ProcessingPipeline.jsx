import { useEffect, useState } from 'react'

const STAGES = [
  { id: 'uploaded', icon: '📤', label: 'Uploaded', color: 'blue' },
  { id: 'validating', icon: '🔍', label: 'Validating', color: 'purple' },
  { id: 'extracting', icon: '📝', label: 'Extracting', color: 'orange' },
  { id: 'indexing', icon: '⚡', label: 'Indexing', color: 'yellow' },
  { id: 'review_required', icon: '👀', label: 'Review', color: 'indigo' },
  { id: 'published', icon: '✓', label: 'Published', color: 'green' },
]

export default function ProcessingPipeline({ status, progress = 0, errorMessage }) {
  const [animatedProgress, setAnimatedProgress] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedProgress(progress), 100)
    return () => clearTimeout(timer)
  }, [progress])

  const currentStageIndex = STAGES.findIndex(s => s.id === status)
  const isFailed = status === 'failed'

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">
            {isFailed ? 'Processing Failed' : STAGES[currentStageIndex]?.label || 'Processing'}
          </span>
          <span className="text-slate-500">{Math.round(animatedProgress)}%</span>
        </div>
        <div className="relative h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full transition-all duration-500 ease-out ${
              isFailed 
                ? 'bg-gradient-to-r from-red-500 to-red-600'
                : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'
            }`}
            style={{ width: `${animatedProgress}%` }}
          >
            <div className="h-full w-full animate-pulse bg-white/20" />
          </div>
        </div>
      </div>

      {/* Stage Icons */}
      <div className="relative">
        {/* Connection Line */}
        <div className="absolute top-6 left-0 right-0 h-0.5 bg-slate-200" />
        
        <div className="relative grid grid-cols-6 gap-2">
          {STAGES.map((stage, idx) => {
            const isActive = idx === currentStageIndex
            const isComplete = idx < currentStageIndex
            const isPending = idx > currentStageIndex
            
            return (
              <div key={stage.id} className="flex flex-col items-center">
                <div
                  className={`relative z-10 mb-2 flex h-12 w-12 items-center justify-center rounded-full text-xl transition-all duration-300 ${
                    isFailed && isActive
                      ? 'bg-red-100 ring-4 ring-red-500/30 scale-110'
                      : isActive
                      ? 'bg-indigo-100 ring-4 ring-indigo-500/30 scale-110 animate-pulse'
                      : isComplete
                      ? 'bg-green-100 ring-2 ring-green-500/50'
                      : 'bg-slate-100 ring-2 ring-slate-200'
                  }`}
                >
                  {isFailed && isActive ? '❌' : isComplete ? '✅' : stage.icon}
                </div>
                <span
                  className={`text-center text-xs font-medium transition-colors ${
                    isFailed && isActive
                      ? 'text-red-700'
                      : isActive
                      ? 'text-indigo-700'
                      : isComplete
                      ? 'text-green-700'
                      : 'text-slate-400'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Error Message */}
      {isFailed && errorMessage && (
        <div className="mt-6 animate-fade-in rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div className="flex-1">
              <h4 className="mb-1 font-semibold text-red-900">Processing Error</h4>
              <p className="text-sm text-red-700">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Success Message */}
      {status === 'published' && (
        <div className="mt-6 animate-fade-in rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🎉</span>
            <div className="flex-1">
              <h4 className="mb-1 font-semibold text-green-900">Document Published!</h4>
              <p className="text-sm text-green-700">
                Your document is now available to all employees.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Review Required */}
      {status === 'review_required' && (
        <div className="mt-6 animate-fade-in rounded-lg border border-indigo-200 bg-indigo-50 p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">👀</span>
            <div className="flex-1">
              <h4 className="mb-1 font-semibold text-indigo-900">Ready for Review</h4>
              <p className="text-sm text-indigo-700">
                Document processing complete. Review and publish when ready.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
