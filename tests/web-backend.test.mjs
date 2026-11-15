import assert from "node:assert/strict";
import { test } from "node:test";

import { readBackendConfig } from "../src/lib/supabase/config.js";
import { parseCode } from "../src/lib/supabase/codes.js";
import { literalSearch } from "../src/lib/supabase/discovery.js";
import { searchProductByPhoto } from "../src/lib/supabase/recognition.js";
import { runSellerCommand } from "../src/lib/supabase/seller.js";
import {
  confirmEmailVerification,
  requestEmailVerification,
  signIn,
  signUp,
} from "../src/lib/supabase/auth.js";

test("public backend configuration never requires a secret key", () => {
  const config = readBackendConfig({
    VITE_SUPABASE_URL: "https://example.supabase.co",
    VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture",
    VITE_PRODUCT_RECOGNITION_URL: "http://127.0.0.1:9411/recognize",
  });
  assert.equal(config.supabaseReady, true);
  assert.equal(config.recognitionReady, true);
  assert.equal("serviceRoleKey" in config, false);
});

test("barcode and Paninda codes are parsed without accepting foreign origins", () => {
  assert.deepEqual(parseCode("04800000000002"), {
    kind: "barcode",
    barcode: "04800000000002",
  });
  assert.equal(
    parseCode(
      "https://attacker.invalid/product?id=20000000-0000-4000-8000-000000000001",
      "https://paninda.test",
    ),
    null,
  );
});

test("discovery search escapes PostgREST wildcard characters", () => {
  assert.equal(literalSearch("  rice%_\\  "), "rice\\%\\_\\\\");
});

test("photo recognition sends shop scope and accepts title-only results", async () => {
  let request;
  const result = await searchProductByPhoto({
    image: new Blob(["photo"], { type: "image/jpeg" }),
    accessToken: "fixture-token",
    shopId: "10000000-0000-4000-8000-000000000001",
    endpoint: "https://recognition.invalid/recognize",
    fetchImpl: async (url, init) => {
      request = { url, init };
      return new Response(JSON.stringify({ title: "Jasmine rice" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });
  assert.deepEqual(result, { title: "Jasmine rice" });
  assert.equal(request.init.headers.Authorization, "Bearer fixture-token");
  assert.equal(
    request.init.body.get("shop_id"),
    "10000000-0000-4000-8000-000000000001",
  );
});

test("photo recognition rejects response fields that could prefill products", async () => {
  await assert.rejects(
    searchProductByPhoto({
      image: new Blob(["photo"]),
      endpoint: "https://recognition.invalid/recognize",
      fetchImpl: async () =>
        new Response(JSON.stringify({ title: "Rice", price: 5000 })),
    }),
    /invalid response/,
  );
});

test("seller mutations preserve actor guard and idempotency arguments", async () => {
  let call;
  const client = {
    rpc: async (name, args) => {
      call = { name, args };
      return { data: { quantity: 12 }, error: null };
    },
  };
  const data = await runSellerCommand(client, {
    shopId: "10000000-0000-4000-8000-000000000001",
    action: "adjust_stock",
    payload: { delta: 2 },
    operationId: "30000000-0000-4000-8000-000000000001",
    actorId: "00000000-0000-4000-8000-000000000001",
  });
  assert.deepEqual(data, { quantity: 12 });
  assert.equal(call.name, "seller_command");
  assert.equal(
    call.args.p_expected_actor,
    "00000000-0000-4000-8000-000000000001",
  );
  assert.equal(
    call.args.p_operation_id,
    "30000000-0000-4000-8000-000000000001",
  );
});

test("optional email verification sends a non-signup magic link to settings", async () => {
  let request;
  const originalWindow = globalThis.window;
  globalThis.window = {
    location: { origin: "https://paninda.test", pathname: "/app/" },
  };
  try {
    const client = {
      auth: {
        signInWithOtp: async (value) => {
          request = value;
          return { data: {}, error: null };
        },
      },
    };
    await requestEmailVerification(client, "  alex@example.com ");
    assert.deepEqual(request, {
      email: "alex@example.com",
      options: {
        shouldCreateUser: false,
        emailRedirectTo: "https://paninda.test/app/#/settings?verify_email=1",
      },
    });
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test("email proof confirmation reports an expired or non-email session", async () => {
  await assert.rejects(
    confirmEmailVerification({
      rpc: async () => ({
        data: null,
        error: { message: "recent_email_proof_required" },
      }),
    }),
    /newest verification link/,
  );
});

test("signup persists the selected account type in trusted profile input", async () => {
  let request;
  await signUp({
    auth: {
      signUp: async value => {
        request = value;
        return {data: {user: {id: "user-1"}, session: {access_token: "token"}}, error: null};
      },
    },
  }, {email: " seller@example.com ", password: "long-password", role: "seller"});
  assert.equal(request.email, "seller@example.com");
  assert.deepEqual(request.options.data, {account_role: "seller"});
});

test("signup with existing credentials signs in and returns the active session", async () => {
  let passwordSignIn = 0;
  const query = {
    select() { return this; },
    eq() { return this; },
    async single() {
      return {data: {id: "user-1", display_name: "Jon", email_verified_at: null, account_role: "customer"}, error: null};
    },
  };
  const client = {
    auth: {
      signUp: async () => ({data: {user: {id: "user-1", identities: []}, session: null}, error: null}),
      signInWithPassword: async () => {
        passwordSignIn += 1;
        return {data: {user: {id: "user-1"}, session: {access_token: "active"}}, error: null};
      },
      signOut: async () => ({data: {}, error: null}),
    },
    from: () => query,
  };
  const result = await signUp(client, {email: "jon@example.com", password: "long-password", role: "customer"});
  assert.equal(result.session.access_token, "active");
  assert.equal(result.existingAccount, true);
  assert.equal(passwordSignIn, 1);
});

test("sign-in rejects a valid account used through the wrong role", async () => {
  let signedOut = false;
  const query = {
    select() { return this; },
    eq() { return this; },
    async single() {
      return {data: {id: "user-1", display_name: "Jamie", email_verified_at: null, account_role: "seller"}, error: null};
    },
  };
  const client = {
    auth: {
      signInWithPassword: async () => ({data: {user: {id: "user-1"}, session: {access_token: "token"}}, error: null}),
      signOut: async () => { signedOut = true; return {data: {}, error: null}; },
    },
    from: () => query,
  };
  await assert.rejects(
    signIn(client, {email: "seller@example.com", password: "long-password", role: "customer"}),
    /belongs to a Seller account/,
  );
  assert.equal(signedOut, true);
});
