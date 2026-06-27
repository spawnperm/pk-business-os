'use client'
import { useTheme } from '@/hooks/use-theme'
import { useState, useEffect } from 'react'
import Sidebar from './Sidebar'

export default function HeaderClient() {
  const { theme, toggle } = useTheme()
  const [user, setUser] = useState<string | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => {
    const u = localStorage.getItem('pk_user')
    if (u) setUser(u)
  }, [])

  const logout = () => {
    localStorage.removeItem('pk_user')
    localStorage.removeItem('pk_token')
    setUser(null)
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-border bg-card transition-colors">
        <div className="flex items-center justify-between h-16 px-3 md:px-4 md:ml-12">
          <div className="flex items-center gap-2">
            {/* Mobile menu button */}
            <button onClick={() => setMobileMenu(true)} className="md:hidden text-xl p-1" title="Меню">☰</button>
            <a href="/" className="text-lg md:text-2xl font-bold text-amber-accent truncate max-w-[180px] md:max-w-none">
              Литературный дом
            </a>
          </div>
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <button onClick={toggle} className="px-2 md:px-3 py-1.5 rounded-lg text-sm hover:bg-muted transition" title="Сменить тему">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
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
