'use client'
import { useTheme } from '@/hooks/use-theme'
import { useState, useEffect } from 'react'

export default function SettingsPage() {
  const { theme, toggle } = useTheme()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setName(localStorage.getItem('pk_user') || '')
    setEmail(localStorage.getItem('pk_email') || '')
  }, [])

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    localStorage.setItem('pk_user', name)
    localStorage.setItem('pk_email', email)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-lg">
      <h1 className="text-3xl font-bold mb-8">Настройки</h1>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm mb-6">
        <h2 className="font-bold text-lg mb-4">Оформление</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Тёмная тема</p>
            <p className="text-sm text-muted-foreground">{theme === 'dark' ? 'Включена' : 'Выключена'}</p>
          </div>
          <button onClick={toggle} className={`w-14 h-7 rounded-full transition-colors ${theme === 'dark' ? 'bg-amber-600' : 'bg-stone-300'} relative`}>
            <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${theme === 'dark' ? 'translate-x-7' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm mb-6">
        <h2 className="font-bold text-lg mb-4">Профиль</h2>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Имя</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full p-3 border border-input rounded-lg bg-background text-sm outline-none focus:ring-2 focus:ring-amber-500/20" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 border border-input rounded-lg bg-background text-sm outline-none focus:ring-2 focus:ring-amber-500/20" />
          </div>
          {saved && <p className="text-green-600 text-sm">Сохранено!</p>}
          <button type="submit" className="px-6 py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition">Сохранить</button>
        </form>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <h2 className="font-bold text-lg mb-4">Статистика</h2>
        <p className="text-sm text-muted-foreground">Всего авторов на полке: <span className="font-bold text-foreground">42</span></p>
        <p className="text-sm text-muted-foreground">Всего книг: <span className="font-bold text-foreground">~900</span></p>
      </div>
    </div>
  )
}
