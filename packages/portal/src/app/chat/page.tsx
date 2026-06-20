'use client'
import { useState, useEffect, useRef } from 'react'

const ROOMS = ['general', 'books', 'events', 'writing']
const EMOJIS = ['😀','😊','😂','🥰','😍','🤔','😎','🙌','👍','👎','❤️','🔥','🎉','📚','⭐','💡','🎭','🎶','📖','✍️']

export default function ChatPage() {
  const [username, setUsername] = useState('')
  const [joined, setJoined] = useState(false)
  const [room, setRoom] = useState('general')
  const [messages, setMessages] = useState<any[]>([])
  const [polls, setPolls] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [showPoll, setShowPoll] = useState(false)
  const [pollQ, setPollQ] = useState('')
  const [pollOpts, setPollOpts] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!joined) return
    const int = setInterval(() => {
      fetch('/api/social/chat/messages?room=' + room + '&limit=30')
        .then(r => r.json()).then(setMessages).catch(() => {})
    }, 2000)
    return () => clearInterval(int)
  }, [room, joined])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, polls])

  const send = async () => {
    if (!input.trim() && files.length === 0) return
    setError('')
    let mediaUrls: string[] = []
    
    for (const file of files) {
      const form = new FormData()
      form.append('file', file)
      try {
        const res = await fetch('/api/social/upload', { method: 'POST', body: form })
        if (res.ok) { const data = await res.json(); mediaUrls.push(data.url) }
      } catch {}
    }

    const text = input.trim() + (mediaUrls.length > 0 ? ' [' + mediaUrls.join(', ') + ']' : '')
    const r = await fetch('/api/social/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderId: username, senderName: username, content: text, room }),
    })
    if (r.ok) { setInput(''); setFiles([]) }
    else setError('Ошибка отправки')
  }

  const createPoll = async () => {
    if (!pollQ.trim() || !pollOpts.trim()) return
    const opts = pollOpts.split(',').map((s: string) => s.trim()).filter(Boolean)
    if (opts.length < 2) return
    await fetch('/api/social/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderId: username, senderName: username,
        content: '📊 ГОЛОСОВАНИЕ: ' + pollQ + ' | Варианты: ' + opts.join(', '),
        room,
      }),
    })
    setPollQ(''); setPollOpts(''); setShowPoll(false)
  }

  if (!joined) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-8 text-center">
          <svg className="w-12 h-12 mx-auto mb-4 text-stone-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h2v5l5-5h9c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
          <h1 className="text-2xl font-bold mb-2">Литературный чат</h1>
          <p className="text-stone-500 text-sm mb-6">Введите имя, чтобы присоединиться</p>
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Ваше имя" className="w-full p-3 border border-stone-200 rounded-lg mb-4 text-sm outline-none focus:ring-2 focus:ring-amber-500/20"/>
          <button onClick={() => { if (username.trim()) setJoined(true) }} disabled={!username.trim()}
            className="w-full py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition disabled:opacity-50">Войти в чат</button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="bg-white rounded-xl shadow-sm border border-stone-200 flex flex-col" style={{height:'calc(100vh - 12rem)'}}>
        <div className="p-4 border-b border-stone-200 flex items-center justify-between shrink-0">
          <h2 className="font-bold text-stone-800">Чат</h2>
          <div className="flex gap-1 flex-wrap">
            {ROOMS.map(r => (
              <button key={r} onClick={() => setRoom(r)}
                className={`text-xs px-3 py-1.5 rounded-full transition ${room === r ? 'bg-amber-800 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}>
                {r === 'general' ? 'Общий' : r === 'books' ? 'Книги' : r === 'events' ? 'События' : 'Творчество'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-sm">Пока нет сообщений</div>
          ) : messages.map((m: any, i: number) => {
            const content = m.attributes.content || ''
            const isPoll = content.startsWith('📊 ГОЛОСОВАНИЕ:')
            const isMe = m.attributes.senderName === username
            return (
              <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-lg text-sm ${isMe ? 'bg-amber-800 text-white rounded-br-sm' : 'bg-stone-100 text-stone-800 rounded-bl-sm'} ${isPoll ? 'border-2 border-amber-500 bg-amber-50' : ''}`}>
                  {!isMe && <p className="text-xs text-amber-700 font-medium px-3 pt-2">{m.attributes.senderName}</p>}
                  <div className="p-3">
                    {isPoll ? (
                      <div>
                        <p className="font-bold mb-2">{content.replace('📊 ГОЛОСОВАНИЕ: ', '').split(' | Варианты:')[0]}</p>
                        <p className="text-xs text-stone-500 mb-2">{content.split('Варианты: ')[1]}</p>
                        {(content.split('Варианты: ')[1] || '').split(', ').map((opt: string, oi: number) => (
                          <button key={oi} className="block w-full text-left px-3 py-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-sm mb-1">{opt}</button>
                        ))}
                      </div>
                    ) : (
                      <div>
                        <p>{content.replace(/\[[^\]]+\]/g, '')}</p>
                        {content.match(/\[([^\]]+)\]/g)?.map((url: string, ui: number) => {
                          const u = url.slice(1, -1)
                          return u.match(/\.(mp4|webm|mov)$/i) ? (
                            <video key={ui} src={u} controls className="w-full rounded-lg mt-2 max-h-60 object-cover" />
                          ) : u.match(/\.(mp3|wav|ogg)$/i) ? (
                            <audio key={ui} src={u} controls className="w-full mt-2" />
                          ) : (
                            <img key={ui} src={u} alt="" className="w-full rounded-lg mt-2 max-h-60 object-cover" />
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        {error && <p className="px-4 pb-2 text-red-500 text-xs">{error}</p>}

        {/* Poll form */}
        {showPoll && (
          <div className="px-4 pb-3 border-t border-stone-200 pt-3 space-y-2">
            <input value={pollQ} onChange={e => setPollQ(e.target.value)} placeholder="Вопрос голосования" className="w-full p-2 border border-stone-200 rounded-lg text-sm"/>
            <input value={pollOpts} onChange={e => setPollOpts(e.target.value)} placeholder="Варианты через запятую" className="w-full p-2 border border-stone-200 rounded-lg text-sm"/>
            <div className="flex gap-2">
              <button onClick={createPoll} className="px-4 py-2 bg-amber-800 text-white rounded-lg text-xs">Создать</button>
              <button onClick={() => setShowPoll(false)} className="px-4 py-2 bg-stone-200 text-stone-600 rounded-lg text-xs">Отмена</button>
            </div>
          </div>
        )}

        {/* Emoji picker */}
        {showEmoji && (
          <div className="px-4 pb-2 flex flex-wrap gap-1 border-t border-stone-200 pt-2">
            {EMOJIS.map((e, i) => (
              <button key={i} onClick={() => { setInput(p => p + e); setShowEmoji(false) }}
                className="text-lg hover:bg-stone-100 p-1 rounded transition">{e}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-stone-200 flex gap-2 shrink-0">
          <button onClick={() => setShowEmoji(!showEmoji)} className="px-3 py-3 bg-stone-100 rounded-lg text-sm hover:bg-stone-200 transition">😊</button>
          <button onClick={() => fileRef.current?.click()} className="px-3 py-3 bg-stone-100 rounded-lg text-sm hover:bg-stone-200 transition">📎</button>
          <button onClick={() => setShowPoll(!showPoll)} className="px-3 py-3 bg-stone-100 rounded-lg text-sm hover:bg-stone-200 transition">📊</button>
          <input ref={fileRef} type="file" multiple accept="image/*,video/*,audio/*" onChange={e => setFiles(Array.from(e.target.files || []))} className="hidden" />
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Сообщение..." className="flex-1 p-3 border border-stone-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500/20"/>
          <button onClick={send} disabled={!input.trim() && files.length === 0}
            className="px-6 py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition disabled:opacity-50">➤</button>
        </div>
      </div>
    </div>
  )
}
