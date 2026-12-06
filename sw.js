/* Service worker: SIEMPRE intenta la red primero (así nadie ve versiones viejas); sin conexión usa lo último guardado.
   No toca peticiones a otros dominios (Supabase, etc.). */
const V = "f0-v3";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k !== V);
  for (const k of old) await caches.delete(k);   // purga TODAS las cachés anteriores
  await self.clients.claim();
  if (old.length) for (const c of await self.clients.matchAll({ type: "window" })) { try { await c.navigate(c.url); } catch (_) {} }   // una sola vez, al actualizar: recarga con los archivos nuevos
})()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.startsWith("/api/")) return;   // el tiempo (METAR/TAF) nunca se sirve de caché
  e.respondWith((async () => {
    try {
      const res = await fetch(r, { cache: "no-cache" });
      if (res.status === 200) { try { const c = await caches.open(V); await c.put(r, res.clone()); } catch (_) {} }
      return res;
    } catch (err) {
      const m = await caches.match(r, { ignoreSearch: true });
      if (m) return m;
      if (r.mode === "navigate") { const i = (await caches.match("index.html")) || (await caches.match("./")); if (i) return i; }
      throw err;
    }
  })());
});
