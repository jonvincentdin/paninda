import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
test('product search tolerates word order, partial names and typos while enforcing publication', async () => {
  const db = new PGlite({ extensions: { pg_trgm } });
  try {
    await db.exec(
      `create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema public,auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;`,
    );
    for (const file of [
      '20261102000100_identity_foundation.sql',
      '20261104000100_discovery.sql',
      '20261104000200_canonical_barcodes.sql',
      '20261105000100_seller_inventory.sql',
      '20261105000200_seller_actor_guard.sql',
      '20261105000300_product_name_search.sql',
    ])
      await db.exec(
        await readFile(
          new URL(`../supabase/migrations/${file}`, import.meta.url),
          'utf8',
        ),
      );
    await db.exec(`insert into public.shops(id,name,is_published) values('10000000-0000-4000-8000-000000000001','Search shop',true);
      insert into public.products(id,name,category,unit,is_published) values('20000000-0000-4000-8000-000000000001','Jasmine Rice Premium 1 kg','pantry','bag',true),('20000000-0000-4000-8000-000000000002','Private jasmine rice','pantry','bag',false);
      insert into public.shop_products(shop_id,product_id,price_centavos,is_listed) select '10000000-0000-4000-8000-000000000001',id,5000,true from public.products;set role anon;`);
    for (const query of [
      'rice jasmine',
      'jasmin rice',
      'jasmine',
      'rice 1kg bag',
      'premium rice packet',
    ]) {
      const rows = await db.query(
        'select product_id from public.search_offerings($1,$2,$3,false,null,null,0)',
        [query, '', ''],
      );
      assert.deepEqual(
        rows.rows,
        [{ product_id: '20000000-0000-4000-8000-000000000001' }],
        query,
      );
    }
    assert.equal(
      (
        await db.query(
          "select * from public.search_offerings('toothpaste','','',false,null,null,0)",
        )
      ).rows.length,
      0,
    );
    assert.equal(
      (await db.query("select id from public.search_catalog('rice',0)")).rows
        .length,
      1,
    );
    await assert.rejects(
      db.query(
        "select * from public.search_inventory('10000000-0000-4000-8000-000000000001','rice',0)",
      ),
      /permission denied/,
    );
  } finally {
    await db.close();
  }
});
