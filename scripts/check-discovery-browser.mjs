// UI contracts only: all backend responses are synthetic and intercepted.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const output = '.work/m4-browser';
mkdirSync(output, { recursive: true });
const browser = await Browser.launch();
const pause = () => new Promise((resolve) => setTimeout(resolve, 400));
const shop = {
  id: '00000000-0000-4000-8000-000000000011',
  name: 'Fixture neighborhood store',
  area: 'Test neighborhood',
  description: 'Synthetic catalog for browser verification.',
  business_hours: 'Monday to Saturday, 8 am to 6 pm',
  is_published: true,
  archived_at: null,
};
const product = {
  id: '00000000-0000-4000-8000-000000000021',
  name: 'Fixture jasmine rice',
  category: 'pantry',
  unit: '1 kg',
  description: 'Synthetic product for browser verification.',
};
const offering = {
  shop_id: shop.id,
  product_id: product.id,
  price_centavos: 6250,
  availability: 'available',
  products: product,
  shops: shop,
};
const user = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'fixture@example.com',
  aud: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-11-04T00:00:00Z',
};
async function click(page, name) {
  assert.ok(
    await page.eval((name) => {
      const node = [
        ...document.querySelectorAll('button,[role="button"],[role="radio"],a'),
      ].find((node) => node.textContent === name);
      if (!node) return false;
      node.scrollIntoView({ block: 'nearest' });
      node.click();
      return true;
    }, name),
    `Control: ${name}`,
  );
  await pause();
}
async function fill(page, label, value) {
  assert.ok(
    await page.eval(
      ({ label, value }) => {
        const input = document.querySelector(`input[aria-label="${label}"]`);
        if (!input) return false;
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        ).set.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      },
      { label, value },
    ),
  );
  await pause();
}
async function contains(page, text) {
  for (let i = 0; i < 40; i++) {
    if (
      await page.eval((text) => document.body.textContent.includes(text), text)
    )
      return;
    await pause();
  }
  assert.fail(`Missing UI text: ${text}`);
}
async function capture(page, name, width) {
  await page.eval(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
  assert.equal(
    await page.eval(() => document.documentElement.scrollWidth - innerWidth),
    0,
    `${name} overflow`,
  );
  await page.screenshot({
    path: `${output}/${name}-${width}.png`,
    format: 'png',
  });
}
const results = [];
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ width, height: 1000 });
    let saved = false,
      fail = false;
    browser.on(page.sessionId, 'Fetch.requestPaused', async (event) => {
      const url = new URL(event.request.url),
        params = url.searchParams;
      let body = {},
        responseCode = 200;
      const table = url.pathname.split('/').at(-1);
      if (event.request.method === 'OPTIONS') body = {};
      else if (table === 'token') {
        const payload = Buffer.from(
          JSON.stringify({
            sub: user.id,
            exp: Math.floor(Date.now() / 1000) + 3600,
          }),
        ).toString('base64url');
        body = {
          access_token: `fixture.${payload}.fixture`,
          refresh_token: 'synthetic-fixture',
          expires_in: 3600,
          token_type: 'bearer',
          user,
        };
      } else if (table === 'user') body = user;
      else if (table === 'shops') {
        if (fail) {
          responseCode = 503;
          body = { message: 'Synthetic outage' };
        } else body = params.get('name')?.includes('missing') ? [] : [shop];
      } else if (table === 'products') body = [product];
      else if (table === 'shop_products')
        body =
          params.get('products.category') === 'eq.drinks' ? [] : [offering];
      else if (table === 'product_identifiers')
        body = [{ product_id: product.id, barcode: '04800000000002' }];
      else if (table === 'saved_stores') {
        if (event.request.method === 'POST') saved = true;
        if (event.request.method === 'DELETE') saved = false;
        body =
          event.request.method === 'GET' && saved
            ? [{ shop_id: shop.id, shops: shop }]
            : [];
      }
      await page.send('Fetch.fulfillRequest', {
        requestId: event.requestId,
        responseCode,
        responseHeaders: [
          { name: 'Content-Type', value: 'application/json' },
          { name: 'Access-Control-Allow-Origin', value: '*' },
          { name: 'Access-Control-Allow-Headers', value: '*' },
          {
            name: 'Access-Control-Allow-Methods',
            value: 'GET,POST,DELETE,OPTIONS',
          },
        ],
        body: Buffer.from(JSON.stringify(body)).toString('base64'),
      });
    });
    await page.send('Fetch.enable', {
      patterns: [{ urlPattern: 'https://auth-preview.invalid/*' }],
    });
    const goto = async (path) => {
      await page.goto(`http://127.0.0.1:4181${path}`);
      await pause();
    };
    await goto('/');
    await page.eval(() => localStorage.clear());
    await goto('/');
    await contains(page, shop.name);
    await capture(page, 'stores', width);
    await fill(page, 'Search stores', 'missing');
    await click(page, 'Search');
    await contains(page, 'No matching stores');
    await capture(page, 'empty', width);
    await click(page, 'Clear filters');
    await click(page, 'Products');
    await contains(page, product.name);
    await capture(page, 'products', width);
    await click(page, 'Show filters');
    await click(page, 'Drinks');
    await contains(page, 'No matching products');
    await goto(`/shop?id=${shop.id}`);
    await contains(page, 'Sign in to save this store');
    await capture(page, 'store-guest', width);
    await goto(`/product?id=${product.id}`);
    await contains(page, '04800000000002');
    await capture(page, 'product', width);
    await goto('/saved-stores');
    await contains(page, 'Sign in to keep');
    await capture(page, 'saved-guest', width);
    await goto('/account');
    await contains(page, 'Sign in');
    await fill(page, 'Email', user.email);
    await fill(page, 'Password', 'synthetic test password');
    await click(page, 'Sign in');
    await contains(page, 'Signed in');
    await goto(`/shop?id=${shop.id}`);
    await contains(page, 'Save store');
    await click(page, 'Save store');
    await contains(page, 'This store is in Saved Stores');
    await goto('/saved-stores');
    await contains(page, shop.name);
    await capture(page, 'saved', width);
    await click(page, 'Remove store');
    await contains(page, 'No Saved Stores yet');
    await goto('/scan');
    await contains(page, 'Open code');
    await fill(
      page,
      'Store, product or barcode code',
      'https://untrusted.invalid/shop?id=' + shop.id,
    );
    await click(page, 'Open code');
    await contains(page, 'External links');
    await capture(page, 'code-error', width);
    await fill(page, 'Store, product or barcode code', '4800000000002');
    await click(page, 'Open code');
    await contains(page, product.name);
    await goto('/shop?id=invalid');
    await contains(page, 'Browse stores to find it again');
    fail = true;
    await goto('/');
    await contains(page, 'Try again');
    await capture(page, 'network-error', width);
    fail = false;
    await click(page, 'Try again');
    await contains(page, shop.name);
    assert.deepEqual(page.consoleErrors, []);
    results.push({
      width,
      passed: true,
      scope: 'intercepted synthetic backend; live RLS tested separately',
    });
    await page.close();
  }
  writeFileSync(`${output}/report.json`, JSON.stringify(results, null, 2));
  console.log(
    'PASS: M4 discovery, filtering, save/remove, barcode and recovery at four widths.',
  );
} finally {
  await browser.close();
}
