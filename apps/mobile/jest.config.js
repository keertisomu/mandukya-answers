/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  setupFiles: ["<rootDir>/test/setup.ts"],
  testMatch: ["<rootDir>/test/**/*.test.{ts,tsx}"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  // pnpm keeps packages under node_modules/.pnpm, so the default React Native pattern needs the
  // .pnpm prefix allowed as well (otherwise untranspiled ESM in RN packages breaks the tests).
  transformIgnorePatterns: [
    "node_modules/(?!(?:\\.pnpm/[^/]+/node_modules/)?((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|react-native-mmkv|react-native-nitro-modules|standard-navigation|@turiya/.*))",
  ],
};
