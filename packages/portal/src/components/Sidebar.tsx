'use client'
import { useState } from 'react'

const items = [
  { href: '/', icon: '🏠', label: 'Главная' },
  { href: '/chat', icon: '💬', label: 'Чат' },
  { href: '/reviews', icon: '⭐', label: 'Рецензии' },
  { href: '/profile/ffb6524e-e917-4459-bca6-0ff3ccc75764', icon: '👤', label: 'Профиль' },
  { href: '/search', icon: '🔍', label: 'Поиск' },
  { href: '/news', icon: '📰', label: 'Новости' },
  { href: '/events', icon: '🎟️', label: 'События' },
  { href: '/store', icon: '🛒', label: 'Магазин' },
  { href: '/club', icon: '📚', label: 'Книжная полка' },
  { href: '/admin', icon: '⚙️', label: 'Админка' },
  { href: '/help', icon: '❓', label: 'Помощь' },
  { href: '/about', icon: '🏛️', label: 'О музее' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(true)

  return (
    <div
      className={`fixed left-0 top-0 h-full z-50 transition-all duration-300 bg-white border-r border-stone-200 pt-16 ${collapsed ? 'w-12' : 'w-48'}`}
      onMouseEnter={() => setCollapsed(false)}
      onMouseLeave={() => setCollapsed(true)}
    >
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-amber-50 transition-colors whitespace-nowrap"
          title={collapsed ? item.label : undefined}
        >
          <span className="text-base shrink-0">{item.icon}</span>
          {!collapsed && <span className="text-stone-700 truncate">{item.label}</span>}
        </a>
      ))}
    </div>
  )
}
