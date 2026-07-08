import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Книжная полка | Литературный дом — Литературный музей Пермского края',
  description: 'Виртуальная книжная полка с произведениями русских и зарубежных классиков.',
};

export default function ClubLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
