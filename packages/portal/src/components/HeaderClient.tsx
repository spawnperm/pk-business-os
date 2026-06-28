'use client'
import { useTheme } from '@/hooks/use-theme'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from './Sidebar'

export default function HeaderClient() {
  const { theme, toggle } = useTheme()
  const [user, setUser] = useState<string | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showNotifs, setShowNotifs] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const u = localStorage.getItem('pk_user')
    if (u) setUser(u)
  }, [])

  useEffect(() => {
    if (showSearch && searchRef.current) searchRef.current.focus()
  }, [showSearch])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const logout = () => {
    localStorage.removeItem('pk_user')
    localStorage.removeItem('pk_token')
    setUser(null)
  }

  const NAV_MAP: Record<string, string> = {
    лента: '/social', чат: '/chat', библиотекарь: '/chat', wiki: '/wiki',
    друзья: '/friends', достижения: '/achievements', рецензии: '/reviews',
    профиль: '/profile/ffb6524e-e917-4459-bca6-0ff3ccc75764', поиск: '/search',
    события: '/events', магазин: '/store', книжная: '/club', полка: '/club',
    админка: '/admin', помощь: '/help', музей: '/about', настройки: '/settings',
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim().toLowerCase()
    if (!q) return
    const match = Object.entries(NAV_MAP).find(([key]) => q.includes(key) || key.includes(q))
    if (match) {
      router.push(match[1])
    } else {
      router.push('/club?search=' + encodeURIComponent(q))
    }
    setShowSearch(false)
    setSearchQuery('')
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-border bg-card transition-colors">
        <div className="flex items-center justify-between h-16 px-3 md:px-4 md:ml-12">
          <div className="flex items-center gap-2">
            <button onClick={() => setMobileMenu(true)} className="md:hidden text-xl p-1" data-tooltip="Меню">☰</button>
            <a href="/" className="text-lg md:text-2xl font-bold text-amber-accent truncate max-w-[180px] md:max-w-none">
              Литературный дом
            </a>
          </div>
          <div className="flex items-center gap-1.5 md:gap-2.5 shrink-0">
            {/* Search */}
            {showSearch ? (
              <form onSubmit={handleSearch} className="flex items-center">
                <input ref={searchRef} value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  className="w-32 md:w-48 px-3 py-1.5 text-sm border border-input rounded-lg bg-background text-foreground outline-none focus:ring-1 focus:ring-amber-accent"
                  placeholder="Поиск..." />
              </form>
            ) : (
              <button onClick={() => setShowSearch(true)} className="px-2 py-1.5 text-sm hover:bg-muted rounded-lg transition" data-tooltip="Поиск">🔍</button>
            )}

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button onClick={() => setShowNotifs(!showNotifs)} className="px-2 py-1.5 text-sm hover:bg-muted rounded-lg transition relative" data-tooltip="Уведомления">
                🔔
              </button>
              {showNotifs && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-card border border-border rounded-xl shadow-lg p-4 z-50">
                  <p className="text-sm font-medium text-foreground mb-2">Уведомления</p>
                  <p className="text-xs text-muted-foreground">Новых уведомлений нет</p>
                </div>
              )}
            </div>

            {/* Theme */}
            <button onClick={toggle} className="px-2 py-1.5 text-sm hover:bg-muted rounded-lg transition" data-tooltip="Сменить тему">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>

            {/* Auth */}
            {user ? (
              <div className="flex items-center gap-1 md:gap-2">
                <a href="/settings" className="text-xs md:text-sm text-muted-foreground hover:text-foreground transition truncate max-w-[80px] md:max-w-none">{user}</a>
                <button onClick={logout} className="px-2 md:px-3 py-1.5 bg-amber-accent text-primary-foreground rounded-lg text-xs hover:bg-amber-accent-hover transition">Выйти</button>
              </div>
            ) : (
              <a href="/login" className="px-3 md:px-4 py-1.5 bg-amber-accent text-primary-foreground rounded-lg text-xs md:text-sm hover:bg-amber-accent-hover transition whitespace-nowrap">Войти</a>
            )}
          </div>
        </div>
      </header>
      <Sidebar mobileOpen={mobileMenu} onClose={() => setMobileMenu(false)} />
    </>
  )
}
