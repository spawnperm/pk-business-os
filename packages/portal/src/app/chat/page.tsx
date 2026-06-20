'use client'
import { useState, useEffect, useRef } from 'react'

const ROOMS = ['general', 'books', 'events', 'writing']

export default function ChatPage() {
  const [username, setUsername] = useState('')
  const [joined, setJoined] = useState(false)
  const [room, setRoom] = useState('general')
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!joined) return
    const interval = setInterval(() => {
      fetch('/api/social/chat/messages?room=' + room + '&limit=30')
        .then(r => r.json()).then(setMessages).catch(() => {})
    }, 2000)
    return () => clearInterval(interval)
  }, [room, joined])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = () => {
    if (!input.trim()) return
    setError('')
    fetch('/api/social/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderId: username, senderName: username, content: input, room }),
    }).then(r => {
      if (r.ok) setInput('')
      else setError('Ошибка отправки')
    }).catch(() => setError('Ошибка соединения'))
  }

  if (!joined) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-8 text-center">
          <svg className="w-12 h-12 mx-auto mb-4 text-stone-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h2v5l5-5h9c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
          <h1 className="text-2xl font-bold mb-2">Литературный чат</h1>
          <p className="text-stone-500 text-sm mb-6">Введите имя, чтобы присоединиться</p>
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Ваше имя" className="w-full p-3 border border-stone-200 rounded-lg mb-4 text-sm outline-none focus:ring-2 focus:ring-amber-500/20"/>
          <button onClick={() => setJoined(true)} disabled={!username.trim()}
            className="w-full py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition disabled:opacity-50">
            Войти в чат
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="bg-white rounded-xl shadow-sm border border-stone-200 flex flex-col" style={{height:'calc(100vh - 12rem)'}}>
        {/* Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-bold text-stone-800">Чат: {room === 'general' ? 'Общий' : room === 'books' ? 'Книги' : room === 'events' ? 'События' : 'Творчество'}</h2>
          <div className="flex gap-2">
            {ROOMS.map(r => (
              <button key={r} onClick={() => setRoom(r)}
                className={`text-xs px-3 py-1.5 rounded-full transition ${room === r ? 'bg-amber-800 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}>
                {r === 'general' ? 'Общий' : r === 'books' ? 'Книги' : r === 'events' ? 'События' : 'Творчество'}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-sm">Пока нет сообщений. Напишите первым!</div>
          ) : messages.map((m, i) => (
            <div key={i} className={`flex ${m.attributes.senderName === username ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] p-3 rounded-lg text-sm ${m.attributes.senderName === username ? 'bg-amber-800 text-white rounded-br-sm' : 'bg-stone-100 text-stone-800 rounded-bl-sm'}`}>
                {m.attributes.senderName !== username && <p className="text-xs text-amber-700 font-medium mb-1">{m.attributes.senderName}</p>}
                <p>{m.attributes.content}</p>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Error */}
        {error && <p className="px-4 text-red-500 text-xs">{error}</p>}

        {/* Input */}
        <div className="p-4 border-t border-stone-200 flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Напишите сообщение..." className="flex-1 p-3 border border-stone-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500/20"/>
          <button onClick={send} disabled={!input.trim()}
            className="px-6 py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition disabled:opacity-50">
            Отправить
          </button>
        </div>
      </div>
    </div>
  )
}
