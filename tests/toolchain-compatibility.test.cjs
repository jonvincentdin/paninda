// Remove this test and the scoped override once Expo ships a patched Zod range.
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');
const { test } = require('node:test');

const expoRequire = createRequire(require.resolve('expo/package.json'));
const cliRoot = path.dirname(expoRequire.resolve('@expo/cli/package.json'));
const cliRequire = createRequire(path.join(cliRoot, 'package.json'));
const { PluginSchema, DevToolsPluginOutputSchema } = cliRequire(
  './build/src/start/server/DevToolsPlugin.schema.js',
);
const { createMCPDevToolsExtensionSchema } = cliRequire(
  './build/src/start/server/createMCPDevToolsExtensionSchema.js',
);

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
  assert.equal(PluginSchema.safeParse(plugin).success, true);
  const invalid = PluginSchema.safeParse({ ...plugin, packageName: '' });
  assert.equal(invalid.success, false);
  assert.ok(invalid.error.issues.length);
  assert.equal(
    PluginSchema.safeParse({
      ...plugin,
      cliExtensions: { ...plugin.cliExtensions, commands: [] },
    }).success,
    false,
  );
});

test('Expo command schemas retain strict keys, enums and parameter types', () => {
  const schema = createMCPDevToolsExtensionSchema(PluginSchema.parse(plugin));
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
    createMCPDevToolsExtensionSchema({ packageName: 'empty' }),
  );
});

test('Expo output schemas accept valid results and reject invalid URLs', () => {
  assert.equal(
    DevToolsPluginOutputSchema.safeParse([
      { type: 'text', text: 'fixture', level: 'info' },
      { type: 'image', url: 'https://example.test/fixture.png' },
      { type: 'audio', url: 'https://example.test/fixture.wav' },
    ]).success,
    true,
  );
  assert.equal(
    DevToolsPluginOutputSchema.safeParse([{ type: 'image', url: 'invalid' }])
      .success,
    false,
  );
  assert.equal(
    DevToolsPluginOutputSchema.safeParse([
      { type: 'text', text: 'fixture', level: 'unknown' },
    ]).success,
    false,
  );
});
