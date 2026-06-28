'use client'
import { useState, useEffect, useRef, useCallback } from 'react'

interface GraphNode {
  id: string; label: string; x: number; y: number; vx: number; vy: number; color: string; group: string
}

const ERAS: Record<string, string[]> = {
  'Золотой век': ['А.С. Пушкин','М.Ю. Лермонтов','Н.В. Гоголь','И.С. Тургенев','Ф.М. Достоевский','Л.Н. Толстой','А.П. Чехов','Н.А. Некрасов','И.А. Гончаров','А.Н. Островский','М.Е. Салтыков-Щедрин','Н.С. Лесков'],
  'Серебряный век': ['А.А. Блок','А.А. Ахматова','М.И. Цветаева','В.В. Маяковский','С.А. Есенин','Б.Л. Пастернак','О.Э. Мандельштам','И.А. Бунин','А.И. Куприн'],
  'Советская': ['М.А. Булгаков','М.А. Шолохов','А.И. Солженицын','В.П. Астафьев','В.Г. Распутин','А.Т. Твардовский','Б.А. Ахмадулина'],
  'Зарубежная классика': ['Гомер','Данте Алигьери','У. Шекспир','И.В. Гёте','Ч. Диккенс','В. Гюго','О. де Бальзак','Э. Золя','М. де Сервантес'],
  'Зарубежная проза': ['Ф. Кафка','Дж. Оруэлл','О. Хаксли','Г. Гессе','М. Пруст','Э.М. Ремарк','У. Фолкнер','Э. Хемингуэй','Г.Г. Маркес','Х.Л. Борхес'],
  'Американская': ['М. Твен','Ф.С. Фицджеральд','Дж.Д. Сэлинджер','К. Воннегут','Г.Д. Торо'],
  'Французская': ['Г. Флобер','Стендаль','А. Дюма','Ж. Верн'],
  'Немецкая': ['Б. Брехт','Т. Манн','Э.Т.А. Гофман'],
  'Японская': ['Мурасаки Сикибу','Ю. Мисима','Х. Мураками'],
}

const ERA_COLORS = ['#e11d48','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ec4899','#14b8a6','#f97316','#6366f1','#06b6d4','#d946ef','#22c55e']

export default function GraphPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hovered, setHovered] = useState<GraphNode | null>(null)
  const [selected, setSelected] = useState<GraphNode | null>(null)
  const [eraFilter, setEraFilter] = useState('all')
  const nodesRef = useRef<GraphNode[]>([])
  const linksRef = useRef<{ s: number; t: number }[]>([])
  const allGroups = useRef<string[]>([])
  const [ready, setReady] = useState(false)

  // Init data
  useEffect(() => {
    const all: GraphNode[] = []
    const lnks: { s: number; t: number }[] = []
    let idx = 0
    const groups: string[] = []
    Object.entries(ERAS).forEach(([era, authors], ei) => {
      groups.push(era)
      const color = ERA_COLORS[ei % ERA_COLORS.length]
      const start = idx
      authors.forEach(a => {
        all.push({ id: a, label: a, x: 200 + Math.random() * 500, y: 100 + Math.random() * 500, vx: 0, vy: 0, color, group: era })
        idx++
      })
      for (let i = start; i < idx; i++)
        for (let j = i + 1; j < idx; j++) lnks.push({ s: i, t: j })
    })
    nodesRef.current = all
    linksRef.current = lnks
    allGroups.current = groups
    setReady(true)
  }, [])

  // Physics loop
  useEffect(() => {
    if (!ready) return
    const CX = 450, CY = 350
    let frame = 0
    let running = true

    const tick = () => {
      if (!running) return
      frame++
      const ns = nodesRef.current
      const ls = linksRef.current
      const rep = 12000, att = 0.003, damp = 0.85

      for (let i = 0; i < ns.length; i++) {
        const n = ns[i]
        n.vx += (CX - n.x) * 0.002
        n.vy += (CY - n.y) * 0.002

        for (let j = i + 1; j < ns.length; j++) {
          const dx = ns[j].x - n.x, dy = ns[j].y - n.y
          const d = Math.max(Math.sqrt(dx * dx + dy * dy), 30)
          const f = rep / (d * d)
          n.vx -= (dx / d) * f; n.vy -= (dy / d) * f
          ns[j].vx += (dx / d) * f; ns[j].vy += (dy / d) * f
        }

        for (const l of ls) {
          if (l.s === i || l.t === i) {
            const o = l.s === i ? l.t : l.s
            const dx = ns[o].x - n.x, dy = ns[o].y - n.y
            const d = Math.sqrt(dx * dx + dy * dy)
            n.vx += dx * att; n.vy += dy * att
          }
        }

        n.vx *= damp; n.vy *= damp
        n.x += n.vx; n.y += n.vy
        n.x = Math.max(20, Math.min(880, n.x))
        n.y = Math.max(20, Math.min(680, n.y))
      }

      // Throttle re-renders to every 3 frames
      if (frame % 3 === 0) draw()
      animRef.current = requestAnimationFrame(tick)
    }

    const animRef = { current: requestAnimationFrame(tick) }
    return () => { running = false; cancelAnimationFrame(animRef.current) }
  }, [ready])

  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    if (canvas.width !== 900 * dpr) { canvas.width = 900 * dpr; canvas.height = 700 * dpr; ctx.scale(dpr, dpr) }

    ctx.clearRect(0, 0, 900, 700)
    const ns = nodesRef.current
    const filtered = eraFilter === 'all' ? ns : ns.filter(n => n.group === eraFilter)

    for (const l of linksRef.current) {
      const a = ns[l.s], b = ns[l.t]
      if (!a || !b || (eraFilter !== 'all' && (a.group !== eraFilter || b.group !== eraFilter))) continue
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
      ctx.strokeStyle = 'rgba(180,140,100,0.08)'; ctx.lineWidth = 0.5; ctx.stroke()
    }

    for (const n of filtered) {
      const hl = selected && (selected.id === n.id || selected.group === n.group)
      const r = selected?.id === n.id ? 10 : hovered?.id === n.id ? 8 : 5
      ctx.beginPath(); ctx.arc(n.x, n.y, r + 3, 0, Math.PI * 2)
      ctx.fillStyle = hl ? 'rgba(217,119,6,0.15)' : 'transparent'; ctx.fill()
      ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
      ctx.fillStyle = n.color; ctx.globalAlpha = hl ? 1 : 0.6; ctx.fill(); ctx.globalAlpha = 1

      if (hovered?.id === n.id || selected?.id === n.id) {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
        ctx.fillStyle = isDark ? '#e5e5e5' : '#222'
        ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center'
        ctx.fillText(n.label, n.x, n.y - r - 8)
      }
    }
  }

  const handleMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const mx = e.clientX - rect.left, my = e.clientY - rect.top
    const ns = nodesRef.current
    const found = ns.find(n => Math.abs(n.x - mx) < 10 && Math.abs(n.y - my) < 10 && (eraFilter === 'all' || n.group === eraFilter))
    setHovered(found || null)
    canvasRef.current!.style.cursor = found ? 'pointer' : 'default'
  }, [eraFilter])

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Граф литературы</h1>
      <p className="text-muted-foreground mb-6">Навигация по авторам, эпохам и связям</p>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => { setEraFilter('all'); setSelected(null) }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${eraFilter === 'all' ? 'bg-amber-accent text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-secondary'}`}>Все</button>
        {allGroups.current.map(era => (
          <button key={era} onClick={() => { setEraFilter(era); setSelected(null) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${eraFilter === era ? 'bg-amber-accent text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-secondary'}`}>{era}</button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4 overflow-hidden">
        <canvas ref={canvasRef} width={900} height={700} className="w-full h-[500px] md:h-[700px]"
          onMouseMove={handleMove} onMouseLeave={() => setHovered(null)}
          onClick={() => { if (hovered) setSelected(selected?.id === hovered.id ? null : hovered) }} />
      </div>

      {selected && (
        <div className="mt-6 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-4 h-4 rounded-full" style={{ background: selected.color }} />
            <h2 className="text-xl font-bold text-foreground">{selected.label}</h2>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{selected.group}</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {ERAS[selected.group]?.filter(a => a !== selected.label).slice(0, 10).map(a => (
              <button key={a} onClick={() => {
                const found = nodesRef.current.find(n => n.label === a)
                if (found) setSelected(found)
              }} className="px-3 py-1 bg-muted hover:bg-secondary rounded-lg text-xs text-foreground transition">{a}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
