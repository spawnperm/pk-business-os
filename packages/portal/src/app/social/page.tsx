const FEED = [
  { type: "news", date: "25 июн", text: "Новая экспозиция «Дом писателя» открылась в музее", icon: "📰" },
  { type: "event", date: "22 июл", text: "Мастер-класс «Как написать рассказ» — регистрация открыта", icon: "🎟️" },
  { type: "review", date: "20 июн", text: "Анна К. оставила рецензию на «Мастер и Маргарита»", icon: "⭐" },
  { type: "achievement", date: "18 июн", text: "Иван П. получил достижение «Книгочей»", icon: "🏆" },
  { type: "news", date: "10 июн", text: "Победители конкурса «Проба пера» объявлены", icon: "📰" },
  { type: "event", date: "5 авг", text: "Лекция «Литературная Пермь XIX века»", icon: "🎟️" },
  { type: "member", date: "1 июн", text: "Мария С. вступила в клуб друзей музея", icon: "👥" },
  { type: "review", date: "28 мая", text: "Павел Л. написал рецензию на «1984»", icon: "⭐" },
  { type: "achievement", date: "25 мая", text: "Ольга Д. получила достижение «Автор»", icon: "🏆" },
  { type: "news", date: "20 мая", text: "Новые поступления в фонды музея — архив Алексея Решетова", icon: "📰" },
]

export default function SocialPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Лента</h1>
      <p className="text-muted-foreground mb-8">Последние события, новости и активность</p>

      <div className="relative">
        <div className="absolute left-[23px] top-2 bottom-2 w-px bg-border" />

        <div className="space-y-6">
          {FEED.map((item, i) => (
            <div key={i} className="flex gap-4 items-start relative">
              <div className="w-12 h-12 rounded-full bg-amber-subtle flex items-center justify-center text-lg shrink-0 z-10">
                {item.icon}
              </div>
              <div className="bg-card border border-border rounded-xl p-4 flex-1 hover:shadow-md transition">
                <time className="text-xs text-muted-foreground">{item.date}</time>
                <p className="text-sm text-foreground mt-1">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
