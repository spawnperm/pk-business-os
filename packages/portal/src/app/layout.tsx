import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';
import { ThemeProvider } from '@/hooks/use-theme';
import HeaderClient from '@/components/HeaderClient';

export const metadata: Metadata = {
  title: 'Литературный дом — Литературный музей Пермского края',
  description: 'Портал литературного музея Пермского края',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <HeaderClient />
          <Sidebar />
          <main className="flex-1 pt-16" style={{marginLeft: '3rem'}}>
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
