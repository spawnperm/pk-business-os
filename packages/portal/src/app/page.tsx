const buttons = [
  { href: "/social", label: "Лента", anim: "pulse", icon: "📖" },
  { href: "/chat", label: "Библиотекарь", anim: "glow", icon: "🧑‍🎓" },
  { href: "/club", label: "Книжная полка", anim: "bounce", icon: "📚" },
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
              <div className="text-3xl mb-3">{s.icon}</div>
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
