import { Link } from 'react-router-dom'

const features = [
  {
    icon: '💬',
    title: 'AI Policy Assistant',
    desc: 'Ask any HR question in plain English. Get instant, accurate answers backed by company policies.',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    icon: '📚',
    title: 'Smart Document Library',
    desc: 'All company policies in one place. Search, filter, and access documents instantly.',
    color: 'from-purple-500 to-pink-600',
  },
  {
    icon: '🔍',
    title: 'Verified Citations',
    desc: 'Every answer includes the exact policy section. Click to view the highlighted passage in the original document.',
    color: 'from-green-500 to-teal-600',
  },
  {
    icon: '📤',
    title: 'Smart Document Processing',
    desc: 'Upload PDFs, DOCX, or Markdown. Auto-extract, index, and make searchable in seconds.',
    color: 'from-orange-500 to-red-600',
  },
  {
    icon: '🕘',
    title: 'Conversation History',
    desc: 'Your questions and answers are saved. Review past conversations anytime.',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    icon: '🛡️',
    title: 'Role-Based Access',
    desc: 'HR admins manage documents. Employees see only published policies. Secure by design.',
    color: 'from-indigo-500 to-purple-600',
  },
]

const workflow = [
  {
    step: '1',
    icon: '📄',
    title: 'Upload Policy',
    desc: 'HR uploads a PDF, DOCX, or Markdown file through the admin portal.',
  },
  {
    step: '2',
    icon: '⚡',
    title: 'Auto-Process',
    desc: 'The system extracts text, splits it into sections, and builds a searchable index.',
  },
  {
    step: '3',
    icon: '👀',
    title: 'HR Reviews',
    desc: 'HR opens the Document Viewer to compare the original file with the extracted text.',
  },
  {
    step: '4',
    icon: '✅',
    title: 'Publish',
    desc: 'One click makes the document live and available to all employees.',
  },
  {
    step: '5',
    icon: '💬',
    title: 'Employees Ask',
    desc: 'Staff ask questions in plain English and get instant, citation-backed answers.',
  },
]

const stats = [
  { value: '< 2s', label: 'Answer Response Time' },
  { value: '100%', label: 'Citation Coverage' },
  { value: 'PDF/DOCX/MD', label: 'Supported Formats' },
  { value: 'Zero', label: 'Hallucinations' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">

      {/* ── Header ── */}
      <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/hrmitra-logo.png"
              alt="HR Mitra Logo"
              className="h-10 w-10 object-contain"
            />
            <div>
              <div className="text-lg font-bold text-slate-900">HR Mitra</div>
              <div className="text-xs text-slate-500">Your trusted workplace companion</div>
            </div>
          </div>
          <Link to="/login" className="btn-primary">
            Sign in →
          </Link>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden px-4 py-20 md:py-32">
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[50rem] -translate-x-1/2 rounded-full bg-brand-200/30 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-6xl text-center">
          <div className="animate-fade-in-up mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50/60 px-4 py-2 text-sm font-medium text-brand-800 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
            </span>
            AI-powered · Citation-backed · Instant answers
          </div>

          <h1
            className="animate-fade-in-up mb-6 text-5xl font-bold tracking-tight text-slate-900 md:text-7xl"
            style={{ animationDelay: '0.1s' }}
          >
            Every HR answer,
            <br />
            <span className="bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">
              backed by policy
            </span>
          </h1>

          <p
            className="animate-fade-in-up mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-slate-600 md:text-xl"
            style={{ animationDelay: '0.2s' }}
          >
            HR Mitra is your intelligent workplace companion. Ask any policy question in plain
            English and get instant, verified answers with citations from official documents.
          </p>

          <div
            className="animate-fade-in-up flex flex-wrap items-center justify-center gap-4"
            style={{ animationDelay: '0.3s' }}
          >
            <Link
              to="/login"
              className="btn-primary !px-8 !py-4 text-base shadow-lg shadow-brand-600/30 hover:shadow-xl hover:shadow-brand-600/40"
            >
              <span>Get Started Free</span>
              <span>→</span>
            </Link>
            <a href="#how-it-works" className="btn-secondary !px-8 !py-4 text-base">
              See How It Works
            </a>
          </div>

          <div
            className="mt-16 animate-fade-in grid grid-cols-2 gap-8 md:grid-cols-4"
            style={{ animationDelay: '0.4s' }}
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-brand-700">{stat.value}</div>
                <div className="mt-1 text-sm text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="px-4 py-20" id="features">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold text-slate-900">
              Everything you need for
              <span className="block text-brand-700">workplace clarity</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-slate-600">
              From document management to instant Q&amp;A, HR Mitra brings intelligence and trust
              to every workplace interaction.
            </p>
          </div>

          <div className="stagger-children grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group card card-hover p-8 transition-all duration-300 hover:shadow-xl"
              >
                <div
                  className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} text-2xl shadow-lg`}
                >
                  {feature.icon}
                </div>
                <h3 className="mb-2 text-xl font-semibold text-slate-800">{feature.title}</h3>
                <p className="leading-relaxed text-slate-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-gradient-to-b from-slate-50 to-white px-4 py-20" id="how-it-works">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold text-slate-900">
              From upload to answer
              <span className="block text-brand-700">in 5 simple steps</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-slate-600">
              HR Mitra handles the heavy lifting so your team can focus on what matters.
            </p>
          </div>

          {/* Vertical timeline with alternating cards */}
          <div className="relative">
            {/* Centre connector line — desktop only */}
            <div
              className="absolute left-1/2 top-0 hidden h-full w-0.5 -translate-x-1/2 bg-gradient-to-b from-brand-200 via-brand-400 to-brand-200 lg:block"
              aria-hidden="true"
            />

            <div className="space-y-10">
              {workflow.map((item, i) => {
                const isLeft = i % 2 === 0
                return (
                  <div
                    key={item.step}
                    className="animate-item flex flex-col items-center gap-6 lg:flex-row"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    {/* Card — alternates left / right */}
                    <div
                      className={`w-full lg:w-5/12 ${isLeft ? 'lg:order-1 lg:text-right' : 'lg:order-3 lg:text-left'
                        }`}
                    >
                      <div className="card p-6 shadow-md">
                        <div className="mb-1 text-xs font-semibold uppercase tracking-widest text-brand-500">
                          Step {item.step}
                        </div>
                        <h3 className="mb-1 text-xl font-bold text-slate-800">{item.title}</h3>
                        <p className="text-slate-500">{item.desc}</p>
                      </div>
                    </div>

                    {/* Centre icon bubble */}
                    <div className="relative z-10 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-brand-500 to-brand-700 text-2xl shadow-xl lg:order-2">
                      {item.icon}
                    </div>

                    {/* Empty spacer on the opposite side — desktop only */}
                    <div
                      className={`hidden lg:block lg:w-5/12 ${isLeft ? 'lg:order-3' : 'lg:order-1'}`}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="card animate-fade-in-up overflow-hidden bg-gradient-to-br from-brand-600 to-indigo-700 p-12 text-center shadow-2xl">
            <h2 className="mb-4 text-4xl font-bold text-white">
              Ready to transform your workplace?
            </h2>
            <p className="mb-8 text-xl text-brand-50">
              Join companies that trust HR Mitra for accurate, instant policy answers.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/login" className="btn bg-white !text-brand-700 shadow-lg hover:bg-slate-50">
                Start Free Today →
              </Link>
              <a href="#features" className="btn border-2 border-white !text-white hover:bg-white/10">
                Learn More
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200/70 bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-3">
              <img
                src="/images/hrmitra-logo.png"
                alt="HR Mitra Logo"
                className="h-10 w-10 object-contain"
              />
              <div>
                <div className="text-lg font-bold text-slate-900">HR Mitra</div>
                <div className="text-sm text-slate-500">Your trusted workplace companion</div>
              </div>
            </div>
            <div className="flex gap-6 text-sm text-slate-600">
              <a href="#features" className="hover:text-brand-700">Features</a>
              <a href="#how-it-works" className="hover:text-brand-700">How It Works</a>
              <Link to="/login" className="hover:text-brand-700">Sign In</Link>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-8 text-center text-sm text-slate-500">
            <p>© 2026 HR Mitra. Built with AI · Every answer has a source.</p>
          </div>
        </div>
      </footer>

    </div>
  )
}
