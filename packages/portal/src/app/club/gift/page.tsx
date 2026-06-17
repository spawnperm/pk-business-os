export default function GiftPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-lg">
      <h1 className="text-3xl font-bold mb-8 text-amber-900">Подарить членство</h1>
      <p className="text-stone-600 mb-8">Подарите близким билет в мир литературы.</p>
      <div className="bg-white p-8 border rounded-lg">
        <p className="text-lg font-semibold mb-4">Выберите тариф:</p>
        <div className="space-y-3">
          <label className="flex items-center p-3 border rounded cursor-pointer hover:bg-stone-50">
            <input type="radio" name="tier" className="mr-3" /> Друг — 300₽/мес
          </label>
          <label className="flex items-center p-3 border rounded cursor-pointer hover:bg-stone-50">
            <input type="radio" name="tier" className="mr-3" /> VIP — 1000₽/мес
          </label>
          <label className="flex items-center p-3 border rounded cursor-pointer hover:bg-stone-50">
            <input type="radio" name="tier" className="mr-3" /> Patron — 3000₽/мес
          </label>
        </div>
        <p className="text-sm text-stone-500 mt-6">Скоро: оплата через ЮKassa и СБП</p>
      </div>
    </div>
  );
}
