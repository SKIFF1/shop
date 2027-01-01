// The app's own files only, so it opens fast and offline shows a message.
// Never the shop's data: every sale and figure comes live from the cloud.
const CACHE = "rpl-staff-v19";
const SHELL = ["./", "index.html", "app.css", "app.js", "config.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Network first, so an update shows at once; on a slow or dead line the
  // saved copy opens the app after 3 seconds instead of leaving a blank screen.
  const fresh = fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; });
  const saved = () => caches.match(e.request);
  e.respondWith(Promise.race([fresh, new Promise((res) => setTimeout(() => saved().then((c) => c && res(c)), 3000))]).catch(() => saved().then((c) => c || Response.error())));
});
