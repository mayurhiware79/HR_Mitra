import { useAuth } from '../context/AuthContext.jsx'

export default function Profile() {
  const { user, logout } = useAuth()
  if (!user) return null

  const initial = (user.displayName || user.email || '?')[0].toUpperCase()

  return (
    <div className="animate-fade-in-up mx-auto max-w-md space-y-6">
      <div>
        <h1 className="page-title">Your profile</h1>
        <p className="page-subtitle">Account information and settings</p>
      </div>

      <div className="card p-7 space-y-5 shadow-md shadow-slate-900/5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-2xl font-bold text-white shadow-lg shadow-brand-600/30">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-lg font-semibold text-slate-800 truncate">
              {user.displayName || user.email}
            </div>
            <div className="text-sm text-slate-400 truncate">{user.email}</div>
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          {[
            ['Role', user.role === 'hr_admin' ? '👔 HR Administrator' : '👤 Employee'],
            ['Department', user.department ? `🏢 ${user.department}` : '—'],
            ['Account ID', user.id]
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between text-sm">
              <span className="font-medium text-slate-500">{k}</span>
              <span className="font-semibold text-slate-700">{v}</span>
            </div>
          ))}
        </div>

        {user.role === 'hr_admin' && (
          <div className="rounded-xl border border-brand-200 bg-brand-50/40 px-4 py-3 text-xs text-brand-800">
            <div className="mb-1 font-semibold">🛡️ Administrator access</div>
            <p className="leading-relaxed text-brand-700">
              You can upload, review and publish policy documents.
            </p>
          </div>
        )}
      </div>

      <button className="btn-danger w-full !py-3" onClick={logout}>
        Sign out
      </button>
    </div>
  )
}
