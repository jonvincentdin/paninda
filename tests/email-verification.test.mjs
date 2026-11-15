import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {PGlite} from "@electric-sql/pglite";

test("optional email proof requires a recent OTP or magic-link session", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated;
      create schema auth; create table auth.users(id uuid primary key, email text not null);
      create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create function auth.jwt() returns jsonb language sql stable as
      $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
      grant usage on schema public, auth to anon, authenticated;
      grant execute on function auth.uid(), auth.jwt() to anon, authenticated;`);
    for (const file of [
      "20261102000100_identity_foundation.sql",
      "20261115000100_optional_email_verification.sql",
    ]) {
      await db.exec(await readFile(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8"));
    }

    const userId = "00000000-0000-4000-8000-000000000001";
    await db.query("insert into auth.users(id,email) values ($1,$2)", [userId, "alex@example.com"]);
    await db.exec("set role authenticated");
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId]);

    const passwordClaims = JSON.stringify({
      email: "alex@example.com",
      amr: [{method: "password", timestamp: Math.floor(Date.now() / 1000)}],
    });
    await db.query("select set_config('request.jwt.claims', $1, false)", [passwordClaims]);
    await assert.rejects(db.query("select public.confirm_own_email_access()"), /recent_email_proof_required/);

    const magicLinkClaims = JSON.stringify({
      email: "alex@example.com",
      amr: [{method: "magiclink", timestamp: Math.floor(Date.now() / 1000)}],
    });
    await db.query("select set_config('request.jwt.claims', $1, false)", [magicLinkClaims]);
    const result = await db.query("select public.confirm_own_email_access() as verified_at");
    assert.ok(result.rows[0].verified_at);
    assert.ok((await db.query("select email_verified_at from public.profiles")).rows[0].email_verified_at);

    const wrongEmailClaims = JSON.stringify({
      email: "attacker@example.com",
      amr: [{method: "otp", timestamp: Math.floor(Date.now() / 1000)}],
    });
    await db.query("select set_config('request.jwt.claims', $1, false)", [wrongEmailClaims]);
    await assert.rejects(db.query("select public.confirm_own_email_access()"), /recent_email_proof_required/);
  } finally {
    await db.close();
  }
});
