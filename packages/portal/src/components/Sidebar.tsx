'use client'
import { useState } from 'react'

const items = [
  { href: '/chat', label: 'Чат', anim: 'bounce', icon: '💬' },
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

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(true)

  return (
    <div
      className={`fixed left-0 top-16 h-[calc(100vh-4rem)] z-40 transition-all duration-300 bg-card border-r border-border overflow-hidden flex flex-col ${collapsed ? 'w-12' : 'w-48'}`}
      onMouseEnter={() => setCollapsed(false)}
      onMouseLeave={() => setCollapsed(true)}
    >
      {/* Main items */}
      <div className="flex-1 py-2 space-y-0.5 overflow-y-auto">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted transition-colors whitespace-nowrap anim-${item.anim}`}
            title={collapsed ? item.label : undefined}
          >
            <span className="text-base shrink-0 w-5 text-center">{item.icon}</span>
            {!collapsed && <span className="text-foreground truncate">{item.label}</span>}
          </a>
        ))}
      </div>

      {/* Settings at bottom */}
      <div className="border-t border-border shrink-0">
        <button onClick={() => window.location.href='/settings'}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted transition-colors anim-wrench ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'Настройки' : undefined}>
          <span className="text-base shrink-0 w-5 text-center">⚙️</span>
          {!collapsed && <span className="text-foreground truncate">Настройки</span>}
        </button>
      </div>

      <style>{`
        .anim-bounce:hover { animation: abounce 0.4s ease-in-out; }
        .anim-rotate:hover { animation: arotate 0.4s ease-in-out; }
        .anim-shake:hover { animation: ashake 0.4s ease-in-out; }
        .anim-wiggle:hover { animation: awiggle 0.4s ease-in-out; }
        .anim-dangle:hover { animation: adangle 0.4s ease-in-out; }
        .anim-flip:hover { animation: aflip 0.5s ease-in-out; }
        .anim-expand:hover { animation: aexpand 0.3s ease-in-out; }
        .anim-glow:hover { animation: aglow 0.6s ease-in-out infinite; }
        .anim-spin:hover { animation: aspin 0.4s ease-in-out; }
        .anim-pop:hover { animation: apop 0.3s ease-in-out; }
        .anim-slide:hover { animation: aslide 0.3s ease-in-out; }
        .anim-wrench:hover { animation: awrench 0.5s ease-in-out; }
        @keyframes apulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }
        @keyframes abounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
        @keyframes arotate { 0%,100%{transform:rotate(0)} 50%{transform:rotate(8deg)} }
        @keyframes ashake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-2px)} 75%{transform:translateX(2px)} }
        @keyframes awiggle { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-5deg)} 75%{transform:rotate(5deg)} }
        @keyframes adangle { 0%,100%{transform:rotate(0)} 50%{transform:rotate(-8deg)} }
        @keyframes aflip { 0%{transform:rotateY(0)} 50%{transform:rotateY(180deg)} 100%{transform:rotateY(0)} }
        @keyframes aexpand { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
        @keyframes aglow { 0%,100%{box-shadow:0 0 0 rgba(217,119,6,0)} 50%{box-shadow:0 0 10px rgba(217,119,6,0.3)} }
        @keyframes aspin { 0%{transform:rotate(0)} 100%{transform:rotate(360deg)} }
        @keyframes apop { 0%{transform:scale(1)} 50%{transform:scale(1.15)} 100%{transform:scale(1)} }
        @keyframes aslide { 0%,100%{transform:translateX(0)} 50%{transform:translateX(4px)} }
        @keyframes awrench { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-15deg)} 75%{transform:rotate(15deg)} }
      `}</style>
    </div>
  )
}
