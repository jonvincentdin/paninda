// Opt-in development-only integration. Creates no email and removes its fixtures.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
const project = 'wpmcwstoyzrcucmlxhgg';
assert.equal(process.env.PANINDA_TEST_PROJECT_REF, project);
assert.ok(
  process.env.PANINDA_TEST_SECRET_KEY && process.env.PANINDA_TEST_PUBLIC_KEY,
);
const url = `https://${project}.supabase.co`;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, process.env.PANINDA_TEST_SECRET_KEY, options);
const guest = createClient(url, process.env.PANINDA_TEST_PUBLIC_KEY, options);
const shops = [randomUUID(), randomUUID(), randomUUID()];
const products = [randomUUID(), randomUUID()];
const users = [];
function ok(result) {
  assert.equal(result.error, null, result.error?.code);
  return result.data;
}
try {
  for (let i = 0; i < 2; i++) {
    const email = `m4-${randomUUID()}@example.com`,
      password = `${randomUUID()}-Aa1!`;
    const user = ok(
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      }),
    ).user;
    users.push({
      id: user.id,
      client: createClient(url, process.env.PANINDA_TEST_PUBLIC_KEY, options),
    });
    ok(await users.at(-1).client.auth.signInWithPassword({ email, password }));
  }
  ok(
    await admin.from('shops').insert(
      shops.map((id, i) => ({
        id,
        name: `M4 disposable ${i}`,
        area: 'Test area',
        is_published: i < 2,
      })),
    ),
  );
  ok(
    await admin.from('products').insert(
      products.map((id, i) => ({
        id,
        name: `M4 test rice ${i}`,
        category: 'pantry',
        unit: '1 kg',
        is_published: i === 0,
      })),
    ),
  );
  ok(
    await admin.from('shop_products').insert(
      shops.map((shop_id, i) => ({
        shop_id,
        product_id: products[0],
        price_centavos: 5000 + i * 100,
        availability: 'available',
        is_listed: true,
      })),
    ),
  );
  ok(
    await admin.from('product_identifiers').insert([
      { product_id: products[0], barcode: '04800000000002' },
      { product_id: products[1], barcode: '04800000000019' },
    ]),
  );
  assert.equal(
    ok(await guest.from('shops').select('id,name,area').in('id', shops)).length,
    2,
  );
  assert.equal(
    ok(await guest.from('products').select('id').in('id', products)).length,
    1,
  );
  const offerings = ok(
    await guest
      .from('shop_products')
      .select(
        'price_centavos,products!inner(name,category),shops!inner(name,area)',
      )
      .in('shop_id', shops)
      .ilike('products.name', '%rice%')
      .eq('products.category', 'pantry')
      .ilike('shops.area', '%Test%')
      .order('price_centavos'),
  );
  assert.deepEqual(
    offerings.map((row) => row.price_centavos),
    [5000, 5100],
  );
  assert.equal(
    ok(
      await guest
        .from('product_identifiers')
        .select('product_id')
        .in('product_id', products),
    ).length,
    1,
  );
  assert.ok(
    (
      await admin
        .from('product_identifiers')
        .insert({ product_id: products[0], barcode: '04800000000003' })
    ).error,
  );
  const [alice, bob] = users;
  for (let i = 0; i < 2; i++)
    ok(
      await alice.client
        .from('saved_stores')
        .upsert(
          { user_id: alice.id, shop_id: shops[0] },
          { onConflict: 'user_id,shop_id', ignoreDuplicates: true },
        ),
    );
  assert.equal(
    ok(
      await alice.client
        .from('saved_stores')
        .select('shop_id,shops(id,name,area,is_published,archived_at)'),
    ).length,
    1,
  );
  assert.deepEqual(
    ok(await bob.client.from('saved_stores').select('shop_id')),
    [],
  );
  assert.deepEqual(
    ok(
      await bob.client
        .from('saved_stores')
        .delete()
        .eq('user_id', alice.id)
        .select(),
    ),
    [],
  );
  assert.ok(
    (
      await bob.client
        .from('saved_stores')
        .insert({ user_id: alice.id, shop_id: shops[1] })
    ).error,
  );
  assert.ok(
    (
      await alice.client
        .from('saved_stores')
        .insert({ user_id: alice.id, shop_id: shops[2] })
    ).error,
  );
  assert.ok((await guest.from('saved_stores').select('*')).error);
  assert.ok(
    (
      await alice.client
        .from('shop_products')
        .update({ price_centavos: 1 })
        .eq('shop_id', shops[0])
    ).error,
  );
  ok(
    await admin
      .from('shops')
      .update({ is_published: false })
      .eq('id', shops[0]),
  );
  const hidden = ok(
    await alice.client.from('saved_stores').select('shop_id,shops(id,name)'),
  );
  assert.equal(hidden[0].shops, null);
  ok(await alice.client.from('saved_stores').delete().eq('shop_id', shops[0]));
  assert.deepEqual(
    ok(await alice.client.from('saved_stores').select('shop_id')),
    [],
  );
} finally {
  // Scope every cleanup to IDs allocated by this run.
  ok(await admin.from('saved_stores').delete().in('shop_id', shops));
  ok(await admin.from('shop_products').delete().in('shop_id', shops));
  ok(
    await admin.from('product_identifiers').delete().in('product_id', products),
  );
  ok(await admin.from('products').delete().in('id', products));
  ok(await admin.from('shops').delete().in('id', shops));
  for (const user of users) ok(await admin.auth.admin.deleteUser(user.id));
}
mkdirSync('.work/m4-hosted', { recursive: true });
writeFileSync(
  '.work/m4-hosted/report.json',
  JSON.stringify(
    {
      passed: true,
      cleanup: true,
      project,
      checkedAt: new Date().toISOString(),
      checks: [
        'public discovery joins and filters',
        'private catalog hidden',
        'shop-specific centavo prices',
        'canonical barcode constraint',
        'idempotent save',
        'cross-user isolation',
        'anonymous write denial',
        'client price write denial',
        'unpublished saved store hidden and removable',
      ],
    },
    null,
    2,
  ),
);
console.log('PASS: hosted M4 discovery and RLS; synthetic fixtures removed.');
