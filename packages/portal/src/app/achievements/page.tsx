'use client'

const ACHIEVEMENTS = [
  { id: 'register', title: 'Новичок', desc: 'Зарегистрироваться на сайте', icon: '🎭', unlocked: true },
  { id: 'chat10', title: 'Болтун', desc: 'Отправить 10 сообщений в чате', icon: '💬', unlocked: false, progress: 3, total: 10 },
  { id: 'books50', title: 'Книгочей', desc: 'Прочитать 50 книг', icon: '📚', unlocked: false, progress: 12, total: 50 },
  { id: 'friend1', title: 'Компания', desc: 'Добавить первого друга', icon: '👥', unlocked: false, progress: 0, total: 1 },
  { id: 'reviews5', title: 'Критик', desc: 'Написать 5 рецензий', icon: '⭐', unlocked: false, progress: 2, total: 5 },
  { id: 'posts10', title: 'Автор', desc: 'Опубликовать 10 постов', icon: '📝', unlocked: true },
]

export default function AchievementsPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      <h1 className="text-3xl font-bold mb-2">Достижения</h1>
      <p className="text-muted-foreground mb-8">Зарабатывайте бейджи за активность</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {ACHIEVEMENTS.map((a) => (
          <div key={a.id} className={`bg-card border border-border rounded-xl p-5 shadow-sm transition ${a.unlocked ? 'opacity-100' : 'opacity-60'}`}>
            <div className="text-3xl mb-2">{a.icon}</div>
            <h3 className="font-bold text-sm">{a.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{a.desc}</p>
            {a.progress !== undefined && (
              <div className="mt-3">
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-amber-600 rounded-full transition-all" style={{width: `${(a.progress / a.total) * 100}%`}} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{a.progress}/{a.total}</p>
              </div>
            )}
            {a.unlocked && !a.progress && <p className="text-xs text-amber-700 mt-2">✓ Получено</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
