import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'События',
  description: 'Календарь событий Литературного дома — лекции, мастер-классы, концерты и встречи.',
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
