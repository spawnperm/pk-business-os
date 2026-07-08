"use client"
import { useState } from "react"
import { createMetadata } from '@/lib/metadata';

export const metadata = createMetadata({
  title: 'Магазин',
  description: 'Сувениры, книги и подарки в магазине Литературного музея Пермского края.',
});

const PRODUCTS = [
  { id: 1, name: "Книга «Пермь литературная»", price: "850 ₽", desc: "Сборник очерков о писателях и поэтах Пермского края", badge: "Хит" },
  { id: 2, name: "Набор открыток «Писатели Прикамья»", price: "350 ₽", desc: "12 открыток с портретами и цитатами пермских авторов", badge: "" },
  { id: 3, name: "Блокнот «Литературный»", price: "250 ₽", desc: "Твёрдая обложка, 120 листов, тиснение золотом", badge: "" },
  { id: 4, name: "Магнит «Дом с буквами»", price: "150 ₽", desc: "Сувенирный магнит с изображением Литературного музея", badge: "" },
  { id: 5, name: "Календарь «Литературные даты 2026»", price: "450 ₽", desc: "Настенный календарь с памятными датами русской литературы", badge: "Лимитировка" },
  { id: 6, name: "Кружка «Читай всегда»", price: "300 ₽", desc: "Керамическая кружка 350 мл с принтом", badge: "" },
]

export default function StorePage() {
  const [cart, setCart] = useState<number[]>([])

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Магазин</h1>
          <p className="text-muted-foreground">Книги, сувениры, лимитированные издания</p>
        </div>
        <div className="text-sm text-muted-foreground bg-muted px-4 py-2 rounded-lg">
          Корзина: {cart.length} шт.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PRODUCTS.map(p => (
          <div key={p.id} className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition flex flex-col">
            <div className="flex items-start justify-between mb-3">
              <div className="w-12 h-12 rounded-lg bg-amber-subtle flex items-center justify-center text-lg">📖</div>
              {p.badge && <span className="text-xs font-medium bg-amber-accent text-primary-foreground px-2 py-0.5 rounded-full">{p.badge}</span>}
            </div>
            <h3 className="font-semibold text-foreground">{p.name}</h3>
            <p className="text-sm text-muted-foreground mt-1 flex-1">{p.desc}</p>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
              <span className="font-bold text-amber-accent">{p.price}</span>
              <button onClick={() => setCart(c => [...c, p.id])}
                className="px-4 py-1.5 bg-amber-accent text-primary-foreground rounded-lg text-xs font-medium hover:bg-amber-accent-hover transition">
                В корзину
              </button>
            </div>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <div className="mt-8 bg-card border border-border rounded-xl p-5">
          <h2 className="font-bold text-foreground mb-3">Корзина ({cart.length})</h2>
          <button onClick={() => setCart([])}
            className="px-6 py-2 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition">
            Очистить корзину
          </button>
        </div>
      )}
    </div>
  )
}
