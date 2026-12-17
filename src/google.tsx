import { client, mail } from "./api";
import { t } from "./i18n";
import { say } from "./ui";
// What Supabase reports in the address after a Google round trip that failed.
export function returned() {
  const q = new URLSearchParams(location.search + "&" + location.hash.slice(1));
  const code = q.get("error_code") ?? q.get("error");
  if (!code) return "";
  history.replaceState(null, "", location.pathname);
  return t("Google 登入沒有完成：{reason}", {
    reason: q.get("error_description") ?? code,
  });
}
// Letters written or kept as a guest follow the person into their account:
// before leaving for Google, the guest mailbox hands out a one-time token,
// and once signed in the account redeems it. A token can also arrive in the
// address, from a guest in another browser (an app's built-in one).
const held = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem("carry") || "[]");
  } catch {
    return [];
  }
};
const hold = (token: string) =>
  localStorage.setItem("carry", JSON.stringify([...held(), token].slice(-5)));
export function arrived() {
  const q = new URLSearchParams(location.search);
  const token = q.get("carry");
  if (!token) return;
  hold(token);
  q.delete("carry");
  q.delete("openExternalBrowser");
  const rest = q.toString();
  history.replaceState(null, "", location.pathname + (rest ? "?" + rest : ""));
}
export async function bringAlong() {
  const tokens = held();
  if (!tokens.length) return;
  for (const token of tokens) await mail("merge", { token }).catch(() => {});
  localStorage.removeItem("carry");
}
// Google sign-in, from the page the desk asks for it on. Local testing has
// no Google: the dev server signs into a fixed test account instead.
export async function google(back = location.pathname) {
  hold((await mail<{ token: string }>("carry")).token);
  if (!client) {
    await mail("devlogin", { as: localStorage.getItem("devAccount") });
    location.assign(back);
    return;
  }
  const { error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: location.origin + back },
  });
  if (error) throw error;
}
export async function signOut() {
  if (client) await client.auth.signOut();
  else await mail("devlogout");
  location.assign("/desk");
}
// Apps such as Instagram and LINE open links in their own browser, where
// Google may refuse to sign in. This opens the same page in the phone's
// browser, with the guest's letters along; where no app trick works, the
// link is there to copy.
export async function openOutside(back = location.pathname) {
  const { token } = await mail<{ token: string }>("carry");
  const url = new URL(back, location.origin);
  url.searchParams.set("carry", token);
  const ua = navigator.userAgent;
  if (/\bLine\//i.test(ua)) url.searchParams.set("openExternalBrowser", "1");
  const plain = url.href;
  const rest = plain.slice("https://".length);
  const target = /\bLine\//i.test(ua)
    ? plain
    : /android/i.test(ua)
      ? `intent://${rest}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(plain)};end`
      : /iphone|ipad|ipod/i.test(ua)
        ? "x-safari-" + plain
        : "";
  if (target && location.protocol === "https:") {
    location.href = target;
    // Still here a moment later: the app kept the page, so offer the link.
    await new Promise((r) => setTimeout(r, 1500));
    if (document.visibilityState !== "visible") return;
  }
  await say(t("複製這個連結，貼到 Safari 或 Chrome 開啟，再用 Google 登入。"), {
    field: plain,
    ok: t("完成"),
  });
}
// Google's own mark, as its sign-in buttons show it.
export function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="g-mark">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
