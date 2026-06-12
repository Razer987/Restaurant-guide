// ============================================================
// service-worker.js – macht die App installierbar und cacht das
// Grundgerüst (HTML/CSS/JS/Icons) für einfaches Offline-Verhalten.
//
// Die eigentlichen Daten (Restaurants, Bewertungen) kommen weiterhin
// live von Supabase und werden hier NICHT zwischengespeichert.
// ============================================================

const CACHE_NAME = "restaurant-guide-v1";

const APP_SHELL = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/app.js",
  "./js/auth.js",
  "./js/restaurants.js",
  "./js/ratings.js",
  "./js/supabase.js",
  "./js/util.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

// Beim Installieren: Grundgerüst in den Cache legen.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
});

// Beim Aktivieren: alte Cache-Versionen aufräumen.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((namen) =>
      Promise.all(
        namen
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
});

// Bei Anfragen: eigene Dateien aus dem Cache liefern (cache-first),
// im Hintergrund aktualisieren. Anfragen an andere Server (z. B.
// Supabase, esm.sh) werden unverändert ans Netzwerk weitergegeben.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (event.request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(event.request)
        .then((antwort) => {
          const kopie = antwort.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, kopie));
          return antwort;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
