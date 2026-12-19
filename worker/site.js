// The site's Cloudflare Worker. Pages and files come straight from the built
// assets; once a minute it also sends web pushes for newly delivered cards.
//
// Pushes carry no data, so nothing needs encrypting: the push service only
// wakes the browser, and public/sw.js shows the notice. Each request is
// signed with the site's VAPID key (RFC 8292).
//
// Settings (Cloudflare → Worker → Settings → Variables and Secrets):
//   SUPABASE_URL, VAPID_PUBLIC_KEY, VAPID_SUBJECT  plain, in wrangler.jsonc
//   SUPABASE_SECRET_KEY  secret: Supabase's secret (service role) API key
//   VAPID_PRIVATE_JWK    secret: the private half of the VAPID key, as JWK
// Until both secrets exist the schedule does nothing.

const text = new TextEncoder();
const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
const part = (json) => b64url(text.encode(JSON.stringify(json)));

// The Authorization header for one push service, valid for 12 hours.
export async function vapid(env, key, endpoint, now = Date.now()) {
  const head = part({ typ: "JWT", alg: "ES256" });
  const body = part({
    aud: new URL(endpoint).origin,
    exp: Math.floor(now / 1000) + 12 * 3600,
    sub: env.VAPID_SUBJECT,
  });
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    text.encode(head + "." + body),
  );
  return `vapid t=${head}.${body}.${b64url(signature)}, k=${env.VAPID_PUBLIC_KEY}`;
}

export async function sendPushes(env) {
  if (!env.SUPABASE_SECRET_KEY || !env.VAPID_PRIVATE_JWK) return 0;
  const rpc = (name, args) =>
    fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SECRET_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    });
  const claimed = await rpc("claim_pushes", {});
  if (!claimed.ok) throw Error("claim_pushes " + claimed.status);
  const due = await claimed.json();
  if (!due.length) return 0;
  const key = await crypto.subtle.importKey(
    "jwk",
    JSON.parse(env.VAPID_PRIVATE_JWK),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  let sent = 0;
  for (const { endpoint } of due) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: await vapid(env, key, endpoint),
          TTL: "86400",
          Urgency: "normal",
          "Content-Length": "0",
        },
      });
      // The browser dropped this subscription: forget it.
      if (res.status === 404 || res.status === 410)
        await rpc("drop_push", { gone: endpoint });
      else if (res.ok) sent++;
      else console.error("push", res.status, new URL(endpoint).host);
    } catch (e) {
      console.error("push failed", new URL(endpoint).host, e);
    }
  }
  return sent;
}

// Any path that is not a file gets the app's page (/desk, /u/…, /c/…). A
// built file that is missing does not: while an update spreads, a fresh page
// can ask a server still on the old version for its new pieces, and the app
// page sent under a style sheet's name was kept for two weeks as that sheet,
// leaving the site unstyled. Those get a plain 404 that is not kept.
async function serve(request, env) {
  const res = await env.ASSETS.fetch(request);
  if (res.status !== 404) return res;
  const { pathname } = new URL(request.url);
  if (/^\/(a|assets)\//.test(pathname) || /\.[a-z0-9]+$/i.test(pathname))
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  return env.ASSETS.fetch(new Request(new URL("/", request.url), request));
}

export default {
  fetch: serve,
  scheduled: (_event, env, ctx) => ctx.waitUntil(sendPushes(env)),
};
