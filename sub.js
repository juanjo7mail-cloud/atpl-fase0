/* Asignaturas oficiales SENASA (para todos los alumnos).
   · AGK, Performance y Navegación: barra para estudiar cada asignatura oficial por separado (021/022, 031/032/033, 061/062).
   · «Mi plan» = Plan Completo SENASA (13): cada pregunta va a su asignatura oficial. Las que vivían en otra página
     (p. ej. brújula 022 dentro de Navegación) salen de allí y entran en la suya (xq.json). Plan Inicial (9): todo como siempre.
   No duplica nada en los ficheros: filtra el banco, el temario y los apuntes por el código oficial de cada pregunta. */
(function(){
"use strict";
const GROUPS={
  "021":{all:"Todo AGK", subs:[["021","Sistemas y motor"],["022","Instrumentación"]]},
  "031":{all:"Todo Performance", subs:[["031","Masa y centrado"],["032","Performance"],["033","Planificación"]]},
  "061":{all:"Todo Navegación", subs:[["061","Navegación general"],["062","Radionavegación"]]}
};
const m=/\/(\d{3})(?:\.html)?\/?$/.exec(location.pathname), PAGE=m&&m[1];   // Cloudflare sirve /s/061.html como /s/061
if(!PAGE) return;
const G=GROUPS[PAGE]||null, LS="f0:sub:"+PAGE, ADMIN="jjc.ruano@gmail.com";
// administrador: bandera de la app o, si aún no ha llegado, la sesión guardada en este navegador
function isAdmin(){ return true; }   // ya en producción para todos los alumnos
const plan13=()=>{ try{ return localStorage.getItem("f0:plan")==="13"; }catch(e){ return false; } };
let XQ=null, RECODE={};
const code3=q=>RECODE[q[0]]||String(q[1]||"").replace(/^X\./,"").slice(0,3);
const OWN=G?G.subs.map(s=>s[0]):(PAGE==="070"?["070","071"]:[PAGE]);
let RAW=null, on=false, P13=false, seg="", B0=null, S0=null, BL0=null, E0=null, ready=false;
const get=n=>{ try{ return window.eval(n); }catch(e){ return undefined; } };
const setBank=()=>{ try{ window.eval("BANK=__f0b"); }catch(e){} };

// Plan Completo: fuera las preguntas que se han ido a su asignatura, dentro las que llegan de otras páginas
function plan(bank){
  if(!P13||!XQ) return bank;
  const out=(XQ.moved[PAGE]||[]), gone=new Set(out), ids=new Set();
  const RL=(XQ.relo&&XQ.relo[PAGE])||{};
  const res=bank.filter(q=>!gone.has(q[0])).map(q=>RL[q[0]]?[q[0],RL[q[0]]].concat(q.slice(2)):q);
  res.forEach(q=>ids.add(q[0]));
  (XQ.import[PAGE]||[]).forEach(q=>{ if(!ids.has(q[0])){ res.push(q.slice()); ids.add(q[0]); } });
  const BY=get("BYID"); if(BY&&BY.set) res.forEach(q=>{ if(!BY.has(q[0])) BY.set(q[0],q); });
  return res;
}
function snapshot(){
  if(ready) return true;
  const bank=get("BANK"); if(!bank||!bank.length) return false;
  RAW=bank.slice(); B0=plan(bank.slice()); const S=get("SUB"); S0=S?S.slice():null; const BL=get("BLOCKS"); BL0=BL?BL.slice():null; const E=get("EXAMS"); E0=E?Object.assign({},E):null;
  // todos los modos (normal, Trial, Adaptativo, Repaso de fallos…) preguntan sobre lo que hay seleccionado:
  // en ATPL con 021/022/031/032/033/061/062 elegida, solo esa asignatura; con «Todo» o en Initial Phase, el bloque unificado
  const sel=get("selectQuestions");
  if(typeof sel==="function"&&!sel.__f0sub){
    const wrap=function(){ if(ready){ try{ window.__f0b=view(); setBank(); }catch(e){} } return sel.apply(this,arguments); };
    wrap.__f0sub=1; window.__f0sel=wrap; try{ window.eval("selectQuestions=__f0sel"); }catch(e){}
  }
  // si la página reconstruye el banco (progreso cargado, preguntas nuevas), se vuelve a tomar y se reaplica todo
  const bb=get("buildBank");
  if(typeof bb==="function"&&!bb.__f0sub){
    const wb=function(){ const r=bb.apply(this,arguments); try{ RAW=(get("BANK")||[]).slice(); const nb=plan(RAW.slice()), ids=new Set(nb.map(q=>q[0])); B0=nb.concat(B0.filter(q=>!ids.has(q[0])&&!(XQ&&P13&&(XQ.moved[PAGE]||[]).includes(q[0])))); window.__f0b=view(); setBank(); }catch(e){} return r; };
    wb.__f0sub=1; window.__f0bb=wb; try{ window.eval("buildBank=__f0bb"); }catch(e){}
  }
  ready=true; return true;
}
// el banco puede crecer (preguntas generadas): se suman al original antes de filtrar
function full(){ const cur=get("BANK")||[], ids=new Set(B0.map(q=>q[0])); const gone=P13&&XQ?new Set(XQ.moved[PAGE]||[]):null; cur.forEach(q=>{ if(!ids.has(q[0])&&!(gone&&gone.has(q[0]))){ B0.push(q); ids.add(q[0]); } }); return B0.slice(); }
function view(){ const all=full(); if(seg) return all.filter(q=>code3(q)===seg); if(P13) return all.filter(q=>OWN.includes(code3(q))); return all; }
const quizOn=()=>{ const q=document.getElementById("quiz"); return q&&!q.hidden; };

function apply(s){
  if(!snapshot()) return;
  seg=(G&&P13)?(s||""):"";   // Initial Phase: siempre «Todo» (se evalúan unificadas); la separación 021/022… solo en ATPL
  if(G&&P13){ try{ localStorage.setItem(LS,seg); }catch(e){} }
  window.__f0b=view(); setBank();
  const keep=c=>seg?c===seg:(P13&&G?OWN.includes(c):true);
  const S=get("SUB"); if(S&&S0) S.splice(0,S.length,...S0.filter(x=>keep(String(x[0]).replace(/^X\./,"").slice(0,3))));
  const BL=get("BLOCKS"); if(BL&&BL0) BL.splice(0,BL.length,...BL0.filter(b=>keep(String(b.ex||b.code||"").slice(0,3))));
  const E=get("EXAMS"); if(E&&E0){ Object.keys(E).forEach(k=>delete E[k]); Object.keys(E0).forEach(k=>{ if(!seg||k===seg) E[k]=E0[k]; }); }
  // simulacro SENASA: la asignatura elegida
  ["senEx","senSubj"].forEach(id=>{ const el=document.getElementById(id); if(!el) return; [...el.options].forEach(o=>{ o.hidden=!!seg&&o.value!==seg; o.disabled=!!seg&&o.value!==seg; }); if(seg&&[...el.options].some(o=>o.value===seg)){ el.value=seg; el.dispatchEvent(new Event("change",{bubbles:true})); } });
  const R=document.documentElement; R.dataset.f0seg=seg; R.classList.toggle("f0p13",P13);
  // SENASA 13: entra todo el temario → fuera las marcas de «ampliación ATPL» y el test incluye siempre esa parte
  const it=document.getElementById("incTrial")||document.getElementById("incAtpl")||document.getElementById("incX"); if(it&&P13){ if(!it.checked){ it.checked=true; it.dispatchEvent(new Event("change",{bubbles:true})); } const lb=it.closest("label"); if(lb) lb.classList.add("f0p13-hide"); }
  amp();
  notes();
  ["renderNotesMeta","renderSetup","renderMap","renderHist","renderSenOpts","fillLen"].forEach(f=>{ const fn=get(f); if(typeof fn==="function"){ try{ fn(); }catch(e){} } });
  bar(); weakUI();
}
// apuntes: cada bloque se asigna al código de su id (lo-/ch-/ex-) o al de la asignatura que lo encabeza
function notes(){
  const N=document.getElementById("notes"); if(!N||!G) return; let cur="";
  [...N.children].forEach(el=>{
    let c=""; const id=el.id||"", mm=/^(?:lo|ch|ex)-(?:X\.)?(\d{3})/.exec(id);
    if(mm) c=mm[1]; else if(el.matches("h2.subj")||el.classList.contains("examhead")||el.classList.contains("exsep")){ const t=/^\s*(\d{3})/.exec(el.textContent||""); if(t) c=t[1]; }
    if(el.matches("h2.subj")&&c) cur=c;
    if(!c) c=cur;
    el.classList.toggle("f0sub-off",!!c&&(seg?c!==seg:(P13&&!OWN.includes(c))));
  });
}
function pct(code){ const st=(get("stats")||(()=>null))(); if(!st||!st.q) return null; const qs=full().filter(q=>code3(q)===code); if(!qs.length) return null; let ok=0; qs.forEach(q=>{ const s=st.q[q[0]]; if(s&&s.last) ok++; }); return {ok,n:qs.length}; }
function bar(){
  let b=document.getElementById("f0sub");
  if(!on||!G){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement("div"); b.id="f0sub"; b.setAttribute("role","radiogroup"); b.setAttribute("aria-label","Asignatura oficial");
    const nav=document.querySelector('nav[role="tablist"]'); (nav&&nav.parentNode?nav.parentNode.insertBefore(b,nav.nextSibling):document.body.prepend(b));
    b.addEventListener("click",e=>{ const x=e.target.closest("button[data-sub]"); if(!x) return; if(quizOn()){ flash("Termina o cierra el test antes de cambiar de asignatura."); return; } apply(x.dataset.sub); }); }
  const pill=(k,label,code)=>{ const p=code?pct(code):null, n=p?Math.round(100*p.ok/p.n):null;
    return `<button type="button" role="radio" data-sub="${k}" aria-checked="${seg===k}"${seg===k?' class="on"':""}><b>${code||""}</b>${code?" ":""}<span>${label}</span>${code?"":`<span class="f0sub-short">Todo</span>`}${n!=null?`<i title="${p.ok} de ${p.n} preguntas acertadas en su último intento">${n} %</i>`:""}</button>`; };
  b.innerHTML=pill("",G.all,"")+(P13?G.subs.map(s=>pill(s[0],s[1],s[0])).join("")+""
    :`<small class="f0sub-ini">En Initial Phase ${G.subs.map(s=>s[0]).join(", ").replace(/, ([^,]*)$/," y $1")} se estudian y se evalúan juntas. La separación por asignatura aparece al pasar a ATPL.</small>`)+`<small class="f0sub-msg" hidden></small>`;
}
function flash(t){ const m=document.querySelector("#f0sub .f0sub-msg"); if(!m) return; m.textContent=t; m.hidden=false; clearTimeout(flash._t); flash._t=setTimeout(()=>{ m.hidden=true; },2600); }
const CSS=`#f0sub{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 4px;padding:6px;border:1px solid rgba(140,163,182,.35);border-radius:12px;background:rgba(127,211,255,.05)}
#f0sub button{display:inline-flex;align-items:center;gap:5px;border:1px solid rgba(140,163,182,.45);background:transparent;color:inherit;border-radius:999px;padding:5px 11px;font:inherit;font-size:13px;cursor:pointer;min-height:32px}
#f0sub button b{font-variant-numeric:tabular-nums;opacity:.85}
#f0sub button i{font-style:normal;font-size:11px;opacity:.7;padding-left:2px}
#f0sub button.on{background:#1D6FB0;border-color:#1D6FB0;color:#fff}
#f0sub button:focus-visible{outline:2px solid #7FD3FF;outline-offset:1px}
.f0sub-tag{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#7FD3FF;border:1px solid rgba(127,211,255,.6);border-radius:4px;padding:1px 5px}
.f0sub-note,.f0sub-msg{flex-basis:100%;font-size:12px;opacity:.75}
.f0sub-ini{flex:1 1 220px;min-width:0;font-size:12px;opacity:.8;line-height:1.35}
.f0sub-msg{color:#E8BF45;opacity:1}
.f0sub-off{display:none!important}
.f0sub-short{display:none}
html.f0p13 #hotCard,html.f0p13 #failCard,html.f0p13 .pill.at,html.f0p13 .tag.at,html.f0p13 .f0p13-hide{display:none!important}
#notes .f0ck{background:color-mix(in srgb,var(--ok) 9%,transparent)!important;border-left:3px solid var(--ok)!important}
#notes .f0ck>b:first-child{color:var(--ok)!important;display:block;margin-bottom:2px}
#notes .f0ck.f0gen{--em:#047857;background:linear-gradient(90deg,rgba(16,185,129,.20),rgba(16,185,129,.07) 70%)!important;border:1px solid rgba(5,150,105,.45)!important;border-left:5px solid #059669!important;border-radius:6px!important;box-shadow:0 1px 3px rgba(4,120,87,.14)!important;padding:10px 12px 9px!important}
#notes .f0ck.f0gen>b:first-child{display:block!important;width:fit-content;margin:0 0 6px!important;padding:3px 9px 2px!important;border-radius:4px!important;background:#047857!important;color:#fff!important;font-size:12.5px!important;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 0 0 1px rgba(255,255,255,.35) inset,0 2px 6px -2px rgba(4,120,87,.6)}
[data-theme="dark"] #notes .f0ck.f0gen{background:linear-gradient(90deg,rgba(52,211,153,.18),rgba(52,211,153,.06) 70%)!important;border-color:rgba(52,211,153,.45)!important;border-left-color:#34D399!important}
[data-theme="dark"] #notes .f0ck.f0gen>b:first-child{background:#10B981!important;color:#052E1F!important}
#notes .f0ck:not(.f0gen){background:none!important;border-left:2px solid var(--line,rgba(127,127,127,.35))!important;padding:2px 0 2px 12px!important}
#notes .f0ck:not(.f0gen)>b:first-child{color:var(--ink,inherit)!important}
#notes .f0ck ul{margin:4px 0;padding-left:18px}
#notes .mnemo{background:color-mix(in srgb,#6a4fa0 9%,transparent)!important;border-left:3px solid #6a4fa0!important}
#notes .mnemo .mt{color:#6a4fa0!important}
[data-theme="dark"] #notes .mnemo{border-left-color:#b9a3e8!important}[data-theme="dark"] #notes .mnemo .mt{color:#b9a3e8!important}
html.p13 .atplx{border:0!important;background:none!important;padding:0!important;margin:0!important;border-radius:0!important}
html.p13 .atplx>.atag{display:none!important}
html.p13 .f0dupatpl{display:none!important}
html.p13 .comp,html.p13 .atplbox{background:none!important;border:0!important;padding:0!important;border-radius:0!important;font-size:inherit!important}
html.p13 .comp>b:first-child,html.p13 .atplbox>b:first-child{color:inherit!important}
@media (max-width:520px){#f0sub{gap:4px;padding:5px}#f0sub button{padding:4px 9px;font-size:12px}#f0sub button span,#f0sub button i,.f0sub-tag{display:none}#f0sub button .f0sub-short{display:inline}}`;

// ---------- «Mis temas flojos» (plan SENASA): estrella en cada lección y en los capítulos; lista arriba de los apuntes ----------
const WK=()=>{ try{ return window.parent!==window?window.parent.F0Weak:null; }catch(e){ return null; } };
function nameOf(code){ const d=document.getElementById("lo-"+code)||document.getElementById("lo-X."+code); if(d){ const sm=d.querySelector("summary"); if(sm){ const t=(sm.textContent||"").replace(/[☆★]/g,"").replace(new RegExp("^\\s*"+code.replace(/\./g,"\\.")),"").replace(/≈.*$/,"").trim(); return t.slice(0,80); } }
  const h=[...document.querySelectorAll("#notes h2")].find(x=>(x.textContent||"").trim().startsWith(code)); return h?(h.textContent||"").replace(code,"").replace(/^[\s·]+/,"").replace(/\d+\s*preg.*$/,"").trim().slice(0,80):""; }
function starBtn(code){ const w=WK(), on=!!(w&&w.has(PAGE,code)); return `<button type="button" class="f0star${on?" on":""}" data-star="${code}" aria-pressed="${on}" title="${on?"Quitar de mis temas flojos":"Marcar como tema flojo"}">${on?"★":"☆"}</button>`; }

function amp(){ if(!P13) return; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); let n; const hit=[]; while((n=w.nextNode())){ if(/ampliaci[oó]n ATPL/i.test(n.textContent)&&!/Incluir/.test(n.textContent)) hit.push(n.parentElement); } hit.forEach(e=>{ if(e&&e.closest("#notes,#map,#examBar,#test")&&!e.closest("#incTrial")) e.classList.add("f0p13-hide"); }); }
// Progreso separado por plan: los intentos hechos con ATPL llevan ph:"atpl". Con ATPL solo cuentan esos (empieza en 0 %);
// con Initial Phase, solo los demás. No se borra nada: al volver a Initial Phase reaparece su progreso.
// El filtro es un «ignore» calculado y no enumerable, así que no se guarda ni pisa el «no contar» que marque el alumno.
const PH_T0=Date.now();
function phMark(){ let st=null; try{ st=window.eval("state"); }catch(e){} if(!st||!Array.isArray(st.attempts)) return; const p13=plan13();
  st.attempts.forEach(a=>{ if(!a||typeof a!=="object") return;
    if(p13&&a.ph===undefined&&a.date&&Date.parse(a.date)>=PH_T0) a.ph="atpl";
    const d=Object.getOwnPropertyDescriptor(a,"ignore"); if(d&&!d.get&&d.value) return;   // descartado a mano por el alumno
    if(d&&d.get) return;
    Object.defineProperty(a,"ignore",{configurable:true,enumerable:false,
      get(){ return plan13()?this.ph!=="atpl":this.ph==="atpl"; },
      set(v){ Object.defineProperty(this,"ignore",{value:v,writable:true,enumerable:true,configurable:true}); }}); }); }
function phHook(){ ["stats","saveState","included","countedAttempts"].forEach(n=>{ const f=get(n); if(typeof f!=="function"||f.__ph) return;
  const w=function(){ try{ phMark(); }catch(e){} return f.apply(this,arguments); }; w.__ph=1; window["__ph_"+n]=w; try{ window.eval(n+"=__ph_"+n); }catch(e){} }); try{ phMark(); }catch(e){} }
// Recuadros unificados (todas las asignaturas): «★ IMPORTANTE», «Clave», «Regla» y «★ OJO» pasan a ser un solo tipo,
// «★ Clave de examen»; las contiguas del mismo bloque se funden en una. El amarillo queda solo para «⚠️ Trampas de examen»,
// y (solo en Initial Phase, que queda congelada así) las trampas de un mismo bloque se juntan en una caja. En ATPL cada trampa
// se queda al pie de su subapartado. No toca ejemplos resueltos, dudas frecuentes ni trucos.
function boxes(){ const N=document.getElementById("notes"); if(!N||N.dataset.f0bx) return; N.dataset.f0bx=1;
  const ttl=el=>{ const b=el.firstElementChild; return b&&b.tagName==="B"?b:null; };
  const ph=el=>el.getAttribute("data-ph")||"";
  const asList=el=>{ let ul=[...el.children].find(c=>c.tagName==="UL"); if(ul) return ul; const b=ttl(el); ul=document.createElement("ul"); const li=document.createElement("li");
    const nodes=[...el.childNodes].filter(n=>n!==b); nodes.forEach(n=>li.appendChild(n)); const f=li.firstChild; if(f&&f.nodeType===3){ f.nodeValue=f.nodeValue.replace(/^\s+/,"").replace(/^\p{Ll}/u,c=>c.toUpperCase()); } if((li.textContent||"").trim()) ul.appendChild(li); el.appendChild(ul); return ul; };
  const absorb=(a,b)=>{ const ul=asList(a), u2=asList(b); [...u2.children].forEach(li=>ul.appendChild(li)); b.remove(); };
  const GEN=/^(★\s*)?(IMPORTANTE?|OJO\b.*|WATCH OUT\b.*|Clave|Key|Regla|Rule)\s*:?$/i;   // también en inglés: si i18n ya tradujo el título, el recuadro sigue pasando a «Clave de examen» (i18n lo vuelve a traducir)
  N.querySelectorAll(".profe:not(.ejr),.key:not(.ejr)").forEach(el=>{ el.classList.add("f0ck"); const b=ttl(el); if(b&&GEN.test((b.textContent||"").trim())){ b.textContent="★ Clave de examen"; el.classList.add("f0gen"); } });
  const p13=plan13(), lo=el=>p13?(el.dataset.o||"")+"|"+(el.dataset.mg||""):"";   // en ATPL solo se funden las del mismo LO: antes una clave podía acabar bajo otro
  N.querySelectorAll(".f0gen").forEach(el=>{ if(!el.isConnected) return; let n=el.nextElementSibling; while(n&&n.classList.contains("f0gen")&&ph(n)===ph(el)&&lo(n)===lo(el)){ const nx=n.nextElementSibling; absorb(el,n); n=nx; } });
  const TRX=/^(⚠️\s*)?Trampa/i;
  N.querySelectorAll(".flag,.trap").forEach(el=>{ const b=ttl(el); if(b&&TRX.test((b.textContent||"").trim())){ if(!(p13&&b.querySelector(".en"))) b.textContent="⚠️ Trampas de examen"; el.classList.add("f0tr"); } });
  const seen=new Map();
  if(!p13) N.querySelectorAll(".f0tr").forEach(el=>{ const k=el.parentElement; let m=seen.get(k); if(!m){ m={}; seen.set(k,m); } const key=ph(el); if(m[key]&&m[key].isConnected) absorb(m[key],el); else m[key]=el; }); }
// ATPL: el temario se lee como un manual continuo. Fuera las etiquetas «ATPL», «ATPL:» y el prefijo «ATPL ·» de los títulos de caja
function clean(){ if(!P13) return; const N=document.getElementById("notes")||document.body;
  N.querySelectorAll(".mnemo .mt").forEach(b=>{ if(/Truco.*ATPL/i.test(b.textContent||"")) b.textContent="💡 Truco de examen"; });
  N.querySelectorAll(".comp>b:first-child,.atplbox>b:first-child").forEach(b=>{ if(b.dataset.f0c) return; b.dataset.f0c=1; const t=(b.textContent||"").trim(); let m;
    if(/^ATPL\s*:?$/.test(t)) b.classList.add("f0p13-hide");
    else if((m=/^ATPL\s*·\s*(?:ampliaci[oó]n(?:\s+ATPL)?\s*:?\s*)?(.*)$/i.exec(t))){ const r=m[1].trim(); if(!r) b.classList.add("f0p13-hide"); else b.textContent=r.charAt(0).toUpperCase()+r.slice(1); } });
  N.querySelectorAll("b").forEach(b=>{ if(/^ATPL\s*:?$/.test((b.textContent||"").trim())&&!b.closest("#quiz,#test,#examBar")) b.classList.add("f0p13-hide"); }); }
function weakUI(){
  try{ amp(); }catch(e){}
  try{ clean(); }catch(e){}
  const w=WK(), N=document.getElementById("notes"); if(!N) return;
  let card=document.getElementById("weakCard");
  if(!(on&&P13&&w)){ if(card) card.remove(); document.querySelectorAll(".f0star").forEach(b=>b.remove()); return; }
  // estrellas en las lecciones
  N.querySelectorAll("details.lo > summary").forEach(sm=>{ const id=sm.parentElement.id||"", c=id.replace(/^lo-(X\.)?/,""); if(!/^\d{3}\./.test(c)) return;
    let b=sm.querySelector(".f0star"); const h=starBtn(c); if(b){ if(b.outerHTML!==h) b.outerHTML=h; } else sm.insertAdjacentHTML("beforeend",h); });
  // y en los capítulos de la barra SENASA
  document.querySelectorAll("#examBar .xlab b, #examBar .xrl b").forEach(bb=>{ let c=(bb.textContent||"").trim(); if(/^\d{2}$/.test(c)) c=PAGE+"."+c; if(!/^\d{3}\.\d{2}$/.test(c)) return;
    const nx=bb.nextElementSibling; const h=starBtn(c); if(nx&&nx.classList&&nx.classList.contains("f0star")){ if(nx.outerHTML!==h) nx.outerHTML=h; } else bb.insertAdjacentHTML("afterend",h); });
  // lista arriba
  const list=w.list(PAGE).filter(x=>!seg||x.c.startsWith(seg)).sort((a,b)=>a.c.localeCompare(b.c,undefined,{numeric:true}));
  if(!card){ card=document.createElement("div"); card.className="card"; card.id="weakCard"; const sen=[...N.children].find(e=>/^\s*SENASA ATPL/.test((e.querySelector("b")||{}).textContent||"")); if(sen) sen.after(card); else N.prepend(card); }
  card.innerHTML=`<b>Mis temas flojos</b>`+(list.length?`<div class="wkl">${list.map(x=>`<div class="wkr"><span class="wkc">${x.c}</span><span class="wkn">${(x.n||nameOf(x.c)).replace(/[<>&]/g,"")}</span><button class="btn sec sm" type="button" data-wgo="${x.c}">Ir al tema</button><button class="wkx" type="button" data-star="${x.c}" aria-label="Quitar ${x.c}" title="Quitar">✕</button></div>`).join("")}</div>`
    :`<p class="muted small" style="margin:6px 0 0">Marca con ☆ las lecciones o capítulos que fallas en Aviationexam o ATPL Questions y los tendrás aquí para repasar.</p>`);
}
document.addEventListener("click",e=>{
  const st=e.target.closest("[data-star]"); if(st){ e.preventDefault(); e.stopPropagation(); const w=WK(); if(!w) return; const c=st.dataset.star; w.toggle(PAGE,c,nameOf(c)); weakUI(); return; }
  const g=e.target.closest("[data-wgo]"); if(g){ e.preventDefault(); const c=g.dataset.wgo, el=document.getElementById("lo-"+c)||document.getElementById("ch-"+c);
    if(/^\d{3}\.\d{2}$/.test(c)){ const d1=document.querySelector(`#notes details[id^="lo-${c}."]`); if(d1) d1.open=true; }
    if(el&&typeof window.openNotes==="function") window.openNotes(el.id); else { const h=[...document.querySelectorAll("#notes h2")].find(x=>(x.textContent||"").trim().startsWith(c)); if(h){ const d=document.querySelector(`#notes details[id^="lo-${c}."]`); if(d) d.open=true; h.scrollIntoView({behavior:"smooth",block:"start"}); } } }
},true);
const WCSS=`.f0star{border:0;background:transparent;color:#9aa5b1;font-size:16px;line-height:1;padding:0 4px;cursor:pointer;vertical-align:middle}
.f0star.on{color:#D9A21B}.f0star:hover{color:#D9A21B}
#weakCard .wkl{display:flex;flex-direction:column;margin-top:4px}
#weakCard .wkr{display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--line,rgba(0,0,0,.12))}
#weakCard .wkr:first-child{border-top:0}
#weakCard .wkc{font-weight:700;font-variant-numeric:tabular-nums;flex:none}
#weakCard .wkn{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#weakCard .btn.sm{padding:3px 9px;font-size:12px;min-height:0;flex:none}
#weakCard .wkx{border:0;background:transparent;color:#8a97a5;cursor:pointer;font-size:14px;padding:2px 6px;flex:none}
#weakCard .wkx:hover{color:#b3202f}`;
function css(){ if(document.getElementById("f0sub-css")) return; const s=document.createElement("style"); s.id="f0sub-css"; s.textContent=CSS+WCSS; document.head.appendChild(s); }
function fromHash(){ const h=/(?:^|[#&])sub=(\d{3})/.exec(location.hash); return h&&G&&G.subs.some(s=>s[0]===h[1])?h[1]:null; }
function start(){
  let tries=0;
  (function wait(){
    if(snapshot()){ let s=null; if(G){ s=fromHash(); if(s==null){ try{ s=localStorage.getItem(LS)||""; }catch(e){ s=""; } } if(s&&!G.subs.some(x=>x[0]===s)) s=""; } apply(s); }
    else if(++tries<80) setTimeout(wait,150);
  })();
}
function set(v){
  if(v===on) return; on=v;
  if(on){ css(); P13=plan13();
    if(P13&&!XQ){ fetch("xq.json?v=2",{cache:"no-cache"}).then(r=>r.json()).then(j=>{ XQ=j; RECODE=(j.recode&&j.recode[PAGE])||{}; start(); }).catch(()=>{ P13=false; start(); }); }
    else start(); }
  else{ if(ready&&(seg||P13)) location.reload(); seg=""; bar(); }
}
addEventListener("message",e=>{ const d=e.data; if(!d) return;
  if(d.t==="f0-admin") set(!!d.on);
  else if(d.t==="f0-sub"&&on&&G){ if(!quizOn()) apply(P13?(d.sub||""):""); }
  else if(d.t==="f0-weak"&&on){ weakUI(); }
  else if(d.t==="f0-plan"&&on){ if(plan13()!==P13&&!quizOn()) location.reload(); } });
addEventListener("hashchange",()=>{ if(on&&G&&P13){ const s=fromHash(); if(s&&s!==seg) apply(s); } });
// ATPL: acceso directo al banco oficial de Bristol Ground School (BGS) tras repasar apuntes y esquemas
const BGS="https://qbank.bgsonline.eu/dashboard";
function bgs(){ if(document.getElementById("f0bgs")) return; const nav=document.querySelector('nav[role="tablist"]'); if(!nav||!nav.parentNode) return;
  if(!document.getElementById("f0bgs-css")){ const st=document.createElement("style"); st.id="f0bgs-css"; st.textContent=`#f0bgs{display:flex;justify-content:flex-end;margin:6px 0 2px}html:not(.p13) #f0bgs{display:none!important}#f0bgs a{display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:4px 12px;border:1px solid rgba(140,163,182,.5);border-radius:999px;font:600 12.5px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:inherit;text-decoration:none;opacity:.85}#f0bgs a:hover{opacity:1;border-color:#1D6FB0;color:#1D6FB0}#f0bgs a:focus-visible{outline:2px solid #7FD3FF;outline-offset:1px}@media print{#f0bgs{display:none!important}}`; document.head.appendChild(st); }
  const d=document.createElement("div"); d.id="f0bgs"; d.setAttribute("data-ph","atpl");
  d.innerHTML=`<a href="${BGS}" target="_blank" rel="noopener noreferrer" title="Banco oficial de preguntas de Bristol Ground School (se abre en otra pestaña)">Abrir banco BGS ↗</a>`;
  nav.parentNode.insertBefore(d,nav.nextSibling); }
function init(){ try{ boxes(); }catch(e){} try{ bgs(); }catch(e){} try{ phHook(); }catch(e){} setTimeout(()=>{ try{ phHook(); }catch(e){} },1500); setInterval(()=>{ try{ phMark(); }catch(e){} },1000); set(isAdmin()); try{ const X=document.getElementById("examBar"); if(X) new MutationObserver(()=>{ if(on&&P13&&!X._f0w){ X._f0w=1; requestAnimationFrame(()=>{ X._f0w=0; weakUI(); }); } }).observe(X,{childList:true}); }catch(e){} }
if(document.readyState==="complete") setTimeout(init,60); else addEventListener("load",()=>setTimeout(init,60));
// la sesión puede llegar después de cargar la página
let n=0; const iv=setInterval(()=>{ if(isAdmin()&&!on) set(true); if(++n>60) clearInterval(iv); },500);
})();
