'use client'
import { useState, useEffect } from 'react'

export default function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState('')
  const [member, setMember] = useState<any>(null)

  useEffect(() => {
    params.then((p: any) => {
      setId(p.id)
      fetch('/api/objects/' + p.id).then(r => r.json()).then(setMember).catch(() => {})
    })
  }, [])

  return <div className="container mx-auto px-4 py-16"><h1 className="text-3xl font-bold mb-4">Профиль</h1><p className="text-muted-foreground">{id ? 'Загрузка...' : 'Пользователь не найден'}</p></div>
}
