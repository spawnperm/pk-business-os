'use client'
import { useState } from 'react'

const FRIENDS = [
  { name: 'Мария Смирнова', books: 23, online: true },
  { name: 'Иван Петров', books: 15, online: false },
  { name: 'Анна Кузнецова', books: 42, online: true },
]

export default function FriendsPage() {
  const [friends] = useState(FRIENDS)

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Друзья</h1>
      <div className="space-y-3">
        {friends.map((f, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center text-amber-800 dark:text-amber-200 font-bold">
                {f.name[0]}
              </div>
              <div>
                <p className="font-medium">{f.name}</p>
                <p className="text-xs text-muted-foreground">{f.books} книг</p>
              </div>
            </div>
            <span className={`w-2 h-2 rounded-full ${f.online ? 'bg-green-500' : 'bg-stone-300'}`} />
          </div>
        ))}
      </div>
    </div>
  )
}
