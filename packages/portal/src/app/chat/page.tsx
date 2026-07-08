'use client'
import { useState, useRef, useEffect } from 'react'
import { createMetadata } from '@/lib/metadata';

export const metadata = createMetadata({
  title: 'Библиотекарь',
  description: 'AI-помощник по русской литературе. Спросите о книгах, авторах и произведениях.',
});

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
  const [mode, setMode] = useState<'ai' | 'people' | 'pk'>('ai')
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
  const [showStickers, setShowStickers] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const STICKERS = ['👍','❤️','😂','😭','😍','🔥','🎉','🙏','💀','🗿','👀','🫡','🤝','💪','👋','🎊']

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
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderId: username, senderName: username, content: chatInput, room }),
    })
    if (r.ok) setChatInput('')
  }

  const handleFileSend = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result as string
      const msg = file.type.startsWith('image/') 
        ? '📷 [img:' + dataUrl + ']'
        : file.type.startsWith('video/')
          ? '🎬 [video:' + dataUrl + ']'
          : '📎 [file:' + file.name + ']'
      await fetch('/api/social/chat/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId: username, senderName: username, content: msg, room }),
      })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const SYSTEM_PROMPT = 'Ты — Библиотекарь, ИИ-помощник Литературного дома (Пермь). Ты эксперт по мировой литературе. Отвечай кратко, по делу, на русском. Если тебя приветствуют — поприветствуй в ответ и предложи спросить о книгах. Если спрашивают о книге — расскажи о ней: автор, сюжет, значение. Если не знаешь — признайся и предложи уточнить. Используй свои знания, не ищи в интернете без необходимости.'

  const GREETINGS = ['привет', 'здравствуй', 'здравствуйте', 'hello', 'hi', 'ку', 'хай']

  const isGreeting = (q: string): boolean => GREETINGS.some(g => q.toLowerCase().includes(g))

  const sendToGemini = async (history: {role: string; text: string}[]): Promise<string> => {
    const key = localStorage.getItem('pk_gemini_key') || ''
    if (!key) return ''
    try {
      const contents = history.map(m => ({
        role: m.role === 'ai' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }))
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + key, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 800 }
        })
      })
      const data = await res.json()
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    } catch { return '' }
  }

  const sendToPkAi = async (history: {role: string; text: string}[]): Promise<string> => {
    const msgs = history.map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text }));
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tenant': 'lit_house' },
      body: JSON.stringify({ messages: msgs }),
    });
    const data = await res.json();
    return data.response || '';
  }

  const send = async () => {
    if (!input.trim() || loading) return
    const userText = input.trim()
    setInput('')
    const newMessages = [...messages, { role: 'user' as const, text: userText }]
    setMessages(newMessages)
    setLoading(true)

    if (mode === 'pk') {
      const pkReply = await sendToPkAi(newMessages)
      if (pkReply) {
        setMessages(prev => [...prev, { role: 'ai', text: pkReply }])
        setLoading(false)
        return
      }
    }

    // Try Gemini first
    const geminiReply = await sendToGemini(newMessages)
    if (geminiReply) {
      setMessages(prev => [...prev, { role: 'ai', text: geminiReply }])
      setLoading(false)
      return
    }

    // Fallback: local knowledge
    if (isGreeting(userText)) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Здравствуйте! Я Библиотекарь, ИИ-помощник. Могу рассказать о книгах, авторах и литературе. Спросите меня о чём-нибудь! 📚' }])
      setLoading(false)
      return
    }

    setMessages(prev => [...prev, { role: 'ai', text: 'Извините, я не знаю ответа. Попробуйте задать вопрос иначе или спросить о другой книге.' }])
    setLoading(false)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="bg-card rounded-xl shadow-sm border border-border flex flex-col" style={{ height: 'calc(100vh - 12rem)' }}>
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 text-amber-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            <div>
              <h2 className="font-bold text-foreground">{mode === 'pk' ? 'PK AI' : mode === 'ai' ? 'Библиотекарь' : 'Чат'}</h2>
              <p className="text-xs text-muted-foreground">{mode === 'pk' ? 'Мульти-провайдер AI' : mode === 'ai' ? 'ИИ-помощник по книгам' : 'Общение с читателями'}</p>
            </div>
          </div>
          <div className="flex gap-1 bg-muted rounded-lg p-0.5">
            <button onClick={() => setMode('pk')} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${mode === 'pk' ? 'bg-card text-amber-accent shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>PK AI</button>
            <button onClick={() => setMode('ai')} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${mode === 'ai' ? 'bg-card text-amber-accent shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>Библиотекарь</button>
            <button onClick={() => setMode('people')} className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${mode === 'people' ? 'bg-card text-amber-accent shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>Чат</button>
          </div>
        </div>

        {/* Messages - AI mode */}
        {mode === 'ai' && <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-amber-subtle flex items-center justify-center mr-2 shrink-0 mt-1">
                    <svg className="w-4 h-4 text-amber-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                  </div>
                )}
                <div className={`max-w-[75%] rounded-lg p-3 text-sm ${m.role === 'user' ? 'bg-amber-accent text-primary-foreground' : 'bg-muted text-foreground'}`}>
                  {m.text.split('\n').map((line, li) => <p key={li} className={li > 0 ? 'mt-1' : ''}>{line}</p>)}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm ml-10">
                <div className="w-2 h-2 rounded-full bg-amber-accent animate-bounce"></div>
                <div className="w-2 h-2 rounded-full bg-amber-accent animate-bounce" style={{animationDelay:'0.2s'}}></div>
                <div className="w-2 h-2 rounded-full bg-amber-accent animate-bounce" style={{animationDelay:'0.4s'}}></div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          {/* Input AI */}
          <div className="p-4 border-t border-border flex gap-2 shrink-0">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Спросите о книге или авторе..."
              disabled={loading}
              className="flex-1 p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20 disabled:opacity-50"/>
            <button onClick={send} disabled={!input.trim() || loading}
              className="px-6 py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition disabled:opacity-50">Спросить</button>
          </div>
        </>}

        {/* Messages - People chat mode */}
        {mode === 'people' && !joined && (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-sm">
              <h3 className="font-bold text-lg mb-2">Чат читателей</h3>
              <p className="text-sm text-muted-foreground mb-4">Введите имя, чтобы присоединиться к общению</p>
              <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Ваше имя"
                className="w-full p-3 border border-input rounded-lg mb-3 text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20"/>
              <button onClick={() => { if(username.trim()) setJoined(true) }} disabled={!username.trim()}
                className="w-full py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition disabled:opacity-50">Войти</button>
            </div>
          </div>
        )}

        {mode === 'people' && joined && <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="flex gap-2 mb-3">
              {['general','books','events','writing'].map(r => (
                <button key={r} onClick={() => setRoom(r)}
                  className={`text-xs px-3 py-1.5 rounded-full ${room===r?'bg-amber-accent text-primary-foreground':'bg-muted text-muted-foreground hover:bg-secondary'}`}>
                  {r==='general'?'Общий':r==='books'?'Книги':r==='events'?'События':'Творчество'}
                </button>
              ))}
            </div>
            {chatMessages.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm">Пока нет сообщений</div>
            ) : chatMessages.map((m: any, i: number) => (
              <div key={i} className={`flex ${m.attributes.senderName===username?'justify-end':'justify-start'}`}>
                <div className={`max-w-[75%] rounded-lg text-sm ${m.attributes.senderName===username?'bg-amber-accent text-primary-foreground rounded-br-sm':'bg-muted text-foreground rounded-bl-sm'}`}>
                  {m.attributes.senderName!==username && <p className="text-xs text-amber-accent font-medium px-3 pt-2">{m.attributes.senderName}</p>}
                  <div className="p-3">
                    {(() => {
                      const text = m.attributes.content || ''
                      const imgMatch = text.match(/\[img:([^\]]+)\]/)
                      const vidMatch = text.match(/\[video:([^\]]+)\]/)
                      if (imgMatch) {
                        return <img src={imgMatch[1]} alt="" className="w-full rounded-lg max-h-60 object-cover" />
                      }
                      if (vidMatch) {
                        return <video src={vidMatch[1]} controls className="w-full rounded-lg max-h-60" />
                      }
                      return <p>{text}</p>
                    })()}
                  </div>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          {showStickers && (
            <div className="px-4 py-2 border-t border-border flex flex-wrap gap-1.5">
              {STICKERS.map((s, i) => (
                <button key={i} onClick={async () => {
                  await fetch('/api/social/chat/send', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ senderId: username, senderName: username, content: s, room }),
                  })
                  setShowStickers(false)
                }} className="text-xl hover:bg-muted p-1.5 rounded transition">{s}</button>
              ))}
            </div>
          )}
          <div className="p-4 border-t border-border flex gap-2 shrink-0 flex-wrap">
            <button onClick={() => fileRef.current?.click()} className="px-3 py-3 bg-muted rounded-lg text-sm hover:bg-secondary transition text-lg">📎</button>
            <button onClick={() => setShowStickers(!showStickers)} className={`px-3 py-3 rounded-lg text-sm transition text-lg ${showStickers ? 'bg-secondary' : 'bg-muted hover:bg-secondary'}`}>😊</button>
            <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFileSend} />
            <div className="flex-1 flex gap-2 min-w-0">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendChat()}
                placeholder="Напишите сообщение..."
                className="flex-1 p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20 min-w-0"/>
              <button onClick={sendChat} disabled={!chatInput.trim()}
                className="px-6 py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition disabled:opacity-50">➤</button>
            </div>
          </div>
        </>}
      </div>
    </div>
  )
}
