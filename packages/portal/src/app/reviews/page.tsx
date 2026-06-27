const REVIEWS = [
  { book: "Мастер и Маргарита", author: "М.А. Булгаков", user: "Анна К.", rating: 5, text: "Гениальный роман, который с каждым прочтением открывается по-новому. Сатира на советскую Москву, мистика, любовная линия — всё сплетено в единый, невероятный узор." },
  { book: "Преступление и наказание", author: "Ф.М. Достоевский", user: "Иван П.", rating: 5, text: "Достоевский — мастер психологизма. Раскольников настолько живой, что начинаешь сомневаться, а не твоя ли это история? Обязательно к прочтению." },
  { book: "Война и мир", author: "Л.Н. Толстой", user: "Елена М.", rating: 4, text: "Монументально. Да, местами затянуто, философские отступления можно пропускать. Но батальные сцены и судьбы героев стоят каждой страницы." },
  { book: "Маленький принц", author: "А. де Сент-Экзюпери", user: "Мария С.", rating: 5, text: "Казалось бы, детская сказка. Но сколько мудрости в этих коротких главах! «Мы в ответе за тех, кого приручили» — цитата на всю жизнь." },
  { book: "1984", author: "Дж. Оруэлл", user: "Павел Л.", rating: 4, text: "Пугающе актуально. Оруэлл написал это в 1948-м, а читается как будто про сегодня. Большой Брат следит за тобой..." },
  { book: "Сто лет одиночества", author: "Г. Гарсиа Маркес", user: "Ольга Д.", rating: 5, text: "Магический реализм во всей красе. Семья Буэндиа — это целая вселенная. Маркес создал мир, в который хочется возвращаться снова и снова." },
]

export default function ReviewsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Рецензии</h1>
      <p className="text-muted-foreground mb-8">Рецензии на книги от читателей</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REVIEWS.map((r, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-foreground">{r.book}</h3>
                <p className="text-xs text-muted-foreground">{r.author}</p>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, j) => (
                  <span key={j} className={`text-sm ${j < r.rating ? "text-amber-accent" : "text-muted"}`}>★</span>
                ))}
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">"{r.text}"</p>
            <p className="text-xs text-muted-foreground mt-3">— {r.user}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <button className="px-6 py-3 bg-amber-accent text-primary-foreground rounded-lg text-sm font-medium hover:bg-amber-accent-hover transition">
          Написать рецензию
        </button>
      </div>
    </div>
  )
}
