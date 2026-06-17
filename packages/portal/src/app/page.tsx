import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const sections = [
  { href: "/club", title: "Клуб друзей", desc: "Привилегии, скидки, закрытые мероприятия для ценителей литературы" },
  { href: "/events", title: "События", desc: "Лекции, мастер-классы, квесты, поэтические вечера и читки" },
  { href: "/store", title: "Книжный магазин", desc: "Книги местных авторов, сувениры, лимитированные издания" },
]

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <section className="text-center mb-20">
        <h1 className="text-5xl font-bold mb-4">Литературный дом</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Литературный музей Пермского края — пространство, где оживает слово
        </p>
      </section>
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {sections.map((s) => (
          <Link key={s.href} href={s.href}>
            <Card className="h-full transition-all hover:border-amber-500 hover:shadow-md">
              <CardHeader>
                <CardTitle className="text-2xl">{s.title}</CardTitle>
                <CardDescription className="text-base mt-2">{s.desc}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  )
}
