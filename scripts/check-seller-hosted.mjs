// Opt-in dedicated-development validation. Never sends mail; cleans only its fixtures.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
const project = 'wpmcwstoyzrcucmlxhgg';
assert.equal(process.env.PANINDA_TEST_PROJECT_REF, project);
assert.ok(
  process.env.PANINDA_TEST_SECRET_KEY && process.env.PANINDA_TEST_PUBLIC_KEY,
);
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
  products = [];
const ok = (result) => {
  assert.equal(result.error, null, result.error?.code);
  return result.data;
};
const call = (client, shop, action, payload, operation = randomUUID()) =>
  client.rpc('seller_command', {
    p_shop_id: shop,
    p_action: action,
    p_payload: payload,
    p_operation_id: operation,
    p_expected_actor: users.find((user) => user.client === client)?.id,
  });
try {
  for (let i = 0; i < 4; i++) {
    const email = `m5-${randomUUID()}@example.com`,
      password = `${randomUUID()}Aa1!`;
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
    users.push({ id: user.id, client });
    ok(await client.auth.signInWithPassword({ email, password }));
  }
  const [owner, manager, staff, outsider] = users;
  for (let i = 0; i < 2; i++)
    shops.push(
      ok(
        await call(owner.client, null, 'create_shop', {
          name: `M5 disposable ${i}`,
        }),
      ).shop_id,
    );
  const shop = shops[0];
  ok(
    await call(owner.client, shop, 'set_member', {
      user_id: manager.id,
      role: 'manager',
    }),
  );
  ok(
    await call(owner.client, shop, 'set_member', {
      user_id: staff.id,
      role: 'staff',
    }),
  );
  const product = ok(
    await call(manager.client, shop, 'create_product', {
      name: 'M5 synthetic rice',
      description: '',
      category: 'pantry',
      unit: '1 kg',
      is_published: true,
      price_centavos: 6200,
    }),
  ).product_id;
  products.push(product);
  ok(
    await call(owner.client, shops[1], 'attach_product', {
      product_id: product,
      price_centavos: 6400,
    }),
  );
  assert.ok(
    (
      await call(manager.client, shop, 'set_member', {
        user_id: outsider.id,
        role: 'owner',
      })
    ).error,
  );
  assert.ok(
    (await call(owner.client, shop, 'remove_member', { user_id: owner.id }))
      .error,
  );
  assert.ok(
    (
      await call(staff.client, shops[1], 'adjust_stock', {
        product_id: product,
        delta: 1,
        reason: 'Denied',
      })
    ).error,
  );
  assert.ok(
    (
      await call(staff.client, shop, 'update_listing', {
        product_id: product,
        price_centavos: 1,
        is_listed: true,
        availability: 'available',
        revision: 0,
      })
    ).error,
  );
  ok(
    await call(staff.client, shop, 'adjust_stock', {
      product_id: product,
      delta: 10,
      reason: 'Opening count',
    }),
  );
  const removals = await Promise.all(
    [1, 2].map(() =>
      call(staff.client, shop, 'adjust_stock', {
        product_id: product,
        delta: -8,
        reason: 'Concurrent correction',
      }),
    ),
  );
  assert.equal(
    removals.filter((r) => !r.error).length,
    1,
    'Exactly one competing subtraction may succeed',
  );
  const increments = await Promise.all(
    Array.from({ length: 10 }, () =>
      call(staff.client, shop, 'adjust_stock', {
        product_id: product,
        delta: 1,
        reason: 'Parallel delivery',
      }),
    ),
  );
  increments.forEach(ok);
  const op = randomUUID(),
    payload = { product_id: product, delta: 3, reason: 'Retried delivery' };
  const repeats = await Promise.all(
    Array.from({ length: 5 }, () =>
      call(staff.client, shop, 'adjust_stock', payload, op),
    ),
  );
  repeats.forEach((r) => assert.equal(ok(r).quantity, 15));
  assert.ok(
    (
      await call(
        staff.client,
        shop,
        'adjust_stock',
        { ...payload, delta: 4 },
        op,
      )
    ).error,
  );
  const balance = ok(
    await staff.client
      .from('inventory_balances')
      .select('quantity')
      .eq('shop_id', shop)
      .eq('product_id', product)
      .single(),
  );
  assert.equal(balance.quantity, 15);
  const movements = ok(
    await staff.client
      .from('inventory_movements')
      .select('delta,quantity_after')
      .eq('shop_id', shop),
  );
  assert.equal(movements.length, 13);
  assert.equal(
    movements.reduce((sum, row) => sum + row.delta, 0),
    15,
  );
  for (const table of [
    'inventory_balances',
    'inventory_movements',
    'shop_audit_log',
  ]) {
    assert.deepEqual(
      ok(await outsider.client.from(table).select('*').in('shop_id', shops)),
      [],
    );
    assert.ok((await guest.from(table).select('*')).error);
  }
  assert.ok(
    (
      await staff.client
        .from('inventory_balances')
        .update({ quantity: 999 })
        .eq('shop_id', shop)
    ).error,
  );
  assert.ok(
    (
      await staff.client
        .from('inventory_movements')
        .delete()
        .eq('shop_id', shop)
    ).error,
  );
  const listing = {
    product_id: product,
    price_centavos: 6300,
    is_listed: true,
    availability: 'available',
    revision: 0,
  };
  const edits = await Promise.all([
    call(manager.client, shop, 'update_listing', listing),
    call(owner.client, shop, 'update_listing', {
      ...listing,
      price_centavos: 6500,
    }),
  ]);
  assert.equal(
    edits.filter((r) => !r.error).length,
    1,
    'Stale concurrent edit must be rejected',
  );
  ok(await call(owner.client, shop, 'remove_member', { user_id: staff.id }));
  assert.ok(
    (await call(staff.client, shop, 'adjust_stock', payload, op)).error,
    'Revoked member cannot replay',
  );
  assert.deepEqual(
    ok(
      await staff.client
        .from('inventory_balances')
        .select('*')
        .eq('shop_id', shop),
    ),
    [],
  );
  ok(await call(owner.client, shop, 'transfer_owner', { user_id: manager.id }));
  assert.ok(
    (await call(owner.client, shop, 'remove_member', { user_id: manager.id }))
      .error,
  );
  ok(await call(manager.client, shop, 'archive_shop', {}));
  assert.ok((await call(manager.client, shop, 'adjust_stock', payload)).error);
  ok(await call(manager.client, shop, 'restore_shop', {}));
} finally {
  if (shops.length) {
    for (const table of [
      'seller_operations',
      'shop_audit_log',
      'inventory_movements',
      'inventory_balances',
      'shop_products',
    ])
      ok(await admin.from(table).delete().in('shop_id', shops));
    if (products.length) {
      ok(
        await admin
          .from('product_identifiers')
          .delete()
          .in('product_id', products),
      );
      ok(await admin.from('products').delete().in('id', products));
    }
    ok(await admin.from('shop_members').delete().in('shop_id', shops));
    ok(await admin.from('shops').delete().in('id', shops));
  }
  for (const user of users) ok(await admin.auth.admin.deleteUser(user.id));
}
mkdirSync('.work/m5-hosted', { recursive: true });
writeFileSync(
  '.work/m5-hosted/report.json',
  JSON.stringify(
    {
      passed: true,
      cleanup: true,
      project,
      checkedAt: new Date().toISOString(),
      checks: [
        'negative stock concurrency',
        'parallel additions no lost updates',
        'concurrent duplicate operations exactly once',
        'stale listing edits',
        'shop and role isolation',
        'immutable history',
        'revocation and replay',
        'owner transfer',
        'archive protection',
      ],
    },
    null,
    2,
  ),
);
console.log(
  'PASS: hosted seller roles, concurrent stock integrity and idempotency; fixtures removed.',
);
