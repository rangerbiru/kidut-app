/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: ['node_modules/(?!(react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|@powersync|phosphor-react-native|uuid))'],
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  collectCoverageFrom: ['src/domain/**/*.ts', 'src/parsers/**/*.ts'],
  coveragePathIgnorePatterns: ['__tests__'],
};
