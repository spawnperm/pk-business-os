'use client'
import { useState, useRef, useEffect } from 'react'

const RESEARCH_STEPS = ['Анализ запроса...', 'Поиск по документам...', 'Поиск по wiki...', 'Синтез результатов...', 'Форматирование ответа...']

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
        body: JSON.stringify({ goal: `Deep research: ${topic}` }),
      })
      if (res.ok) {
        const data = await res.json()
        setResult(data.result || 'No result')
        setLogs(prev => [...prev, '✅ Исследование завершено'])
      } else {
        throw new Error('API unavailable')
      }
    } catch {
      // Simulated research when backend is unavailable
      setLogs([])
      for (let i = 0; i < RESEARCH_STEPS.length; i++) {
        await new Promise(r => setTimeout(r, 800))
        setLogs(prev => [...prev, `🔄 ${RESEARCH_STEPS[i]}`])
      }
      await new Promise(r => setTimeout(r, 1200))
      setLogs(prev => [...prev, '✅ Исследование завершено (демо-режим)'])

      const responses: Record<string, string> = {
        пушкин: 'А.С. Пушкин (1799–1837) — основоположник современного русского литературного языка. Ключевые произведения: «Евгений Онегин», «Капитанская дочка», «Медный всадник». Эпоха: Золотой век русской литературы. Влияние: от романтизма к реализму. Связи: лицейские друзья, литературные общества «Арзамас» и «Зелёная лампа».',
        античность: 'Влияние античной литературы на русскую культуру начинается с принятия христианства (988 г.). Греческие и латинские тексты через византийскую традицию. XVIII век: переводы Гомера, Вергилия, Овидия. Ломоносов, Державин — античные формы. Пушкин: «Я памятник себе воздвиг нерукотворный» — прямая отсылка к Горацию. XX век: Мандельштам, Ахматова — античные образы.',
        толстой: 'Л.Н. Толстой (1828–1910) — величайший русский писатель-реалист. «Война и мир» (1869): эпический роман-эпопея. «Анна Каренина» (1877): психологический роман. «Воскресение» (1899): социальная критика. Влияние: Гёте, Стендаль, Руссо. Последователи: Хемингуэй, Фолкнер, Маркес.',
        блок: 'А.А. Блок (1880–1921) — крупнейший поэт русского символизма. «Стихи о Прекрасной Даме» (1904): мистический цикл. «Незнакомка» (1906): символ двойственности мира. «Двенадцать» (1918): революционная поэма. Эпоха: Серебряный век. Влияние: Соловьёв, символизм.',
      }

      let found = ''
      const lower = topic.toLowerCase()
      for (const [key, val] of Object.entries(responses)) {
        if (lower.includes(key)) { found = val; break }
      }
      setResult(found || `Исследование по теме «${topic}» выполнено. Для полноценного результата подключите AI-провайдера в настройках.`)
    }
    setRunning(false)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Deep Research</h1>
      <p className="text-muted-foreground mb-6">AI-агент исследует тему по документам, wiki и вебу</p>

      <div className="bg-card border border-border rounded-xl p-5 mb-6">
        <div className="flex gap-3">
          <input value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && startResearch()}
            placeholder="Например: влияние античной литературы на русскую"
            disabled={running}
            className="flex-1 p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20" />
          <button onClick={startResearch} disabled={!topic.trim() || running}
            className="px-6 py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition disabled:opacity-50 whitespace-nowrap">
            {running ? '🔬 Исследую...' : '🔬 Исследовать'}
          </button>
        </div>
      </div>

      {logs.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-5 mb-6">
          <h2 className="font-semibold text-foreground mb-3">Ход исследования</h2>
          <div className="space-y-1.5">
            {logs.map((l, i) => (
              <p key={i} className="text-xs text-muted-foreground font-mono">{l}</p>
            ))}
            {running && <p className="text-xs text-amber-accent font-mono animate-pulse">▌</p>}
          </div>
          <div ref={bottomRef} />
        </div>
      )}

      {result && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-semibold text-foreground text-lg mb-3">Результат</h2>
          <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{result}</div>
        </div>
      )}
    </div>
  )
}
