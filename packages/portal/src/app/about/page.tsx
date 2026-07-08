import { createMetadata } from '@/lib/metadata';

export const metadata = createMetadata({
  title: 'О музее',
  description: 'Литературный музей Пермского края — пространство, где оживает слово. История, коллекции и деятельность музея.',
});

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-foreground mb-4">О музее</h1>

      <div className="prose prose-stone max-w-none text-muted-foreground space-y-4">
        <p className="leading-relaxed">
          Литературный музей Пермского края — пространство, где оживает слово. Мы собираем, храним и популяризируем литературное наследие Прикамья.
        </p>
        <p className="leading-relaxed">
          Музей был основан в 1995 году. В его фондах — более 15 000 единиц хранения: рукописи, письма, фотографии, личные вещи писателей и поэтов, связанных с Пермским краем.
        </p>
        <p className="leading-relaxed">
          Среди экспонатов — документы Д.Н. Мамина-Сибиряка, В.П. Астафьева, А.Л. Решетова, Б.Л. Пастернака (пермский период) и многих других.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-1">📍 Адрес</h3>
          <p className="text-sm text-muted-foreground">г. Пермь, ул. Сибирская, 24</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-1">🕐 Часы работы</h3>
          <p className="text-sm text-muted-foreground">Вт–Вс: 10:00–19:00<br />Пн: выходной</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-1">📞 Контакты</h3>
          <p className="text-sm text-muted-foreground">+7 (342) 212-34-56<br />museum@litdom.ru</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-1">🎫 Вход</h3>
          <p className="text-sm text-muted-foreground">Взрослый: 200 ₽<br />Льготный: 100 ₽</p>
        </div>
      </div>
    </div>
  )
}
