'use client'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'

function SearchContent() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const [input, setInput] = useState(query)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) {
      window.location.href = '/club?search=' + encodeURIComponent(input.trim())
    }
  }

  return (
    <>
      <form onSubmit={handleSearch} className="relative mb-8">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5z"/>
        </svg>
        <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Введите название книги или автора..." autoFocus
          className="w-full py-4 pl-12 pr-4 rounded-xl border border-input bg-background text-foreground text-sm outline-none focus:ring-2 focus:ring-amber-accent/20" />
      </form>

      {query && (
        <div className="text-center py-8">
          <p className="text-muted-foreground mb-4">Результаты поиска по запросу «{query}»</p>
          <a href={'/club?search=' + encodeURIComponent(query)}
            className="px-6 py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition inline-block">
            Открыть результаты на книжной полке →
          </a>
        </div>
      )}

      {!query && (
        <div className="text-center py-12 text-muted-foreground">
          <p>Начните вводить название книги или автора</p>
        </div>
      )}
    </>
  )
}

export default function SearchPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-foreground mb-6">Поиск</h1>
      <Suspense fallback={<div className="text-center py-12 text-muted-foreground"><p>Загрузка...</p></div>}>
        <SearchContent />
      </Suspense>
    </div>
  )
}
