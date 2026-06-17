export default function TiersPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold mb-8 text-amber-900">Тарифы и привилегии</h1>
      <div className="space-y-6 max-w-2xl">
        <div className="p-6 bg-white border rounded-lg">
          <h2 className="text-xl font-bold">Друг (300₽/мес)</h2>
          <ul className="mt-3 space-y-2 text-stone-600">
            <li>✓ Скидка 5% в книжном магазине</li>
            <li>✓ Скидка 5% в кафе музея</li>
            <li>✓ Электронная карта члена клуба</li>
            <li>✓ Приглашение на открытие выставок</li>
          </ul>
        </div>
        <div className="p-6 bg-white border-2 border-amber-500 rounded-lg">
          <h2 className="text-xl font-bold">VIP (1000₽/мес)</h2>
          <ul className="mt-3 space-y-2 text-stone-600">
            <li>✓ Все привилегии уровня «Друг»</li>
            <li>✓ Ранний доступ к билетам на события</li>
            <li>✓ Закрытые встречи с писателями</li>
            <li>✓ Приоритетный вход на мероприятия</li>
          </ul>
        </div>
        <div className="p-6 bg-white border rounded-lg">
          <h2 className="text-xl font-bold">Patron (3000₽/мес)</h2>
          <ul className="mt-3 space-y-2 text-stone-600">
            <li>✓ Все привилегии уровня VIP</li>
            <li>✓ Персональная экскурсия с куратором</li>
            <li>✓ Подарочный набор книг каждый месяц</li>
            <li>✓ Имя на стене почёта музея</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
