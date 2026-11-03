import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const base = process.env.AUTH_PREVIEW_URL ?? 'http://127.0.0.1:4173';
const output = '.work/m3-browser';
mkdirSync(output, { recursive: true });
const browser = await Browser.launch();
const results = [];
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ width, height: 900 });
    await page.goto(`${base}/account`);
    await page.eval(async () => {
      await document.fonts.ready;
    });
    await new Promise((resolve) => setTimeout(resolve, 500));
    const state = await page.eval(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      title: document.querySelector('h1')?.textContent,
      setup: document.body.textContent.includes(
        'Account access isn’t configured',
      ),
      fields: document.querySelectorAll('input[type="password"]').length,
      recovery: Boolean(document.querySelector('a[href="/settings"]')),
    }));
    assert.equal(state.overflow, 0);
    assert.equal(state.title, 'Sign in');
    assert.equal(state.setup, true);
    assert.equal(state.fields, 0);
    assert.equal(state.recovery, true);
    await page.screenshot({
      path: `${output}/account-unconfigured-${width}.png`,
      format: 'png',
    });
    await page.goto(`${base}/settings`);
    await new Promise((resolve) => setTimeout(resolve, 300));
    assert.ok(
      await page.eval(() =>
        Boolean(document.querySelector('a[href="/account"]')),
      ),
    );
    await page.screenshot({
      path: `${output}/settings-${width}.png`,
      format: 'png',
    });
    assert.deepEqual(page.consoleErrors, []);
    results.push({
      width,
      unconfiguredRecovery: true,
      accountEntry: true,
      runtimeExceptions: [],
    });
    await page.close();
  }
  writeFileSync(
    `${output}/report.json`,
    JSON.stringify(
      {
        results,
        scope:
          'Unconfigured export. Configured Auth behavior is tested separately; this is not live Supabase verification.',
      },
      null,
      2,
    ),
  );
  console.log(
    'PASS: account entry and unconfigured recovery at all four widths.',
  );
} finally {
  await browser.close();
}
