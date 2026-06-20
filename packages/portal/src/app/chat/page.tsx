'use client'
import { useState, useRef, useEffect } from 'react'

interface BookData {
  [key: string]: { author: string; year?: string; desc: string }
}

const BOOKS: BookData = {
  'война и мир': { author: 'Л.Н. Толстой', year: '1869', desc: 'Роман-эпопея о жизни русского общества в эпоху наполеоновских войн. Переплетение судеб дворянских семей на фоне исторических событий.' },
  'анна каренина': { author: 'Л.Н. Толстой', year: '1877', desc: 'Трагическая история любви замужней женщины Анны Карениной и офицера Вронского. Роман о страсти, семье и обществе.' },
  'преступление и наказание': { author: 'Ф.М. Достоевский', year: '1866', desc: 'Философский роман о студенте Раскольникове, совершившем убийство и проходящем путь духовного возрождения.' },
  'евгений онегин': { author: 'А.С. Пушкин', year: '1833', desc: 'Роман в стихах о судьбе дворянской молодёжи, разочарованном герое и трагической любви.' },
  'капитанская дочка': { author: 'А.С. Пушкин', year: '1836', desc: 'Историческая повесть о пугачёвском бунте, любви и чести на фоне грозных событий.' },
  'пиковая дама': { author: 'А.С. Пушкин', year: '1834', desc: 'Мистическая повесть о карточной игре, одержимости и роковой тройке карт.' },
  'мертвые души': { author: 'Н.В. Гоголь', year: '1842', desc: 'Поэма о похождениях авантюриста Чичикова, скупающего «мёртвые души» крепостных крестьян.' },
  'герой нашего времени': { author: 'М.Ю. Лермонтов', year: '1840', desc: 'Первый психологический роман в русской литературе о разочарованном офицере Печорине.' },
  'чапаев и пустота': { author: 'В. Пелевин', year: '1996', desc: 'Постмодернистский роман, где переплетаются события гражданской войны и современной России.' },
  'мастер и маргарита': { author: 'М.А. Булгаков', year: '1966', desc: 'Мистический роман о визите дьявола в советскую Москву, любви Мастера и Маргариты.' },
}

export default function ChatPage() {
  const [mode, setMode] = useState<'ai' | 'people'>('ai')
  const [messages, setMessages] = useState<{role: string; text: string}[]>([
    { role: 'ai', text: 'Здравствуйте! Я Библиотекарь — ИИ-помощник Литературного дома. Спросите меня о любой книге, авторе или литературном произведении.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  // People chat state
  const [username, setUsername] = useState('')
  const [joined, setJoined] = useState(false)
  const [room, setRoom] = useState('general')
  const [chatMessages, setChatMessages] = useState<any[]>([])
  const [chatInput, setChatInput] = useState('')

  useEffect(() => {
    if (!joined || mode !== 'people') return
    const int = setInterval(() => {
      fetch('/api/social/chat/messages?room=' + room + '&limit=30')
        .then(r => r.json()).then(setChatMessages).catch(() => {})
    }, 2000)
    return () => clearInterval(int)
  }, [room, joined, mode])

  const sendChat = async () => {
    if (!chatInput.trim()) return
    const r = await fetch('/api/social/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderId: username, senderName: username, content: chatInput, room }),
    })
    if (r.ok) setChatInput('')
  }

  const findAnswer = (q: string): string => {
    const query = q.toLowerCase().trim()

    // Direct book match
    for (const [key, data] of Object.entries(BOOKS)) {
      if (query.includes(key)) {
        return `«${key.charAt(0).toUpperCase() + key.slice(1)}» — ${data.author}, ${data.year}.\n\n${data.desc}`
      }
    }

    // Author query
    const authors = ['пушкин', 'толстой', 'достоевский', 'чехов', 'гоголь', 'лермонтов', 'булгаков', 'тургенев', 'пелевин']
    for (const author of authors) {
      if (query.includes(author)) {
        const books = Object.entries(BOOKS).filter(([, d]) => d.author.toLowerCase().includes(author))
        const names = books.map(([name]) => '• ' + name.charAt(0).toUpperCase() + name.slice(1)).join('\n')
        return `Произведения ${books[0][1].author}:\n\n${names}\n\nСпросите подробнее о любом из них.`
      }
    }

    // Category queries
    if (query.includes('роман') || query.includes('совет')) {
      return 'Могу порекомендовать романы:\n• «Война и мир» — Толстой\n• «Преступление и наказание» — Достоевский\n• «Мастер и Маргарита» — Булгаков\n• «Чапаев и Пустота» — Пелевин\n\nО каком хотите узнать подробнее?'
    }
    if (query.includes('поэм') || query.includes('стих')) {
      return 'Поэмы и стихи:\n• «Евгений Онегин» — Пушкин\n• «Медный всадник» — Пушкин\n• «Мцыри» — Лермонтов\n• «Кому на Руси жить хорошо» — Некрасов'
    }
    if (query.includes('сказк')) {
      return 'Сказки Пушкина:\n• «Сказка о царе Салтане»\n• «Сказка о рыбаке и рыбке»\n• «Сказка о мёртвой царевне»\n• «Сказка о золотом петушке»'
    }

    return 'Я знаю много книг! Спросите меня о конкретном произведении (например, «Евгений Онегин») или авторе (например, «Толстой»).'
  }

  const send = () => {
    if (!input.trim() || loading) return
    const userText = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: userText }])
    setLoading(true)

    setTimeout(() => {
      const answer = findAnswer(userText)
      setMessages(prev => [...prev, { role: 'ai', text: answer }])
      setLoading(false)
    }, 800)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="bg-white rounded-xl shadow-sm border border-stone-200 flex flex-col" style={{ height: 'calc(100vh - 12rem)' }}>
        {/* Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 text-amber-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            <div>
              <h2 className="font-bold text-stone-800">{mode === 'ai' ? 'Библиотекарь' : 'Чат'}</h2>
              <p className="text-xs text-stone-400">{mode === 'ai' ? 'ИИ-помощник по книгам' : 'Общение с читателями'}</p>
            </div>
          </div>
          <div className="flex gap-1 bg-stone-100 rounded-lg p-0.5">
            <button onClick={() => setMode('ai')} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${mode === 'ai' ? 'bg-white text-amber-800 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}>Библиотекарь</button>
            <button onClick={() => setMode('people')} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${mode === 'people' ? 'bg-white text-amber-800 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}>Чат</button>
          </div>
        </div>

        {/* Messages - AI mode */}
        {mode === 'ai' && <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center mr-2 shrink-0 mt-1">
                    <svg className="w-4 h-4 text-amber-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                  </div>
                )}
                <div className={`max-w-[75%] rounded-lg p-3 text-sm ${m.role === 'user' ? 'bg-amber-800 text-white' : 'bg-stone-100 text-stone-800'}`}>
                  {m.text.split('\n').map((line, li) => <p key={li} className={li > 0 ? 'mt-1' : ''}>{line}</p>)}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-stone-400 text-sm ml-10">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"></div>
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{animationDelay:'0.2s'}}></div>
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{animationDelay:'0.4s'}}></div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          {/* Input AI */}
          <div className="p-4 border-t border-stone-200 flex gap-2 shrink-0">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Спросите о книге или авторе..."
              disabled={loading}
              className="flex-1 p-3 border border-stone-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50"/>
            <button onClick={send} disabled={!input.trim() || loading}
              className="px-6 py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition disabled:opacity-50">Спросить</button>
          </div>
        </>}

        {/* Messages - People chat mode */}
        {mode === 'people' && !joined && (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-sm">
              <h3 className="font-bold text-lg mb-2">Чат читателей</h3>
              <p className="text-sm text-stone-500 mb-4">Введите имя, чтобы присоединиться к общению</p>
              <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Ваше имя"
                className="w-full p-3 border border-stone-200 rounded-lg mb-3 text-sm outline-none focus:ring-2 focus:ring-amber-500/20"/>
              <button onClick={() => { if(username.trim()) setJoined(true) }} disabled={!username.trim()}
                className="w-full py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition disabled:opacity-50">Войти</button>
            </div>
          </div>
        )}

        {mode === 'people' && joined && <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="flex gap-2 mb-3">
              {['general','books','events','writing'].map(r => (
                <button key={r} onClick={() => setRoom(r)}
                  className={`text-xs px-3 py-1.5 rounded-full ${room===r?'bg-amber-800 text-white':'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}>
                  {r==='general'?'Общий':r==='books'?'Книги':r==='events'?'События':'Творчество'}
                </button>
              ))}
            </div>
            {chatMessages.length === 0 ? (
              <div className="text-center py-12 text-stone-400 text-sm">Пока нет сообщений</div>
            ) : chatMessages.map((m: any, i: number) => (
              <div key={i} className={`flex ${m.attributes.senderName===username?'justify-end':'justify-start'}`}>
                <div className={`max-w-[75%] p-3 rounded-lg text-sm ${m.attributes.senderName===username?'bg-amber-800 text-white rounded-br-sm':'bg-stone-100 text-stone-800 rounded-bl-sm'}`}>
                  {m.attributes.senderName!==username && <p className="text-xs text-amber-700 font-medium mb-1">{m.attributes.senderName}</p>}
                  <p>{m.attributes.content}</p>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          <div className="p-4 border-t border-stone-200 flex gap-2 shrink-0">
            <input value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendChat()}
              placeholder="Напишите сообщение..."
              className="flex-1 p-3 border border-stone-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500/20"/>
            <button onClick={sendChat} disabled={!chatInput.trim()}
              className="px-6 py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition disabled:opacity-50">➤</button>
          </div>
        </>}
      </div>
    </div>
  )
}
