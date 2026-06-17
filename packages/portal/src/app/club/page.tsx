import Link from 'next/link';

const TIERS = [
  { id: 'friend', name: 'Друг', price: 300, period: 'месяц', desc: 'Скидка 5% в магазине и кафе', popular: false },
  { id: 'vip', name: 'VIP', price: 1000, period: 'месяц', desc: 'Ранний доступ к событиям + закрытые встречи', popular: true },
  { id: 'patron', name: 'Patron', price: 3000, period: 'месяц', desc: 'Персональные экскурсии + подарки', popular: false },
];

export default function ClubPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-4 text-center text-amber-900">Клуб друзей музея</h1>
      <p className="text-center text-stone-600 max-w-xl mx-auto mb-12">
        Станьте частью литературного сообщества. Поддержите музей и получите уникальные привилегии.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        {TIERS.map((tier) => (
          <div key={tier.id} className={`p-8 rounded-lg bg-white border ${tier.popular ? 'border-2 border-amber-500 shadow-lg' : 'border-stone-200'}`}>
            {tier.popular && <span className="text-xs uppercase tracking-wider text-amber-600 font-semibold">Популярный</span>}
            <h2 className="text-2xl font-bold mt-2 text-amber-900">{tier.name}</h2>
            <p className="text-4xl font-bold my-4">{tier.price} <span className="text-base font-normal text-stone-500">₽/{tier.period}</span></p>
            <p className="text-stone-600 mb-6">{tier.desc}</p>
            <Link href="/club/join" className="block text-center py-3 px-4 bg-amber-800 text-white rounded-lg hover:bg-amber-900 transition">
              Вступить
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
