"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function WikiPage() {
  const [pages, setPages] = useState<string[]>([])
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
          <CardTitle>Add Source</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <input
            className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20"
            value={source}
            onChange={e => setSource(e.target.value)}
            placeholder="Source name (e.g. article.txt)"
          />
          <textarea
            className="w-full p-3 border border-input rounded-lg text-sm bg-background text-foreground outline-none focus:ring-2 focus:ring-amber-accent/20 min-h-[120px]"
            value={sourceContent}
            onChange={e => setSourceContent(e.target.value)}
            placeholder="Paste source content here..."
          />
          <Button onClick={handleIngest}>Ingest</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Wiki Pages</CardTitle>
            <Button variant="secondary" onClick={loadPages}>Refresh</Button>
          </div>
        </CardHeader>
        <CardContent>
          {pages.length === 0 ? (
            <p className="text-muted-foreground text-sm">No wiki pages yet. Add a source above.</p>
          ) : (
            <ul className="space-y-2">
              {pages.map(p => (
                <li key={p} className="text-sm text-amber-accent hover:text-amber-accent-hover cursor-pointer">
                  {p}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
