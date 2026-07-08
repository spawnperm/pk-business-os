module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': ['ts-jest', { diagnostics: false }],
  },
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@nestjs/jwt$': '<rootDir>/../__mocks__/nestjs-jwt.js',
    '^@nestjs/passport$': '<rootDir>/../__mocks__/nestjs-passport.js',
    '^@nestjs/config$': '<rootDir>/../__mocks__/nestjs-config.js',
    '^passport-jwt$': '<rootDir>/../__mocks__/passport-jwt.js',
    '^passport$': '<rootDir>/../__mocks__/passport.js',
    '^bcrypt$': '<rootDir>/../__mocks__/bcrypt.js',
  },
};
