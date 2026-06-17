export const routes = [
  {
    path: 'members',
    handlers: {
      join: { method: 'POST', path: '/' },
      list: { method: 'GET', path: '/' },
      get: { method: 'GET', path: '/:id' },
      upgradeTier: { method: 'PATCH', path: '/:id/tier' },
    },
  },
];
