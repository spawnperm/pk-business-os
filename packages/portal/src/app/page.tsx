const buttons = [
  { href: "/social", icon: "📖", label: "Лента", anim: "pulse" },
  { href: "/chat", label: "Библиотекарь", anim: "glow", svg: "M4 19.5A2.5 2.5 0 016.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2zM9 10h6M9 14h4M9 6h6" },
  { href: "/club", icon: "📚", label: "Книжная полка", anim: "bounce" },
]

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <section className="text-center mb-20 animate-fade-in-up">
        <h1 className="text-5xl font-bold mb-4">Литературный дом</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Литературный музей Пермского края — пространство, где оживает слово
        </p>
      </section>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto animate-fade-in-up animation-delay-300">
        {buttons.map((s) => (
          <a key={s.href} href={s.href}>
            <div className={`rounded-xl border bg-card text-card-foreground shadow-sm h-full transition-all duration-300 hover:border-amber-500 hover:shadow-lg hover:-translate-y-1 p-6 anim-${s.anim}`}>
              {s.svg ? (
                <svg className="w-10 h-10 mb-3 text-stone-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  {s.svg.split('M').map((d, i) => d ? <path key={i} d={'M' + d} /> : null)}
                </svg>
              ) : (
                <div className="text-3xl mb-3">{s.icon}</div>
              )}
              <h3 className="font-semibold text-lg mb-1">{s.label}</h3>
            </div>
          </a>
        ))}
      </div>

      <style>{`
        @keyframes fadeInUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes apulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.03)} }
        @keyframes aglow { 0%,100%{box-shadow:0 0 0 rgba(217,119,6,0)} 50%{box-shadow:0 0 15px rgba(217,119,6,0.3)} }
        @keyframes abounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
        .animate-fade-in-up { animation: fadeInUp 0.8s ease-out both; }
        .animation-delay-300 { animation-delay: 0.3s; }
        .anim-pulse:hover { animation: apulse 0.4s ease-in-out; }
        .anim-glow:hover { animation: aglow 0.6s ease-in-out infinite; }
        .anim-bounce:hover { animation: abounce 0.4s ease-in-out; }
      `}</style>
    </div>
  )
}
