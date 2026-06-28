'use client'
import { useState, useRef, useEffect } from 'react'

export default function ResearchPage() {
  const [topic, setTopic] = useState('')
  const [running, setRunning] = useState(false)
  const [logs, setLogs] = useState<string[]>([])
  const [result, setResult] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [logs, result])

  const startResearch = async () => {
    if (!topic.trim() || running) return
    setRunning(true)
    setLogs([])
    setResult('')

    try {
      const res = await fetch('/api/ai/agents/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Tenant': 'lit_house' },
        body: JSON.stringify({ goal: `Deep research: ${topic}. Search wiki and documents, then synthesize a comprehensive answer.` }),
      })
      const data = await res.json()
      setResult(data.result || 'No result')
      setLogs(prev => [...prev, '✅ Research complete'])
    } catch {
      setLogs(prev => [...prev, '❌ Error: Backend not available'])
    }
    setRunning(false)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Deep Research</h1>
      <p className="text-muted-foreground mb-6">AI-агент исследует тему, ищет по документам и wiki, синтезирует ответ</p>

      <div className="bg-card border border-border rounded-xl p-5 mb-6">
        <div className="flex gap-3">
          <input value={topic} onChange={e => setTopic(e.target.value)}
            placeholder="О чём исследовать? Например: влияние античности на русскую литературу"
            disabled={running}
            className="flex-1 p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20" />
          <button onClick={startResearch} disabled={!topic.trim() || running}
            className="px-6 py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition disabled:opacity-50 whitespace-nowrap">
            {running ? 'Исследую...' : 'Исследовать'}
          </button>
        </div>
      </div>

      {logs.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-5 mb-6">
          <h2 className="font-semibold text-foreground mb-3">Ход исследования</h2>
          <div className="space-y-1">
            {logs.map((l, i) => (
              <p key={i} className="text-xs text-muted-foreground font-mono">{l}</p>
            ))}
          </div>
          <div ref={bottomRef} />
        </div>
      )}

      {result && (
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="font-semibold text-foreground mb-3">Результат</h2>
          <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{result}</div>
        </div>
      )}
    </div>
  )
}
