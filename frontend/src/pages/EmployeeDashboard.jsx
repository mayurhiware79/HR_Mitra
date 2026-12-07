import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const quickLinks = [
  { to: '/assistant', icon: '💬', title: 'Ask a Question', desc: 'Get instant policy answers', color: 'from-blue-500 to-indigo-600' },
  { to: '/leave', icon: '🏖️', title: 'Apply for Leave', desc: 'Request time off', color: 'from-green-500 to-teal-600', badge: 'Soon' },
  { to: '/expenses', icon: '💰', title: 'Submit Expense', desc: 'File reimbursement claim', color: 'from-orange-500 to-red-600', badge: 'Soon' },
  { to: '/library', icon: '📚', title: 'Policy Library', desc: 'Browse all policies', color: 'from-purple-500 to-pink-600' },
  { to: '/attendance', icon: '📅', title: 'Mark Attendance', desc: 'Check in/out', color: 'from-cyan-500 to-blue-600', badge: 'Soon' },
  { to: '/history', icon: '🕘', title: 'My Conversations', desc: 'Past Q&A history', color: 'from-indigo-500 to-purple-600' }
]

const announcements = [
  { icon: '📢', title: 'New Travel Policy Uploaded', date: 'Today', urgent: true },
  { icon: '🎉', title: 'Annual Appraisal Cycle Begins', date: '2 days ago' },
  { icon: '📄', title: 'Updated Leave Guidelines', date: '1 week ago' }
]

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const firstName = user?.displayName?.split(' ')[0] || 'there'
  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Welcome Header */}
      <div className="card relative overflow-hidden p-8 shadow-lg">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-100 opacity-20 blur-3xl" />
        <div className="relative">
          <h1 className="mb-2 text-3xl font-bold text-slate-900">
            {greeting()}, {firstName}! 👋
          </h1>
          <p className="text-lg text-slate-600">
            What can we help you with today?
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-700">Quick Actions</h2>
        <div className="stagger-children grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={(e) => { if (link.badge) e.preventDefault() }}
              className={`card group card-hover relative overflow-hidden p-6 ${
                link.badge ? 'opacity-60 cursor-not-allowed' : ''
              }`}
            >
              <div className={`pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${link.color} opacity-10 blur-2xl`} />
              <div className="relative">
                <div className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${link.color} text-2xl shadow-lg`}>
                  {link.icon}
                </div>
                <div className="mb-1 flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-800">{link.title}</h3>
                  {link.badge && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      {link.badge}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500">{link.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* At a Glance */}
        <div className="card p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-700">At a Glance</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-3">
                <span className="text-xl">🏖️</span>
                <div>
                  <div className="text-sm font-medium text-slate-700">Leave Balance</div>
                  <div className="text-xs text-slate-500">Casual · Earned · Sick</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-brand-700">Coming Soon</div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-3">
                <span className="text-xl">📅</span>
                <div>
                  <div className="text-sm font-medium text-slate-700">This Month</div>
                  <div className="text-xs text-slate-500">Attendance summary</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-brand-700">Coming Soon</div>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-3">
                <span className="text-xl">💰</span>
                <div>
                  <div className="text-sm font-medium text-slate-700">Pending Claims</div>
                  <div className="text-xs text-slate-500">Expense reimbursements</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-brand-700">Coming Soon</div>
              </div>
            </div>
          </div>
        </div>

        {/* Announcements */}
        <div className="card p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-700">Recent Announcements</h2>
          <div className="space-y-3">
            {announcements.map((ann, i) => (
              <div
                key={i}
                className={`flex items-start gap-3 rounded-lg border p-3 transition hover:border-brand-300 hover:bg-brand-50 ${
                  ann.urgent ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <span className="text-xl flex-shrink-0">{ann.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="mb-0.5 flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-700">{ann.title}</div>
                    {ann.urgent && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                        New
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">{ann.date}</div>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
            View All Announcements →
          </button>
        </div>
      </div>

      {/* Help Section */}
      <div className="card overflow-hidden bg-gradient-to-br from-brand-50 to-indigo-50 p-8 text-center shadow-sm">
        <div className="mx-auto max-w-2xl">
          <div className="mb-3 text-4xl">❓</div>
          <h2 className="mb-2 text-xl font-bold text-slate-800">Need Help?</h2>
          <p className="mb-6 text-slate-600">
            Ask our AI assistant any policy question or browse the policy library for detailed information.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/assistant" className="btn-primary">
              💬 Ask a Question
            </Link>
            <Link to="/library" className="btn-secondary">
              📚 Browse Policies
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
