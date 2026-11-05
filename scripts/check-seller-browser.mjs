// Synthetic UI contracts. Model accuracy and hosted database authorization are separate checks.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const output = '.work/m5-browser';
mkdirSync(output, { recursive: true });
const browser = await Browser.launch();
const pause = () => new Promise((resolve) => setTimeout(resolve, 250));
const shop = {
  id: '00000000-0000-4000-8000-000000000011',
  name: 'Fixture neighborhood store',
  area: 'Test neighborhood',
  description: 'Synthetic seller verification',
  business_hours: '',
  is_published: true,
  archived_at: null,
  revision: 0,
};
const product = {
  id: '00000000-0000-4000-8000-000000000021',
  name: 'Fixture jasmine rice',
  description: 'Synthetic product',
  category: 'pantry',
  unit: 'one 1 kg bag',
  catalog_shop_id: shop.id,
  revision: 0,
  is_published: true,
};
const offering = {
  shop_id: shop.id,
  product_id: product.id,
  price_centavos: 6250,
  availability: 'available',
  revision: 0,
  is_listed: true,
  products: product,
  shops: shop,
  inventory_balances: { quantity: 12, revision: 0 },
};
const user = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'fixture@example.com',
  aud: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-11-05T00:00:00Z',
};
async function contains(page, text) {
  for (let i = 0; i < 50; i++) {
    if (
      await page.eval((text) => document.body.textContent.includes(text), text)
    )
      return;
    await pause();
  }
  throw new Error(`Missing ${text}`);
}
async function click(page, text) {
  assert.ok(
    await page.eval((text) => {
      const element = [
        ...document.querySelectorAll('button,[role="button"],[role="radio"],a'),
      ].find((el) => el.textContent === text);
      if (!element) return false;
      element.scrollIntoView({ block: 'nearest' });
      element.click();
      return true;
    }, text),
    text,
  );
  await pause();
}
async function fill(page, label, value) {
  assert.ok(
    await page.eval(
      ({ label, value }) => {
        const element = document.querySelector(`input[aria-label="${label}"]`);
        if (!element) return false;
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        ).set.call(element, value);
        element.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      },
      { label, value },
    ),
    label,
  );
  await pause();
}
async function capture(page, name, width) {
  await page.eval(async () => {
    await document.fonts.ready;
    for (const node of document.querySelectorAll('*'))
      if (node.scrollTop) node.scrollTop = 0;
    window.scrollTo(0, 0);
  });
  await page.eval((state) => {
    const target =
      state.startsWith('photo-preview') || state.startsWith('photo-error')
        ? document.querySelector('[aria-label="Product photo to identify"]')
        : state === 'reference-photos' || state === 'photo-removed'
          ? [...document.querySelectorAll('*')].find(
              (node) => node.textContent === 'Product photos',
            )
          : null;
    target?.scrollIntoView({ block: 'start' });
  }, name);
  await pause();
  assert.equal(
    await page.eval(() => document.documentElement.scrollWidth > innerWidth),
    false,
    `${name}: overflow`,
  );
  await page.screenshot({
    path: `${output}/${name}-${width}.png`,
    format: 'png',
    fullPage: true,
  });
}
async function choosePhoto(page, ready = 'Find matching product') {
  const { root } = await page.send('DOM.getDocument');
  const { nodeId } = await page.send('DOM.querySelector', {
    nodeId: root.nodeId,
    selector: 'input[type="file"]',
  });
  assert.ok(nodeId);
  await page.send('DOM.setFileInputFiles', {
    nodeId,
    files: [resolve('assets/branding/icon.png')],
  });
  for (let i = 0; i < 40; i++) {
    if (
      await page.eval(
        (ready) =>
          [...document.querySelectorAll('button,[role="button"]')].some(
            (node) => node.textContent === ready,
          ),
        ready,
      )
    )
      return;
    await pause();
  }
  throw new Error('Photo preview did not become ready');
}
const results = [];
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ width, height: 1000 });
    let role = 'owner',
      commands = [],
      recognitionFails = false;
    let photoRows = [];
    browser.on(page.sessionId, 'Fetch.requestPaused', async (event) => {
      const table = new URL(event.request.url).pathname.split('/').at(-1);
      if (
        event.request.url.includes('/object/sign/') &&
        event.request.method === 'GET'
      ) {
        await page.send('Fetch.fulfillRequest', {
          requestId: event.requestId,
          responseCode: 200,
          responseHeaders: [
            { name: 'Content-Type', value: 'image/jpeg' },
            { name: 'Access-Control-Allow-Origin', value: '*' },
          ],
          body: readFileSync('assets/catalog/rice.jpg').toString('base64'),
        });
        return;
      }
      let body = {},
        responseCode = 200;
      const input = event.request.postData
        ? JSON.parse(event.request.postData)
        : {};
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
          refresh_token: 'fixture',
          expires_in: 3600,
          token_type: 'bearer',
          user,
        };
      } else if (event.request.url.includes('/object/sign/'))
        body = {
          signedURL: '/object/sign/product-photos/fixture.jpg?token=fixture',
        };
      else if (table === 'product_photos') body = photoRows;
      else if (
        event.request.url.includes('9411/photos/') &&
        event.request.method === 'POST'
      ) {
        const id = `photo-${photoRows.length + 1}`;
        photoRows.push({
          id,
          object_path: 'fixture.jpg',
          bytes: 120000,
          width: 1024,
          height: 1024,
        });
        body = { id, bytes: 120000 };
      } else if (
        event.request.url.includes('9411/photos/') &&
        event.request.method === 'DELETE'
      ) {
        photoRows = photoRows.filter((row) => row.id !== table);
        body = { removed: true };
      } else if (table === 'user') body = user;
      else if (table === 'shop_members')
        body = [{ user_id: user.id, role, shops: shop }];
      else if (
        table === 'search_inventory' ||
        table === 'shop_products' ||
        table === 'search_offerings'
      )
        body = [offering];
      else if (table === 'shops') body = [shop];
      else if (table === 'seller_command') {
        commands.push(input);
        body = { product_id: product.id };
      } else if (table === 'recognize') {
        if (recognitionFails) {
          responseCode = 502;
          body = { error: 'fixture outage' };
        } else
          body = {
            title: 'Photo jasmine rice',
            description: 'A sealed bag of rice.',
            category: 'pantry',
            unit: 'one 1 kg bag',
            price_centavos: 1,
            is_published: true,
            quantity: 999,
            barcode: 'discard',
          };
      } else if (table === 'inventory_movements' || table === 'shop_audit_log')
        body = [];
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
      patterns: [
        { urlPattern: 'https://auth-preview.invalid/*' },
        { urlPattern: 'http://127.0.0.1:9411/*' },
      ],
    });
    const goto = async (path) => {
      await page.goto(`http://127.0.0.1:4181${path}`);
      await pause();
    };
    await goto('/account');
    await page.eval(() => localStorage.clear());
    await goto('/account');
    await fill(page, 'Email', user.email);
    await fill(page, 'Password', 'synthetic fixture password');
    await click(page, 'Sign in');
    await contains(page, 'Signed in');
    await goto(`/your-store?shop=${shop.id}`);
    await contains(page, 'Search by photo');
    await capture(page, 'inventory', width);
    await click(page, 'Search by photo');
    await contains(page, 'Take or choose photo');
    await choosePhoto(page);
    await capture(page, 'photo-preview', width);
    recognitionFails = true;
    await click(page, 'Find matching product');
    await contains(page, 'could not be matched');
    await capture(page, 'photo-error', width);
    recognitionFails = false;
    await click(page, 'Find matching product');
    await contains(page, 'Search inventory');
    assert.equal(
      await page.eval(
        () =>
          document.querySelector('input[aria-label="Search inventory"]').value,
      ),
      'Photo jasmine rice',
    );
    assert.equal(commands.length, 0);
    await capture(page, 'photo-inventory-results', width);
    await click(page, 'Add product');
    await contains(page, 'Add a product');
    for (const label of ['Product title', 'Sale unit', 'Price (PHP)'])
      assert.equal(
        await page.eval(
          (label) =>
            document.querySelector(`input[aria-label="${label}"]`).value,
          label,
        ),
        '',
      );
    assert.equal(
      await page.eval(() =>
        document.body.textContent.includes('Details suggested from your photo'),
      ),
      false,
    );
    assert.equal(commands.length, 0);
    await capture(page, 'manual-product', width);
    await goto(`/your-store?shop=${shop.id}&product=${product.id}`);
    await contains(page, 'Stock history');
    await click(page, 'Photos');
    await contains(page, '0 of 8 photos');
    await choosePhoto(page, 'Save reference photo');
    await click(page, 'Save reference photo');
    await contains(page, '1 of 8 photos');
    await choosePhoto(page, 'Save reference photo');
    await click(page, 'Save reference photo');
    await contains(page, '2 of 8 photos');
    await capture(page, 'reference-photos', width);
    await click(page, 'Remove');
    await contains(page, 'Remove this photo');
    await click(page, 'Remove photo');
    await contains(page, '1 of 8 photos');
    await capture(page, 'photo-removed', width);
    await goto(`/your-store?shop=${shop.id}&section=details`);
    await contains(page, 'Shop details');
    await capture(page, 'details', width);
    role = 'staff';
    await goto(`/your-store?shop=${shop.id}`);
    await contains(page, 'Manage product');
    assert.equal(
      await page.eval(() =>
        document.body.textContent.includes('Search by photo'),
      ),
      true,
    );
    await capture(page, 'staff-inventory', width);
    await goto('/scan');
    await choosePhoto(page);
    await click(page, 'Find matching product');
    await contains(page, 'Search products');
    await fill(page, 'Product title', 'rice jasmine');
    await click(page, 'Search products');
    await contains(page, product.name);
    await capture(page, 'photo-search', width);
    assert.deepEqual(page.consoleErrors, []);
    results.push({
      width,
      passed: true,
      scope: 'synthetic model and Supabase responses; photo conversion is real',
    });
    await page.close();
  }
  writeFileSync(`${output}/report.json`, JSON.stringify(results, null, 2));
  console.log(
    'PASS: search-only seller scanning, empty manual form, role visibility and customer title search at four widths.',
  );
} finally {
  await browser.close();
}
