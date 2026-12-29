/* Service worker con caché por contenido.
   files.json (lo escribe tools/web/versiones.py) lleva la huella de cada archivo de la web. Si el archivo guardado tiene la huella vigente se sirve al
   instante, sin preguntar a la red; si cambia en un despliegue, solo se descarga ese. Antes de guardar se comprueba que lo recibido corresponde a su huella.
   La portada (index.html) va siempre primero a la red: es la que dice qué versión está vigente. No toca /api/, los vídeos ni otros dominios. */
const V = "f0-v7", S = "f0-s1", MK = "/__files";
let M = null, MP = null;   // lista de huellas vigente y su descarga en curso
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== V && k !== S) await caches.delete(k);
  await self.clients.claim();
})()));
const key = (p, h) => "/" + p + "?h=" + h;
// la lista nueva jubila solo lo que ha cambiado
function refresh() {
  return MP || (MP = (async () => {
    const r = await fetch("/files.json?t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("files " + r.status);
    const j = await r.json(); if (!j.v || !j.f) throw new Error("files");
    M = j;
    try {
      const c = await caches.open(S); await c.put(MK, new Response(JSON.stringify(j), { headers: { "content-type": "application/json" } }));
      for (const q of await c.keys()) { const u = new URL(q.url); if (u.pathname !== MK && j.f[decodeURIComponent(u.pathname).slice(1)] !== u.searchParams.get("h")) await c.delete(q); }
    } catch (_) {}
  })().finally(() => { MP = null; }));
}
async function list(b) {
  if (!M) try { const m = await caches.match(MK); if (m && !M) M = await m.json(); } catch (_) {}
  if (!M || (b && M.v !== b)) await refresh().catch(() => {});
  else if (MP) await Promise.race([MP.catch(() => {}), new Promise(f => setTimeout(f, 2500))]);
  return M;
}
async function store(p, h, res) {
  try {
    let ok;
    if (/\.html$/.test(p)) ok = (await res.clone().text()).includes('name="f0v" content="' + h + '"');
    else { const d = new Uint8Array(await crypto.subtle.digest("SHA-256", await res.clone().arrayBuffer())); ok = [...d.slice(0, 4)].map(x => x.toString(16).padStart(2, "0")).join("") === h; }
    if (ok) await (await caches.open(S)).put(key(p, h), res);
  } catch (_) {}
}
// Chrome rechaza una navegación servida con una respuesta redirigida: se reconstruye limpia
const limpia = async r => r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r;
async function saved(r) {   // sin conexión: lo último guardado, sea de la versión que sea
  const p = new URL(r.url).pathname, m = await caches.match(p, { ignoreSearch: true }) || await caches.match(p + ".html", { ignoreSearch: true });
  return m && limpia(m);
}
async function netFirst(e, r) {
  try {
    const res = await fetch(r, { cache: "no-cache" });
    if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) return res;   // nunca se guarda una redirección
    const ok = await limpia(res);
    if (ok.status === 200) { const k = ok.clone(); e.waitUntil(caches.open(V).then(c => c.put(new URL(r.url).pathname, k)).catch(() => {})); }
    return ok;
  } catch (err) {
    const m = await saved(r); if (m) return m;
    if (r.mode === "navigate") { const i = await caches.match("/index.html") || await caches.match("/"); if (i) return limpia(i); }
    throw err;
  }
}
async function fixed(e, r, p, v, b) {
  let h = v, q = p;
  if (!v) { const m = await list(b); if (!m || (b && m.v !== b)) return netFirst(e, r); q = m.f[p] ? p : m.f[p + ".html"] ? p + ".html" : null; if (!q) return netFirst(e, r); h = m.f[q]; }
  const hit = await (await caches.open(S)).match(key(q, h)); if (hit) return hit;
  try {
    const res = await limpia(await fetch(r.mode === "navigate" ? r.url : r, { cache: "no-cache" }));
    if (res.status === 200) e.waitUntil(store(q, h, res.clone()));
    return res;
  } catch (err) { const m = await saved(r); if (m) return m; throw err; }
}
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.cache === "no-store" || r.headers.has("range")) return;
  if (u.pathname.startsWith("/api/") || (u.pathname.startsWith("/s/video/") && !/\.webp$/.test(u.pathname))) return;   // el tiempo nunca se guarda; los vídeos los gestiona el navegador por trozos
  const p = decodeURIComponent(u.pathname).slice(1);
  if (r.mode === "navigate" && !p.startsWith("s/")) { if (!p || p === "index.html") e.waitUntil(refresh().catch(() => {})); e.respondWith(netFirst(e, r)); return; }
  const v = u.searchParams.get("v");
  e.respondWith(fixed(e, r, p, /^[0-9a-f]{8}$/.test(v || "") ? v : null, u.searchParams.get("b")));
});
