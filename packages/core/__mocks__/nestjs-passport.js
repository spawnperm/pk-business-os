class MockAuthGuard {
  constructor() {}
  canActivate() { return true; }
}

module.exports = {
  AuthGuard: jest.fn(() => MockAuthGuard),
  PassportModule: {
    register: jest.fn(() => ({ module: class {} })),
  },
};
