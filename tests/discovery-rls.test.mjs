import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('discovery publication and Saved Stores boundaries execute in PostgreSQL', async () => {
  const db = new PGlite();
  const userA = '00000000-0000-4000-8000-000000000001';
  const userB = '00000000-0000-4000-8000-000000000002';
  const shop = '10000000-0000-4000-8000-000000000001';
  const draft = '10000000-0000-4000-8000-000000000002';
  const product = '20000000-0000-4000-8000-000000000001';
  const privateProduct = '20000000-0000-4000-8000-000000000002';
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema public,auth to anon,authenticated;
      grant execute on function auth.uid() to anon,authenticated;`);
    for (const file of [
      '20261102000100_identity_foundation.sql',
      '20261104000100_discovery.sql',
      '20261104000200_canonical_barcodes.sql',
    ]) {
      await db.exec(
        await readFile(
          new URL(`../supabase/migrations/${file}`, import.meta.url),
          'utf8',
        ),
      );
    }
    await db.query('insert into auth.users(id) values ($1),($2)', [
      userA,
      userB,
    ]);
    await db.query(
      "insert into public.shops(id,name,is_published) values ($1,'Public shop',true),($2,'Private shop',false)",
      [shop, draft],
    );
    await db.query(
      "insert into public.products(id,name,category,unit,is_published) values ($1,'Public rice','pantry','kg',true),($2,'Private rice','pantry','kg',false)",
      [product, privateProduct],
    );
    await db.query(
      "insert into public.product_identifiers(product_id,barcode) values ($1,'04800000000002'),($2,'04800000000019')",
      [product, privateProduct],
    );
    await db.query(
      'insert into public.shop_products(shop_id,product_id,price_centavos,is_listed) values ($1,$2,5000,true),($3,$2,6000,true),($1,$4,7000,true)',
      [shop, product, draft, privateProduct],
    );
    await assert.rejects(
      db.query('update public.shop_products set price_centavos=-1'),
      /check constraint/,
    );
    await db.exec('set role anon');
    assert.deepEqual((await db.query('select id from public.shops')).rows, [
      { id: shop },
    ]);
    assert.deepEqual((await db.query('select id from public.products')).rows, [
      { id: product },
    ]);
    assert.equal(
      (await db.query('select * from public.shop_products')).rows.length,
      1,
    );
    assert.equal(
      (await db.query('select * from public.product_identifiers')).rows.length,
      1,
    );
    await assert.rejects(
      db.query('select * from public.shop_members'),
      /permission denied/,
    );
    await assert.rejects(
      db.query('select * from public.saved_stores'),
      /permission denied/,
    );
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
      userA,
    ]);
    await db.query(
      'insert into public.saved_stores(user_id,shop_id) values ($1,$2)',
      [userA, shop],
    );
    await assert.rejects(
      db.query(
        'insert into public.saved_stores(user_id,shop_id) values ($1,$2)',
        [userA, shop],
      ),
      /duplicate key/,
    );
    await assert.rejects(
      db.query(
        'insert into public.saved_stores(user_id,shop_id) values ($1,$2)',
        [userB, shop],
      ),
      /row-level security/,
    );
    await assert.rejects(
      db.query(
        'insert into public.saved_stores(user_id,shop_id) values ($1,$2)',
        [userA, draft],
      ),
      /row-level security/,
    );
    await assert.rejects(
      db.query('update public.shop_products set price_centavos=1'),
      /permission denied/,
    );
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
      userB,
    ]);
    assert.equal(
      (await db.query('select * from public.saved_stores')).rows.length,
      0,
    );
    assert.equal(
      (await db.query('delete from public.saved_stores returning *')).rows
        .length,
      0,
    );
    await db.exec('reset role');
    await db.query('update public.shops set archived_at=now() where id=$1', [
      shop,
    ]);
    await db.exec('set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
      userA,
    ]);
    assert.equal(
      (await db.query('select id from public.shops')).rows.length,
      0,
    );
    assert.equal(
      (await db.query('select * from public.shop_products')).rows.length,
      0,
    );
    assert.equal(
      (await db.query('select * from public.saved_stores')).rows.length,
      1,
    );
    assert.equal(
      (await db.query('delete from public.saved_stores returning *')).rows
        .length,
      1,
    );
  } finally {
    await db.close();
  }
});
