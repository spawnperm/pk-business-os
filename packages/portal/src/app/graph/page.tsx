'use client'
import { useState, useEffect, useRef, useCallback } from 'react'

interface GraphNode {
  id: string
  label: string
  x: number
  y: number
  vx: number
  vy: number
  color: string
  group: string
  works: string[]
}

interface GraphLink {
  source: number
  target: number
}

const ERAS: Record<string, string[]> = {
  'Золотой век': ['А.С. Пушкин', 'М.Ю. Лермонтов', 'Н.В. Гоголь', 'И.С. Тургенев', 'Ф.М. Достоевский', 'Л.Н. Толстой', 'А.П. Чехов', 'Н.А. Некрасов', 'И.А. Гончаров', 'А.Н. Островский', 'М.Е. Салтыков-Щедрин', 'Н.С. Лесков'],
  'Серебряный век': ['А.А. Блок', 'А.А. Ахматова', 'М.И. Цветаева', 'В.В. Маяковский', 'С.А. Есенин', 'Б.Л. Пастернак', 'О.Э. Мандельштам', 'И.А. Бунин', 'А.И. Куприн'],
  'Советская литература': ['М.А. Булгаков', 'М.А. Шолохов', 'А.И. Солженицын', 'В.П. Астафьев', 'В.Г. Распутин', 'А.Т. Твардовский', 'Б.А. Ахмадулина'],
  'Зарубежная классика': ['Гомер', 'Данте Алигьери', 'У. Шекспир', 'И.В. Гёте', 'Ч. Диккенс', 'В. Гюго', 'О. де Бальзак', 'Э. Золя', 'М. де Сервантес'],
  'Зарубежная проза': ['Ф. Кафка', 'Дж. Оруэлл', 'О. Хаксли', 'Г. Гессе', 'М. Пруст', 'Э.М. Ремарк', 'У. Фолкнер', 'Э. Хемингуэй', 'Г.Г. Маркес', 'Х.Л. Борхес', 'М. де Унамуно'],
  'Русская поэзия': ['Ф.И. Тютчев', 'А.А. Фет'],
  'Американская': ['Г.Д. Торо', 'М. Твен', 'Ф.С. Фицджеральд', 'Дж.Д. Сэлинджер', 'К. Воннегут'],
  'Скандинавская': ['Г.Х. Андерсен', 'Г. Ибсен', 'С. Лагерлёф'],
  'Французская': ['Г. Флобер', 'Стендаль', 'А. Дюма', 'Ж. Верн'],
  'Немецкая': ['Б. Брехт', 'Т. Манн', 'Э.Т.А. Гофман'],
  'Итальянская': ['Дж. Боккаччо', 'И. Кальвино', 'У. Эко'],
  'Испанская': ['Лопе де Вега'],
  'Японская': ['Мурасаки Сикибу', 'Ю. Мисима', 'Х. Мураками'],
  'Древняя': ['Платон', 'Аристотель', 'Вергилий', 'Овидий', 'Плутарх'],
}

const ERA_COLORS = [
  '#e11d48', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16',
  '#06b6d4', '#d946ef', '#22c55e', '#eab308', '#a855f7', '#0ea5e9',
]

export default function GraphPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [nodes, setNodes] = useState<GraphNode[]>([])
  const [links, setLinks] = useState<GraphLink[]>([])
  const [hovered, setHovered] = useState<GraphNode | null>(null)
  const [selected, setSelected] = useState<GraphNode | null>(null)
  const animRef = useRef<number>(0)
  const [eraFilter, setEraFilter] = useState<string>('all')

  useEffect(() => {
    const allNodes: GraphNode[] = []
    const allLinks: GraphLink[] = []
    let idx = 0
    let eraIdx = 0

    for (const [era, authors] of Object.entries(ERAS)) {
      const color = ERA_COLORS[eraIdx % ERA_COLORS.length]
      const startIdx = idx
      for (const author of authors) {
        allNodes.push({
          id: author,
          label: author,
          x: Math.random() * 800 + 50,
          y: Math.random() * 600 + 50,
          vx: 0, vy: 0,
          color,
          group: era,
          works: [],
        })
        idx++
      }
      // Connect all authors in same era
      for (let i = startIdx; i < idx; i++) {
        for (let j = i + 1; j < idx; j++) {
          allLinks.push({ source: i, target: j })
        }
      }
      eraIdx++
    }

    setNodes(allNodes)
    setLinks(allLinks)
  }, [])

  // Force simulation
  useEffect(() => {
    if (nodes.length === 0) return
    const CENTER_X = 450, CENTER_Y = 350
    let running = true

    const simulate = () => {
      if (!running) return
      const newNodes = nodes.map(n => ({ ...n }))
      const repulsion = 8000
      const attraction = 0.005
      const damping = 0.85

      for (let i = 0; i < newNodes.length; i++) {
        // Center gravity
        newNodes[i].vx += (CENTER_X - newNodes[i].x) * 0.003
        newNodes[i].vy += (CENTER_Y - newNodes[i].y) * 0.003

        // Repulsion
        for (let j = i + 1; j < newNodes.length; j++) {
          const dx = newNodes[j].x - newNodes[i].x
          const dy = newNodes[j].y - newNodes[i].y
          const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 30)
          const force = repulsion / (dist * dist)
          newNodes[i].vx -= (dx / dist) * force
          newNodes[i].vy -= (dy / dist) * force
          newNodes[j].vx += (dx / dist) * force
          newNodes[j].vy += (dy / dist) * force
        }

        // Attraction along links
        for (const link of links) {
          if (link.source === i || link.target === i) {
            const other = link.source === i ? link.target : link.source
            const dx = newNodes[other].x - newNodes[i].x
            const dy = newNodes[other].y - newNodes[i].y
            const dist = Math.sqrt(dx * dx + dy * dy)
            newNodes[i].vx += dx * attraction
            newNodes[i].vy += dy * attraction
          }
        }

        newNodes[i].vx *= damping
        newNodes[i].vy *= damping
        newNodes[i].x += newNodes[i].vx
        newNodes[i].y += newNodes[i].vy
        newNodes[i].x = Math.max(20, Math.min(880, newNodes[i].x))
        newNodes[i].y = Math.max(20, Math.min(680, newNodes[i].y))
      }

      setNodes(newNodes)
      animRef.current = requestAnimationFrame(simulate)
    }

    animRef.current = requestAnimationFrame(simulate)
    return () => { running = false; cancelAnimationFrame(animRef.current) }
  }, [nodes.length > 0 ? 'ready' : ''])

  // Draw
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || nodes.length === 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = 900 * dpr
    canvas.height = 700 * dpr
    ctx.scale(dpr, dpr)

    ctx.clearRect(0, 0, 900, 700)

    const filtered = eraFilter === 'all' ? nodes : nodes.filter(n => n.group === eraFilter)

    // Draw links
    for (const link of links) {
      const a = nodes[link.source]
      const b = nodes[link.target]
      if (!a || !b) continue
      if (eraFilter !== 'all' && (a.group !== eraFilter || b.group !== eraFilter)) continue
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.strokeStyle = 'rgba(180, 140, 100, 0.08)'
      ctx.lineWidth = 0.5
      ctx.stroke()
    }

    // Draw nodes
    for (const node of filtered) {
      const radius = selected?.id === node.id ? 10 : hovered?.id === node.id ? 8 : 5
      const isSelected = selected?.id === node.id || selected?.group === node.group

      ctx.beginPath()
      ctx.arc(node.x, node.y, radius + 3, 0, Math.PI * 2)
      ctx.fillStyle = isSelected ? 'rgba(217, 119, 6, 0.15)' : 'transparent'
      ctx.fill()

      ctx.beginPath()
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2)
      ctx.fillStyle = node.color
      ctx.globalAlpha = isSelected ? 1 : 0.6
      ctx.fill()
      ctx.globalAlpha = 1

      if (isSelected) {
        ctx.beginPath()
        ctx.arc(node.x, node.y, radius - 1, 0, Math.PI * 2)
        ctx.fillStyle = '#fff'
        ctx.globalAlpha = 0.3
        ctx.fill()
        ctx.globalAlpha = 1
      }

      if (hovered?.id === node.id || selected?.id === node.id) {
        ctx.fillStyle = '#fff'
        ctx.font = '11px Inter, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(node.label, node.x, node.y - radius - 8)
      }
    }
  }, [nodes, hovered, selected, eraFilter])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    const found = nodes.find(n => Math.abs(n.x - mx) < 10 && Math.abs(n.y - my) < 10 && (eraFilter === 'all' || n.group === eraFilter))
    setHovered(found || null)
    canvasRef.current!.style.cursor = found ? 'pointer' : 'default'
  }, [nodes, eraFilter])

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Граф литературы</h1>
      <p className="text-muted-foreground mb-6">Навигация по авторам, эпохам и связям</p>

      {/* Eras filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => { setEraFilter('all'); setSelected(null) }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${eraFilter === 'all' ? 'bg-amber-accent text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-secondary'}`}>
          Все
        </button>
        {Object.keys(ERAS).map(era => (
          <button key={era} onClick={() => { setEraFilter(era); setSelected(null) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${eraFilter === era ? 'bg-amber-accent text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-secondary'}`}>
            {era}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4 overflow-hidden">
        <canvas ref={canvasRef} width={900} height={700} className="w-full h-[500px] md:h-[700px]"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHovered(null)}
          onClick={() => { if (hovered) setSelected(selected?.id === hovered.id ? null : hovered) }} />
      </div>

      {/* Selected author info */}
      {selected && (
        <div className="mt-6 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-4 h-4 rounded-full" style={{ background: selected.color }} />
            <h2 className="text-xl font-bold text-foreground">{selected.label}</h2>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{selected.group}</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {ERAS[selected.group]?.filter(a => a !== selected.label).slice(0, 8).map(a => (
              <button key={a} onClick={() => {
                const found = nodes.find(n => n.label === a)
                if (found) setSelected(found)
              }} className="px-3 py-1 bg-muted hover:bg-secondary rounded-lg text-xs text-foreground transition">
                {a}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
