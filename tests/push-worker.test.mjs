import test from "node:test";
import assert from "node:assert/strict";
import { sendPushes } from "../worker/site.js";

const b64url = (bytes) => Buffer.from(bytes).toString("base64url");

test("worker signs a VAPID push per claimed subscription and drops gone ones", async () => {
  const pair = await crypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"],
  );
  const pub = b64url(await crypto.subtle.exportKey("raw", pair.publicKey));
  const env = {
    SUPABASE_URL: "https://db.example.test",
    SUPABASE_SECRET_KEY: "sb_secret_test",
    VAPID_PUBLIC_KEY: pub,
    VAPID_SUBJECT: "https://merryme.example.test",
    VAPID_PRIVATE_JWK: JSON.stringify(
      await crypto.subtle.exportKey("jwk", pair.privateKey),
    ),
  };
  const live = "https://web.push.apple.com/live-device";
  const gone = "https://fcm.googleapis.com/fcm/send/gone-device";
  const calls = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).endsWith("/rpc/claim_pushes"))
      return Response.json([{ endpoint: live }, { endpoint: gone }]);
    if (url === gone) return new Response(null, { status: 410 });
    return new Response(null, { status: 201 });
  };
  try {
    assert.equal(await sendPushes(env), 1);
  } finally {
    globalThis.fetch = real;
  }
  const claim = calls.find((c) => c.url.endsWith("/rpc/claim_pushes"));
  assert.equal(claim.init.headers.apikey, "sb_secret_test");

  const push = calls.find((c) => c.url === live);
  assert.equal(push.init.method, "POST");
  assert.equal(push.init.headers.TTL, "86400");
  const [, token, k] = push.init.headers.Authorization.match(
    /^vapid t=([^,]+), k=(.+)$/,
  );
  assert.equal(k, pub);
  const [head, body, sig] = token.split(".");
  const claims = JSON.parse(Buffer.from(body, "base64url"));
  assert.equal(claims.aud, "https://web.push.apple.com");
  assert.equal(claims.sub, env.VAPID_SUBJECT);
  assert.ok(claims.exp > Date.now() / 1000);
  assert.ok(
    await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      pair.publicKey,
      Buffer.from(sig, "base64url"),
      new TextEncoder().encode(head + "." + body),
    ),
  );

  const drop = calls.find((c) => c.url.endsWith("/rpc/drop_push"));
  assert.deepEqual(JSON.parse(drop.init.body), { gone });
});

test("worker does nothing until its secrets are set", async () => {
  const real = globalThis.fetch;
  globalThis.fetch = () => assert.fail("no request expected");
  try {
    assert.equal(await sendPushes({ SUPABASE_URL: "https://x.test" }), 0);
  } finally {
    globalThis.fetch = real;
  }
});
