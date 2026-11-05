// Dedicated development only. Uses generated accounts, sends no mail and cleans all fixtures.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
const project = 'wpmcwstoyzrcucmlxhgg';
assert.equal(process.env.PANINDA_TEST_PROJECT_REF, project);
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(
  `https://${project}.supabase.co`,
  process.env.PANINDA_TEST_SECRET_KEY,
  options,
);
const guest = createClient(
  `https://${project}.supabase.co`,
  process.env.PANINDA_TEST_PUBLIC_KEY,
  options,
);
const users = [],
  shops = [],
  products = [],
  photos = [];
const ok = (result) => {
  assert.equal(result.error, null, result.error?.message);
  return result.data;
};
const command = (user, shop, action, payload) =>
  user.client.rpc('seller_command', {
    p_shop_id: shop,
    p_action: action,
    p_payload: payload,
    p_operation_id: randomUUID(),
    p_expected_actor: user.id,
  });
const request = (path, user, body, method = 'POST') =>
  fetch('http://127.0.0.1:9411' + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(user ? { Authorization: `Bearer ${user.token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(90000),
  });
try {
  for (let index = 0; index < 2; index++) {
    const email = `m5-photo-${randomUUID()}@example.com`,
      password = randomUUID() + 'Aa1!';
    const { user } = ok(
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      }),
    );
    const client = createClient(
      `https://${project}.supabase.co`,
      process.env.PANINDA_TEST_PUBLIC_KEY,
      options,
    );
    const row = { id: user.id, client };
    users.push(row);
    row.token = ok(
      await client.auth.signInWithPassword({ email, password }),
    ).session.access_token;
  }
  const [owner, outsider] = users;
  const shop = ok(
    await command(owner, null, 'create_shop', {
      name: 'Disposable photo fixture',
    }),
  ).shop_id;
  shops.push(shop);
  const product = ok(
    await command(owner, shop, 'create_product', {
      name: 'M5 reference rice fixture',
      description: '',
      category: 'pantry',
      unit: 'bag',
      is_published: false,
      price_centavos: 100,
    }),
  ).product_id;
  products.push(product);
  const rice = readFileSync('assets/catalog/rice.jpg').toString('base64'),
    second = readFileSync('assets/catalog/rice.png').toString('base64');
  assert.equal(
    (await request('/photos/' + product, outsider, { image: rice })).status,
    403,
  );
  assert.equal(
    (await request('/photos/' + product, null, { image: rice })).status,
    401,
  );
  for (const image of [rice, second]) {
    const result = await request('/photos/' + product, owner, { image });
    assert.equal(result.status, 200, await result.clone().text());
    const saved = await result.json();
    assert.ok(saved.bytes <= 160000);
    photos.push(saved.id);
  }
  assert.equal(
    new Set(photos).size,
    2,
    'Both reference photos should be indexed',
  );
  const references = ok(
    await admin.from('product_photos').select('*').eq('product_id', product),
  );
  assert.equal(references.length, 2);
  assert.equal(
    ok(
      await admin
        .from('product_photo_features')
        .select('photo_id')
        .in('photo_id', photos),
    ).length,
    2,
  );
  assert.equal(
    ok(
      await guest.from('product_photos').select('id').eq('product_id', product),
    ).length,
    0,
  );
  assert.ok(
    (
      await guest.storage
        .from('product-photos')
        .download(references[0].object_path)
    ).error,
  );
  assert.equal(
    (await (await request('/recognize', null, { image: rice })).json()).title,
    null,
  );
  assert.equal(
    (await request('/recognize', outsider, { image: rice, shop_id: shop }))
      .status,
    403,
  );
  assert.equal(
    (
      await (
        await request('/recognize', owner, { image: second, shop_id: shop })
      ).json()
    ).title,
    'M5 reference rice fixture',
  );
  ok(
    await command(owner, shop, 'update_product', {
      product_id: product,
      revision: 0,
      name: 'M5 reference rice fixture',
      description: '',
      category: 'pantry',
      unit: 'bag',
      is_published: true,
    }),
  );
  for (const image of [rice, second])
    assert.equal(
      (await (await request('/recognize', null, { image })).json()).title,
      'M5 reference rice fixture',
    );
  for (const row of references) {
    const stored = ok(
      await guest.storage.from('product-photos').download(row.object_path),
    );
    assert.equal(stored.size, row.bytes);
    assert.ok(stored.size <= 160000);
  }
  const duplicate = await request('/photos/' + product, owner, { image: rice });
  assert.equal((await duplicate.json()).duplicate, true);
  assert.equal(
    (await request('/photos/' + photos[0], outsider, null, 'DELETE')).status,
    403,
  );
  for (const id of photos)
    assert.equal(
      (await request('/photos/' + id, owner, null, 'DELETE')).status,
      200,
    );
  assert.equal(
    ok(
      await admin
        .from('product_photo_features')
        .select('photo_id')
        .in('photo_id', photos),
    ).length,
    0,
  );
  assert.equal(
    (await (await request('/recognize', null, { image: rice })).json()).title,
    null,
  );
} finally {
  if (products.length) {
    const remaining = ok(
      await admin
        .from('product_photos')
        .select('object_path')
        .in('product_id', products),
    );
    if (remaining.length)
      ok(
        await admin.storage
          .from('product-photos')
          .remove(remaining.map((row) => row.object_path)),
      );
    ok(await admin.from('product_photos').delete().in('product_id', products));
  }
  if (shops.length) {
    for (const table of [
      'seller_operations',
      'shop_audit_log',
      'inventory_movements',
      'inventory_balances',
      'shop_products',
    ])
      ok(await admin.from(table).delete().in('shop_id', shops));
  }
  if (products.length)
    ok(await admin.from('products').delete().in('id', products));
  if (shops.length) {
    ok(await admin.from('shop_members').delete().in('shop_id', shops));
    ok(await admin.from('shops').delete().in('id', shops));
  }
  for (const user of users) ok(await admin.auth.admin.deleteUser(user.id));
}
mkdirSync('.work/m5-photos', { recursive: true });
writeFileSync(
  '.work/m5-photos/report.json',
  JSON.stringify(
    {
      passed: true,
      cleanup: true,
      checkedAt: new Date().toISOString(),
      scope:
        'real PaddleClas CPU inference, compressed multi-photo Storage gallery, public/private access, duplicate upload, removal; synthetic catalog images',
    },
    null,
    2,
  ),
);
console.log(
  'PASS: actual PaddleClas multi-photo gallery and hosted storage permissions; fixtures removed.',
);
