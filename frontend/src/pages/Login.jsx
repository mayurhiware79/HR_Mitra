import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { firebaseEnabled } from '../firebase.js'

const DEV_ACCOUNTS = [
  { email: 'hr@example.com', label: 'HR Admin', desc: 'Full document control' },
  { email: 'employee@example.com', label: 'Employee', desc: 'Ask policy questions' }
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = await login(email.trim(), password)
      navigate(user.role === 'hr_admin' ? '/admin' : '/assistant', { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-sm font-bold text-white shadow-lg shadow-brand-600/20">
                HM
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">HR Mitra</h1>
                <p className="text-xs text-slate-500">Policy Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                </span>
                System Online
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Login Content */}
      <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-10">
        {/* decorative backdrop */}
        <div className="surface-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-brand-100/60 blur-3xl"
          aria-hidden="true"
        />

        <div className="animate-fade-in-up w-full max-w-md">
          {/* brand */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-2xl font-bold text-white shadow-lg shadow-brand-600/30">
              HM
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">HR Mitra</h1>
            <p className="mt-1.5 text-sm text-slate-500">Your trusted workplace policy companion</p>
          </div>

          <form onSubmit={submit} className="card p-7 space-y-5 shadow-lg shadow-slate-900/5">
            <div>
              <label className="label" htmlFor="login-email">Email</label>
              <input
                id="login-email"
                className="input"
                type="email"
                required
                autoFocus
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={firebaseEnabled ? 'you@company.com' : 'hr@example.com or employee@example.com'}
              />
            </div>
            <div>
              <label className="label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="input"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={firebaseEnabled ? 'Your password' : 'any password in dev mode'}
              />
            </div>

            {error && (
              <p
                className="animate-fade-in rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                role="alert"
              >
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary w-full !py-2.5" disabled={busy}>
              {busy ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>

            {!firebaseEnabled && (
              <div className="border-t border-slate-100 pt-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Dev mode — quick sign in
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DEV_ACCOUNTS.map((a) => (
                    <button
                      key={a.email}
                      type="button"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left transition hover:border-brand-300 hover:bg-brand-50 active:scale-[0.98]"
                      onClick={() => { setEmail(a.email); setPassword('dev') }}
                    >
                      <span className="block text-sm font-semibold text-slate-700">{a.label}</span>
                      <span className="block text-xs text-slate-400">{a.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Answers are grounded in published company policies only.
          </p>
        </div>
      </div>
    </div>
  )
}
