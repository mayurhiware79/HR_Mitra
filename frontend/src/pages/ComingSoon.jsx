export default function ComingSoon({ title, icon, description, features = [] }) {
  return (
    <div className="animate-fade-in-up mx-auto max-w-3xl">
      <div className="card p-12 text-center shadow-lg">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 text-5xl shadow-xl">
          {icon}
        </div>
        
        <h1 className="mb-3 text-3xl font-bold text-slate-800">{title}</h1>
        <p className="mb-6 text-lg text-slate-600">{description}</p>
        
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border-2 border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600"></span>
          </span>
          Coming Soon
        </div>

        {features.length > 0 && (
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6">
            <div className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Planned Features
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {features.map((feature, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-lg bg-white p-3 text-left shadow-sm"
                >
                  <span className="text-xl">{feature.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-700">{feature.name}</div>
                    <div className="text-xs text-slate-500">{feature.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <div className="mb-1 font-semibold">🚀 Want early access?</div>
          <p className="text-blue-700">
            This feature is under active development. Contact your HR admin to express interest.
          </p>
        </div>
      </div>
    </div>
  )
}
