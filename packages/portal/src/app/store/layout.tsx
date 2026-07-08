import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Магазин',
  description: 'Сувениры, книги и подарки в магазине Литературного музея Пермского края.',
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
