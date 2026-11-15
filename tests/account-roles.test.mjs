import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {PGlite} from "@electric-sql/pglite";

test("account roles separate customer data from seller membership and commands", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated;
      create schema auth;
      create table auth.users(
        id uuid primary key,
        email text unique,
        raw_user_meta_data jsonb not null default '{}'::jsonb
      );
      create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema public, auth to anon, authenticated;
      grant execute on function auth.uid() to anon, authenticated;`);
    for (const file of [
      "20261102000100_identity_foundation.sql",
      "20261104000100_discovery.sql",
      "20261115000200_account_roles.sql",
    ]) {
      await db.exec(await readFile(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8"));
    }

    const customer = "00000000-0000-4000-8000-000000000001";
    const seller = "00000000-0000-4000-8000-000000000002";
    const fallback = "00000000-0000-4000-8000-000000000003";
    const shop = "10000000-0000-4000-8000-000000000001";
    await db.query(
      `insert into auth.users(id,email,raw_user_meta_data) values
       ($1,'customer@example.com','{"account_role":"customer"}'),
       ($2,'seller@example.com','{"account_role":"seller"}'),
       ($3,'fallback@example.com','{"account_role":"owner"}')`,
      [customer, seller, fallback],
    );
    assert.deepEqual(
      (await db.query("select id,account_role from public.profiles order by id")).rows,
      [
        {id: customer, account_role: "customer"},
        {id: seller, account_role: "seller"},
        {id: fallback, account_role: "customer"},
      ],
    );
    await db.query("insert into public.shops(id,name,is_published) values ($1,'Role shop',true)", [shop]);
    await assert.rejects(
      db.query("insert into public.shop_members(shop_id,user_id,role) values ($1,$2,'staff')", [shop, customer]),
      /seller_account_required/,
    );
    await db.query("insert into public.shop_members(shop_id,user_id,role) values ($1,$2,'owner')", [shop, seller]);

    await db.exec("set role authenticated");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [customer]);
    await db.query("insert into public.saved_stores(user_id,shop_id) values ($1,$2)", [customer, shop]);
    await assert.rejects(
      db.query("update public.profiles set account_role='seller' where id=$1", [customer]),
      /permission denied/,
    );
    await assert.rejects(
      db.query("select public.seller_command(null,'create_shop','{\"name\":\"Blocked\"}'::jsonb,$1,$2)", [crypto.randomUUID(), customer]),
      /seller_account_required/,
    );

    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [seller]);
    await assert.rejects(
      db.query("insert into public.saved_stores(user_id,shop_id) values ($1,$2)", [seller, shop]),
      /row-level security/,
    );
    assert.equal((await db.query("select * from public.saved_stores")).rows.length, 0);
  } finally {
    await db.close();
  }
});
