// Offline copy of the game. The build replaces the cache name and writes precache.json, the list of every file.
const CACHE = 'omer-sparks-dev';

async function addAll(cache, files) {
  // Small groups, so one slow file does not hold up the rest.
  for (let i = 0; i < files.length; i += 12) {
    await Promise.all(files.slice(i, i + 12).map((f) => cache.add(f).catch(() => undefined)));
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(['./', './index.html', './manifest.webmanifest']);
      const res = await fetch('./precache.json', { cache: 'no-store' }).catch(() => null);
      if (res && res.ok) await addAll(cache, await res.json());
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // The saved copy answers first, so the game opens at once and works with no network.
      // Servers may answer with a Vary header. The saved copy is right whatever the request headers are.
      const hit = await cache.match(e.request, { ignoreSearch: true, ignoreVary: true });
      if (hit) return hit;
      try {
        const res = await fetch(e.request);
        if (res.ok) void cache.put(e.request, res.clone());
        return res;
      } catch {
        const page = e.request.mode === 'navigate' ? await cache.match('./index.html') : undefined;
        return page ?? Response.error();
      }
    })(),
  );
});
