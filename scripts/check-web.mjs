import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const base = 'http://127.0.0.1:4173';
const output = '.work/m1-browser';
mkdirSync(output, { recursive: true });
const browser = await Browser.launch();
const results = [];
const pause = () => new Promise((resolve) => setTimeout(resolve, 350));
async function click(page, selector) {
  const found = await page.eval((selector) => {
    const node = document.querySelector(selector);
    if (!node) return false;
    node.click();
    return true;
  }, selector);
  assert.ok(found, `Missing link: ${selector}`);
  await pause();
}
async function measure(page) {
  return page.eval(() => ({
    path: location.pathname,
    title: document.title,
    h1: [...document.querySelectorAll('h1')]
      .filter(
        (node) =>
          node.checkVisibility() && !node.closest('[aria-hidden="true"]'),
      )
      .map((node) => node.textContent),
    overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    selected: document.querySelector('[role="tab"][aria-selected="true"]')
      ?.textContent,
    tabs: [...document.querySelectorAll('[role="tab"]')].map((node) => {
      const bounds = node.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      const content = range.getBoundingClientRect();
      return {
        name: node.textContent,
        height: bounds.height,
        bottom: bounds.bottom,
        contentBottom: content.bottom,
        right: bounds.right,
      };
    }),
    font:
      document.querySelector('h1') &&
      getComputedStyle(document.querySelector('h1')).fontFamily,
    body: document.body.textContent,
  }));
}
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ width, height: 900 });
    await page.goto(base);
    await page.eval(() => document.fonts.ready.then(() => true));
    const home = await measure(page);
    assert.deepEqual(home.h1, ['Your neighborhood, closer.']);
    assert.equal(home.overflow, 0);
    assert.equal(home.selected, 'Home');
    assert.match(home.font, /Manrope/);
    for (const tab of home.tabs) {
      assert.ok(tab.height >= 48, `${width}: ${tab.name} target too small`);
      assert.ok(tab.contentBottom <= 901, `${width}: ${tab.name} clipped`);
      assert.ok(tab.right <= width + 1);
    }
    const action = await page.eval(() => {
      const link = document.querySelector('a[href="/about"]');
      return {
        height: link.getBoundingClientRect().height,
        background: getComputedStyle(link).backgroundColor,
      };
    });
    assert.ok(action.height >= 48);
    assert.equal(action.background, 'rgb(255, 135, 72)');
    await page.screenshot({
      path: `${output}/home-${width}.png`,
      format: 'png',
    });
    await click(page, 'a[href="/about"]');
    assert.equal((await measure(page)).path, '/about');
    await click(page, 'a[href="/"][role="link"]:last-of-type');
    // The brand also links Home; either Home link must return to the main navigator.
    assert.equal((await measure(page)).path, '/');
    for (const [route, title] of [
      ['saved-stores', 'Saved Stores'],
      ['your-store', 'Your store'],
      ['settings', 'Settings'],
    ]) {
      await click(page, `[role="tab"][href="/${route}"]`);
      let state = await measure(page);
      assert.equal(state.path, `/${route}`);
      assert.equal(state.selected, title);
      assert.deepEqual(state.h1, [title]);
      assert.equal(state.overflow, 0);
      await page.screenshot({
        path: `${output}/${route}-${width}.png`,
        format: 'png',
      });
      await page.goto(`${base}/${route}`);
      state = await measure(page);
      assert.deepEqual(state.h1, [title], `Direct route failed: ${route}`);
      assert.equal(state.selected, title);
      assert.ok(!state.body.includes('sb_publishable_'));
    }
    await click(page, '[role="tab"][href="/saved-stores"]');
    await page.eval(() => history.back());
    for (let attempt = 0; attempt < 15; attempt++) {
      if ((await measure(page)).path === '/settings') break;
      await pause();
    }
    assert.equal(
      (await measure(page)).path,
      '/settings',
      'Browser Back must restore the prior tab',
    );
    await page.goto(`${base}/missing-page`);
    assert.deepEqual((await measure(page)).h1, ['This page isn’t here']);
    await click(page, 'a[href="/"]');
    assert.equal((await measure(page)).path, '/');
    await page.goto(base);
    await page.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Tab',
      code: 'Tab',
      windowsVirtualKeyCode: 9,
    });
    await page.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: 'Tab',
      code: 'Tab',
      windowsVirtualKeyCode: 9,
    });
    const focused = await page.eval(() => ({
      name: document.activeElement.getAttribute('aria-label'),
      outline: getComputedStyle(document.activeElement).outlineStyle,
    }));
    assert.equal(focused.name, 'Paninda Home');
    assert.notEqual(focused.outline, 'none');
    assert.deepEqual(
      page.consoleErrors,
      [],
      `Runtime exceptions at ${width}px`,
    );
    results.push({
      width,
      directRoutes: true,
      selectedNavigation: true,
      backNavigation: true,
      unknownRouteRecovery: true,
      keyboardFocus: true,
      action,
      tabs: home.tabs,
      runtimeExceptions: [],
    });
  }
  const fallback = await browser.newPage({ width: 390, height: 900 });
  await fallback.send('Network.enable');
  await fallback.send('Network.setBlockedURLs', {
    urls: ['*.ttf', '*.woff', '*.woff2'],
  });
  await fallback.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await fallback.goto(base);
  const fallbackState = await measure(fallback);
  assert.deepEqual(fallbackState.h1, ['Your neighborhood, closer.']);
  assert.equal(fallbackState.overflow, 0);
  await click(fallback, '[role="tab"][href="/saved-stores"]');
  assert.equal((await measure(fallback)).selected, 'Saved Stores');
  await fallback.screenshot({
    path: `${output}/font-fallback-reduced-motion.png`,
    format: 'png',
  });
  assert.deepEqual(fallback.consoleErrors, []);
  writeFileSync(
    `${output}/report.json`,
    JSON.stringify(
      {
        results,
        blockedFonts: 'content and navigation remain available',
        reducedMotion: 'navigation remains available without custom animation',
      },
      null,
      2,
    ),
  );
  console.log(
    `PASS: ${results.length} widths; routes, history, recovery, fonts, focus and touch targets. Report: ${output}/report.json`,
  );
} finally {
  await browser.close();
}
