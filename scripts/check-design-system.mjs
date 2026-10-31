import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const output = '.work/m2-browser';
mkdirSync(output, { recursive: true });
const browser = await Browser.launch();
const results = [];
const pause = () => new Promise((resolve) => setTimeout(resolve, 500));
async function activate(page, selector) {
  assert.ok(
    await page.eval((selector) => {
      const node = document.querySelector(selector);
      if (!node) return false;
      node.focus();
      node.click();
      return true;
    }, selector),
    selector,
  );
  await pause();
}
async function button(page, label) {
  assert.ok(
    await page.eval((label) => {
      const node = [
        ...document.querySelectorAll('[role="button"],button'),
      ].find((node) => node.textContent === label && node.checkVisibility());
      if (!node) return false;
      node.scrollIntoView({ block: 'nearest' });
      node.focus();
      node.click();
      return true;
    }, label),
    `Missing button: ${label}`,
  );
  await pause();
}
async function input(page, label, value) {
  await page.eval(
    ({ label, value }) => {
      const node = [...document.querySelectorAll('input')].find(
        (node) => node.getAttribute('aria-label') === label,
      );
      if (!node) throw new Error('Input missing');
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      ).set.call(node, value);
      node.dispatchEvent(new Event('input', { bubbles: true }));
    },
    { label, value },
  );
  await pause();
}
async function key(page, key, code = key, virtual = 0) {
  for (const type of ['keyDown', 'keyUp'])
    await page.send('Input.dispatchKeyEvent', {
      type,
      key,
      code,
      windowsVirtualKeyCode: virtual,
    });
  await pause();
}
async function capture(page, name, bottom = false) {
  await page.eval((bottom) => {
    for (const node of document.querySelectorAll('div')) {
      if (
        node.scrollHeight > node.clientHeight &&
        ['auto', 'scroll'].includes(getComputedStyle(node).overflowY)
      )
        node.scrollTop = bottom ? node.scrollHeight : 0;
    }
  }, bottom);
  await pause();
  await page.screenshot({ path: `${output}/${name}.png`, format: 'png' });
}
async function contains(page, text) {
  return page.eval((text) => document.body.textContent.includes(text), text);
}
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ width, height: 900 });
    await page.goto('http://127.0.0.1:4173/design-system');
    await page.eval(() => document.fonts.ready.then(() => true));
    assert.equal(
      await page.eval(() => document.querySelector('h1').textContent),
      'Component preview',
    );
    await capture(page, `controls-${width}`);
    await button(page, 'Check sample name');
    assert.ok(
      await page.eval(
        () => document.querySelector('input[aria-invalid="true"]') !== null,
      ),
    );
    await input(page, 'Sample store name', 'Review store');
    await button(page, 'Check sample name');
    assert.ok(
      await contains(page, 'Sample name accepted for this preview only.'),
    );
    for (let i = 0; i < 4; i++)
      await activate(page, '[aria-label="Increase sample quantity"]');
    assert.ok(await contains(page, '₱280.00'));
    assert.equal(
      await page.eval(() =>
        document
          .querySelector('[aria-label="Increase sample quantity"]')
          .getAttribute('aria-disabled'),
      ),
      'true',
    );
    await capture(page, `controls-bottom-${width}`, true);
    await button(page, 'Reset preview');
    assert.equal(
      await page.eval(() => document.querySelector('dialog').open),
      true,
    );
    assert.equal(
      await page.eval(() => document.activeElement.textContent),
      'Cancel',
    );
    for (let i = 0; i < 4; i++) {
      await key(page, 'Tab', 'Tab', 9);
      assert.ok(
        await page.eval(() =>
          Boolean(document.activeElement.closest('dialog')),
        ),
        'Dialog must contain keyboard focus',
      );
    }
    await page.screenshot({
      path: `${output}/dialog-${width}.png`,
      format: 'png',
    });
    await key(page, 'Escape', 'Escape', 27);
    assert.equal(
      await page.eval(() => document.querySelector('dialog').open),
      false,
    );
    assert.equal(
      await page.eval(() => document.activeElement.textContent),
      'Reset preview',
    );
    assert.ok(await contains(page, '₱280.00'));
    await button(page, 'Reset preview');
    await button(page, 'Reset sample values');
    assert.ok(
      await contains(page, 'Preview reset. No saved data was changed.'),
    );
    assert.equal(
      await page.eval(
        () =>
          document.querySelector('input[aria-label="Sample store name"]').value,
      ),
      '',
    );
    await activate(page, '[role="radio"][aria-label="Controls"]');
    await key(page, 'ArrowRight', 'ArrowRight', 39);
    assert.equal(
      await page.eval(() => document.activeElement.getAttribute('aria-label')),
      'Product displays',
    );
    assert.equal(
      await page.eval(() =>
        document.activeElement.getAttribute('aria-checked'),
      ),
      'true',
    );
    await capture(page, `products-${width}`);
    await capture(page, `products-bottom-${width}`, true);
    await input(page, 'Search sample products', 'unmatched');
    assert.ok(await contains(page, 'No sample products match'));
    await button(page, 'Clear search');
    assert.equal(await contains(page, 'No sample products match'), false);
    await activate(page, '[role="radio"][aria-label="Loading"]');
    assert.ok(
      await page.eval(
        () => document.querySelector('[role="progressbar"]') !== null,
      ),
    );
    await activate(page, '[role="radio"][aria-label="Error"]');
    assert.ok(await contains(page, 'This is a simulated failure.'));
    await button(page, 'Try again');
    assert.equal(await contains(page, 'This is a simulated failure.'), false);
    for (const [label, name] of [
      ['Feedback', 'feedback'],
      ['Brand', 'brand'],
    ]) {
      await activate(page, `[role="radio"][aria-label="${label}"]`);
      await capture(page, `${name}-${width}`);
      await capture(page, `${name}-bottom-${width}`, true);
    }
    assert.equal(
      await page.eval(() =>
        Math.max(0, document.documentElement.scrollWidth - innerWidth),
      ),
      0,
    );
    assert.deepEqual(page.consoleErrors, []);
    results.push({
      width,
      validation: true,
      quantityBounds: true,
      dialogFocusContainment: true,
      escapeAndFocusRestore: true,
      reset: true,
      keyboardSelector: true,
      searchAndRecovery: true,
      runtimeExceptions: [],
    });
  }
  writeFileSync(`${output}/report.json`, JSON.stringify({ results }, null, 2));
  console.log(
    'PASS: M2 controls, keyboard selectors, dialog focus, quantity bounds, search and recovery at four widths.',
  );
} finally {
  await browser.close();
}
