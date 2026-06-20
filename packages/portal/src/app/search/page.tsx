export default function SearchPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Поиск по книжной полке</h1>
      <div className="relative mb-8">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5z"/></svg>
        <input type="text" placeholder="Введите название книги или автора..." readOnly className="w-full py-4 pl-12 pr-4 rounded-xl border border-stone-200 bg-white text-sm outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400"/>
      </div>
      <div className="text-center py-12 text-stone-400">
        <p>Воспользуйтесь поиском на странице</p>
        <a href="/club" className="text-amber-700 hover:underline mt-2 inline-block">Книжная полка →</a>
      </div>
    </div>
  )
}
