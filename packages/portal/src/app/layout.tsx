import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'Литературный дом — Литературный музей Пермского края',
  description: 'Портал литературного музея Пермского края',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
        <header className="border-b border-stone-200 bg-white fixed top-0 left-0 right-0 z-40 h-16">
          <div className="flex items-center justify-between h-16 px-4" style={{marginLeft: '3rem'}}>
            <a href="/" className="text-2xl font-bold text-amber-900">
              Литературный дом
            </a>
            <a href="/register" className="px-4 py-1.5 bg-amber-800 text-white rounded-lg text-sm hover:bg-amber-900 transition">
              Регистрация
            </a>
          </div>
        </header>
        <Sidebar />
        <main className="flex-1 pt-16" style={{marginLeft: '3rem'}}>
          {children}
        </main>
      </body>
    </html>
  );
}
