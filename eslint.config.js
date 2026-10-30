const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  {
    ignores: [
      'dist/**',
      'coverage/**',
      '.expo/**',
      '.work/**',
      '.taste-skill/**',
      '.agents/skills/**',
      'expo-env.d.ts',
    ],
  },
  expoConfig,
  prettierConfig,
]);
