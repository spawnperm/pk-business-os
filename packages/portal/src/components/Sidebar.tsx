'use client'
import { useState } from 'react'

const items = [
  { href: '/chat', label: 'Чат', anim: 'anim-chat-wiggle', icon: '💬' },
  { href: '/documents', label: 'Документы', anim: 'anim-events-flip', icon: '📄' },
  { href: '/graph', label: 'Граф', anim: 'anim-achieve-glow', icon: '🕸️' },
  { href: '/research', label: 'Deep Research', anim: 'anim-search-pulse', icon: '🔬' },
  { href: '/chat', label: 'Чат', anim: 'anim-chat-glow', icon: '💬', suffix: '+✨' },
  { href: '/wiki', label: 'Wiki', anim: 'anim-wiki-flip', icon: '📖' },
  { href: '/friends', label: 'Друзья', anim: 'anim-friends-bump', icon: '👥' },
  { href: '/achievements', label: 'Достижения', anim: 'anim-achieve-glow', icon: '🏆' },
  { href: '/reviews', icon: '⭐', label: 'Рецензии', anim: 'anim-review-sparkle' },
  { href: '/profile/ffb6524e-e917-4459-bca6-0ff3ccc75764', icon: '👤', label: 'Профиль', anim: 'anim-profile-shake' },
  { href: '/search', icon: '🔍', label: 'Поиск', anim: 'anim-search-pulse' },
  { href: '/events', icon: '🎟️', label: 'События', anim: 'anim-events-flip' },
  { href: '/store', icon: '🛒', label: 'Магазин', anim: 'anim-store-sway' },
  { href: '/club', icon: '📚', label: 'Книжная полка', anim: 'anim-book-open' },
  { href: '/admin', icon: '🖥️', label: 'Админка', anim: 'anim-admin-spin' },
  { href: '/help', icon: '❓', label: 'Помощь', anim: 'anim-help-float' },
  { href: '/about', icon: '🏛️', label: 'О музее', anim: 'anim-about-sway' },
]

export default function Sidebar({ mobileOpen = false, onClose = () => {} }: { mobileOpen?: boolean; onClose?: () => void }) {
  const [collapsed, setCollapsed] = useState(true)

  const sidebarContent = (
    <>
      <div className="flex-1 py-2 space-y-0.5 overflow-y-auto">
        {items.map((item) => (
          <a key={`${item.href}-${item.suffix || ''}`} href={item.href} onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted transition-colors whitespace-nowrap ${item.anim}`}
            data-tooltip-side={collapsed && !mobileOpen ? item.label : undefined}>
            <span className="text-base shrink-0 w-5 text-center anim-target">{item.icon}</span>
            {(!collapsed || mobileOpen) && <span className="text-foreground truncate">{item.label}{item.suffix ? <span className="text-[10px] text-muted-foreground ml-1">{item.suffix}</span> : ''}</span>}
          </a>
        ))}
      </div>
      <div className="border-t border-border shrink-0">
        <a href="/settings" onClick={onClose}
          className={`flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted transition-colors anim-settings-turn ${collapsed && !mobileOpen ? 'justify-center' : ''}`}
          data-tooltip-side={collapsed && !mobileOpen ? 'Настройки' : undefined}>
          <span className="text-base shrink-0 w-5 text-center anim-target">⚙️</span>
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
