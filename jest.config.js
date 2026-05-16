export default {
  testEnvironment: "node",
  testMatch: ["**/__test__/**/*.test.js"],
  collectCoverageFrom: ["**/*.js", "!**/node_modules/**", "!**/__test__/**"],
  collectCoverage: true,
  coverageReporters: ["json-summary", "text", "lcov"],
  transform: {
    "^.+\\.js$": "babel-jest",
  },
  transformIgnorePatterns: ["node_modules/"],
};
