/* Service worker — lecture hors connexion (généré automatiquement par build.py) */
const VERSION = '70b169aae0a3';
const CACHE = 'minha-' + VERSION;
const FILES = [
"./",
"00.html",
"01.html",
"02.html",
"03.html",
"04.html",
"05.html",
"06.html",
"07.html",
"08.html",
"09.html",
"10.html",
"11.html",
"12.html",
"13.html",
"14.html",
"15.html",
"16.html",
"17.html",
"18.html",
"19.html",
"20.html",
"21.html",
"22.html",
"23.html",
"24.html",
"25.html",
"26.html",
"27.html",
"28.html",
"29.html",
"30.html",
"31.html",
"32.html",
"33.html",
"34.html",
"35.html",
"36.html",
"37.html",
"38.html",
"39.html",
"40.html",
"41.html",
"42.html",
"43.html",
"44.html",
"app.js",
"assets/icons/apple-touch-icon.png",
"assets/icons/favicon-32.png",
"assets/icons/icon-192.png",
"assets/icons/icon-512.png",
"assets/icons/icon-maskable-192.png",
"assets/icons/icon-maskable-512.png",
"chapters.js",
"fonts/GUST-FONT-LICENSE.txt",
"fonts/LICENCE-Amiri-OFL.txt",
"fonts/LICENCE-TeX-Gyre-Pagella.txt",
"fonts/amiri-arabic-400-normal.woff2",
"fonts/amiri-arabic-700-normal.woff2",
"fonts/amiri-latin-400-normal.woff2",
"fonts/amiri-latin-700-normal.woff2",
"fonts/fonts.css",
"fonts/tex-gyre-pagella-bold.woff2",
"fonts/tex-gyre-pagella-bolditalic.woff2",
"fonts/tex-gyre-pagella-italic.woff2",
"fonts/tex-gyre-pagella-regular.woff2",
"index.html",
"manifest.webmanifest",
"style.css"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // fichier par fichier : un échec isolé ne bloque pas l'installation
    await Promise.all(FILES.map(f =>
      cache.add(new Request(f, {cache: 'reload'})).catch(err => console.warn('[sw] échec', f, err))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('minha-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// état du téléchargement demandé par la page
self.addEventListener('message', event => {
  if (!event.data || event.data.type !== 'status') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    let done = 0;
    for (const f of FILES) if (await cache.match(f)) done++;
    event.source && event.source.postMessage({type: 'status', done, total: FILES.length, version: VERSION});
  })());
});

// cache d'abord, puis réseau (paramètres d'URL ignorés) ; ce qui vient du réseau est mis en cache
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, {ignoreSearch: true});
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (e) {
      if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
        const home = await cache.match('index.html', {ignoreSearch: true}) || await cache.match('./');
        if (home) return home;
      }
      return Response.error();
    }
  })());
});
