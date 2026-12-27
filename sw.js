// Service worker for push notifications. Put this file next to index.html.
// The push itself carries no text; the worker keeps the message, and this asks for it.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let title = "Bible study", body = "Time for your daily study.", tag = "bible-study";
    try {
      const cfg = await (await (await caches.open("bible-cfg")).match("cfg")).json();
      const r = await fetch(cfg.relay.replace(/\/+$/, "") + "/push/msg?id=" + encodeURIComponent(cfg.id), { cache: "no-store" });
      if (r.ok) {
        const m = await r.json();
        if (m) { title = m.title || title; body = m.body || body; tag = m.tag || tag; }
      }
    } catch (err) { /* show the general reminder */ }
    await self.registration.showNotification(title, { body, tag, renotify: true });
  })());
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (wins.length) return wins[0].focus();
    return self.clients.openWindow("./");
  })());
});
