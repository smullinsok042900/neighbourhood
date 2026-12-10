// Offline shell for the installed game. Hashed build assets are cached on first
// use; navigations fall back to the cached index when the network is gone.
// Bump this whenever shell/build output changes in a way a stale cache could
// hide. The title screen prints the deployed commit, so a mismatch is visible.
// v5 invalidates the prior unversioned hero GLB after its atlas repair.
// v6 adds the PNG Home Screen icon to the shell.
// v7 revalidates the page on every launch, so a new build shows at once rather than
// after the host's ten-minute HTTP cache expires.
// v8 carries county-jail-1.js to installed copies, which cache the shell once.
// v9 carries perf-1.js and the phone performance budget.
// v10 refreshes perf-1.js after its touch-device detection change.
// v11 makes perf-1.js respect the player's saved Graphics choice.
// Cache activation leaves IndexedDB profiles/photos untouched.
const CACHE = 'neighbourhood-v11';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon.svg', './icons/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request, { cache: 'no-cache' }).catch(() => caches.match('./index.html')));
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => hit)
    )
  );
});
