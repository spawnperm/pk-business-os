import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"

const TIERS = [
  { id: "friend", name: "Друг", price: 300, period: "месяц", desc: "Скидка 5% в магазине и кафе", popular: false },
  { id: "vip", name: "VIP", price: 1000, period: "месяц", desc: "Ранний доступ к событиям + закрытые встречи", popular: true },
  { id: "patron", name: "Patron", price: 3000, period: "месяц", desc: "Персональные экскурсии + подарки", popular: false },
]

export default function ClubPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-4 text-center">Клуб друзей музея</h1>
      <p className="text-center text-muted-foreground max-w-xl mx-auto mb-12">
        Станьте частью литературного сообщества. Поддержите музей и получите уникальные привилегии.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        {TIERS.map((tier) => (
          <Card key={tier.id} className={`flex flex-col ${tier.popular ? "border-2 border-amber-500" : ""}`}>
            <CardHeader>
              {tier.popular && (
                <span className="text-xs uppercase tracking-wider text-amber-600 font-semibold">Популярный</span>
              )}
              <CardTitle className="text-2xl">{tier.name}</CardTitle>
              <CardDescription className="text-4xl font-bold text-foreground mt-2">
                {tier.price}
                <span className="text-base font-normal text-muted-foreground"> ₽/{tier.period}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p>{tier.desc}</p>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full bg-amber-800 hover:bg-amber-900">
                <Link href="/club/join">Вступить</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
