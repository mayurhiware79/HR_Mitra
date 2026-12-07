import { useState } from 'react'
import CitationCard from './CitationCard.jsx'
import { questionsApi } from '../api/index.js'

export default function ChatMessage({ message, onOpenEvidence }) {
  const [feedbackSent, setFeedbackSent] = useState(null)
  const [feedbackNote, setFeedbackNote] = useState(false)
  const unsupported = message.role === 'assistant' && message.supported === false

  return (
    <div className="animate-item space-y-3">
      {/* user bubble */}
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-sm leading-relaxed text-white shadow-sm shadow-brand-600/20">
          {message.question || message.content}
        </div>
      </div>

      {/* assistant reply */}
      <div className="flex items-end gap-2">
        <div className="mb-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white shadow-sm">
          HM
        </div>
        <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
          <div className={`leading-relaxed ${unsupported ? 'text-amber-700' : 'text-slate-800'}`}>
            {message.content}
          </div>

          {message.citations?.length > 0 && (
            <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Sources — verify in the original document
              </div>
              {message.citations.map((c, i) => (
                <CitationCard key={i} citation={c} onOpenEvidence={onOpenEvidence} />
              ))}
            </div>
          )}

          {message.messageId && message.supported !== undefined && (
            <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5">
              <span className="text-xs text-slate-400">Was this helpful?</span>
              <button
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition active:scale-95 ${feedbackSent === 'helpful'
                    ? 'bg-green-100 text-green-700'
                    : 'text-slate-500 hover:bg-green-50 hover:text-green-700'
                  }`}
                disabled={!!feedbackSent}
                onClick={async () => {
                  try {
                    await questionsApi.feedback(message.messageId, 1)
                    setFeedbackSent('helpful')
                  } catch {
                    setFeedbackNote(true)
                  }
                }}
              >
                👍 {feedbackSent === 'helpful' ? 'Thanks!' : ''}
              </button>
              <button
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition active:scale-95 ${feedbackSent === 'not-helpful'
                    ? 'bg-red-100 text-red-700'
                    : 'text-slate-500 hover:bg-red-50 hover:text-red-700'
                  }`}
                disabled={!!feedbackSent}
                onClick={async () => {
                  try {
                    await questionsApi.feedback(message.messageId, 2)
                    setFeedbackSent('not-helpful')
                  } catch {
                    setFeedbackNote(true)
                  }
                }}
              >
                👎 {feedbackSent === 'not-helpful' ? 'Noted' : ''}
              </button>
              {feedbackNote && (
                <span className="text-xs text-slate-400">Could not save feedback</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
