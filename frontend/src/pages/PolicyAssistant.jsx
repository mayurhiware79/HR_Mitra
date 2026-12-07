import { useEffect, useRef, useState } from 'react'
import { questionsApi } from '../api/index.js'
import ChatMessage from '../components/ChatMessage.jsx'
import EnhancedEvidencePanel from '../components/EnhancedEvidencePanel.jsx'

const SUGGESTIONS = [
  { icon: '🏖️', q: 'How many earned leaves do I get in a year?' },
  { icon: '🏠', q: 'How many days a week can I work from home?' },
  { icon: '🚪', q: 'What is my notice period?' },
  { icon: '🤒', q: 'How many sick leaves do I get?' },
  { icon: '📱', q: 'What is the mobile phone allowance?' }
]

export default function PolicyAssistant() {
  const [messages, setMessages] = useState([])
  const [conversationId, setConversationId] = useState(null)
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [openCitation, setOpenCitation] = useState(null)
  const bottomRef = useRef(null)
  const textRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  const ask = async (q) => {
    const text = (q || question).trim()
    if (!text || busy) return
    setQuestion('')
    setError('')
    setBusy(true)
    setMessages((m) => [...m, { id: Date.now(), role: 'user', question: text, content: text }])
    try {
      const res = await questionsApi.ask(text, conversationId)
      if (!conversationId) setConversationId(res.conversationId)
      setMessages((m) => [...m, {
        id: res.messageId,
        messageId: res.messageId,
        role: 'assistant',
        content: res.answer,
        question: text,
        citations: res.citations || [],
        supported: res.supported
      }])
    } catch (e) {
      setError(e.message || 'Could not reach the server')
    } finally {
      setBusy(false)
      textRef.current?.focus()
    }
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] flex-col">

      {/* header */}
      <div className="mb-4">
        <h1 className="page-title">Policy assistant</h1>
        <p className="page-subtitle">
          Ask anything about company policies — every answer cites its source.
        </p>
      </div>

      {/* messages */}
      <div className="flex-1 space-y-5 overflow-y-auto pb-4 pr-1">
        {messages.length === 0 && !busy && (
          <div className="stagger-children space-y-5">
            <div className="card p-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl">
                🙋
              </div>
              <p className="text-sm leading-relaxed text-slate-500">
                Welcome. Ask me anything about company policies — leave, travel,
                attendance, benefits and more. Answers come only from published
                documents, each with a citation you can verify.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.q}
                  onClick={() => ask(s.q)}
                  className="card card-hover flex items-center gap-3 p-4 text-left"
                >
                  <span aria-hidden="true" className="text-xl">{s.icon}</span>
                  <span className="text-sm text-slate-700">{s.q}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-6">
          {messages.filter((m) => m.role === 'assistant').map((m) => (
            <ChatMessage
              key={m.id}
              message={m}
              onOpenEvidence={(cite) => setOpenCitation(cite)}
            />
          ))}
        </div>

        {busy && (
          <div className="animate-fade-in flex items-center gap-3 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-400 shadow-sm">
            <span className="flex items-center gap-1">
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-brand-500" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-brand-500" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-brand-500" />
            </span>
            Searching the published policies…
          </div>
        )}

        {error && (
          <div className="animate-fade-in rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* input bar */}
      <form
        onSubmit={(e) => { e.preventDefault(); ask() }}
        className="flex gap-2 border-t border-slate-200 pt-4"
      >
        <input
          ref={textRef}
          className="input flex-1"
          placeholder="Ask a policy question…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={busy}
          maxLength={500}
        />
        <button type="submit" className="btn-primary !px-5" disabled={busy || !question.trim()}>
          Ask
        </button>
      </form>
      <p className="mt-2 text-center text-xs text-slate-400">
        Answers come only from published company policies. When nothing covers a
        question, the assistant says "Please ask HR."
      </p>

      {/* Full-screen evidence portal — PDF left + highlighted text right */}
      {openCitation && (
        <EnhancedEvidencePanel
          citation={openCitation}
          onClose={() => setOpenCitation(null)}
        />
      )}
    </div>
  )
}
