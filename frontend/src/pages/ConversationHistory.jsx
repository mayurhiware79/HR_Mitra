import { useEffect, useState } from 'react'
import { questionsApi } from '../api/index.js'
import LoadingState from '../components/LoadingState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import CitationCard from '../components/CitationCard.jsx'
import EvidencePanel from '../components/EvidencePanel.jsx'

export default function ConversationHistory() {
  const [convs, setConvs] = useState([])
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [error, setError] = useState('')
  const [openCitation, setOpenCitation] = useState(null)

  const loadList = () => {
    setLoading(true)
    questionsApi.conversations()
      .then((c) => { setConvs(c); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }

  const loadDetail = (id) => {
    setDetailLoading(true)
    questionsApi.conversation(id)
      .then((d) => { setDetail(d); setDetailLoading(false) })
      .catch(() => setDetailLoading(false))
  }

  useEffect(loadList, [])

  const selectConv = (id) => {
    setSelected(id)
    setOpenCitation(null)
    loadDetail(id)
  }

  const deleteConv = async (id) => {
    if (!confirm('Delete this conversation? This cannot be undone.')) return
    await questionsApi.deleteConversation(id)
    setConvs((c) => c.filter((x) => x.id !== id))
    if (selected === id) { setSelected(null); setDetail(null) }
  }

  if (loading) return <LoadingState label="Loading conversations…" />
  if (error) return <ErrorState message={error} onRetry={loadList} />

  return (
    <div className="animate-fade-in flex gap-5 h-[calc(100vh-12rem)]">
      {/* sidebar */}
      <div className="w-80 flex-shrink-0 overflow-y-auto space-y-2 pr-1">
        <div className="mb-4">
          <h1 className="page-title text-lg">Conversations</h1>
          <p className="page-subtitle text-xs">Your past questions and answers</p>
        </div>
        {convs.length === 0 && (
          <div className="card p-6 text-center shadow-sm">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-xl">
              💬
            </div>
            <p className="text-sm text-slate-400">No conversations yet. Ask a question to start one.</p>
          </div>
        )}
        {convs.map((c) => (
          <button
            key={c.id}
            onClick={() => selectConv(c.id)}
            className={`w-full rounded-xl px-4 py-3.5 text-left transition ${selected === c.id
                ? 'bg-brand-50 border-2 border-brand-300 shadow-sm'
                : 'border border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50'
              }`}
          >
            <div className="text-sm font-semibold text-slate-700 line-clamp-2 leading-snug">
              {c.title || 'Untitled'}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {(c.updatedAt || c.createdAt || '').slice(0, 10)}
            </div>
          </button>
        ))}
      </div>

      {/* detail */}
      <div className={`flex flex-col flex-1 min-w-0 ${openCitation ? 'w-1/2' : ''}`}>
        {!selected && (
          <div className="card flex flex-1 flex-col items-center justify-center p-10 text-center shadow-sm">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-3xl">
              💬
            </div>
            <p className="text-sm text-slate-500">
              Select a conversation from the sidebar
            </p>
          </div>
        )}
        {selected && detailLoading && <LoadingState label="Loading messages…" />}
        {selected && !detailLoading && detail && (
          <>
            <div className="card mb-4 flex items-center justify-between p-4 shadow-sm">
              <h2 className="text-base font-semibold text-slate-700">
                {detail.conversation?.title}
              </h2>
              <button
                onClick={() => deleteConv(selected)}
                className="btn-danger !py-1.5 !px-3 text-xs"
                title="Delete conversation"
              >
                🗑️ Delete
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-6 pr-1">
              {detail.messages.map((m) => (
                <div key={m.id} className="animate-item space-y-2.5">
                  {m.question && (
                    <div className="flex justify-end">
                      <div className="rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-sm text-white max-w-[80%] shadow-sm shadow-brand-600/20">
                        {m.question}
                      </div>
                    </div>
                  )}
                  <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm max-w-[90%] shadow-sm">
                    <p className={`leading-relaxed ${m.supported === false ? 'text-amber-700' : 'text-slate-800'}`}>
                      {m.content}
                    </p>
                    {m.citations?.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Sources</div>
                        {m.citations.map((c, i) => (
                          <CitationCard key={i} citation={c} onOpenEvidence={setOpenCitation} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* evidence panel */}
      {openCitation && (
        <div className="animate-fade-in w-1/2 overflow-hidden rounded-2xl border border-slate-200 shadow-md">
          <EvidencePanel citation={openCitation} onClose={() => setOpenCitation(null)} />
        </div>
      )}
    </div>
  )
}
