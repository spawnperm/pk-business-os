import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Библиотекарь',
  description: 'AI-помощник по русской литературе. Спросите о книгах, авторах и произведениях.',
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
