const VERSION = "aa749f731edabdd4"
const FILES = ["assets/Content-BeR_FhcY.js","assets/PhotoPrompts-BQeFrxZ9.js","assets/PhotoPrompts-DmKGsvTd.css","assets/content-BOXcy1Av.css","assets/content-BPVbjaMR.js","assets/cormorant-garamond-cyrillic-ext-wght-normal-Bg62sWL9.woff2","assets/cormorant-garamond-cyrillic-wght-normal-BWCqVJN0.woff2","assets/cormorant-garamond-latin-ext-wght-normal-ltf1AbuM.woff2","assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","assets/cormorant-garamond-vietnamese-wght-normal-CDLFB6hb.woff2","assets/editorial-hair-B99JCUTD.jpg","assets/index-C1W-ktNL.css","assets/index-DBwnLGjX.js","assets/manrope-cyrillic-wght-normal-Dvxsihut.woff2","assets/manrope-greek-wght-normal-DL7QRZyv.woff2","assets/manrope-latin-ext-wght-normal-Ch3YOpNY.woff2","assets/manrope-latin-wght-normal-DHIcAJRg.woff2","assets/manrope-vietnamese-wght-normal-usUDDRr7.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","index.html","manifest.webmanifest"]

const scope = self.registration.scope
const prefix = 'sasha-studio:' + scope
const cacheName = prefix + ':' + VERSION
const urls = new Set(FILES.map(file => new URL(file, scope).href))
const entry = new URL('index.html', scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    [...urls].map(url => new Request(url, { cache: 'reload' })),
  )))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(prefix + ':') && key !== cacheName).map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.open(cacheName)).match(entry)))
  } else if (urls.has(request.url)) {
    // The fingerprinted files are identical regardless of request headers such as Origin.
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(request.url, { ignoreVary: true })) || fetch(request)))
  }
})
