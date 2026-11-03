// Local browser contract test only. Every backend response is intercepted.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';

const output = '.work/m3-browser';
mkdirSync(output, { recursive: true });
const browser = await Browser.launch();
const pause = () => new Promise((resolve) => setTimeout(resolve, 500));
async function button(page, name) {
  assert.ok(
    await page.eval((name) => {
      const button = [
        ...document.querySelectorAll('[role="button"],button'),
      ].find((node) => node.textContent === name);
      if (!button) return false;
      button.scrollIntoView({ block: 'nearest' });
      button.click();
      return true;
    }, name),
  );
  await pause();
}
async function fill(page) {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (
      await page.eval(() =>
        Boolean(document.querySelector('input[aria-label="Email"]')),
      )
    )
      break;
    await pause();
  }
  await page.eval(() => {
    for (const [label, value] of [
      ['Email', 'fixture@example.com'],
      ['Password', 'synthetic test password'],
    ]) {
      const input = document.querySelector(`input[aria-label="${label}"]`);
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      ).set.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await pause();
}
async function capture(page, name, width) {
  assert.equal(
    await page.eval(() => document.documentElement.scrollWidth - innerWidth),
    0,
  );
  await page.screenshot({
    path: `${output}/${name}-${width}.png`,
    format: 'png',
  });
}
const results = [];
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ width, height: 900 });
    browser.on(page.sessionId, 'Runtime.consoleAPICalled', (event) => {
      if (event.type === 'error')
        console.log(
          'Browser diagnostic:',
          event.args.map((arg) => arg.value).filter(Boolean),
        );
    });
    let deny = true;
    const user = {
      id: '00000000-0000-4000-8000-000000000001',
      email: 'fixture@example.com',
      aud: 'authenticated',
      app_metadata: {},
      user_metadata: {},
      created_at: '2026-11-02T00:00:00Z',
    };
    browser.on(page.sessionId, 'Fetch.requestPaused', async (event) => {
      let body = {};
      let responseCode = 200;
      if (event.request.method === 'OPTIONS') {
        body = {};
      } else if (event.request.url.includes('/token')) {
        if (deny) {
          body = {
            error_code: 'invalid_credentials',
            msg: 'Invalid credentials',
          };
          responseCode = 400;
        } else {
          const payload = Buffer.from(
            JSON.stringify({
              sub: user.id,
              exp: Math.floor(Date.now() / 1000) + 3600,
            }),
          ).toString('base64url');
          body = {
            access_token: `fixture.${payload}.fixture`,
            refresh_token: 'synthetic-browser-fixture',
            expires_in: 3600,
            token_type: 'bearer',
            user,
          };
        }
      } else if (event.request.url.includes('/signup')) body = user;
      else if (event.request.url.includes('/user')) body = user;
      await page.send('Fetch.fulfillRequest', {
        requestId: event.requestId,
        responseCode,
        responseHeaders: [
          { name: 'Content-Type', value: 'application/json' },
          { name: 'Access-Control-Allow-Origin', value: '*' },
          { name: 'Access-Control-Allow-Headers', value: '*' },
        ],
        body: Buffer.from(JSON.stringify(body)).toString('base64'),
      });
    });
    await page.send('Fetch.enable', {
      patterns: [{ urlPattern: 'https://auth-preview.invalid/*' }],
    });
    await page.goto('http://127.0.0.1:4181/account');
    await page.eval(async () => {
      await document.fonts.ready;
      localStorage.clear();
    });
    await page.goto('http://127.0.0.1:4181/account');
    await pause();
    await fill(page);
    await page.eval(() => {
      for (const input of document.querySelectorAll('input')) {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        ).set.call(input, '');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await pause();
    await capture(page, 'sign-in', width);
    await fill(page);
    await button(page, 'Sign in');
    assert.ok(
      await page.eval(() =>
        document.body.textContent.includes('email or password is incorrect'),
      ),
    );
    await capture(page, 'sign-in-error', width);
    await button(page, 'New to Paninda? Create an account');
    await fill(page);
    await capture(page, 'registration', width);
    await button(page, 'Create account');
    assert.ok(
      await page.eval(() =>
        document.body.textContent.includes('Check your inbox'),
      ),
    );
    await capture(page, 'confirmation', width);
    deny = false;
    await fill(page);
    await button(page, 'Sign in');
    assert.ok(
      await page.eval(() => document.body.textContent.includes('Signed in')),
    );
    await page.goto('http://127.0.0.1:4181/account');
    await pause();
    assert.ok(
      await page.eval(() => document.body.textContent.includes('Signed in')),
    );
    await capture(page, 'signed-in-restored', width);
    await button(page, 'Sign out of this device');
    assert.ok(
      await page.eval(() =>
        Boolean(document.querySelector('input[aria-label="Password"]')),
      ),
    );
    assert.deepEqual(page.consoleErrors, []);
    results.push({
      width,
      signInError: true,
      confirmation: true,
      restored: true,
      signOut: true,
      scope: 'intercepted synthetic Auth responses, not hosted verification',
    });
    await page.close();
  }
  writeFileSync(
    `${output}/fixture-report.json`,
    JSON.stringify(results, null, 2),
  );
  console.log('PASS: intercepted Auth UI contract at all four widths.');
} finally {
  await browser.close();
}
