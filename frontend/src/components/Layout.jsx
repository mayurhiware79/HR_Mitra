import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const adminNav = [
  { to: '/admin', label: 'Dashboard', end: true, icon: '📊' },
  { to: '/admin/upload', label: 'Upload Document', icon: '📤' },
  { to: '/admin/documents', label: 'All Documents', icon: '📁' },
  { to: '/admin/users', label: 'User Management', icon: '👥', disabled: true },
  { to: '/admin/analytics', label: 'Analytics', icon: '📈', disabled: true },
]

const employeeNav = [
  { to: '/dashboard', label: 'Dashboard', end: true, icon: '🏠' },
  { to: '/assistant', label: 'Ask HR Assistant', icon: '💬' },
  { to: '/library', label: 'Policy Library', icon: '📚' },
  { to: '/history', label: 'My Conversations', icon: '🕒' },
  { to: '/leave', label: 'Leave Management', icon: '🏖️', disabled: true },
  { to: '/attendance', label: 'Attendance', icon: '📅', disabled: true },
  { to: '/expenses', label: 'Expenses', icon: '💰', disabled: true },
]

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const isAdmin = user?.role === 'hr_admin'
  const nav = isAdmin ? adminNav : employeeNav
  const initial = (user?.displayName || user?.email || '?')[0].toUpperCase()

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white shadow-sm transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-16'
        }`}>
        {/* Sidebar Header */}
        <div className="flex h-16 items-center border-b border-slate-100 px-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {sidebarOpen ? (
              <>
                <img
                  src="/images/hrmitra-logo.png"
                  alt="HR Mitra Logo"
                  className="h-9 w-9 flex-shrink-0 object-contain"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">HR Mitra</div>
                  <div className="text-xs text-slate-500">{isAdmin ? 'Admin Panel' : 'Employee Portal'}</div>
                </div>
              </>
            ) : (
              <img
                src="/images/hrmitra-logo.png"
                alt="HR Mitra"
                className="h-8 w-8 flex-shrink-0 object-contain mx-auto"
              />
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-2 flex-shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          <div className="space-y-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : item.disabled
                      ? 'text-slate-400 cursor-not-allowed'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
                onClick={(e) => { if (item.disabled) e.preventDefault() }}
                title={!sidebarOpen ? item.label : ''}
              >
                <span className="text-lg flex-shrink-0">{item.icon}</span>
                {sidebarOpen && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}
                {sidebarOpen && item.disabled && (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">
                    Soon
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* User Section */}
        <div className="border-t border-slate-100 p-4">
          <button
            className="group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-slate-100"
            onClick={() => navigate('/profile')}
          >
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              {initial}
            </div>
            {sidebarOpen && (
              <div className="flex-1 truncate">
                <div className="truncate text-sm font-medium text-slate-900">
                  {user?.displayName || user?.email}
                </div>
                <div className="text-xs text-slate-500">View profile</div>
              </div>
            )}
          </button>
          {sidebarOpen && (
            <button
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              onClick={logout}
            >
              Sign out
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        {/* Top Bar */}
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  {isAdmin ? 'HR Administration' : 'Employee Portal'}
                </h1>
                <p className="text-xs text-slate-500">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                className="relative rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                title="Notifications"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
              </button>
              <button
                className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                title="Help"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <div key={location.pathname} className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
