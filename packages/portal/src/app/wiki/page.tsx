"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function WikiPage() {
  const [pages, setPages] = useState<string[]>([])
  const [selectedPage, setSelectedPage] = useState<string | null>(null)
  const [pageContent, setPageContent] = useState("")
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState("")
  const [source, setSource] = useState("")
  const [sourceContent, setSourceContent] = useState("")

  const loadPages = async () => {
    const res = await fetch("/api/ai/wiki/pages", { headers: { "X-Tenant": "lit_house" } })
    if (res.ok) setPages(await res.json())
  }

  useEffect(() => { loadPages() }, [])

  const handleIngest = async () => {
    await fetch("/api/ai/wiki/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Tenant": "lit_house" },
      body: JSON.stringify({ sourcePath: source, content: sourceContent }),
    })
    setSource("")
    setSourceContent("")
    loadPages()
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold text-foreground mb-6">Wiki</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Добавить источник</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <input className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20"
            value={source} onChange={e => setSource(e.target.value)} placeholder="Название источника (article.txt)" />
          <textarea className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20 min-h-[120px]"
            value={sourceContent} onChange={e => setSourceContent(e.target.value)} placeholder="Вставьте содержимое..." />
          <Button onClick={handleIngest}>Загрузить</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Страницы</CardTitle>
              <Button variant="secondary" size="sm" onClick={loadPages}>Обновить</Button>
            </div>
          </CardHeader>
          <CardContent>
            {pages.length === 0 ? (
              <p className="text-muted-foreground text-sm">Нет страниц. Добавьте источник.</p>
            ) : (
              <ul className="space-y-1">
                {pages.map(p => (
                  <li key={p}>
                    <button onClick={() => { setSelectedPage(p); setEditing(false) }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${selectedPage === p ? 'bg-amber-accent/10 text-amber-accent font-medium' : 'text-foreground hover:bg-muted'}`}>
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{selectedPage || 'Просмотр'}</CardTitle>
              {selectedPage && (
                <Button variant="secondary" size="sm" onClick={() => {
                  if (editing) {
                    setEditing(false)
                    setPageContent(editContent)
                  } else {
                    setEditContent(pageContent)
                    setEditing(true)
                  }
                }}>
                  {editing ? 'Сохранить' : '✏️ Редактировать'}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {!selectedPage && <p className="text-muted-foreground text-sm">Выберите страницу слева</p>}
            {selectedPage && !editing && (
              <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{pageContent}</div>
            )}
            {selectedPage && editing && (
              <textarea className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20 min-h-[300px] font-mono"
                value={editContent} onChange={e => setEditContent(e.target.value)} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
