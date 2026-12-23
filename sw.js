// 小工具箱 Service Worker：快取核心檔案，離線也能使用
const CACHE = 'toolbox-v1';

// 安裝時預先快取的 App 核心
const PRECACHE = [
  './',
  './index.html',
  './qr.html',
  './json.html',
  './unit-price.html',
  './roc-year.html',
  './date-calc.html',
  './assets/css/common.css',
  './assets/js/vendor.js',
  './assets/js/common.js',
  './assets/fonts/Cubic_11.woff2',
  './assets/fonts/Cubic_11.woff',
  './manifest.webmanifest',
  './favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  // 略過非 http(s) 請求（如瀏覽器擴充套件的 chrome-extension://），Cache API 不支援
  if (!/^https?:$/.test(new URL(request.url).protocol)) return;

  // 快取優先：有就用快取，沒有就抓網路並回填快取
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && (response.ok || response.type === 'opaque')) {
          const clone = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, clone));
        }
        return response;
      }).catch(() => {
        // 離線且沒有快取時回退到首頁
        if (request.mode === 'navigate') return caches.match('./index.html');
      });
    })
  );
});
