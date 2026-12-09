// Coleta de Fotos - funciona sem internet depois da primeira abertura
const CACHE = "coleta-fotos-v1";
const PPTX = "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js";
const ARQUIVOS = ["./", "./index.html", "./logo.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(ARQUIVOS);
    try { await c.add(new Request(PPTX, {mode: "no-cors"})); } catch (_) {}
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("coleta-fotos") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // gerador do PowerPoint: usa o guardado no aparelho (funciona sem internet)
  if (e.request.url === PPTX) {
    e.respondWith(caches.match(PPTX).then(r => r || fetch(e.request).then(n => {
      const copia = n.clone(); caches.open(CACHE).then(c => c.put(PPTX, copia)); return n;
    })));
    return;
  }
  // o resto: com internet pega a versão nova e guarda; sem internet usa a guardada
  e.respondWith(fetch(e.request, {cache: "no-cache"}).then(r => {
    if (r && r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("./index.html"))));
});
