module.exports = {
  testEnvironment: "node",
  testTimeout: 30000,
  coverageDirectory: "./coverage",
  collectCoverageFrom: [
    "controllers/**/*.js",
    "models/**/*.js",
    "routes/**/*.js",
    "middleware/**/*.js",
    "utils/**/*.js",
    "!**/node_modules/**",
    "!**/migrations/**",
    "!**/seeders/**",
  ],
  coveragePathIgnorePatterns: ["/node_modules/", "/migrations/", "/seeders/"],
  testMatch: ["**/__tests__/**/*.test.js", "**/tests/**/*.test.js"],
  globalSetup: "<rootDir>/tests/globalSetup.js",
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  verbose: true,
};
