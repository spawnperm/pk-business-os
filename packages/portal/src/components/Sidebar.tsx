'use client'
import { useState } from 'react'

const items = [
  { href: '/chat', label: 'Чат', anim: 'bounce', icon: '💬' },
  { href: '/wiki', label: 'Wiki', anim: 'glow', icon: '📖' },
  { href: '/friends', label: 'Друзья', anim: 'pop', icon: '👥' },
  { href: '/achievements', label: 'Достижения', anim: 'glow', icon: '🏆' },
  { href: '/reviews', icon: '⭐', label: 'Рецензии', anim: 'rotate' },
  { href: '/profile/ffb6524e-e917-4459-bca6-0ff3ccc75764', icon: '👤', label: 'Профиль', anim: 'shake' },
  { href: '/search', icon: '🔍', label: 'Поиск', anim: 'wiggle' },
  { href: '/news', icon: '📰', label: 'Новости', anim: 'dangle' },
  { href: '/events', icon: '🎟️', label: 'События', anim: 'flip' },
  { href: '/store', icon: '🛒', label: 'Магазин', anim: 'expand' },
  { href: '/club', icon: '📚', label: 'Книжная полка', anim: 'glow' },
  { href: '/admin', icon: '🖥️', label: 'Админка', anim: 'spin' },
  { href: '/help', icon: '❓', label: 'Помощь', anim: 'pop' },
  { href: '/about', icon: '🏛️', label: 'О музее', anim: 'slide' },
]

export default function Sidebar({ mobileOpen = false, onClose = () => {} }: { mobileOpen?: boolean; onClose?: () => void }) {
  const [collapsed, setCollapsed] = useState(true)

  const sidebarContent = (
    <>
      <div className="flex-1 py-2 space-y-0.5 overflow-y-auto">
        {items.map((item) => (
          <a key={item.href} href={item.href} onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted transition-colors whitespace-nowrap anim-${item.anim}`}
            title={collapsed && !mobileOpen ? item.label : undefined}>
            <span className="text-base shrink-0 w-5 text-center">{item.icon}</span>
            {(!collapsed || mobileOpen) && <span className="text-foreground truncate">{item.label}</span>}
          </a>
        ))}
      </div>
      <div className="border-t border-border shrink-0">
        <a href="/settings" onClick={onClose}
          className={`flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted transition-colors anim-wrench ${collapsed && !mobileOpen ? 'justify-center' : ''}`}
          title={collapsed && !mobileOpen ? 'Настройки' : undefined}>
          <span className="text-base shrink-0 w-5 text-center">⚙️</span>
          {(!collapsed || mobileOpen) && <span className="text-foreground truncate">Настройки</span>}
        </a>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div
        className={`fixed left-0 top-16 h-[calc(100vh-4rem)] z-40 transition-all duration-300 bg-card border-r border-border overflow-hidden hidden md:flex flex-col ${collapsed ? 'w-12' : 'w-48'}`}
        onMouseEnter={() => setCollapsed(false)}
        onMouseLeave={() => setCollapsed(true)}>
        {sidebarContent}
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={onClose}>
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-card border-r border-border overflow-y-auto pt-16" onClick={e => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  )
}
