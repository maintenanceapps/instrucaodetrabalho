// Check List Combustão - funciona sem internet depois da primeira abertura
const CACHE = "checklist-combustao-v3";
const ARQUIVOS = ["./", "./index.html", "./pdf-lib.min.js", "./logo.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("checklist-combustao") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// com internet pega a versão nova e guarda; sem internet usa a guardada
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => {
    if (r && r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("./index.html"))));
});
