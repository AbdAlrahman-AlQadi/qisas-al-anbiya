const VERSION = '20261219-0750';
const CACHE = 'qisas-' + VERSION;
const SHELL = ['./','./index.html','./adam-full.html','./adam.html','./preview-mobile.html',
  './assets/style.css','./assets/app.js','./data/adam-timeline.json',
  './manifest.webmanifest','./version.json','./icons/icon-192.png','./icons/icon-512.png',
  './icons/icon-maskable-512.png','./apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k.indexOf('qisas-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

function isMedia(u) {
  return u.pathname.indexOf('/media/') !== -1 || /\.(mp4|webm|m4a|mp3|wav|ogg)$/i.test(u.pathname);
}

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (isMedia(u)) return;

  if (u.origin !== self.location.origin) {
    e.respondWith((async function () {
      const hit = await caches.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) {
          const c = await caches.open(CACHE); c.put(req, res.clone());
        }
        return res;
      } catch (err) { return new Response('', { status: 504 }); }
    })());
    return;
  }

  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1) {
    e.respondWith((async function () {
      try {
        const res = await fetch(req);
        const c = await caches.open(CACHE); c.put(req, res.clone());
        return res;
      } catch (err) {
        const hit = (await caches.match(req)) || (await caches.match('./index.html'));
        return hit || new Response('<!doctype html><meta charset=utf-8><p>مفيش اتصال، والصفحة مش متخزنة.',
          { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  e.respondWith((async function () {
    const cached = await caches.match(req);
    const net = fetch(req).then(function (res) {
      if (res && res.ok) caches.open(CACHE).then(function (c) { c.put(req, res.clone()); });
      return res;
    }).catch(function () { return null; });
    return cached || (await net) || new Response('', { status: 504 });
  })());
});
