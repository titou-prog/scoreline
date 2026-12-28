/* Scoreline — fonctionnement hors connexion. © Tristan Zanchi */
const APP = 'scoreline-app-v1', CORE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^scoreline-/.test(k) && k !== APP) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') e.respondWith((async () => {       // toujours la version en ligne si possible
    const c = await caches.open(APP), key = new URL('./', self.registration.scope).href;
    try { const r = await fetch(e.request, { cache: 'no-cache' }); if (r.ok) c.put(key, r.clone()).catch(() => {}); return r; }
    catch (x) { const h = await c.match(key); if (h) return h; throw x; }
  })());
  else if (/\/(manifest\.webmanifest|icon-[\w-]+\.png)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(h => h || fetch(e.request)));
});
