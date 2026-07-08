import type { Metadata } from 'next';

const BASE_TITLE = 'Литературный дом — Литературный музей Пермского края';
const BASE_DESCRIPTION = 'Портал литературного музея Пермского края';

export function createMetadata(overrides: Partial<Metadata> & { title?: string; description?: string }): Metadata {
  return {
    title: overrides.title ? `${overrides.title} | ${BASE_TITLE}` : BASE_TITLE,
    description: overrides.description || BASE_DESCRIPTION,
    icons: { icon: '/favicon.svg' },
    openGraph: {
      title: overrides.title || BASE_TITLE,
      description: overrides.description || BASE_DESCRIPTION,
      type: 'website',
      locale: 'ru_RU',
    },
    ...overrides,
  };
}
