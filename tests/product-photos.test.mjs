import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
test('reference photos enforce count, size, ownership, private storage and feature isolation', async () => {
  const db = new PGlite(),
    owner = randomUUID(),
    staff = randomUUID();
  const as = async (role, id = '') => {
    await db.exec(`reset role; set role ${role}`);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  };
  const command = async (shop, action, payload) =>
    (
      await db.query(
        'select public.seller_command($1,$2,$3::jsonb,$4,$5) result',
        [shop, action, JSON.stringify(payload), randomUUID(), owner],
      )
    ).rows[0].result;
  try {
    await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema public,auth to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;
      create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;
      grant usage on schema storage to anon,authenticated;grant select on storage.objects to anon,authenticated;`);
    for (const file of [
      '20261102000100_identity_foundation.sql',
      '20261104000100_discovery.sql',
      '20261104000200_canonical_barcodes.sql',
      '20261105000100_seller_inventory.sql',
      '20261105000200_seller_actor_guard.sql',
      '20261105000400_product_reference_photos.sql',
    ])
      await db.exec(
        await readFile(
          new URL('../supabase/migrations/' + file, import.meta.url),
          'utf8',
        ),
      );
    for (const id of [owner, staff])
      await db.query('insert into auth.users values($1)', [id]);
    await as('authenticated', owner);
    const shop = (await command(null, 'create_shop', { name: 'Photo fixture' }))
      .shop_id;
    await command(shop, 'set_member', { user_id: staff, role: 'staff' });
    const product = (
      await command(shop, 'create_product', {
        name: 'Rice',
        description: '',
        category: 'pantry',
        unit: 'bag',
        is_published: false,
        price_centavos: 100,
      })
    ).product_id;
    const feature = new Array(512).fill(0);
    feature[0] = 1;
    const add = async (actor, hash, bytes = 1000) =>
      db.query(
        'select public.commit_product_photo($1,$2,$3,$4,$5,1024,800,$6,$7) id',
        [
          actor,
          product,
          randomUUID(),
          hash,
          bytes,
          feature,
          'ppshituv2-pplcnetv2-base-v1-center-1',
        ],
      );
    await assert.rejects(add(owner, 'a'.repeat(64)), /permission denied/);
    await as('service_role');
    await assert.rejects(add(staff, 'a'.repeat(64)), /permission_denied/);
    await assert.rejects(
      add(owner, 'a'.repeat(64), 160001),
      /check constraint/,
    );
    const photo = (await add(owner, 'a'.repeat(64))).rows[0].id;
    assert.equal((await add(owner, 'a'.repeat(64))).rows[0].id, photo);
    for (let i = 1; i < 8; i++) await add(owner, i.toString(16).repeat(64));
    await assert.rejects(add(owner, 'b'.repeat(64)), /photo_limit/);
    await db.exec('reset role');
    await db.query(
      'insert into storage.objects(bucket_id,name) values($1,$2)',
      ['product-photos', `${product}/${photo}.jpg`],
    );
    await as('anon');
    assert.equal(
      (await db.query('select * from public.product_photos')).rows.length,
      0,
    );
    assert.equal(
      (await db.query('select * from storage.objects')).rows.length,
      0,
    );
    await assert.rejects(
      db.query('select * from public.product_photo_features'),
      /permission denied/,
    );
    await as('authenticated', staff);
    assert.equal(
      (await db.query('select * from public.product_photos')).rows.length,
      8,
    );
    assert.equal(
      (await db.query('select * from storage.objects')).rows.length,
      1,
    );
    await assert.rejects(
      db.query('delete from public.product_photos'),
      /permission denied/,
    );
    await as('authenticated', owner);
    await command(shop, 'update_product', {
      product_id: product,
      revision: 0,
      name: 'Rice',
      description: '',
      category: 'pantry',
      unit: 'bag',
      is_published: true,
    });
    await as('anon');
    assert.equal(
      (await db.query('select * from public.product_photos')).rows.length,
      8,
    );
    await as('service_role');
    await assert.rejects(
      db.query('select public.remove_product_photo($1,$2)', [staff, photo]),
      /permission_denied/,
    );
    await db.query('select public.remove_product_photo($1,$2)', [owner, photo]);
    assert.equal(
      (await db.query('select * from public.product_photo_features')).rows
        .length,
      7,
    );
    await as('anon');
    assert.equal(
      (await db.query('select * from storage.objects')).rows.length,
      0,
    );
  } finally {
    await db.close();
  }
});
