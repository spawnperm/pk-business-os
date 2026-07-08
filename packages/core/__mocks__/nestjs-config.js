class MockConfigService {
  get(key, defaultValue) {
    const env = {
      JWT_SECRET: 'test-secret',
      JWT_EXPIRES_IN: '7d',
      ADMIN_EMAIL: 'admin@lit.ru',
      ADMIN_PASSWORD: 'admin',
    };
    return env[key] ?? defaultValue;
  }
}

module.exports = {
  ConfigService: MockConfigService,
  ConfigModule: {
    forRoot: jest.fn(() => ({ module: class {}, providers: [], exports: [] })),
  },
};
