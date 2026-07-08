module.exports = {
  hashSync: jest.fn().mockReturnValue('$2b$10$mockhash'),
  hash: jest.fn(),
  compare: jest.fn().mockImplementation((plain, hash) => {
    return Promise.resolve(plain === 'admin');
  }),
  compareSync: jest.fn(),
};
