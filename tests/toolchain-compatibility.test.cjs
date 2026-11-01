// Expo CLI 58.1.18 moved plugin validation to JSON Schema and injects Zod for MCP.
// Preserve both validation boundaries while the patched Zod override is needed.
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');
const { test } = require('node:test');

const expoRequire = createRequire(require.resolve('expo/package.json'));
const cliRoot = path.dirname(expoRequire.resolve('@expo/cli/package.json'));
const cliRequire = createRequire(path.join(cliRoot, 'package.json'));
const { PluginSchema, DevToolsPluginOutputSchema } = cliRequire(
  './build/src/start/server/devtools/DevToolsPlugin.schema.js',
);
const { createMCPDevToolsExtensionSchema } = cliRequire(
  './build/src/start/server/mcp/createMCPDevToolsExtensionSchema.js',
);
const { validate } = cliRequire('@expo/schema-utils');
const z = cliRequire('zod');

const plugin = {
  packageName: 'paninda-compatibility-fixture',
  packageRoot: '/fixture',
  cliExtensions: {
    description: 'Local compatibility test; never installed as a plugin.',
    entryPoint: 'fixture.js',
    commands: [
      {
        name: 'inspect',
        title: 'Inspect fixture',
        environments: ['cli', 'mcp'],
        parameters: [
          { name: 'limit', type: 'number' },
          { name: 'confirm', type: 'confirm' },
          { name: 'label', type: 'text' },
        ],
      },
    ],
  },
};

test('Expo resolves patched Zod and preserves plugin validation', () => {
  assert.equal(cliRequire('zod/package.json').version, '4.6.7');
  assert.doesNotThrow(() => validate(PluginSchema, plugin));
  assert.throws(() => validate(PluginSchema, { ...plugin, packageName: '' }));
  assert.throws(() =>
    validate(PluginSchema, {
      ...plugin,
      cliExtensions: { ...plugin.cliExtensions, commands: [] },
    }),
  );
});

test('Expo command schemas retain strict keys, enums and parameter types', () => {
  validate(PluginSchema, plugin);
  const schema = createMCPDevToolsExtensionSchema(plugin, z);
  assert.equal(
    schema.safeParse({
      command: 'inspect',
      limit: 3,
      confirm: true,
      label: 'fixture',
    }).success,
    true,
  );
  assert.equal(schema.safeParse({ command: 'unknown' }).success, false);
  assert.equal(
    schema.safeParse({ command: 'inspect', extra: true }).success,
    false,
  );
  assert.equal(
    schema.safeParse({ command: 'inspect', limit: '3' }).success,
    false,
  );
  assert.throws(() =>
    createMCPDevToolsExtensionSchema({ packageName: 'empty' }, z),
  );
});

test('Expo output schemas accept valid results and reject invalid URLs', () => {
  assert.doesNotThrow(() =>
    validate(DevToolsPluginOutputSchema, [
      { type: 'text', text: 'fixture', level: 'info' },
      { type: 'image', url: 'https://example.test/fixture.png' },
      { type: 'audio', url: 'https://example.test/fixture.wav' },
    ]),
  );
  assert.throws(() =>
    validate(DevToolsPluginOutputSchema, [{ type: 'image', url: 'invalid' }]),
  );
  assert.throws(() =>
    validate(DevToolsPluginOutputSchema, [
      { type: 'text', text: 'fixture', level: 'unknown' },
    ]),
  );
});
