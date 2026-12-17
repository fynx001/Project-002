// MerryMe's service worker: shows a notice when a push arrives (pushes carry
// no data) and opens the desk when it is tapped. It caches nothing.
const texts = {
  zh: "你收到一張新的卡片",
  en: "You have a new card",
  ja: "新しいカードが届きました",
};
const lang = new URL(location.href).searchParams.get("lang") || "zh";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  e.waitUntil(
    self.registration.showNotification("MerryMe", {
      body: texts[lang] || texts.zh,
      icon: "/icon-192.png",
      tag: "mail",
    }),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((open) => {
        const tab = open[0];
        if (tab) return tab.navigate("/desk").then((t) => (t || tab).focus());
        return self.clients.openWindow("/desk");
      }),
  );
});
