import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('seller commands enforce roles, idempotency, stock integrity and audit isolation', async () => {
  const db = new PGlite();
  const owner = randomUUID(),
    manager = randomUUID(),
    staff = randomUUID(),
    outsider = randomUUID();
  let actor;
  const as = async (id) => {
    actor = id;
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  };
  const command = async (shop, action, payload, operation = randomUUID()) =>
    (
      await db.query(
        'select public.seller_command($1,$2,$3::jsonb,$4,$5) result',
        [shop, action, JSON.stringify(payload), operation, actor],
      )
    ).rows[0].result;
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema public,auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated;`);
    for (const file of [
      '20261102000100_identity_foundation.sql',
      '20261104000100_discovery.sql',
      '20261104000200_canonical_barcodes.sql',
      '20261105000100_seller_inventory.sql',
      '20261105000200_seller_actor_guard.sql',
    ])
      await db.exec(
        await readFile(
          new URL(`../supabase/migrations/${file}`, import.meta.url),
          'utf8',
        ),
      );
    for (const id of [owner, manager, staff, outsider])
      await db.query('insert into auth.users(id) values($1)', [id]);
    await as(owner);
    await assert.rejects(
      db.query('select public.seller_command(null,$1,$2::jsonb,$3,$4)', [
        'create_shop',
        JSON.stringify({ name: 'Wrong actor' }),
        randomUUID(),
        outsider,
      ]),
      /permission_denied/,
    );
    await assert.rejects(
      db.query('select public.seller_execute(null,$1,$2::jsonb,$3)', [
        'create_shop',
        JSON.stringify({ name: 'Bypass' }),
        randomUUID(),
      ]),
      /permission denied/,
    );
    const createId = randomUUID();
    const shop = (
      await command(null, 'create_shop', { name: 'Test shop' }, createId)
    ).shop_id;
    assert.equal(
      (await command(null, 'create_shop', { name: 'Test shop' }, createId))
        .shop_id,
      shop,
    );
    await assert.rejects(
      command(null, 'create_shop', { name: 'Different' }, createId),
      /operation_conflict/,
    );
    const otherShop = (
      await command(null, 'create_shop', { name: 'Second shop' })
    ).shop_id;
    await command(shop, 'set_member', { user_id: manager, role: 'manager' });
    await command(shop, 'set_member', { user_id: staff, role: 'staff' });
    await assert.rejects(
      command(shop, 'remove_member', { user_id: owner }),
      /last_owner/,
    );
    await as(manager);
    await assert.rejects(
      command(shop, 'set_member', { user_id: outsider, role: 'staff' }),
      /permission_denied/,
    );
    const product = (
      await command(shop, 'create_product', {
        name: 'Rice',
        description: '',
        category: 'pantry',
        unit: '1 kg',
        is_published: true,
        price_centavos: 6000,
      })
    ).product_id;
    await command(shop, 'set_barcode', {
      product_id: product,
      barcode: '04800000000002',
    });
    await command(shop, 'update_listing', {
      product_id: product,
      price_centavos: 6100,
      is_listed: true,
      availability: 'available',
      revision: 0,
    });
    await assert.rejects(
      command(shop, 'update_listing', {
        product_id: product,
        price_centavos: 6200,
        is_listed: true,
        availability: 'available',
        revision: 0,
      }),
      /stale_revision/,
    );
    await assert.rejects(
      command(shop, 'update_listing', {
        product_id: product,
        price_centavos: -1,
        is_listed: true,
        availability: 'available',
        revision: 1,
      }),
      /check constraint/,
    );
    assert.equal(
      (await db.query('select * from public.products')).rows.length,
      1,
    );
    assert.equal(
      (await db.query('select * from public.shop_products')).rows.length,
      1,
    );
    await as(staff);
    assert.equal(
      (await db.query('select * from public.shop_members')).rows.length,
      1,
    );
    await assert.rejects(
      command(shop, 'update_product', {
        product_id: product,
        name: 'Forged',
        description: '',
        category: 'pantry',
        unit: 'kg',
        is_published: true,
        revision: 0,
      }),
      /permission_denied/,
    );
    const adjustment = randomUUID(),
      payload = { product_id: product, delta: 10, reason: 'Opening count' };
    assert.equal(
      (await command(shop, 'adjust_stock', payload, adjustment)).quantity,
      10,
    );
    assert.equal(
      (await command(shop, 'adjust_stock', payload, adjustment)).quantity,
      10,
    );
    assert.equal(
      (await db.query('select * from public.inventory_movements')).rows.length,
      1,
    );
    await assert.rejects(
      command(shop, 'adjust_stock', { ...payload, delta: -11 }),
      /insufficient_stock/,
    );
    await assert.rejects(
      command(shop, 'adjust_stock', { ...payload, delta: 0 }),
      /invalid_input/,
    );
    await assert.rejects(
      command(shop, 'adjust_stock', { ...payload, delta: 1000000000 }),
      /stock_limit/,
    );
    await assert.rejects(
      command(shop, 'adjust_stock', { ...payload, reason: '' }),
      /check constraint/,
    );
    await assert.rejects(
      db.exec('update public.inventory_balances set quantity=999'),
      /permission denied/,
    );
    await assert.rejects(
      db.exec('delete from public.inventory_movements'),
      /permission denied/,
    );
    await assert.rejects(
      command(otherShop, 'adjust_stock', payload),
      /permission_denied/,
    );
    await as(outsider);
    for (const table of [
      'inventory_balances',
      'inventory_movements',
      'shop_audit_log',
    ])
      assert.deepEqual(
        (await db.query(`select * from public.${table}`)).rows,
        [],
      );
    await assert.rejects(
      command(shop, 'adjust_stock', payload),
      /permission_denied/,
    );
    await as(owner);
    await command(otherShop, 'attach_product', {
      product_id: product,
      price_centavos: 7000,
    });
    await assert.rejects(
      command(otherShop, 'update_product', {
        product_id: product,
        name: 'Hijack',
        description: '',
        category: 'pantry',
        unit: 'kg',
        is_published: true,
        revision: 0,
      }),
      /permission_denied/,
    );
    await command(shop, 'remove_member', { user_id: staff });
    await as(staff);
    await assert.rejects(
      command(shop, 'adjust_stock', payload, adjustment),
      /permission_denied/,
    );
    await as(owner);
    await command(shop, 'archive_shop', {});
    await assert.rejects(
      command(shop, 'adjust_stock', payload),
      /shop_archived/,
    );
    await command(shop, 'restore_shop', {});
    await command(shop, 'transfer_owner', { user_id: manager });
    await assert.rejects(
      command(shop, 'remove_member', { user_id: manager }),
      /permission_denied/,
    );
    await as(manager);
    await assert.rejects(
      command(shop, 'set_member', { user_id: manager, role: 'staff' }),
      /last_owner/,
    );
    await db.exec('reset role; set role anon');
    await assert.rejects(
      command(shop, 'adjust_stock', payload),
      /permission denied/,
    );
    await assert.rejects(
      db.exec('select * from public.inventory_balances'),
      /permission denied/,
    );
  } finally {
    await db.close();
  }
});
