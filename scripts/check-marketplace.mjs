import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const output = '.work/marketplace-browser';
mkdirSync(output, { recursive: true });
const browser = await Browser.launch();
const results = [];
const pause = () => new Promise((resolve) => setTimeout(resolve, 400));
async function click(page, selector) {
  assert.ok(
    await page.eval((selector) => {
      const element = document.querySelector(selector);
      if (!element) return false;
      element.scrollIntoView({ block: 'nearest' });
      element.focus();
      element.click();
      return true;
    }, selector),
  );
  await pause();
}
async function capture(page, name, bottom = null) {
  await page.eval((bottom) => {
    if (bottom === null) return;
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
async function count(page) {
  return page.eval(
    () =>
      document.querySelectorAll('[aria-label^="View "][aria-label$=" sample"]')
        .length,
  );
}
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ width, height: 900 });
    await page.goto('http://127.0.0.1:4173');
    await page.eval(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((image) => image.decode().catch(() => {})),
      );
    });
    await pause();
    assert.equal(await count(page), 4);
    const geometry = await page.eval(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      images: [...document.querySelectorAll('[aria-label^="View "] img')].map(
        (node) => ({
          width: node.width,
          height: node.height,
          loaded: node.complete && node.naturalWidth > 0,
        }),
      ),
    }));
    assert.equal(geometry.overflow, 0);
    assert.equal(geometry.images.length, 4);
    for (const image of geometry.images) {
      assert.ok(image.loaded);
      assert.ok(Math.abs(image.width - image.height) < 2);
      assert.ok(image.height < 400);
    }
    await capture(page, `home-${width}`, false);
    await capture(page, `home-bottom-${width}`, true);
    await click(page, '[aria-label="View White rice sample"]');
    assert.equal(
      await page.eval(() =>
        document
          .querySelector('[aria-label="View White rice sample"]')
          .getAttribute('aria-expanded'),
      ),
      'true',
    );
    const reveal = await page.eval(() => {
      const panel = document.querySelector('#sample-details');
      const bounds = panel.getBoundingClientRect();
      const tabs = [...document.querySelectorAll('[role="tab"]')].map((node) =>
        node.getBoundingClientRect(),
      );
      const bottomNavTop =
        tabs.find((bounds) => bounds.top > innerHeight / 2)?.top ?? innerHeight;
      return {
        top: bounds.top,
        bottom: bounds.bottom,
        bottomNavTop,
        focused: document.activeElement === panel,
      };
    });
    assert.ok(
      reveal.top >= 65 && reveal.bottom <= reveal.bottomNavTop,
      `${width}: details must reveal without test scrolling`,
    );
    assert.ok(
      reveal.focused,
      'Opening details moves focus to the revealed panel',
    );
    await capture(page, `detail-${width}`);
    await click(page, '[aria-label="Close sample details"]');
    assert.equal(
      await page.eval(() =>
        Boolean(document.querySelector('[aria-label="Close sample details"]')),
      ),
      false,
    );
    assert.equal(
      await page.eval(() => document.activeElement?.getAttribute('aria-label')),
      'View White rice sample',
    );
    await page.eval(() => {
      const input = document.querySelector(
        'input[aria-label="Search sample products"]',
      );
      input.focus();
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      ).set.call(input, 'COFFEE');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await pause();
    assert.equal(await count(page), 1);
    await page.eval(() =>
      [...document.querySelectorAll('[role="button"]')]
        .find((node) => node.textContent === 'Bakery')
        .click(),
    );
    await pause();
    assert.equal(await count(page), 0);
    assert.ok(
      await page.eval(() =>
        document.body.textContent.includes('No matching samples'),
      ),
    );
    await capture(page, `empty-${width}`, false);
    await page.eval(() =>
      [...document.querySelectorAll('[role="button"]')]
        .find((node) => node.textContent === 'Clear filters')
        .click(),
    );
    await pause();
    assert.equal(await count(page), 4);
    assert.equal(
      await page.eval(() => document.querySelector('input').value),
      '',
    );
    const errors = page.consoleErrors;
    assert.equal(errors.length, 0);
    results.push({
      width,
      geometry,
      search: true,
      categoryIntersection: true,
      recovery: true,
      details: true,
      errors,
    });
    await page.close();
  }
  writeFileSync(`${output}/report.json`, JSON.stringify({ results }, null, 2));
  console.log(
    'PASS: marketplace search, categories, empty recovery, details and bounded images at four widths.',
  );
} finally {
  await browser.close();
}
