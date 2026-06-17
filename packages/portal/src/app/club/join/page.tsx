"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function JoinPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [result, setResult] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch("/api/lit_house/members", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Tenant": "lit_house" },
      body: JSON.stringify({ name, email }),
    })
    if (res.ok) {
      const data = await res.json()
      setResult(`Добро пожаловать, ${data.attributes.name}!`)
    } else {
      setResult("Ошибка при регистрации. Попробуйте позже.")
    }
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Вступить в клуб</CardTitle>
          <CardDescription>Заполните форму, чтобы стать частью литературного сообщества</CardDescription>
        </CardHeader>
        <CardContent>
          {result ? (
            <p className="text-green-600 font-medium">{result}</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Имя</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full p-3 border border-input rounded-md bg-background"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full p-3 border border-input rounded-md bg-background"
                />
              </div>
              <Button type="submit" className="w-full bg-amber-800 hover:bg-amber-900">
                Вступить
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
