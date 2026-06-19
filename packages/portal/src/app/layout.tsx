import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Литературный дом — Литературный музей Пермского края',
  description: 'Портал литературного музея Пермского края',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
        <header className="border-b border-stone-200 bg-white">
          <div className="container mx-auto flex items-center justify-between h-16 px-4">
            <a href="/" className="text-2xl font-bold text-amber-900">
              Литературный дом
            </a>
            <nav className="flex gap-6 text-sm uppercase tracking-wide">
              <a href="/club" className="hover:text-amber-700">Книжная полка</a>
              <a href="/events" className="hover:text-amber-700">События</a>
              <a href="/store" className="hover:text-amber-700">Магазин</a>
              <a href="/admin" className="hover:text-amber-700">Админ</a>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-stone-200 bg-white py-8 mt-16">
          <div className="container mx-auto px-4 text-center text-sm text-stone-500">
            <p>© 2026 Литературный дом — Литературный музей Пермского края</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
