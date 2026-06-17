import Link from 'next/link';

export default function AdminPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold mb-8 text-amber-900">Панель управления</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl">
        <Link href="/admin/members" className="p-6 bg-white border rounded-lg hover:shadow-md transition">
          <h2 className="font-bold text-lg">Члены клуба</h2>
          <p className="text-sm text-stone-500 mt-1">Управление участниками</p>
        </Link>
        <Link href="/admin/inbox" className="p-6 bg-white border rounded-lg hover:shadow-md transition">
          <h2 className="font-bold text-lg">Инбокс агента</h2>
          <p className="text-sm text-stone-500 mt-1">Ожидающие предложения и решения</p>
        </Link>
        <Link href="/admin/plugins" className="p-6 bg-white border rounded-lg hover:shadow-md transition">
          <h2 className="font-bold text-lg">Плагины</h2>
          <p className="text-sm text-stone-500 mt-1">Управление модулями системы</p>
        </Link>
      </div>
    </div>
  );
}
