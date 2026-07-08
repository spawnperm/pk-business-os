"use client"
import { useState } from "react"
import { createMetadata } from '@/lib/metadata';

export const metadata = createMetadata({
  title: 'События',
  description: 'Календарь событий Литературного дома — лекции, мастер-классы, концерты и встречи.',
});

const EVENTS = [
  { date: "15 июл", title: "Поэтический вечер «Серебряный век»", desc: "Чтение стихов Блока, Ахматовой, Цветаевой в исполнении актёров пермских театров", time: "19:00", price: "300 ₽" },
  { date: "22 июл", title: "Мастер-класс «Как написать рассказ»", desc: "Практикум по созданию короткой прозы с писателем Еленой Малышевой", time: "14:00", price: "Бесплатно" },
  { date: "5 авг", title: "Лекция «Литературная Пермь XIX века»", desc: "История развития литературы в Пермском крае от Д.Н. Мамина-Сибиряка до наших дней", time: "18:30", price: "200 ₽" },
  { date: "20 авг", title: "Книжный клуб «Мастер и Маргарита»", desc: "Обсуждение романа М.А. Булгакова. Модератор — филолог, доцент ПГНИУ", time: "17:00", price: "Бесплатно" },
  { date: "12 сен", title: "Встреча с современным поэтом", desc: "Творческий вечер лауреата премии «Дебют» Ирины Глущенко", time: "19:00", price: "250 ₽" },
  { date: "28 сен", title: "Квест «Тайны библиотеки»", desc: "Интерактивная игра по мотивам произведений русской классики", time: "15:00", price: "500 ₽" },
]

export default function EventsPage() {
  const [filter, setFilter] = useState("all")

  const filtered = filter === "all" ? EVENTS : EVENTS.filter(e => e.price === "Бесплатно")

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">События</h1>
      <p className="text-muted-foreground mb-6">Лекции, мастер-классы, квесты, поэтические вечера</p>

      <div className="flex gap-2 mb-6">
        {["all", "free"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filter === f ? "bg-amber-accent text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-secondary"}`}>
            {f === "all" ? "Все" : "Бесплатные"}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((e, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-4">
                <div className="text-center min-w-[60px]">
                  <div className="text-sm font-bold text-amber-accent">{e.date.split(" ")[0]}</div>
                  <div className="text-xs text-muted-foreground">{e.date.split(" ")[1]}</div>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{e.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{e.desc}</p>
                  <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                    <span>🕐 {e.time}</span>
                    <span>💰 {e.price}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
