'use client'
import { useState, useRef } from 'react'

export default function DocumentsPage() {
  const [docs, setDocs] = useState<{ name: string; size: string; status: string }[]>([])
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length) return

    for (const file of Array.from(files)) {
      const text = await file.text()
      setDocs(prev => [...prev, { name: file.name, size: (file.size / 1024).toFixed(1) + 'KB', status: 'Загружен' }])

      try {
        await fetch('/api/ai/wiki/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Tenant': 'lit_house' },
          body: JSON.stringify({ sourcePath: file.name, content: text.slice(0, 10000) }),
        })
      } catch (err) {
        console.error('Failed to ingest document:', err)
      }
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  const askRag = async () => {
    if (!question.trim()) return
    setLoading(true)

    try {
      const res = await fetch('/api/ai/rag/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Tenant': 'lit_house' },
        body: JSON.stringify({ question }),
      })
      if (res.ok) {
        const data = await res.json()
        setAnswer(data.answer)
        setLoading(false)
        return
      }
    } catch (err) {
      console.error('Failed to query RAG:', err)
    }

    // Fallback: simple answer
    setAnswer(`По вашему вопросу «${question}» найдено ${docs.length} документов. Подключите AI-провайдера для полноценного RAG-ответа с цитатами.`)
    setLoading(false)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Документы</h1>
      <p className="text-muted-foreground mb-6">Загрузите файлы — AI будет отвечать с цитатами из них</p>

      {/* Upload */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6 text-center">
        <div className="text-4xl mb-3">📄</div>
        <p className="text-sm text-muted-foreground mb-4">Перетащите файлы или нажмите для выбора</p>
        <input ref={fileRef} type="file" multiple accept=".txt,.md,.pdf,.docx" onChange={handleUpload} className="hidden" />
        <button onClick={() => fileRef.current?.click()}
          className="px-6 py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition">
          Выбрать файлы
        </button>
      </div>

      {/* Document list */}
      {docs.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden mb-6">
          <div className="px-5 py-3 border-b border-border font-medium text-sm text-foreground">Документы ({docs.length})</div>
          {docs.map((d, i) => (
            <div key={i} className="px-5 py-3 border-b border-border last:border-0 flex items-center justify-between text-sm">
              <span className="text-foreground">{d.name}</span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{d.size}</span>
                <span className="text-xs text-green-600">{d.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RAG Query */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h2 className="font-semibold text-foreground mb-3">Задать вопрос по документам</h2>
        <div className="flex gap-3">
          <input value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => e.key === 'Enter' && askRag()}
            placeholder="Что написано в документах о..."
            className="flex-1 p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20" />
          <button onClick={askRag} disabled={!question.trim() || loading}
            className="px-6 py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition disabled:opacity-50">
            {loading ? '...' : 'Спросить'}
          </button>
        </div>

        {answer && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <p className="text-sm text-foreground leading-relaxed">{answer}</p>
          </div>
        )}
      </div>
    </div>
  )
}
