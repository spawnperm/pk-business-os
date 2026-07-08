import { createMetadata } from '@/lib/metadata';

export const metadata = createMetadata({
  title: 'Новости',
  description: 'Новости Литературного дома — анонсы событий, новые экспозиции, конкурсы и фестивали.',
});

const NEWS = [
  { date: "25 июн 2026", title: "Новая экспозиция «Дом писателя»", desc: "В музее открылась обновлённая экспозиция, посвящённая писателям Пермского края XX века. Представлены личные вещи, рукописи и фотографии из архивов." },
  { date: "18 июн 2026", title: "Портал Литературного дома обновлён", desc: "Запущена новая версия портала с AI-помощником, виртуальной книжной полкой и календарём событий." },
  { date: "10 июн 2026", title: "Победители конкурса «Проба пера»", desc: "Подведены итоги ежегодного конкурса молодых писателей Прикамья. Первое место занял Александр Крылов с рассказом «Тихий переулок»." },
  { date: "1 июн 2026", title: "Летний фестиваль «Книга под открытым небом»", desc: "31 мая — 2 июня на площади перед музеем прошёл книжный фестиваль с участием 20 издательств и 5000 посетителей." },
  { date: "20 мая 2026", title: "Новые поступления в фонды музея", desc: "Фонды музея пополнились архивом поэта Алексея Решетова, переданным его семьёй. Включает неопубликованные стихи и переписку." },
  { date: "5 мая 2026", title: "Акция «Ночь музеев — 2026»", desc: "Литературный дом присоединился к международной акции «Ночь музеев». Гостей ждали экскурсии при свечах и театрализованные чтения." },
]

export default function NewsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-foreground mb-2">Новости</h1>
      <p className="text-muted-foreground mb-8">Новости Литературного музея Пермского края</p>

      <div className="space-y-6">
        {NEWS.map((n, i) => (
          <article key={i} className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition">
            <time className="text-xs text-muted-foreground">{n.date}</time>
            <h2 className="font-semibold text-foreground mt-1">{n.title}</h2>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{n.desc}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
