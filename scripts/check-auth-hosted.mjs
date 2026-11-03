// Opt-in synthetic integration test. Never run in production or ordinary PR CI.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const project = 'wpmcwstoyzrcucmlxhgg';
assert.equal(
  process.env.PANINDA_TEST_PROJECT_REF,
  project,
  'Explicit development target required',
);
const url = `https://${project}.supabase.co`;
const secret = process.env.PANINDA_TEST_SECRET_KEY;
const publicKey = process.env.PANINDA_TEST_PUBLIC_KEY;
assert.ok(
  secret && publicKey,
  'Supply test credentials through the environment',
);
const options = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};
const admin = createClient(url, secret, options);
const guest = createClient(url, publicKey, options);
const users = [];
const shops = [randomUUID(), randomUUID()];
let passed = false;
const cleanupErrors = [];
function check(result, label) {
  assert.equal(
    result.error,
    null,
    `${label} failed (${result.error?.code ?? 'unknown'})`,
  );
  return result.data;
}
try {
  for (let i = 0; i < 3; i++) {
    const email = `paninda-m3-${randomUUID()}@example.com`;
    const password = `${randomUUID()}-Aa1!`;
    // generateLink creates a genuine unconfirmed Auth user without sending mail.
    const generated = check(
      await admin.auth.admin.generateLink({ type: 'signup', email, password }),
      'Generate signup confirmation',
    );
    users.push({
      id: generated.user.id,
      email,
      password,
      client: createClient(url, publicKey, options),
    });
    const account = users.at(-1);
    const unconfirmed = await account.client.auth.signInWithPassword({
      email,
      password,
    });
    assert.equal(unconfirmed.error?.code, 'email_not_confirmed');
    check(
      await account.client.auth.verifyOtp({
        token_hash: generated.properties.hashed_token,
        type: 'signup',
      }),
      'Confirm signup',
    );
    check(
      await account.client.auth.signInWithPassword({ email, password }),
      'Password login',
    );
  }
  check(
    await admin
      .from('shops')
      .insert(
        shops.map((id, i) => ({ id, name: `M3 disposable shop ${i + 1}` })),
      ),
    'Create test shops',
  );
  check(
    await admin.from('shop_members').insert([
      { shop_id: shops[0], user_id: users[0].id, role: 'owner' },
      { shop_id: shops[1], user_id: users[1].id, role: 'staff' },
    ]),
    'Create test memberships',
  );
  for (const table of ['profiles', 'shops', 'shop_members'])
    assert.ok(
      (await guest.from(table).select('*')).error,
      `Anonymous ${table} access must fail`,
    );
  for (let i = 0; i < users.length; i++) {
    const account = users[i];
    const profiles = check(
      await account.client.from('profiles').select('id'),
      'Read own profile',
    );
    assert.deepEqual(profiles, [{ id: account.id }]);
    const visible = check(
      await account.client.from('shops').select('id'),
      'Read shops',
    );
    assert.deepEqual(visible, i < 2 ? [{ id: shops[i] }] : []);
    const memberships = check(
      await account.client.from('shop_members').select('user_id'),
      'Read memberships',
    );
    assert.deepEqual(memberships, i < 2 ? [{ user_id: account.id }] : []);
  }
  const alice = users[0].client;
  assert.equal(
    check(
      await alice
        .from('profiles')
        .update({ display_name: 'M3 fixture' })
        .eq('id', users[0].id)
        .select('id'),
      'Own profile update',
    ).length,
    1,
  );
  assert.equal(
    check(
      await alice
        .from('profiles')
        .update({ display_name: 'Denied' })
        .eq('id', users[1].id)
        .select('id'),
      'Cross-profile update',
    ).length,
    0,
  );
  assert.ok(
    (
      await alice
        .from('profiles')
        .update({ created_at: new Date().toISOString() })
        .eq('id', users[0].id)
    ).error,
  );
  assert.ok(
    (
      await alice
        .from('shop_members')
        .insert({ shop_id: shops[1], user_id: users[0].id, role: 'owner' })
    ).error,
  );
  assert.ok(
    (
      await users[1].client
        .from('shop_members')
        .update({ role: 'owner' })
        .eq('user_id', users[1].id)
    ).error,
  );
  assert.ok((await alice.from('shops').insert({ name: 'Denied' })).error);
  const refreshed = check(await alice.auth.refreshSession(), 'Refresh session');
  assert.ok(refreshed.session?.access_token);
  const refreshToken = refreshed.session.refresh_token;
  check(await alice.auth.signOut({ scope: 'local' }), 'Device sign-out');
  assert.equal(
    check(await alice.auth.getSession(), 'Read signed-out state').session,
    null,
  );
  assert.ok(
    (await guest.auth.refreshSession({ refresh_token: refreshToken })).error,
    'Signed-out refresh token must be revoked',
  );
  passed = true;
} finally {
  // Only records created by this run are removed; memberships first satisfy FKs.
  for (const id of shops) {
    const memberships = await admin
      .from('shop_members')
      .delete()
      .eq('shop_id', id);
    if (memberships.error) cleanupErrors.push('membership cleanup');
    const shop = await admin.from('shops').delete().eq('id', id);
    if (shop.error) cleanupErrors.push('shop cleanup');
  }
  for (const user of users) {
    const result = await admin.auth.admin.deleteUser(user.id);
    if (result.error) cleanupErrors.push('Auth fixture cleanup');
  }
  assert.deepEqual(cleanupErrors, [], 'Fixture cleanup must succeed');
}
assert.ok(passed);
mkdirSync('.work/m3-hosted', { recursive: true });
writeFileSync(
  '.work/m3-hosted/report.json',
  JSON.stringify(
    {
      project,
      passed,
      cleanup: true,
      checkedAt: new Date().toISOString(),
      checks: [
        'unconfirmed login denied',
        'server confirmation token accepted',
        'password login',
        'own-profile read and update',
        'anonymous denial',
        'cross-user update denied',
        'protected columns denied',
        'shop isolation',
        'customer has no memberships',
        'role escalation denied',
        'refresh',
        'device sign-out',
        'refresh-token revocation',
      ],
      limitations: [
        'confirmation tokens generated by admin without email delivery',
        'native devices not tested',
      ],
    },
    null,
    2,
  ),
);
console.log(
  'PASS: hosted Auth and RLS boundaries; all synthetic fixtures removed. No email delivery claimed.',
);
