import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('identity migration enforces actual PostgreSQL role and row boundaries', async () => {
  const db = new PGlite();
  try {
    // Minimal Supabase Auth contract for isolated SQL tests, not a hosted Auth emulator.
    await db.exec(`create role anon; create role authenticated;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema public, auth to anon, authenticated;
      grant execute on function auth.uid() to anon, authenticated;`);
    await db.exec(
      await readFile(
        new URL(
          '../supabase/migrations/20261102000100_identity_foundation.sql',
          import.meta.url,
        ),
        'utf8',
      ),
    );
    const alice = '00000000-0000-4000-8000-000000000001';
    const bob = '00000000-0000-4000-8000-000000000002';
    const customer = '00000000-0000-4000-8000-000000000003';
    const shopA = '10000000-0000-4000-8000-000000000001';
    const shopB = '10000000-0000-4000-8000-000000000002';
    await db.query('insert into auth.users(id) values ($1),($2),($3)', [
      alice,
      bob,
      customer,
    ]);
    await db.query('insert into public.shops(id,name) values ($1,$2),($3,$4)', [
      shopA,
      'Test A',
      shopB,
      'Test B',
    ]);
    await db.query(
      'insert into public.shop_members(shop_id,user_id,role) values ($1,$2,$3),($4,$5,$6)',
      [shopA, alice, 'owner', shopB, bob, 'staff'],
    );
    await db.exec('set role anon');
    for (const table of ['profiles', 'shops', 'shop_members']) {
      await assert.rejects(
        db.query(`select * from public.${table}`),
        /permission denied/,
      );
    }
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
      alice,
    ]);
    assert.deepEqual((await db.query('select id from public.profiles')).rows, [
      { id: alice },
    ]);
    assert.deepEqual((await db.query('select id from public.shops')).rows, [
      { id: shopA },
    ]);
    assert.equal(
      (await db.query('select * from public.shop_members')).rows.length,
      1,
    );
    assert.equal(
      (
        await db.query(
          'update public.profiles set display_name=$1 where id=$2 returning id',
          ['Alice', alice],
        )
      ).rows.length,
      1,
    );
    assert.equal(
      (
        await db.query(
          'update public.profiles set display_name=$1 where id=$2 returning id',
          ['Attack', bob],
        )
      ).rows.length,
      0,
    );
    await assert.rejects(
      db.query('update public.profiles set id=$1 where id=$2', [bob, alice]),
      /permission denied/,
    );
    await assert.rejects(
      db.query("insert into public.shop_members values ($1,$2,'owner',now())", [
        shopB,
        alice,
      ]),
      /permission denied/,
    );
    await assert.rejects(
      db.query("update public.shop_members set role='owner'"),
      /permission denied/,
    );
    await assert.rejects(
      db.query("insert into public.shops(name) values ('Unauthorized')"),
      /permission denied/,
    );
    await assert.rejects(
      db.query('delete from public.profiles'),
      /permission denied/,
    );
    await assert.rejects(
      db.query('select public.create_user_profile()'),
      /permission denied/,
    );
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
      customer,
    ]);
    assert.equal((await db.query('select * from public.shops')).rows.length, 0);
    assert.equal(
      (await db.query('select * from public.shop_members')).rows.length,
      0,
    );
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
      bob,
    ]);
    assert.deepEqual((await db.query('select id from public.shops')).rows, [
      { id: shopB },
    ]);
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
    assert.equal(
      (await db.query('select * from public.profiles')).rows.length,
      0,
    );
  } finally {
    await db.close();
  }
});
