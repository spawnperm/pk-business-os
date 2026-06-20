'use client'
import { useTheme } from '@/hooks/use-theme'
import { useState, useEffect } from 'react'

export default function HeaderClient() {
  const { theme, toggle } = useTheme()
  const [user, setUser] = useState<string | null>(null)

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
    <header className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-border bg-card transition-colors">
      <div className="flex items-center justify-between h-16 px-4" style={{marginLeft: '3rem'}}>
        <a href="/" className="text-2xl font-bold text-amber-900 dark:text-amber-400">
          Литературный дом
        </a>
        <div className="flex items-center gap-3">
          <button onClick={toggle} className="px-3 py-1.5 rounded-lg text-sm hover:bg-muted transition" title="Сменить тему">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          {user ? (
            <div className="flex items-center gap-2">
              <a href="/settings" className="text-sm text-muted-foreground hover:text-foreground transition">{user}</a>
              <button onClick={logout} className="px-3 py-1.5 bg-amber-800 text-white rounded-lg text-xs hover:bg-amber-900 transition">Выйти</button>
            </div>
          ) : (
            <a href="/login" className="px-4 py-1.5 bg-amber-800 text-white rounded-lg text-sm hover:bg-amber-900 transition">Войти</a>
          )}
        </div>
      </div>
    </header>
  )
}
