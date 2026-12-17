import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  RESEND_API_KEY,
  MAIL_FROM,
  SITE_URL,
} = process.env;
if (
  !SUPABASE_URL ||
  !SUPABASE_SERVICE_ROLE_KEY ||
  !RESEND_API_KEY ||
  !MAIL_FROM ||
  !SITE_URL?.startsWith("https://")
)
  throw Error("Missing worker configuration");
const client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const { data, error } = await client.rpc("claim_notices");
if (error) throw error;
for (const { address, ids, box_id } of data) {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": createHash("sha256")
          .update(box_id + ids.join())
          .digest("hex"),
      },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: [address],
        subject: "MerryMe 有新信件",
        text: "前往信箱查看 " + new URL("/desk", SITE_URL).href,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw Error();
    const ack = await client.rpc("finish_notice", { box_id, ids });
    if (ack.error) throw Error();
  } catch {
    console.error("Notification pending retry");
    process.exitCode = 1;
  }
  await delay(1000);
}
