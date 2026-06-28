const buttons = [
  { href: "/social", label: "Лента", anim: "pulse", icon: "📖" },
  { href: "/chat", label: "Библиотекарь", anim: "glow", icon: "🧑‍🎓" },
  { href: "/club", label: "Книжная полка", anim: "bounce", icon: "📚" },
]

const NEWS = [
  { date: "25 июн", title: "Новая экспозиция «Дом писателя»", desc: "Обновлённая экспозиция с личными вещами, рукописями и фотографиями писателей Прикамья." },
  { date: "18 июн", title: "Портал обновлён", desc: "Запущена новая версия с AI-помощником, виртуальной книжной полкой и календарём событий." },
  { date: "10 июн", title: "Конкурс «Проба пера»", desc: "Итоги ежегодного конкурса молодых писателей. Первое место — Александр Крылов." },
  { date: "1 июн", title: "Фестиваль «Книга под открытым небом»", desc: "Книжный фестиваль с участием 20 издательств и 5000 посетителей." },
  { date: "20 мая", title: "Новые поступления в фонды", desc: "Архив поэта Алексея Решетова передан музею его семьёй." },
  { date: "5 мая", title: "Ночь музеев — 2026", desc: "Экскурсии при свечах и театрализованные чтения в Литературном доме." },
]

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <section className="text-center mb-20">
        <h1 className="text-5xl font-bold text-foreground mb-4">Литературный дом</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Литературный музей Пермского края — пространство, где оживает слово
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-24">
        {buttons.map((s) => (
          <a key={s.href} href={s.href}>
            <div className={`rounded-xl border bg-card text-card-foreground shadow-sm h-full transition-all duration-300 hover:border-amber-500 hover:shadow-lg hover:-translate-y-1 p-6 anim-${s.anim}`}>
              <div className="text-3xl mb-3">{s.icon}</div>
              <h3 className="font-semibold text-lg mb-1">{s.label}</h3>
            </div>
          </a>
        ))}
      </div>

      <section className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-foreground mb-8 text-center">Последние новости</h2>
        <div className="space-y-4">
          {NEWS.map((n, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition">
              <div className="flex items-start gap-4">
                <div className="text-center min-w-[50px] pt-1">
                  <div className="text-xs font-bold text-amber-accent">{n.date.split(" ")[0]}</div>
                  <div className="text-[10px] text-muted-foreground">{n.date.split(" ")[1]}</div>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{n.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{n.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-8">
          <a href="/news" className="px-6 py-2 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition inline-block">
            Все новости →
          </a>
        </div>
      </section>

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
