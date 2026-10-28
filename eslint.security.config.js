const { defineConfig } = require('eslint/config');
const base = require('./eslint.config');
const security = require('eslint-plugin-security');

module.exports = defineConfig([...base, security.configs.recommended]);
