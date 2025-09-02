// jest.config.js
// Jest configuration for EmV module

module.exports = {
  testEnvironment: 'node',
  testMatch: [
    '**/tests/**/*.test.js'
  ],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/config/**/*.js',
    '!src/index.js'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  verbose: true,
  setupFilesAfterEnv: [],
  testTimeout: 15000,
  // Mocks for external dependencies
  moduleNameMapper: {
    '^fluent-ffmpeg$': '<rootDir>/tests/__mocks__/fluent-ffmpeg.js'
  }
};