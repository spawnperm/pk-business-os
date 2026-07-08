const mockJwtService = {
  sign: jest.fn().mockReturnValue('mock-token'),
  verify: jest.fn().mockReturnValue({ sub: 'admin-001', email: 'admin@lit.ru' }),
};

module.exports = {
  JwtService: jest.fn(() => mockJwtService),
  JwtModule: {
    register: jest.fn(() => ({ module: class {}, providers: [] })),
    registerAsync: jest.fn(() => ({ module: class {}, providers: [] })),
  },
};
