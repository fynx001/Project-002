import { client } from "./api";
import { t } from "./i18n";
// What Supabase reports in the address after a Google round trip that failed.
export function returned() {
  const q = new URLSearchParams(location.search + "&" + location.hash.slice(1));
  const code = q.get("error_code") ?? q.get("error");
  if (!code) return "";
  history.replaceState(null, "", location.pathname);
  if (code === "identity_already_exists")
    return t(
      "這個 Google 帳號已經連結到另一個信箱。要找回那個信箱，請到「連結帳號」按「使用 Google 帳戶登入」。",
    );
  return t("Google 連結沒有完成：{reason}", {
    reason: q.get("error_description") ?? code,
  });
}
// Google: a guest links it to keep this mailbox; on a new device, signing in
// with it switches to the mailbox it was linked to before.
export async function google(
  link: boolean,
  back = link ? "/settings" : "/desk",
) {
  // Local testing has no Supabase: the buttons still show, to check the
  // layout, but cannot sign in.
  if (!client)
    throw Error(t("本機測試模式無法使用 Google 登入，請在正式網站測試。"));
  const options = { redirectTo: location.origin + back };
  const { error } = link
    ? await client!.auth.linkIdentity({ provider: "google", options })
    : await client!.auth.signInWithOAuth({ provider: "google", options });
  if (error) throw error;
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
