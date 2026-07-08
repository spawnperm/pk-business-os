module.exports = {
  Strategy: class MockStrategy {
    constructor() {}
  },
  ExtractJwt: {
    fromAuthHeaderAsBearerToken: jest.fn(),
  },
};
