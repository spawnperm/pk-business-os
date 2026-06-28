'use client'
import { usePathname } from 'next/navigation'

const LABELS: Record<string, string> = {
  '': 'Главная',
  'chat': 'Чат',
  'wiki': 'Wiki',
  'friends': 'Друзья',
  'achievements': 'Достижения',
  'reviews': 'Рецензии',
  'search': 'Поиск',
  'news': 'Новости',
  'events': 'События',
  'store': 'Магазин',
  'club': 'Книжная полка',
  'admin': 'Админка',
  'members': 'Читатели',
  'inbox': 'Предложения',
  'plugins': 'Плагины',
  'tenants': 'Федерация',
  'providers': 'AI-провайдеры',
  'help': 'Помощь',
  'about': 'О музее',
  'settings': 'Настройки',
  'social': 'Лента',
  'graph': 'Граф литературы',
  'research': 'Deep Research',
  'documents': 'Документы',
  'providers': 'AI-провайдеры',
  'tenants': 'Федерация',
}

export default function Breadcrumbs() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length === 0) return null

  return (
    <nav className="px-4 md:px-6 pt-4 pb-2 text-xs text-muted-foreground md:ml-12" aria-label="Breadcrumb">
      <a href="/" className="hover:text-amber-accent transition">Главная</a>
      {segments.map((seg, i) => {
        const href = '/' + segments.slice(0, i + 1).join('/')
        const label = LABELS[seg] || seg
        return (
          <span key={href}>
            <span className="mx-1.5">→</span>
            {i === segments.length - 1 ? (
              <span className="text-foreground font-medium">{label}</span>
            ) : (
              <a href={href} className="hover:text-amber-accent transition">{label}</a>
            )}
          </span>
        )
      })}
    </nav>
  )
}
