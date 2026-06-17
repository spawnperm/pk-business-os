export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <section className="text-center mb-20">
        <h1 className="text-5xl font-bold mb-4 text-amber-900">Литературный дом</h1>
        <p className="text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed">
          Литературный музей Пермского края — пространство, где оживает слово
        </p>
      </section>
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        <a href="/club" className="group p-8 bg-white rounded-lg border border-stone-200 hover:border-amber-500 hover:shadow-lg transition-all">
          <h2 className="text-2xl font-bold mb-2 text-amber-900 group-hover:text-amber-700">Клуб друзей</h2>
          <p className="text-stone-600">Привилегии, скидки, закрытые мероприятия для ценителей литературы</p>
        </a>
        <a href="/events" className="group p-8 bg-white rounded-lg border border-stone-200 hover:border-amber-500 hover:shadow-lg transition-all">
          <h2 className="text-2xl font-bold mb-2 text-amber-900 group-hover:text-amber-700">События</h2>
          <p className="text-stone-600">Лекции, мастер-классы, квесты, поэтические вечера и читки</p>
        </a>
        <a href="/store" className="group p-8 bg-white rounded-lg border border-stone-200 hover:border-amber-500 hover:shadow-lg transition-all">
          <h2 className="text-2xl font-bold mb-2 text-amber-900 group-hover:text-amber-700">Книжный магазин</h2>
          <p className="text-stone-600">Книги местных авторов, сувениры, лимитированные издания</p>
        </a>
      </section>
    </div>
  );
}
