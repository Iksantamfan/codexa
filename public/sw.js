/* Codexa service worker: PWA install + cache aset statis dan materi.
 * Aturan utama:
 * - Jangan pernah menyentuh data Supabase atau alur auth (login/register).
 * - Aset _next/static (hash, tidak berubah) boleh di-cache agresif.
 * - Hanya navigasi ke rute PUBLIK yang boleh di-cache. Rute privat
 *   (/progress, /settings, /learn selain pelajaran tamu, dan semua
 *   halaman di dalam aplikasi) tidak pernah masuk cache, supaya HTML
 *   berisi data pengguna tidak bisa dibaca orang lain dari perangkat
 *   yang sama saat offline atau setelah logout.
 * - Cache runtime dibersihkan saat logout: aplikasi mengirim pesan
 *   CLEAR_PRIVATE_CACHES ke service worker ini, dan navigasi ke
 *   /login juga membersihkannya sebagai pengaman.
 * - Navigasi pakai network-first supaya HTML selalu segar saat online;
 *   salinan 200 rute publik yang berhasil dimuat disimpan agar pelajaran
 *   tetap bisa dibaca saat sinyal jelek, dengan fallback halaman offline.
 * - Versi cache naik di setiap perubahan file ini; cache lama dihapus
 *   saat aktivasi, jadi situs tidak pernah terkunci di cache lama.
 */
const VERSION = "v2";
const STATIC_CACHE = `codexa-static-${VERSION}`;
const RUNTIME_CACHE = `codexa-runtime-${VERSION}`;
const STATIC_CACHE_MAX_ENTRIES = 80;
const RUNTIME_CACHE_MAX_ENTRIES = 50;

const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

/** Rute navigasi yang tidak berisi data pengguna dan boleh di-cache. */
const PUBLIC_NAVIGATION_PATHS = [
  "/login",
  "/register",
  "/kamus",
  "/learn/html/pengenalan-html",
];
const PUBLIC_NAVIGATION_PREFIXES = ["/bagikan/", "/portofolio/"];

function isPublicNavigation(pathname) {
  return (
    PUBLIC_NAVIGATION_PATHS.includes(pathname) ||
    PUBLIC_NAVIGATION_PREFIXES.some((prefix) =>
      pathname.startsWith(prefix),
    )
  );
}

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

/** Hapus semua entri cache runtime (isinya bisa berupa halaman publik
 * yang sudah usang). Dipakai saat logout. */
async function clearRuntimeCache() {
  try {
    await caches.delete(RUNTIME_CACHE);
  } catch {
    // Abaikan: cache sudah tidak ada atau tidak bisa dihapus.
  }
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
        // cache.put tanpa await di sini tidak apa-apa, tapi trim harus
        // jalan setelah put selesai supaya batas ukuran ditegakkan.
        return cache
          .put(request, response.clone())
          .then(() => trimCache(cacheName, RUNTIME_CACHE_MAX_ENTRIES))
          .then(() => response)
          .catch(() => response);
      }
      return response;
    })
    .catch(() => undefined);
  const networkResponse = cached ? undefined : await network;
  if (cached) return cached;
  // Cache kosong dan jaringan gagal: jangan kembalikan undefined
  // (respondWith(undefined) melempar), kembalikan error Response.
  if (networkResponse) return networkResponse;
  return Response.error();
}

function offlineResponse() {
  const html = [
    "<!DOCTYPE html>",
    '<html lang="id"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>Offline - Codexa</title>",
    "<style>body{font-family:system-ui,sans-serif;background:#cfe8f7;color:#111111;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px}main{max-width:340px;text-align:center;background:#fff;border:1px solid #cfd8e2;border-radius:16px;padding:28px 22px}h1{font-size:20px;margin:0 0 8px}p{font-size:14px;color:#3f3f46;line-height:1.6;margin:0 0 18px}button{background:#0091ff;color:#fff;border:0;border-radius:10px;padding:12px 20px;font-size:15px;font-weight:600;min-height:44px;cursor:pointer}</style></head>",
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
  const url = new URL(request.url);
  const isPublic = isPublicNavigation(url.pathname);
  try {
    // Rute privat tidak pernah di-cache: pakai no-store supaya respons
    // tidak tersimpan di HTTP cache browser juga.
    const response = await fetch(
      request,
      isPublic ? undefined : { cache: "no-store" },
    );
    if (
      isPublic &&
      response &&
      response.status === 200 &&
      response.type === "basic"
    ) {
      const copy = response.clone();
      caches
        .open(RUNTIME_CACHE)
        .then((cache) => cache.put(request, copy))
        .then(() => trimCache(RUNTIME_CACHE, RUNTIME_CACHE_MAX_ENTRIES))
        .catch(() => undefined);
    }
    return response;
  } catch {
    // Offline: hanya rute publik yang boleh disajikan dari cache.
    if (!isPublic) return offlineResponse();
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
  if (event.data && event.data.type === "CLEAR_PRIVATE_CACHES") {
    event.waitUntil(clearRuntimeCache());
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
    // Pengaman logout: begitu aplikasi mengarah ke /login, bersihkan
    // cache runtime supaya halaman privat tidak tertinggal.
    if (url.pathname === "/login") {
      event.waitUntil(clearRuntimeCache());
    }
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
});
