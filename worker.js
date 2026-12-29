// Worker de ATPL Fase 0: sirve la web estática y, además, /api/wx (METAR y TAF reales para la pestaña OPS).
// Fuente: aviationweather.gov (NOAA, datos públicos). Prueba LECU, LEVS, LEGT y LEMD por ese orden y avisa de cuál ha usado.
// Caché de 2 minutos para que 100 alumnos no golpeen la fuente.
const STATIONS = ["LECU", "LEVS", "LEGT", "LEMD"];   // Cuatro Vientos (comportamiento original)
// Aeródromos del Reglamento de vuelos (coordenadas de OurAirports) y estaciones donde buscar un METAR si el aeródromo no tiene.
const AERO = {"LECU":[40.3707,-3.78514],"LEMT":[40.235,-4.02639],"LEOC":[39.9375,-3.50333],"LEVD":[41.7061,-4.85194],"LEBG":[42.3576,-3.62076],"LESA":[40.9521,-5.50199],"LEAB":[38.9485,-1.86352],"LEBA":[37.842,-4.84888],"LEBZ":[38.8913,-6.82133],"LETL":[40.41027,-1.21737],"LELN":[42.59071,-5.65341],"LELO":[42.46095,-2.32224],"LESO":[43.3565,-1.79061],"LEGR":[37.1887,-3.77736],"LEZL":[37.418,-5.89311],"LELC":[37.775,-0.81239],"LEPP":[42.77,-1.64633],"LEXJ":[43.4271,-3.82001],"LEAS":[43.5636,-6.03462],"LECH":[40.21389,0.07333],"LEAM":[36.8439,-2.3701],"LEJR":[36.7446,-6.06011],"LELL":[41.5209,2.10508]};
const CAND = {"LEMD":[40.4934,-3.5722],"LEGT":[40.2941,-3.7238],"LETO":[40.4879,-3.4568],"LEZG":[41.6662,-1.0415],"LEBL":[41.2971,2.0785],"LEVC":[39.4892,-0.481],"LEMG":[36.6782,-4.5002],"LEAL":[38.2822,-0.5582],"LEBB":[43.3011,-2.9106],"LEVX":[42.2318,-8.6268],"LEST":[42.8963,-8.4151],"LEVT":[42.8828,-2.7245],"LEMO":[37.1749,-5.6159],"LECO":[43.3021,-8.3773],"LEPA":[39.5517,2.7388],"LERS":[41.1475,1.1684],"LEGE":[41.9046,2.7618],"LEVS":[40.3707,-3.78514],"LEVD":[41.7061,-4.85194],"LEBG":[42.3576,-3.62076],"LESA":[40.9521,-5.50199],"LEBA":[37.842,-4.84888],"LEBZ":[38.8913,-6.82133],"LEAB":[38.9485,-1.86352],"LESO":[43.3565,-1.79061],"LELN":[42.59071,-5.65341],"LELO":[42.46095,-2.32224],"LEZL":[37.418,-5.89311],"LELC":[37.775,-0.81239],"LEGR":[37.1887,-3.77736],"LEPP":[42.77,-1.64633],"LEXJ":[43.4271,-3.82001],"LEAS":[43.5636,-6.03462],"LECH":[40.21389,0.07333],"LEAM":[36.8439,-2.3701],"LEJR":[36.7446,-6.06011]};
const km = (a, b) => { const R = Math.PI / 180, dl = (b[0] - a[0]) * R, dn = (b[1] - a[1]) * R, x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.sin(dn / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(x))); };
function stationsFor(icao) {   // el propio aeródromo y, si no emite, las 3 estaciones conocidas más cercanas
  if (!icao || icao === "LECU") return STATIONS.map(s => [s, null]);
  const here = AERO[icao] || CAND[icao];
  return [[icao, 0]].concat(Object.keys(CAND).filter(k => k !== icao).map(k => [k, km(here, CAND[k])]).sort((p, q) => p[1] - q[1]).slice(0, 3));
}
const AW = "https://aviationweather.gov/api/data/";
async function up(kind, id) {
  try {
    const r = await fetch(AW + kind + "?ids=" + id + "&format=json" + (kind === "metar" ? "&hours=4" : ""), { headers: { "User-Agent": "atpl-fase0-ops/1.0" }, cf: { cacheTtl: 90, cacheEverything: true } });
    if (!r.ok) return null;
    const t = await r.text(); if (!t.trim()) return null;
    const j = JSON.parse(t);
    return Array.isArray(j) && j.length ? j : null;
  } catch (e) { return null; }
}
async function first(kind, key, list) {
  for (const [id, d] of list) {
    const arr = await up(kind, id);
    if (arr && arr[0] && arr[0][key]) {
      const o = { raw: String(arr[0][key]).trim(), station: id };
      if (d) o.km = d;
      if (kind === "metar") o.hist = arr.map(x => String(x[key] || "").trim()).filter(Boolean).slice(0, 5);   // más reciente primero
      return o;
    }
  }
  return null;
}
// Tráfico ADS-B en vivo. Radio 15 NM alrededor del aeródromo. Pregunta a cuatro redes comunitarias a la vez y se queda con la primera que contesta bien;
// si todas fallan, devuelve el motivo de cada una (campo why) para poder diagnosticarlo.
const trSrc = icao => { const p = AERO[icao] || AERO.LECU, a = p[0], o = p[1];
  return [["adsb.lol", "https://api.adsb.lol/v2/point/" + a + "/" + o + "/15"], ["airplanes.live", "https://api.airplanes.live/v2/point/" + a + "/" + o + "/15"],
    ["adsb.fi", "https://opendata.adsb.fi/api/v2/lat/" + a + "/lon/" + o + "/dist/15"], ["adsb.one", "https://api.adsb.one/v2/point/" + a + "/" + o + "/15"],
    ["OpenSky", "https://opensky-network.org/api/states/all?lamin=" + (a - .25) + "&lomin=" + (o - .33) + "&lamax=" + (a + .25) + "&lomax=" + (o + .33)]]; };
async function traffic(icao) {
  const why = [];
  const one = async ([name, url]) => {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; atpl-fase0-ops/1.1)", "Accept": "application/json" }, signal: AbortSignal.timeout(6000) });
      if (!r.ok) { why.push(name + ": HTTP " + r.status); throw 0; }
      const j = await r.json();
      if (j && "states" in j) return { src: name, ac: (j.states || []).filter(s => s[5] != null && s[6] != null).slice(0, 120).map(s => ({ h: s[0], f: (s[1] || "").trim(), r: "", t: "", lat: s[6], lon: s[5], gnd: !!s[8], alt: s[8] ? null : (s[7] != null ? Math.round(s[7] * 3.28084) : null), g: s[9] != null ? s[9] * 1.94384 : null, tr: s[10] })) };
      const arr = j.ac || j.aircraft;
      if (!Array.isArray(arr)) { why.push(name + ": respuesta sin lista"); throw 0; }
      return { src: name, ac: arr.filter(a => a.lat != null && a.lon != null).slice(0, 120).map(a => ({
        h: a.hex, f: (a.flight || "").trim(), r: a.r || "", t: a.t || "", lat: a.lat, lon: a.lon,
        gnd: a.alt_baro === "ground", alt: typeof a.alt_baro === "number" ? a.alt_baro : null, g: a.gs != null ? a.gs : null, tr: a.track != null ? a.track : (a.true_heading != null ? a.true_heading : null) })) };
    } catch (e) { if (e) why.push(name + ": " + (e.name || "error")); throw 0; }
  };
  try { const r = await Promise.any(trSrc(icao).map(one)); return { ac: r.ac, src: r.src }; } catch (e) { return { ac: null, why }; }
}
// Memoria en el propio isolate: la Cache API no funciona en *.workers.dev, así que agrupamos las peticiones aquí.
const MEMO = new Map();
async function memo(key, ttl, fn) {
  const h = MEMO.get(key), now = Date.now();
  if (h && now - h.t < (h.ok ? ttl : 8000)) return h.p;
  const p = fn(); const e = { t: now, ok: true, p }; MEMO.set(key, e);
  p.then(v => { e.ok = !!v.ok; }, () => { MEMO.delete(key); });
  if (MEMO.size > 200) for (const k of MEMO.keys()) { MEMO.delete(k); if (MEMO.size < 100) break; }
  return p;
}
// NOTAM reales por aeródromo: réplica pública de los NOTAM de ENAIRE en FAA NOTAM Search (sin clave). Orientativo; la fuente oficial es ENAIRE Insignia.
const NT_CODES = { LELO: ["LERJ", "LELO"] };   // Logroño: en NOTAM figura como LERJ (LELO tiene alguno antiguo)
const FAA = "https://notams.aim.faa.gov/notamSearch/search";
const iso = s => s && /^\d{10}$/.test(s) ? "20" + s.slice(0, 2) + "-" + s.slice(2, 4) + "-" + s.slice(4, 6) + "T" + s.slice(6, 8) + ":" + s.slice(8, 10) + ":00Z" : null;
function parseNotam(n) {
  const m = String(n.icaoMessage || ""), blk = (re) => { const x = re.exec(m); return x ? x[1].replace(/\r/g, "").trim() : ""; };
  const q = /Q\)\s*([A-Z]{4})\/(Q[A-Z]{4})\/([A-Z ]*)\/([A-Z ]*)\/([A-Z ]*)\/(\d{3})\/(\d{3})\//.exec(m);
  const c = /C\)\s*(PERM|\d{10})\s*(EST)?/.exec(m), b = /B\)\s*(\d{10})/.exec(m), t = /NOTAM([NRC])/.exec(m);
  return {
    id: n.notamNumber, t: t ? t[1] : "N", q: q ? q[2] : "", fir: q ? q[1] : "", tr: q ? q[3].trim() : "", lo: q ? +q[6] : null, hi: q ? +q[7] : null,
    from: b ? iso(b[1]) : null, to: c && c[1] !== "PERM" ? iso(c[1]) : null, perm: !!(c && c[1] === "PERM"), est: !!(c && c[2]),
    d: blk(/\n\s*D\)([\s\S]*?)(?=\n\s*E\)|$)/), e: blk(/\n\s*E\)([\s\S]*?)(?=\n\s*[FG]\)|$)/), f: blk(/\n\s*F\)\s*(.*?)(?=\s+G\)|\n|$)/), g: blk(/(?:\n|\s)G\)\s*([^\n]*)/)
  };
}
let NT_WHY = "";
async function notams(icao) {
  const seen = new Map(); NT_WHY = "";
  for (const code of NT_CODES[icao] || [icao]) {
    for (let off = 0; off < 90; off += 30) {
      const body = new URLSearchParams({ searchType: "0", designatorsForLocation: code, formatType: "ICAO", radius: "10", sortColumns: "5 false", sortDirection: "true", radiusSearchOnDesignator: "false", latitudeDirection: "N", longitudeDirection: "W", flightPathBuffer: "4", flightPathIncludeNavaids: "true", flightPathIncludeArtcc: "false", flightPathIncludeTfr: "true", flightPathIncludeRegulatory: "false", flightPathResultsType: "All NOTAMs", offset: String(off), notamsOnly: "false" });
      let j;
      try {
        const r = await fetch(FAA, { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "atpl-fase0-ops/1.0", "accept": "application/json" } });
        if (!r.ok) { NT_WHY = "http " + r.status + " " + (await r.text().catch(() => "")).slice(0, 160).replace(/\s+/g, " "); if (off === 0 && !seen.size) return null; break; }
        j = await r.json();
      } catch (e) { NT_WHY = "exc " + String(e).slice(0, 160); if (off === 0 && !seen.size) return null; break; }
      const l = Array.isArray(j.notamList) ? j.notamList : [];
      for (const n of l) if (n.status !== "Cancelled" && !n.cancelledOrExpired && n.icaoMessage && !seen.has(n.notamNumber)) seen.set(n.notamNumber, parseNotam(n));
      if (!l.length || (j.endRecordCount || 0) >= (j.totalNotamCount || 0)) break;
    }
  }
  return [...seen.values()];
}
const J = (o, ok, age) => new Response(JSON.stringify(o), { status: ok ? 200 : 502, headers: { "content-type": "application/json; charset=utf-8", "cache-control": ok ? "public, max-age=" + age : "no-store", "access-control-allow-origin": "*" } });

// ---- /api/news: titulares RSS públicos (EASA, AESA, Aviation Herald). Sin IA, sin claves. Caché 2 h; últimos 50 sin duplicar URL.
const GN = (q, es) => "https://news.google.com/rss/search?q=" + encodeURIComponent(q) + (es ? "&hl=es&gl=ES&ceid=ES:es" : "&hl=en-GB&gl=GB&ceid=GB:en");   // Google News RSS (búsqueda abierta). Los títulos acaban en « - Medio»: se separa en readFeed
const FEEDS = [   // Solo fuentes abiertas. ✓ = verificada con datos; ? = sin verificar (si devuelve 0 se omite sola; /api/news?debug=1 muestra el recuento por feed). r = ES España · EU Europa · INT mundo
  { src: "EASA", cat: "Regulación", url: "https://www.easa.europa.eu/en/newsroom-and-events/news/rss.xml" },                   // ? regulación (se mantiene)
  { src: "Simple Flying", cat: "Industria", url: "https://simpleflying.com/feed/" },                                              // ✓ flota, compras, curiosidades
  { src: "AeroTime", cat: "Industria", url: "https://www.aerotime.aero/rss" },                                                    // ✓ actualidad e industria
  { src: "Aviation24.be", cat: "Industria", url: "https://www.aviation24.be/feed/" },                                             // ? actualidad aérea
  { src: "Airline Weekly", cat: "Industria", url: "https://airlineweekly.skift.com/feed/" },                                      // ✓
  { src: "Flightradar24", cat: "Seguridad", url: "https://www.flightradar24.com/blog/category/aviation-safety/feed/" },          // ✓ accidentes
  { src: "The Aviationist", cat: "Seguridad", url: "https://theaviationist.com/category/aviation-safety/feed/" },                // ✓ accidentes
  { src: "Google News · Flota", cat: "Flota", url: GN("aerolínea pedido aviones flota", true), gn: 1 },                           // ? búsqueda abierta, respaldo de flota
  // ---------- EMPLEO: prensa (los titulares). Las OFERTAS salen de OFFERS, más abajo. Retiradas el 24/12/26 por muertas: Pilot Career News (0), Latest Pilot Jobs (404), AviationJobSearch (404), Pilot Job Board (530), Aviacionline (404), Aviation Insider (sin feed) ----------
  { src: "Preferente", cat: "Empleo", r: "ES", url: "https://www.preferente.com/feed", kwOnly: 1 },                              // ? prensa aérea española; solo empleo
  { src: "Aviación Digital", cat: "Empleo", r: "ES", url: "https://www.aviaciondigital.com/feed/", kwOnly: 1 },                  // ? idem
  // ---------- EMPLEO: búsquedas abiertas en Google News (últimos 30 días) ----------
  { src: "Google News · Empleo ES", cat: "Empleo", r: "ES", gn: 1, url: GN("pilotos aerolínea contratación OR convocatoria OR oferta when:30d", true) },
  { src: "Google News · Iberia/Air Europa", cat: "Empleo", r: "ES", gn: 1, url: GN("(Iberia OR \"Air Europa\" OR Vueling OR Binter OR Volotea OR \"Iberia Express\" OR Ryanair OR Level) pilotos contratación OR cadetes OR selección when:60d", true) },
  { src: "Google News · Pilot jobs EU", cat: "Empleo", r: "EU", gn: 1, url: GN("airline pilot recruitment Europe OR \"cadet programme\" OR \"first officer\" hiring when:30d", false) },
  { src: "Google News · Cadet schemes", cat: "Empleo", r: "EU", gn: 1, url: GN("\"cadet pilot\" OR \"pilot academy\" OR \"pilot training scheme\" airline Europe when:60d", false) },
  { src: "Google News · Cargo pilots", cat: "Empleo", r: "EU", gn: 1, url: GN("cargo airline pilot hiring OR recruitment OR \"first officer\" (DHL OR Cargolux OR \"Air Atlanta\" OR \"ASL Airlines\" OR \"Swiftair\" OR \"Air Hamburg\" OR \"Atlas Air\" OR FedEx OR UPS OR Challenge OR \"Tarom\" OR \"Qatar Cargo\") when:60d", false) },
  { src: "Google News · Aerotime careers", cat: "Empleo", r: "EU", gn: 1, url: GN("site:aerotime.aero (pilots OR hiring OR recruitment OR cadet OR careers) when:60d", false) },
  // ---------- FUENTES VIGILADAS (v:1 → ★ en el Radar; wl:1 → los titulares de oferta entran siempre en Empleo; keep:1 → la fuente se muestra con su nombre) ----------
  { src: "FCi Aviation", cat: "Empleo", r: "INT", v: 1, wl: 1, url: "https://fci.aero/feed/" },   // ✓ WordPress de FCi (verificado 24/11/26: 6 titulares)
  { src: "Brookfield Aviation", cat: "Industria", r: "INT", v: 1, wl: 1, url: "https://www.brookfieldav.com/blog-feed.xml" },                   // ✓ (verificado 24/11/26: 8 titulares) Wix: resúmenes mensuales «Aviation Jobs Worldwide»
];
// Fuentes vigiladas: enlace directo a su zona de ofertas. Se sirven al Radar (panel «Fuentes vigiladas»).
const WATCH = [
  { n: "Aviation Insider", u: "https://aviationinsider.com/category/pilot-recruitment/", d: "Convocatorias europeas y procesos low-hour, con guías de entrevista y simulador.", ig: "aviation.insider" },
  { n: "FCi Aviation", u: "https://fci.aero/job-category/captains-and-first-officers/", d: "Reclutamiento internacional y contratos commuting (E190, A320, B737…).", ig: "fci_crews" },
  { n: "Brookfield Aviation", u: "https://www.brookfieldav.com/airline-pilot-jobs", d: "Contratos de Primer Oficial y Comandante (E190/E195, A320…). El detalle de cada oferta pide registro.", ig: "brookfieldaviation" },
  { n: "Aviatory", u: "https://aviatory.app", d: "Resúmenes semanales de aerolíneas que buscan Primer Oficial.", ig: "aviatoryapp" }
];
// Si el titular lo dice, manda el tema del titular sobre el del feed (orden = prioridad)
const KW = [
  ["Seguridad", /\b(crash(es|ed)?|accident|incident|emergency|runway excursion|collision|mayday|evacuat\w*|engine failure|investigation|fatal|diverts?|diverted)\b|accidente|incidente|emergencia/i],
  ["Empleo", /\b(hiring|recruit\w*|cadets?|pilot (shortage|training|jobs?|pay|salar\w*|academy|scheme|programme|program)|first officers?|vacanc\w*|careers?|apprentice\w*|job openings?|direct entry|type rating|flight instructors?|pilot positions?|now hiring|open(s|ing)? applications?)\b|contrataci[oó]n|contrata(n|rá)?\b|ofertas? de (empleo|trabajo)|busca[n]? pilotos|piloto[s]? cadete|cadetes|convocatoria|instructor(es)? de vuelo|selecci[oó]n de pilotos|bolsa de (empleo|trabajo)|se buscan/i],
  ["Flota", /\b(orders?|delivers|deliver(y|ies)|fleet|leases?|buys|acquires|a3[1-5]\d|a220|737|787|777|e2|atr|retire[sd]?)\b|pedido|flota|entrega de|adquiere|compra de/i],
  ["Regulación", /\b(EASA|AESA|FAA|ICAO|regulation|rules?|directive|airworthiness|licen[cs]e|AD|normativa)\b/i],
  ["Curiosidades", /\b(longest|shortest|record|world'?s (first|largest|smallest|longest|busiest)|why|how (do|does|did|is|are)|facts?|history|unusual|strange|rare|secret|myths?|explained|vintage|retro)\b|curiosidad\w*|por qu[eé]|historia de|r[eé]cord/i]
];
// región de una oferta/convocatoria: ES (España), EU (Europa) o INT (resto). Manda el texto; si no dice nada, la del feed.
const REG_ES = /\b(iberia|air europa|vueling|binter|volotea|iberia express|air nostrum|swiftair|aesa|espa[nñ]a|espa[nñ]ol\w*|madrid|barcelona|canarias|baleares|sevilla|valencia|m[aá]laga|enaire|saerco|aena)\b/i;
const REG_EU = /\b(europe\w*|eu|easa|uk|u\.k\.|britain|ireland|ryanair|easyjet|wizz|lufthansa|klm|air france|tap|ita airways|sas|norwegian|jet2|tui|condor|eurowings|transavia|luxembourg|cargolux|german\w*|france|french|italy|italian|netherlands|dutch|poland|polish|portugal|portuguese|sweden|swedish|norway|finland|greece|hungary|romania|czech|swiss|switzerland|austria|belgium|denmark|dublin|london|paris|frankfurt|amsterdam)\b/i;
// Empleo = SOLO puestos de vuelo (comandante, primer/segundo oficial, instructor, cadetes). Excluye oficina, tierra y técnicos.
const EMP_IN_I = /\b(captains?|commanders?|first officers?|second officers?|co-?pilots?|flight instructors?|cadets?(hip)?|cadete\w*|comandantes?|capit[aá]n(es)?|primer(es)? oficial(es)?|segundo(s)? oficial(es)?|copiloto\w*|instructor(es)? de vuelo|(pilot|piloto)s? (wanted|needed|vacanc\w*|positions?|jobs?|hiring|recruit\w*|programme|program|scheme|academy|openings?|ofertas?|convocatoria|selecci[oó]n)|(hiring|recruiting|recruitment|vacancy|vacancies|se buscan|busca[n]?|contrata[n]?|oferta de empleo|convocatoria)[^.]{0,40}\b(pilots?|pilotos?)|(pilots?|pilotos?)[^.]{0,40}\b(hiring|recruit\w*|vacanc\w*|contrataci[oó]n|convocatoria))\b/i;
const EMP_IN_C = /\b(FO|F\/O|SO|FI|TRI|SFI|CRI|IRI|SEP|ATPL|CPL)\b/;   // siglas: solo en mayúsculas
const EMP_OUT_I = /\b(project managers?|engineers?|engineering|mechanics?|technicians?|cabin crew|flight attendants?|dispatch\w*|ground|marketing|sales|interns?|internship|ingenier\w*|mec[aá]nic\w*|t[eé]cnic\w*|tripulante\w*|TCP|auxiliar(es)? de vuelo|azafat\w*|handling|ventas|pr[aá]cticas|manager|analyst|accountant|recruiter|coordinator|administrat\w*)\b/i;
const EMP_OUT_C = /\b(IT|HR)\b/;
const isFlightJob = t => { if (EMP_OUT_C.test(t)) return false; const cad = /cadet|cadete/i.test(t); let o = t.match(EMP_OUT_I); if (o && !(cad && /^interns?|internship|pr[aá]cticas$/i.test(o[0]))) return false; return EMP_IN_I.test(t) || (EMP_IN_C.test(t) && /\b(pilots?|pilotos?|instructor|officer|captain|cadet|jobs?|hiring|recruit\w*|vacanc\w*)\b/i.test(t)); };
const JOBW = /\b(first officers?|captains?|cadets?|jobs?|hiring|recruit\w*|vacanc\w*|type rating|low[- ]?hours?|openings?)\b/i;   // sin «pilot»/«career» sueltos: colarían artículos generales
const LH_I = /\b(low[- ]?hours?|no type rating|without (a )?type rating|non[- ]?type[- ]?rated|non[- ]?rated|ab[- ]?initio|zero[- ]?hours?|frozen ATPL|junior first officers?|new(ly)? (qualified|licen[cs]ed)|sin habilitaci[oó]n|sin type rating|sin experiencia)\b/i;
const LH_C = /\b(NTR|MPL)\b/;   // siglas: solo en mayúsculas
const CAD = /\bcadets?\b|cadete\w*/i;
const regionOf = (t, s, fr) => REG_ES.test(t) ? "ES" : REG_EU.test(t + " " + s) ? "EU" : (fr || "INT");
const txt = (x, t) => { const m = x.match(new RegExp("<" + t + "[^>]*>([\\s\\S]*?)</" + t + ">", "i")); return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").trim() : ""; };
async function readFeed(f) {
  try {
    const r = await fetch(f.url, { headers: { "user-agent": "Mozilla/5.0 (compatible; atpl-rss/1.1)" }, cf: { cacheTtl: 3600, cacheEverything: true }, signal: AbortSignal.timeout(12000) });
    if (!r.ok) { f.st = "HTTP " + r.status; return []; }
    const x = await r.text(), out = []; f.st = "";
    for (const m of x.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi)) {
      const b = m[0], title = txt(b, "title"); let link = txt(b, "link");
      if (!link) { const h = b.match(/<link[^>]*href="([^"]+)"/i); link = h ? h[1] : ""; }
      const d = Date.parse(txt(b, "pubDate") || txt(b, "updated") || txt(b, "published") || txt(b, "dc:date"));
      if (title && /^https?:\/\//.test(link)) {
        let t = title, s = f.src;
        if (f.gn) { const g = t.match(/^(.*\S)\s+-\s+([^-]{2,60})$/); if (g) { t = g[1]; if (!f.keep) s = g[2].trim(); } }   // Google News: «Titular - Medio» → el medio pasa a ser la fuente
        let c = f.cat, hit = false; for (const [k, re] of KW) if (re.test(t)) { c = k; hit = k === "Empleo"; break; }
        const jobish = f.wl && JOBW.test(t) && !EMP_OUT_I.test(t) && !EMP_OUT_C.test(t) && !/^(how|why|what|who|when|beyond|the)\b/i.test(t);   // los titulares de artículo («Why recruitment needs…») no son ofertas   // fuentes vigiladas: cualquier titular de oferta/convocatoria de vuelo
        if (jobish) { c = "Empleo"; hit = true; }
        if (c === "Empleo" && !jobish && !isFlightJob(t)) continue;   // Empleo: solo tripulación de vuelo
        if (f.kwOnly && !hit) continue;   // prensa general: solo entra lo que habla de empleo
        const ce = b.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/i), mn = ce ? mins(words(ce[1].replace(/<!\[CDATA\[|\]\]>/g, ""))) : 0;
        out.push({ t: t.slice(0, 220), u: link, s, c, d: isNaN(d) ? 0 : d, ...(mn ? { m: mn } : {}), ...(f.v ? { v: 1 } : {}), ...(c === "Empleo" ? { r: regionOf(t, s, f.r), ...(LH_I.test(t) || LH_C.test(t) ? { lh: 1 } : {}), ...(CAD.test(t) ? { cd: 1 } : {}) } : {}) });
      }
    }
    return out;
  } catch (e) { f.st = e && e.name === "TimeoutError" ? "sin respuesta en 12 s" : "error"; return []; }
}
// ---------- TIEMPO DE LECTURA: solo si se puede medir (texto completo en el feed, o la propia página del artículo). 220 palabras por minuto ----------
const WPM = 220, words = h => h.replace(/<(script|style|figure|figcaption)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>|&[a-z#0-9]+;/gi, " ").split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
const mins = w => w >= 120 ? Math.max(1, Math.round(w / WPM)) : 0;
function readMin(h) {   // 1) lo que declara la web, 2) wordCount de sus metadatos, 3) palabras de los párrafos del <article>
  let m = h.match(/content=["'](?:Est\. reading time|Tiempo de lectura)["'][^>]*>\s*<meta[^>]*content=["'](\d{1,2}) min/i); if (m) return +m[1];
  if ((m = h.match(/"wordCount"\s*:\s*"?(\d{2,5})/)) && mins(+m[1])) return mins(+m[1]);
  const a = h.search(/<article[\s>]/i); if (a < 0) return 0; const z = h.indexOf("</article>", a), b = h.slice(a, z < 0 ? a + 3e5 : Math.min(z, a + 3e5));
  return mins(words((b.match(/<p[\s>][\s\S]*?<\/p>/gi) || []).join(" ")));
}
async function readTimes(list) {   // máximo 12 páginas: el plan del Worker limita las peticiones por visita
  const L = list.filter(n => !n.m && !/\/\/news\.google\./.test(n.u)).slice(0, 12), m = {};
  await Promise.all(L.map(async n => { try { const r = await fetch(n.u, { headers: { "user-agent": "Mozilla/5.0 (compatible; studybeforeflight-radar/2.0; +https://studybeforeflight.app)", accept: "text/html" }, cf: { cacheTtl: 86400, cacheEverything: true }, signal: AbortSignal.timeout(6000) }); if (!r.ok || !/html/.test(r.headers.get("content-type") || "")) return; const k = readMin((await r.text()).slice(0, 8e5)); if (k) m[n.u] = k; } catch (e) {} }));
  return m;
}
// ---------- OFERTAS DE PILOTO EN VIVO ----------
// Cada oferta lleva su fecha de publicación (d, en ms). ap:1 = la web solo dice «hace N semanas/meses», así que el día es aproximado. cl = fecha de cierre si la publica.
const strip = x => String(x || "").replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;|&#0?38;/g, "&").replace(/&#8211;|&ndash;/g, "–").replace(/&#8217;|&#0?39;|&rsquo;/g, "'").replace(/&quot;|&#8220;|&#8221;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const DAY = 86400000;
function when(t, now) {   // «Posted 6 days ago», «today», «yesterday», «Posted on December 6, 2026»
  t = String(t || ""); let m;
  if ((m = t.match(/(\d+)\s*(minute|min|hour|day|week|month)s?\s+ago/i))) { const u = m[2].toLowerCase(), k = +m[1]; return { d: now - k * (u[0] === "h" ? 3600000 : u === "day" ? DAY : u === "week" ? 7 * DAY : u === "month" ? 30 * DAY : 60000), ap: u === "week" || u === "month" ? 1 : 0 }; }
  if (/\btoday\b/i.test(t)) return { d: now, ap: 0 };
  if (/\byesterday\b/i.test(t)) return { d: now - DAY, ap: 0 };
  if ((m = t.match(/(?:([A-Z][a-z]+ \d{1,2}, 20\d\d)|(\d{1,2} [A-Z][a-z]{2,8} 20\d\d))/))) { const d = Date.parse((m[1] || m[2]) + " UTC"); if (!isNaN(d)) return { d, ap: 0 }; }
  return { d: 0, ap: 0 };
}
const attr = (x, k) => { const m = x.match(new RegExp(k + '="([^"]*)"', "i")); return m ? strip(m[1]) : ""; };
const cls = (x, k) => { const m = x.match(new RegExp('class="[^"]*\\b' + k + '\\b[^"]*"[^>]*>([\\s\\S]*?)</(?:div|span|p|h2|h3)>', "i")); return m ? strip(m[1]) : ""; };
const parseBPJ = (x, now) => [...x.matchAll(/<a href="(\/jobs\/\d+\/[^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)].map(m => {
  const w = when(strip(m[3]), now), role = attr(m[2], "data-role");
  return { t: cls(m[3], "jtitle") || attr(m[2], "data-title"), co: cls(m[3], "jairline") || attr(m[2], "data-airline"), loc: (strip((m[3].match(/class="jmeta-item">([\s\S]*?)<\/span>\s*<span class="jmeta-item"/) || [])[1]) || attr(m[2], "data-loc")).slice(0, 90), u: "https://bestpilotjobs.com" + m[1], ...w, lic: attr(m[2], "data-licence"), ntr: attr(m[2], "data-typed") === "0" ? 1 : 0, role, eu: /europe/i.test(attr(m[2], "data-region")) ? 1 : 0 };
});
const parseFG = (x, now) => x.split(/<article class="public-listing-card/).slice(1).map(b => {
  const h = b.match(/<h2>\s*<a href="([^"]+)">([\s\S]*?)<\/a>/), all = strip(b), me = strip((b.match(/public-listing-card__meta">([\s\S]*?)<\/p>/) || [])[1]).split("·").map(z => z.trim());
  const w = when((all.match(/Posted[^.]*?(?:ago|today|yesterday)/i) || [""])[0], now), c = when((all.match(/Closes?\s+(\d{1,2} [A-Z][a-z]+ 20\d\d)/) || [])[1], now);
  return h ? { t: strip(h[2]), co: strip((b.match(/data-job-client[^>]*>([\s\S]*?)<\/span>/) || [])[1]) || me[0].replace(/^via /, ""), loc: me[1] || "", u: h[1].startsWith("http") ? h[1] : "https://jobs.flightglobal.com" + h[1], ...w, cl: c.d || 0 } : null;
}).filter(Boolean);
const parseRSS = (x, now, f) => [...x.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map(m => {
  const b = m[0], g = k => strip((b.match(new RegExp("<" + k + "[^>]*>([\\s\\S]*?)</" + k + ">", "i")) || [])[1]), d = Date.parse(g("pubDate"));
  return { t: g("title"), co: g("job_listing:company") || f.co || "", loc: g("job_listing:location"), u: g("link"), d: isNaN(d) ? 0 : d, ap: 0, ty: g("job_listing:job_type") };
});
const OFFERS = [   // orden = prioridad si la misma oferta sale en dos sitios
  { src: "FlightDeckFriend", url: "https://www.flightdeckfriend.com/?feed=job_feed&posts_per_page=60", p: parseRSS },
  { src: "BestPilotJobs", url: "https://bestpilotjobs.com/jobs/spain", p: parseBPJ },
  { src: "BestPilotJobs", url: "https://bestpilotjobs.com/jobs/first-officer/europe", p: parseBPJ },
  { src: "BestPilotJobs", url: "https://bestpilotjobs.com/jobs/europe", p: parseBPJ },
  { src: "FlightGlobal Jobs", url: "https://jobs.flightglobal.com/sectors/first-officer/europe", p: parseFG },
  { src: "FlightGlobal Jobs", url: "https://jobs.flightglobal.com/sectors/first-officer", p: parseFG },
  { src: "FlightGlobal Jobs", url: "https://jobs.flightglobal.com/sectors/flight-instructor", p: parseFG },
  { src: "Wizz Air (web oficial)", co: "Wizz Air", url: "https://careers.wizzair.com/services/rss/job/?locale=en_GB&keywords=(pilot)", p: parseRSS }
];
const EUR = /\b(europe\w*|easa|spain|madrid|barcelona|mallorca|palma|m[aá]laga|sevilla|valencia|alicante|canar\w*|uk|united kingdom|england|scotland|wales|london|ireland|dublin|france|paris|germany|munich|m[uü]nchen|frankfurt|berlin|italy|milan|rome|turin|portugal|lisbon|netherlands|amsterdam|belgium|brussels|luxembourg|switzerland|zurich|geneva|bern|austria|vienna|poland|warsaw|czech\w*|prague|slovak\w*|hungary|budapest|romania|bulgaria|sofia|greece|athens|cyprus|malta|croatia|serbia|slovenia|albania|bosnia|macedonia|moldova|denmark|copenhagen|sweden|stockholm|norway|oslo|finland|helsinki|iceland|estonia|latvia|riga|lithuania|vilnius)\b/i;
const NTR = /\b(non[- ]?type[- ]?rated|non[- ]?rated|not rated|NTR|low[- ]?hours?|newly qualified|frozen ATPL|fATPL|no experience|non[- ]?experienced|cadets?|ab[- ]?initio|MPL|second officers?|junior first officers?)\b/i;
async function readOffers(f, now) {
  try {
    const r = await fetch(f.url, { headers: { "user-agent": "Mozilla/5.0 (compatible; studybeforeflight-radar/2.0; +https://studybeforeflight.app)", accept: "text/html,application/rss+xml,application/xml;q=0.9,*/*;q=0.8" }, cf: { cacheTtl: 3600, cacheEverything: true }, signal: AbortSignal.timeout(9000) });
    if (!r.ok) { f.st = "HTTP " + r.status; return []; }
    const x = await r.text(), l = f.p(x, now, f).filter(o => o.t && /^https:\/\//.test(o.u)); f.st = l.length ? "" : "0 leídas de " + x.length + " B: " + strip(x).slice(0, 160);
    return l.map(o => ({ ...o, s: f.src }));
  } catch (e) { f.st = e && e.name === "TimeoutError" ? "sin respuesta en 9 s" : "error " + String(e).slice(0, 80); return []; }
}
async function offers(now) {
  const per = await Promise.all(OFFERS.map(f => readOffers(f, now))), seen = new Set(), res = [];
  for (const o of per.flat()) {
    const all = o.t + " " + o.co + " " + o.loc + " " + (o.lic || "") + " " + (o.ty || "");
    if (EMP_OUT_C.test(o.t) || (EMP_OUT_I.test(o.t) && !CAD.test(o.t))) continue;
    if (!/\b(pilots?|captains?|first officers?|second officers?|co-?pilots?|instructors?|examiners?|cadets?|commanders?|F\/?O|TRI|TRE|SFI|FI)\b/i.test(o.t + " " + (o.role || "") + " " + (o.ty || ""))) continue;   // solo puestos de vuelo
    if (/helicopter|\bdrone|\bUAV\b|\bRPAS\b/i.test(all)) continue;
    if (!o.d || now - o.d > 75 * DAY || (o.cl && o.cl + DAY < now)) continue;   // sin fecha, antigua o ya cerrada: fuera
    const k = (o.co + "|" + o.t).toLowerCase().replace(/[^a-z0-9|]+/g, " ").trim(); if (seen.has(o.u) || seen.has(k)) continue; seen.add(o.u); seen.add(k);
    const es = REG_ES.test(o.loc + " " + o.t) || /\bspain\b/i.test(o.loc), r = es ? "ES" : o.eu || EUR.test(o.loc + " " + o.t) ? "EU" : "INT";
    res.push({ t: o.t.slice(0, 160), co: o.co.slice(0, 80), loc: o.loc, u: o.u, s: o.s, d: Math.round(o.d), ...(o.ap ? { ap: 1 } : {}), ...(o.cl ? { cl: o.cl } : {}), r, ...(o.ntr || NTR.test(all) ? { lh: 1 } : {}), ...(CAD.test(all) ? { cd: 1 } : {}), cap: /\b(captains?|commanders?)\b/i.test(o.t) && !/first officer|second officer/i.test(o.t) ? 1 : 0 });
  }
  // BestPilotJobs da el día exacto en la ficha: se comprueba en las europeas que más interesan (máx. 12 lecturas)
  const chk = res.filter(o => o.s === "BestPilotJobs" && o.r !== "INT" && !o.cap).sort((a, b) => b.d - a.d).slice(0, 12);
  await Promise.all(chk.map(async o => { try { const r = await fetch(o.u, { headers: { "user-agent": "Mozilla/5.0 (compatible; studybeforeflight-radar/2.0)" }, cf: { cacheTtl: 86400, cacheEverything: true }, signal: AbortSignal.timeout(5000) }); if (!r.ok) return; const m = (await r.text()).match(/article:published_time"\s+content="([^"]+)"|"datePosted":\s*"([^"]+)"/); const d = m && Date.parse(m[1] || m[2]); if (d && d <= now + DAY) { o.d = d; delete o.ap; } } catch (e) {} }));
  res.sort((a, b) => b.d - a.d);
  const eu = res.filter(o => o.r !== "INT").slice(0, 80), wd = res.filter(o => o.r === "INT").slice(0, 30), out = eu.concat(wd).sort((a, b) => b.d - a.d);
  out.feeds = OFFERS.map((f, i) => f.src + " · " + f.url + " → " + per[i].length + (f.st ? " [" + f.st + "]" : ""));
  return out;
}
async function news() {
  // Nota 24/11/26: Google News responde 429/503 a la IP del worker aunque se escalonen las consultas (probado a 600 ms: no mejora y añade 17 s). /api/news?debug=1 muestra el estado HTTP de cada feed.
  const per = await Promise.all(FEEDS.map(readFeed)), all = per.flat(), seen = new Set(), seenT = new Set(), cnt = {}, emp = [], rest = [];
  all.sort((a, b) => b.d - a.d);
  const nt = t => t.toLowerCase().replace(/[^a-z0-9áéíóúñ]+/g, " ").trim().slice(0, 70);
  for (const n of all) {
    const key = n.s + "|" + n.c, k2 = nt(n.t);
    if (seen.has(n.u) || seenT.has(k2)) continue;
    const lim = n.c === "Empleo" ? 10 : 14; if ((cnt[key] || 0) >= lim) continue;   // ninguna fuente acapara
    seen.add(n.u); seenT.add(k2); cnt[key] = (cnt[key] || 0) + 1;
    if (n.c === "Empleo") { if (emp.length < 70) emp.push(n); } else if (rest.length < 80) rest.push(n);   // Empleo tiene cupo propio: hasta 70 de 150
  }
  const out = emp.concat(rest).sort((a, b) => b.d - a.d);
  out.feeds = FEEDS.map((f, i) => f.src + " · " + f.url + " → " + per[i].length + (f.st ? " [" + f.st + "]" : ""));
  return out;
}
export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    // dominio oficial: cualquier *.workers.dev redirige (301) a studybeforeflight.app conservando ruta y parámetros; /api/* se queda como está
    if (u.hostname.endsWith(".workers.dev") && !u.pathname.startsWith("/api/"))
      return new Response(null, { status: req.method === "GET" || req.method === "HEAD" ? 301 : 308, headers: { location: "https://studybeforeflight.app" + u.pathname + u.search, "cache-control": "public, max-age=86400" } });
    const q = (u.searchParams.get("icao") || "").toUpperCase(), icao = AERO[q] ? q : "LECU";   // solo aeródromos de la lista
    if (u.pathname === "/api/traffic") {
      const o = await memo("tr:" + icao, 15000, async () => { const r = await traffic(icao); return { ok: !!r.ac, ac: r.ac || [], src: r.src, why: r.why, at: Date.now() }; });
      return J(o, o.ok, 15);
    }
    if (u.pathname === "/api/notam") {
      const o = await memo("nt:" + icao, 600000, async () => { const l = await notams(icao); return { ok: !!l, n: l || [], at: Date.now(), src: "FAA NOTAM Search", why: l ? undefined : NT_WHY }; });
      return J(o, o.ok, 300);
    }
    if (u.pathname === "/api/news" || u.pathname === "/api/readtime") {   // caché: 2 h en memoria y en la Cache API del centro de datos (antes, 6 h)
      const TTL = 2 * 3600000, dbg = u.searchParams.get("debug");
      const kept = (name, fn) => memo(name, TTL, async () => {
        const key = new Request("https://studybeforeflight.app/api/news?c=" + name), hit = dbg ? null : await caches.default.match(key).catch(() => null);
        if (hit) { const c = await hit.json(); if (Date.now() - c.at < TTL) return c; }
        const v = await fn(Date.now());
        if (v.ok) ctx.waitUntil(caches.default.put(key, new Response(JSON.stringify(v), { headers: { "content-type": "application/json", "cache-control": "public, max-age=7200" } })).catch(() => {}));
        return v;
      });
      const o = await kept("radar11", async now => { const [n, j] = await Promise.all([news(), offers(now)]); return { ok: n.length > 0 || j.length > 0, n, j, w: WATCH, at: now, feeds: j.feeds.concat(n.feeds) }; });
      if (u.pathname === "/api/readtime") { const r = await kept("lectura1", async now => ({ ok: true, m: await readTimes(o.n || []), at: now })); return J({ ok: true, m: r.m }, true, 600); }
      if (dbg) return J({ build: "radar-2026-12-24", feeds: o.feeds, ok: o.ok, ofertas: (o.j || []).length, titulares: (o.n || []).length, at: o.at, min: Math.round((Date.now() - o.at) / 60000), j: (o.j || []).slice(0, 12) }, true, 0);
      return J({ ok: o.ok, n: o.n, j: o.j, w: o.w, at: o.at }, o.ok, 600);
    }
    if (u.pathname === "/api/hero") {   // qué vídeos de cabecera hay subidos (s/video/): {nombre:{mp4:versión,webm:versión}}
      const o = await memo("hero", 600000, async () => { const v = {}; await Promise.all(["atpl-day", "atpl-night", "init-day", "init-night"].flatMap(n => ["mp4", "webm"].map(async x => {
        const r = await env.ASSETS.fetch(new Request(u.origin + "/s/video/hero-" + n + "." + x)).catch(() => null); if (!r) return; const t = r.headers.get("content-type") || "", l = +r.headers.get("content-length") || 0; if (r.body) await r.body.cancel().catch(() => {});
        if (r.ok && /^video\//.test(t) && l <= 12582912) (v["hero-" + n] = v["hero-" + n] || {})[x] = (r.headers.get("etag") || String(l)).replace(/[^0-9a-z]/gi, "").slice(0, 10); }))); return { ok: true, v }; });
      return J(o, true, 300);
    }
    if (u.pathname.startsWith("/s/video/")) {   // vídeo por trozos: Safari (iPhone, iPad, Mac) no lo reproduce sin respuestas 206
      const r = await env.ASSETS.fetch(new Request(u.origin + u.pathname)), m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
      if (!r.ok) return r; const h = new Headers(r.headers); h.set("accept-ranges", "bytes"); h.set("cache-control", u.search ? "public, max-age=31536000, immutable" : "public, max-age=3600");
      if (!m || (!m[1] && !m[2])) return new Response(req.method === "HEAD" ? null : r.body, { headers: h });
      const b = await r.arrayBuffer(), n = b.byteLength, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
      if (a >= n || a > z) return new Response(null, { status: 416, headers: { "content-range": "bytes */" + n } });
      h.set("content-range", "bytes " + a + "-" + z + "/" + n); h.set("content-length", String(z - a + 1)); return new Response(req.method === "HEAD" ? null : b.slice(a, z + 1), { status: 206, headers: h });
    }
    if (u.pathname !== "/api/wx") return env.ASSETS.fetch(req);
    const wx = AERO[q] || CAND[q] ? q : "LECU";   // METAR/TAF: también los aeropuertos con parte propio (LEMD, LEBL…), sin desviarlos a otra estación
    const o = await memo("wx:" + wx, 120000, async () => {
      const list = stationsFor(wx), [metar, taf] = await Promise.all([first("metar", "rawOb", list), first("taf", "rawTAF", list)]);
      return { ok: !!(metar || taf), metar, taf, at: Date.now() };
    });
    return J(o, o.ok, 120);
  }
};
