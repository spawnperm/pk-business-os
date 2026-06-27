"use client"
import { useState } from "react"

export default function WikiPage() {
  const [pages, setPages] = useState<string[]>([])
  const [source, setSource] = useState("")
  const [sourceContent, setSourceContent] = useState("")

  const loadPages = async () => {
    const res = await fetch("/api/ai/wiki/pages", { headers: { "X-Tenant": "lit_house" } })
    if (res.ok) setPages(await res.json())
  }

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
      <h1 className="text-2xl font-bold mb-6">Wiki</h1>

      <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 mb-6">
        <h2 className="font-bold text-lg mb-4">Add Source</h2>
        <div className="space-y-3">
          <input className="w-full p-3 border border-stone-200 rounded-lg text-sm" value={source} onChange={e => setSource(e.target.value)} placeholder="Source name (e.g. article.txt)" />
          <textarea className="w-full p-3 border border-stone-200 rounded-lg text-sm min-h-[120px]" value={sourceContent} onChange={e => setSourceContent(e.target.value)} placeholder="Paste source content here..." />
          <button onClick={handleIngest} className="px-6 py-3 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition">Ingest</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Wiki Pages</h2>
          <button onClick={loadPages} className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg text-sm font-medium hover:bg-stone-200 transition">Refresh</button>
        </div>
        {pages.length === 0 ? (
          <p className="text-stone-400 text-sm">No wiki pages yet. Add a source above.</p>
        ) : (
          <ul className="space-y-2">
            {pages.map(p => <li key={p} className="text-sm text-amber-800 hover:text-amber-900 cursor-pointer">{p}</li>)}
          </ul>
        )}
      </div>
    </div>
  )
}
