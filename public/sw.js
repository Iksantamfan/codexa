/* Codexa service worker: PWA install + cache aset statis dan materi.
 * Aturan utama:
 * - Jangan pernah menyentuh data Supabase atau alur auth (login/register).
 * - Aset _next/static (hash, tidak berubah) boleh di-cache agresif.
 * - Navigasi pakai network-first supaya HTML selalu segar saat online;
 *   salinan 200 yang berhasil dimuat disimpan agar pelajaran tetap bisa
 *   dibaca saat sinyal jelek, dengan fallback halaman offline.
 * - Versi cache naik di setiap perubahan file ini; cache lama dihapus
 *   saat aktivasi, jadi situs tidak pernah terkunci di cache lama.
 */
const VERSION = "v1";
const STATIC_CACHE = `codexa-static-${VERSION}`;
const RUNTIME_CACHE = `codexa-runtime-${VERSION}`;
const STATIC_CACHE_MAX_ENTRIES = 80;

const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

function isSupabaseOrAuth(url) {
  return (
    url.hostname.includes("supabase.co") ||
    url.pathname.startsWith("/auth/") ||
    url.pathname.startsWith("/api/")
  );
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.slice(0, keys.length - maxEntries);
  await Promise.all(excess.map((key) => cache.delete(key)));
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    await cache.put(request, response.clone());
    await trimCache(cacheName, STATIC_CACHE_MAX_ENTRIES);
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => undefined);
  return cached || network;
}

function offlineResponse() {
  const html = [
    "<!DOCTYPE html>",
    '<html lang="id"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>Offline - Codexa</title>",
    "<style>body{font-family:system-ui,sans-serif;background:#f6f5fc;color:#221d33;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px}main{max-width:340px;text-align:center;background:#fff;border:1px solid #e6e3f2;border-radius:16px;padding:28px 22px}h1{font-size:20px;margin:0 0 8px}p{font-size:14px;color:#5b556e;line-height:1.6;margin:0 0 18px}button{background:#6d28d9;color:#fff;border:0;border-radius:10px;padding:12px 20px;font-size:15px;font-weight:600;min-height:44px;cursor:pointer}</style></head>",
    "<body><main><h1>Kamu sedang offline</h1>",
    "<p>Sinyal sedang tidak ada. Periksa koneksimu lalu coba lagi, atau buka halaman yang sudah pernah kamu kunjungi.</p>",
    '<button type="button" onclick="location.reload()">Coba lagi</button>',
    "</main></body></html>",
  ].join("");
  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);
    if (response && response.status === 200 && response.type === "basic") {
      const copy = response.clone();
      caches
        .open(RUNTIME_CACHE)
        .then((cache) => cache.put(request, copy))
        .catch(() => undefined);
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return offlineResponse();
  }
}

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith("codexa-") &&
                key !== STATIC_CACHE &&
                key !== RUNTIME_CACHE,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    if (FONT_HOSTS.includes(url.hostname)) {
      event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
    }
    return;
  }

  if (isSupabaseOrAuth(url)) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
});
