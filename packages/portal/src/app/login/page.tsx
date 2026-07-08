'use client'
import { useState } from 'react'
import { apiFetch } from '@/lib/api'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) { setError('Заполните все поля'); return }
    setLoading(true)
    setError('')

    try {
      const data = await apiFetch<{ user: { name: string }; accessToken: string }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      localStorage.setItem('pk_user', data.user.name)
      localStorage.setItem('pk_token', data.accessToken)
      window.location.href = '/'
    } catch {
      setError('Сервер недоступен. Попробуйте позже.')
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
        <h1 className="text-3xl font-bold mb-6 text-center">Вход</h1>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required
            className="w-full p-3 border border-input rounded-lg bg-background text-sm outline-none focus:ring-2 focus:ring-amber-500/20" />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Пароль" required
            className="w-full p-3 border border-input rounded-lg bg-background text-sm outline-none focus:ring-2 focus:ring-amber-500/20" />
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition disabled:opacity-50">
            {loading ? '...' : 'Войти'}
          </button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          Нет аккаунта? <a href="/register" className="text-amber-700 hover:underline">Зарегистрироваться</a>
        </p>
      </div>
    </div>
  )
}
