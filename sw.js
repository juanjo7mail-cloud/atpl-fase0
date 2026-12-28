/* Service worker: SIEMPRE intenta la red primero (así nadie ve versiones viejas); sin conexión usa lo último guardado.
   No toca peticiones a otros dominios (Supabase, etc.). */
const V = "f0-v5";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k !== V);
  for (const k of old) await caches.delete(k);   // purga TODAS las cachés anteriores
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.startsWith("/api/")) return;   // el tiempo (METAR/TAF) nunca se sirve de caché
  if (u.pathname.startsWith("/s/video/") || r.headers.has("range")) return;   // los vídeos los gestiona el navegador por trozos; no llenan la caché
  e.respondWith((async () => {
    // Chrome bloquea con ERR_FAILED una navegación servida con una respuesta redirigida (response.redirected === true):
    // se reconstruye como respuesta limpia. Una redirección sin seguir (opaqueredirect) se devuelve tal cual, que es lo permitido.
    const limpia = async res => {
      if (!res.redirected) return res;
      return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
    };
    try {
      const res = await fetch(r, { cache: "no-cache" });
      if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) return res;   // nunca se cachea una redirección
      const ok = await limpia(res);
      if (ok.status === 200) { try { const c = await caches.open(V); await c.put(r, ok.clone()); } catch (_) {} }
      return ok;
    } catch (err) {
      const m = await caches.match(r, { ignoreSearch: true });
      if (m) return limpia(m);
      if (r.mode === "navigate") { const i = (await caches.match("index.html")) || (await caches.match("./")); if (i) return limpia(i); }
      throw err;
    }
  })());
});
