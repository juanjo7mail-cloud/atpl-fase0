/* Mapa e Historial con el mismo diseño en las 11 asignaturas. No calcula nada: ordena en su sitio lo que ya pinta cada página
   (#forecast, #weakList, #failList, #mapTable y table.hist), así que sus botones y su lógica siguen siendo los de siempre.
   Mapa: bloques plegables con un tramo de color por LO y filtro por estado. Historial: 4 cifras, últimos tests en barras y una fila por test.
   Estilos .pg* al final de skin.css. */
(()=>{
"use strict";
const R=document.documentElement, $=s=>document.querySelector(s), L=(a,b)=>/^en/i.test(R.lang)?b:a;
const M=$("#map")||$("#p-map"), H=$("#hist")||$("#p-hist"), T=$("#mapTable"), B=$("#histBody"); if(!M||!H||!T||!B) return;
const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
const own=e=>{ e.dataset.noi18n=""; return e; }, esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const num=s=>parseFloat(String(s).replace(",",".")), f1=v=>(Math.round(v*10)/10).toLocaleString(R.lang||"es");
const tab=v=>{ const b=[...document.querySelectorAll("nav button")].find(x=>(x.dataset.tab||x.getAttribute("aria-controls")||x.id||"").replace(/^(p|t|tab)-/,"")===v); if(b) b.click(); };
const KS={ok:"ok",ready:"ok",mid:"mid",near:"mid",down:"mid",lo:"lo",work:"lo",nd:"nd",few:"nd"};
const ST=()=>({lo:L("Reforzar","Reinforce"),mid:L("Casi listo","Almost ready"),ok:L("Preparado","Ready"),nd:L("Pocos datos","Little data")});
const TT=()=>({lo:L("Menos del 75 % de aciertos","Below 75 % correct"),mid:L("75 % o más, falta consolidar","75 % or more, still to consolidate"),ok:L("85 % o más con 10 respuestas o más","85 % or more with at least 10 answers"),nd:L("Menos de 5 respuestas","Fewer than 5 answers")});

/* ---------- Mapa ---------- */
M.classList.add("pgm"); H.classList.add("pgh");
const card=(s,c)=>{ const x=$(s), k=x&&x.closest(".card"); if(k) k.classList.add(c); return k; };
card("#forecast","pgf"); card("#weakList","pgw"); const CK=card("#failList","pgc");
{ const e=$("#evoMap"); if(e){ e.classList.add("pgx"); const h=e.previousElementSibling; if(h&&h.tagName==="H2") h.classList.add("pgx"); } }   // la evolución vive solo en el Historial
const open=new Set(); let fil="";
const F=own(el("div","pgfl")); F.setAttribute("role","group"); const W=T.closest(".scroll")||T; W.before(F); W.classList.add("pgs");
F.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; const k=b.dataset.k; if(k==="x"){ const G=[...T.tBodies].filter(g=>g.dataset.c), all=G.every(g=>open.has(g.dataset.c)); G.forEach(g=>all?open.delete(g.dataset.c):open.add(g.dataset.c)); fil=""; } else fil=fil===k?"":k; paint(); });
function map(){
  if(CK) CK.classList.toggle("pgx",!R.classList.contains("p13")||!CK.querySelector(".concept"));   // en Initial ya sale en Apuntes
  const rows=[...T.rows]; if(!rows.length||T.querySelector("tbody.pgb")) { paint(); return; }
  const ex={}; document.querySelectorAll("#forecast .lorow").forEach(r=>{ const s=r.querySelectorAll("span"), c=(r.querySelector("b")||{}).textContent, m=/([\d.,]+)\D+([\d.,]+)/.exec(s[1]?s[1].textContent:""); if(c&&m) ex[c.trim()]=[num(m[1]),num(m[2])]; });
  { const o=$("#forecast"), z=[...o.querySelectorAll(".score,.bigmark")], q=o.querySelector(".pgp"), m=z.length===1&&/(\d+)\s*\/\s*(\d+)/.exec(z[0].textContent); if(q) q.remove();
    if(m){ const a=+m[1], n=+m[2], f=Math.ceil(n*.75), d=own(el("div","pgp")); d.innerHTML=`<div class="k-${a>=f?"ok":"lo"}" style="--p:${Math.round(a/n*100)}%"></div><p>${a>=f?L(`Por encima del aprobado (${f})`,`Above the pass mark (${f})`):L(`${f-a===1?"Falta 1 acierto":"Faltan "+(f-a)+" aciertos"} para aprobar (${f})`,`${f-a} more correct to pass (${f})`)}</p>`; z[0].closest(".row").after(d); } }
  if($("#forecast").querySelectorAll(".score").length>1) document.querySelectorAll("#forecast .row").forEach(x=>{ x.classList.add("pgm3"); const e=x.lastElementChild, m=/\d+\s*%/.exec(e.textContent); if(m) own(e).textContent=m[0]; });
  M.querySelectorAll("#weakList li>.muted").forEach(x=>{ const m=/([\d.,]+)\D+?([\d.,]+)\s*%\D+([\d.,]+)/.exec(x.textContent); if(m) own(x).innerHTML=L(`≈ ${f1(num(m[1]))} preguntas · aciertas ${m[2]} % · te juegas <b>${f1(num(m[3]))}</b>`,`≈ ${f1(num(m[1]))} questions · ${m[2]} % correct · <b>${f1(num(m[3]))}</b> at stake`); });
  M.querySelectorAll("#failList .crow>span").forEach(x=>{ const m=/(\d+)\D+(\d+)/.exec(x.textContent), ok=x.querySelector(".pass"); if(m) own(x).innerHTML=(ok?`<span class="pass">${L("superado","fixed")}</span> · `:"")+L(`${m[1]} de ${m[2]} falladas`,`${m[1]} of ${m[2]} wrong`); });
  M.querySelectorAll(".cmeta .linkbtn").forEach(b=>{ own(b).textContent=L("ver el visual","open the visual"); });
  const old=[...T.children], out=[]; let g=null;
  rows.forEach((r,i)=>{ const th=r.querySelector("th[colspan]");
    if(!th){ if(!i||!g||r.cells.length<8) return; const c=[...r.cells], v=c[7].querySelector(".pill,.verd"), k=v?KS[[...v.classList].find(x=>KS[x])]||"nd":"nd", m=c[5].querySelector(".m");
      r.className="pgr k-"+k; c.forEach((x,j)=>x.classList.add("p"+j)); r.style.setProperty("--m",m?parseInt(m.textContent)+"%":"0%");
      const t=(c[6].textContent.match(/[▲▼=]/)||[""])[0]; c[6].dataset.noi18n=""; c[6].innerHTML=t==="▲"?`<span class="up" title="${L("mejora","improving")}">▲</span>`:t==="▼"?`<span class="dn" title="${L("baja","falling")}">▼</span>`:"";
      if(!m){ c[5].dataset.noi18n=""; c[5].innerHTML=`<span class="no">–</span>`; }
      g.r.push([r,k]); return; }
    const t=th.cloneNode(true); t.querySelectorAll(".chq,.verd").forEach(x=>x.remove()); const p=t.textContent.trim().split(" · "), code=/\d/.test(p[0])&&!/\s/.test(p[0])?p.shift():"";
    if(code&&p.length>1&&/^\d+\s/.test(p[p.length-1])) p.pop();
    g={code,name:p.join(" · "),r:[]}; out.push(g); });
  const fr=document.createDocumentFragment();
  out.filter(x=>x.r.length).forEach(x=>{ const b=el("tbody","pgb"), e=ex[x.code]; b.dataset.c=x.code||x.name; const h=el("tr","pgt"), th=el("th"); th.colSpan=8;
    th.innerHTML=`<button type="button" class="pgbh"${e?"":" data-o"}><span class="c">${esc(x.code)}</span><span class="n">${esc(x.name)}</span>${e?`<span class="e" data-noi18n title="${L("Preguntas que acertarías hoy","Questions you would get right today")}"><b>${f1(e[0])}</b> / ${f1(e[1])}</span>`:""}<svg class="v" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="s" aria-hidden="true">${x.r.map(q=>`<i class="k-${q[1]}"></i>`).join("")}</span></button>`;
    h.append(th); b.append(h,...x.r.map(q=>q[0])); fr.append(b); });
  old.forEach(x=>x.remove()); T.append(fr); T.classList.add("pgt0"); paint();
}
function paint(){ const G=[...T.querySelectorAll("tbody.pgb")]; F.hidden=!G.length; if(!G.length) return; const n={lo:0,mid:0,ok:0,nd:0};
  G.forEach(g=>{ let hit=0; [...g.rows].forEach(r=>{ const k=(/k-(\w+)/.exec(r.className)||[])[1]; if(!k) return; n[k]++; const h=!!fil&&k!==fil; if(r.hidden!==h) r.hidden=h; if(!h) hit++; });
    const on=fil?hit>0:open.has(g.dataset.c); g.classList.toggle("on",on); g.hidden=!!fil&&!hit; g.querySelector(".pgbh").setAttribute("aria-expanded",on); });
  const S=ST(), D=TT(), all=G.every(g=>open.has(g.dataset.c));
  const h=["lo","mid","ok","nd"].map(k=>`<button type="button" class="k-${k}" data-k="${k}" aria-pressed="${fil===k}" title="${D[k]}"${n[k]?"":" disabled"}><i></i>${S[k]}<b>${n[k]}</b></button>`).join("")+`<button type="button" class="x" data-k="x">${all?L("Plegar todo","Collapse all"):L("Desplegar todo","Expand all")}</button>`;
  if(F.innerHTML!==h) F.innerHTML=h; }
T.addEventListener("click",e=>{ const h=e.target.closest(".pgbh"); if(h){ if(fil){ fil=""; } const c=h.closest("tbody").dataset.c; open.has(c)?open.delete(c):open.add(c); paint(); return; }
  const r=e.target.closest("tr.pgr"); if(r&&!e.target.closest("button,a")){ const b=r.querySelector("button"); if(b) b.click(); } });

/* ---------- Historial ---------- */
const K=own(el("div","pgk")); B.before(K); { const e=$("#histEvo"); if(e) e.classList.add("pgx"); } let more=false;
const avg=a=>Math.round(a.reduce((s,x)=>s+x.p,0)/a.length);
function hist(){
  const tb=B.querySelector("table.hist"); if(tb&&tb.classList.contains("pgl")) return; const ev=B.querySelector("#evoHist"); if(ev) ev.classList.add("pgx");
  if(!tb){ K.hidden=true; const c=B.querySelector(".card.muted:last-child"); if(c&&!c.querySelector("button")){ own(c).className="card pg0"; c.innerHTML=`<p>${L("Aún no hay tests en esta asignatura.","No tests in this subject yet.")}</p><button type="button" class="btn">${L("Hacer un test","Take a test")}</button>`; c.querySelector("button").onclick=()=>tab("test"); } return; }
  K.hidden=false; tb.classList.add("pgl"); const c0=tb.closest(".card"), p0=tb.closest(".scroll"); if(c0) c0.classList.add("pgc1"); if(p0) p0.classList.add("pgs"); if(c0) c0.querySelectorAll(":scope>p.muted:first-child").forEach(p=>p.classList.add("pgx"));
  const A=[], N=tb.querySelectorAll("tr>td:nth-child(3)").length>13?10:99; [...tb.rows].forEach((r,i)=>{ const c=[...r.cells]; if(!i||c.length<4){ r.classList.add("pgx"); return; }
    const t=c[2].textContent, m=/(\d+)\s*\/\s*(\d+)\D+(\d+)\s*%/.exec(t); if(!m){ return; } const ck=r.querySelector("[data-ex]");
    const off=ck?!ck.checked:/opacity/.test(r.getAttribute("style")||"")||(c[3].classList.contains("muted")), p=+m[3], s=off?"off":p>=75?"ok":"lo"; r.removeAttribute("style"); r.classList.remove("excl");
    r.classList.add("pgi","k-"+s); c[0].classList.add("d"); c[1].classList.add("t"); c[2].classList.add("s"); own(c[2]).innerHTML=`<b>${p} %</b><small>${m[1]}/${m[2]}</small>`;
    let v=c[3], a=c.slice(4); if(ck){ v=r.insertCell(3); a=[c[3],c[4]]; const l=el("label","", `<span>${L("Cuenta","Counts")}</span>`); c[3].removeAttribute("style"); l.append(ck); own(c[3]).append(l); ck.removeAttribute("title"); l.title=L("Los tests que no cuentan quedan fuera de la media y del mapa","Tests that do not count are left out of the average and the map"); }
    v.className="v"; own(v).innerHTML=`<span>${off?L("No cuenta","Not counted"):p>=75?L("Apto","Pass"):L("No apto","Fail")}</span>`;
    a.forEach(x=>{ x.classList.add("a"); [...x.childNodes].forEach(n=>{ if(n.nodeType===3||n.classList&&n.classList.contains("muted")) n.remove(); }); own(x); x.querySelectorAll("[data-id]").forEach(b=>{ b.textContent=L("Fallos","Mistakes"); }); x.querySelectorAll("[data-ig]").forEach(b=>{ b.textContent=off?L("Volver a contar","Count again"):L("No contar","Don’t count"); b.title=L("Los tests que no cuentan quedan fuera de la media y del mapa","Tests that do not count are left out of the average and the map"); }); }); a.slice(1).forEach(x=>{ a[0].append(...x.children); x.className="pgx"; }); a[0].querySelectorAll("[data-id]").forEach(b=>a[0].append(b));   // «Fallos» siempre el último, en la misma vertical
   
    if(A.length>=N) r.classList.add("xt"); A.push({p,q:+m[2],off,d:c[0].textContent.split(",")[0]}); });
  const C=A.filter(x=>!x.off); if(A.length>N){ const b=own(el("button","btn sec pgmo")); b.type="button"; const put=()=>{ tb.classList.toggle("all",more); b.textContent=more?L("Ver solo los 10 últimos","Show only the last 10"):L("Ver los "+A.length+" tests","Show all "+A.length+" tests"); }; b.onclick=()=>{ more=!more; put(); }; put(); (p0||tb).after(b); }
  if(!C.length){ K.hidden=true; return; }
  const u=C.slice(0,5), pr=C.slice(5,10), dl=pr.length>=3?avg(u)-avg(pr):null, ok=C.filter(x=>x.p>=75).length, V=C.slice(0,24).reverse(), kc=v=>v>=75?"ok":"lo";
  const tile=(n,l,s,k)=>`<div class="pgn${k?" k-"+k:""}"><b>${n}</b><span>${l}</span><small>${s}</small></div>`;
  K.innerHTML=`<div class="pgns">${tile(avg(C)+" %",L("Nota media","Average mark"),L("se aprueba con 75 %","pass mark 75 %"),kc(avg(C)))}${tile(avg(u)+" %",u.length>1?L("Últimos "+u.length+" tests","Last "+u.length+" tests"):L("Último test","Last test"),dl==null?L("media reciente","recent average"):(dl>0?"▲ +":dl<0?"▼ ":"= ")+dl+" "+L("puntos","points"),kc(avg(u)))}${tile(ok+" / "+C.length,L("Aprobados","Passed"),Math.round(ok/C.length*100)+" % "+L("de los tests","of tests"))}${tile(C.reduce((s,x)=>s+x.q,0).toLocaleString(R.lang||"es"),L("Preguntas","Questions"),L("respondidas","answered"))}</div>
  <figure class="pgch${V.length>14?" d":""}" aria-label="${L("Nota de los últimos "+V.length+" tests","Marks of the last "+V.length+" tests")}"><figcaption>${V.length>1?L("Últimos "+V.length+" tests","Last "+V.length+" tests"):L("Último test","Last test")}<span>${L("línea: 75 %","line: 75 %")}</span></figcaption><div class="pgbs">${V.map(x=>`<div class="k-${kc(x.p)}" style="--p:${x.p}%" title="${x.d} · ${x.p} %"><i><b>${x.p}</b></i></div>`).join("")}</div><div class="pgax"><span>${V[0].d}</span>${V.length>1?`<span>${V[V.length-1].d}</span>`:""}</div></figure>`;
}

/* detalle de un test: título en el idioma elegido y el reparto por LO en etiquetas (código + aciertos) en vez de un párrafo */
const Dt=$("#histDetail");
function det(){ const h=Dt&&Dt.querySelector(":scope>h2"); if(!h||h.dataset.pg) return; h.dataset.pg=1; const d=/\d{1,2}\/\d{1,2}(?:,\s*\d{1,2}:\d{2})?/.exec(h.textContent); if(d) own(h).textContent=L("Fallos del test · ","Mistakes in the test · ")+d[0];
  const p=h.nextElementSibling; if(!p||p.tagName!=="P") return; const X=[...p.textContent.matchAll(/(.+?)\s(\d+)\/(\d+)(?:\s·\s|\s*$)/g)]; if(!X.length) return;
  p.className="pgl0"; p.innerHTML=X.map(x=>{ const c=/^[A-Z\d]+(?:\.\d+)+/.exec(x[1]), v=x[2]/x[3]; return `<span class="k-${v>=.75?"ok":"lo"}" title="${esc(x[1])}" data-noi18n>${c?c[0]:esc(x[1].split(" · ")[0])} <b>${x[2]}/${x[3]}</b></span>`; }).join(""); }
if(Dt){ det(); new MutationObserver(det).observe(Dt,{childList:true}); }

/* ---------- cada vez que la página repinta ---------- */
const mo=new MutationObserver(()=>go()), look=()=>{ mo.observe(T,{childList:true}); mo.observe(B,{childList:true}); };
function go(){ mo.disconnect(); try{ map(); hist(); }catch(e){ console.warn("[progreso]",e); } look(); }
go();
/* cambio de idioma: la página vuelve a pintar en español, i18n.js traduce y aquí se ordena otra vez */
addEventListener("f0-lang",()=>setTimeout(()=>{ let ok=0; ["renderMap","renderHist"].forEach(f=>{ try{ window.eval(f)(); ok++; }catch(e){} }); if(!ok){ const v=!M.hidden?"map":!H.hidden?"hist":""; if(v) tab(v); } },60));
})();
