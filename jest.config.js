module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/app.js',
    '!src/db/database.js',
    '!src/controllers/**',
    '!src/middleware/**',
    '!src/routes/**'
  ],
  testMatch: [
    '**/__tests__/**/*.test.js'
  ],
  coverageThreshold: {
    'src/services/csvService.js': {
      branches: 90,
      functions: 80,
      lines: 90,
      statements: 90
    }
  }
};

