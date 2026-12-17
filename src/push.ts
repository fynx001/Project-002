// Push notifications for this device. On iPhone and iPad, web push only
// works once MerryMe has been added to the Home Screen and opened from
// there; other browsers can turn it on right in the tab.
import { mail } from "./api";
import { lang, t } from "./i18n";

// The site's public VAPID key (the private half is a Cloudflare secret).
const VAPID =
  "BO8wax2J9lq_Dl3jiG6lzluZ8X7xhM_8_3e2xO60EqLRI5zBeFpP4TBBYpEWWcTviW9Mk11RxCnbPiCP9m7UeWo";

export const ios =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const standalone = () =>
  matchMedia("(display-mode: standalone)").matches ||
  (navigator as { standalone?: boolean }).standalone === true;

export type PushState = "unsupported" | "install" | "denied" | "off" | "on";
const capable = () =>
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

export async function pushState(): Promise<PushState> {
  if (!capable()) return ios && !standalone() ? "install" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  return sub && Notification.permission === "granted" ? "on" : "off";
}

// The worker's address carries the language, so its notices match the app.
const register = () => navigator.serviceWorker.register("/sw.js?lang=" + lang);

function bytes(base64url: string) {
  const s = atob(base64url.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

// Must start from a tap: iOS only asks for permission inside one.
export async function enablePush() {
  const allowed = await Notification.requestPermission();
  if (allowed !== "granted")
    throw Error(t("通知權限已被關閉，請到系統設定允許 MerryMe 發送通知。"));
  await register();
  const reg = await navigator.serviceWorker.ready;
  const sub =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: bytes(VAPID),
    }));
  await mail("push", { ...sub.toJSON(), lang });
}

export async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await mail("unpush", { endpoint: sub.endpoint });
  await sub.unsubscribe();
}

// After a language change, notices on a subscribed device follow it.
export async function followLanguage() {
  if (!capable()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await register();
  await mail("push", { ...sub.toJSON(), lang });
}
