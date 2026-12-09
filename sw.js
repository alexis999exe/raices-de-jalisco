const CACHE = "raices-v4";
const ARCHIVOS = ["./","index.html","styles.css","app.js","manifest.webmanifest","fonts/display.woff2","fonts/texto.woff2","fonts/texto-600.woff2","icons/logo.webp","fotos/cuexcomatitlan.jpg","fotos/san-miguel.jpg","fotos/cajititlan.jpg","fotos/laguna.jpg","icons/emblema.webp","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("raices-") && n!==CACHE).map(n => caches.delete(n)))).then(() => clients.claim())));
// Primero la red (para ver cambios); sin conexión, la copia guardada
self.addEventListener("fetch", e => {
  if(e.request.method!=="GET" || new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if(r.ok){ const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || (e.request.mode==="navigate" ? caches.match("index.html") : Response.error()))));
});
