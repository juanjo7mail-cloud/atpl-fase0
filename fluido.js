/* Capa de interacción de toda la web (portada y páginas de asignatura). Estilos en fluido.css.
   No contiene preguntas ni apuntes: lee lo que ya pinta cada página. Todo texto propio sale en ES o EN según <html lang> y lleva data-noi18n. */
(function(){
"use strict";
const D=document,R=D.documentElement; if(R.classList.contains("fx")) return; R.classList.add("fx");
const L=(es,en)=>/^en/i.test(R.lang)?en:es, calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const $=s=>D.querySelector(s), $$=(s,r)=>[...(r||D).querySelectorAll(s)], ev=n=>{ try{ return (0,eval)(n); }catch(e){} };
const el=(t,c,h)=>{ const e=D.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
const onLang=[]; new MutationObserver(()=>onLang.forEach(f=>f())).observe(R,{attributes:true,attributeFilter:["lang"]});

/* ---- respuesta al pulsar: la misma en todos los botones. Fuera: juegos, visores 3D y mapas ---- */
const HIT="button,summary,[role=tab],[role=button],a.btn,label.choice,label.mode,.nvx", OUT="#sim,.f0viz,.f0lab,.f0r3,.f0nv,.mg,.leaflet-container,canvas,svg,dialog .nn";
let hot=null;
function press(e){ if(e.button||calm()) return; const t=e.target.closest&&e.target.closest(HIT); if(!t||t.disabled||(t.closest(OUT)&&!t.closest("nav"))) return; up();
  const w=t.offsetWidth; if(!w||!t.animate) return; const s=Math.max(.93,1-7/w), h=hot={t,s,x:e.clientX,y:e.clientY,a:null};
  h.go=()=>{ h.k=0; if(hot===h||h.tap) h.a=t.animate([{scale:1},{scale:s}],{duration:90,easing:"ease-out",fill:"forwards"}); };
  if(e.pointerType==="touch") h.k=setTimeout(h.go,55); else h.go(); }
function up(cancel){ const h=hot; if(!h) return; hot=null; const quick=h.k; if(quick){ clearTimeout(h.k); if(cancel===true) return; } const b=h.t.animate([{scale:h.s},{scale:1}],{duration:quick?240:280,easing:"cubic-bezier(.34,1.45,.64,1)"}); if(h.a) h.a.cancel(); return b; }
D.addEventListener("pointerdown",press,{passive:true}); D.addEventListener("pointerup",()=>up(),{passive:true}); D.addEventListener("pointercancel",()=>up(true),{passive:true});
D.addEventListener("pointermove",e=>{ if(hot&&Math.hypot(e.clientX-hot.x,e.clientY-hot.y)>12) up(true); },{passive:true});
D.addEventListener("touchstart",()=>{},{passive:true});   // Safari: activa :active

/* ================= portada: Stats, Briefing y pestañas ================= */
if($("#tabs")){
  let v=R.dataset.view; const go=h=>{ h.classList.remove("fx-go"); void h.offsetWidth; h.classList.add("fx-go"); clearTimeout(h._fx); h._fx=setTimeout(()=>h.classList.remove("fx-go"),340); };
  new MutationObserver(()=>{ if(R.dataset.view===v) return; v=R.dataset.view; if(calm()) return; const t=$(`#tabs .tab[data-v="${v}"]`); if(t&&t.animate) t.animate([{scale:.94},{scale:1}],{duration:300,easing:"cubic-bezier(.34,1.45,.64,1)"}); }).observe(R,{attributes:true,attributeFilter:["data-view"]});
  D.addEventListener("click",e=>{ const b=e.target.closest(".op-tabs button,#stats button"); if(!b) return; const h=b.closest("#ops,#stats"); if(h) go(h); },true);
  return;
}

/* ================= páginas de asignatura ================= */
const nav=$("nav[role=tablist]"), N=$("#notes")||$("#p-notes"), PG=(/\/([a-z0-9]+)(?:\.html)?\/?$/.exec(location.pathname)||[])[1]||"";
const sel=()=>nav&&nav.querySelector("[aria-selected=true]");
if(nav&&nav.parentNode.classList.contains("wrap")){
  nav.classList.add("fxnav"); const ln=el("i","fxln"); nav.append(ln);
  const put=()=>{ const b=sel(); if(!b||!b.offsetWidth) return; ln.style.transform=`translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth})`; };
  ln.style.transition="none"; put(); requestAnimationFrame(()=>requestAnimationFrame(()=>{ ln.style.transition=""; }));
  new MutationObserver(put).observe(nav,{attributes:true,attributeFilter:["aria-selected"],subtree:true}); if(window.ResizeObserver){ const o=new ResizeObserver(put); o.observe(nav); $$("button",nav).forEach(b=>o.observe(b)); } onLang.push(()=>requestAnimationFrame(put));
}
const navB=()=>nav?Math.max(0,nav.getBoundingClientRect().bottom):0;

/* ---- apuntes: al cerrar un bloque largo, su título se queda a la vista ---- */
if(N) N.addEventListener("click",e=>{ const s=e.target.closest("summary"), d=s&&s.parentNode; if(!d||!d.open||!d.matches("details.lo")||e.target.closest("button,a")) return; setTimeout(()=>{ if(d.open) return; const t=s.getBoundingClientRect().top, y=navB()+8; if(t<y) scrollTo({top:scrollY+t-y,behavior:"instant"}); },0); });

/* ---- progreso de lectura: un bloque cuenta como leído al llegar a su final tras un tiempo razonable en él. Se guarda en este dispositivo ---- */
if(N&&nav&&$("details.lo")){
  const K="f0:read:"+PG; let read={}; try{ read=JSON.parse(localStorage.getItem(K)||"{}")||{}; }catch(e){}
  const bar=el("div","fxrl","<i></i>"), txt=el("p","fxread"); bar.setAttribute("aria-hidden","true"); txt.dataset.noi18n=""; nav.append(bar);
  const key=d=>d.id||d.dataset.lo||"", los=()=>$$("details.lo",N).filter(d=>key(d)&&d.getClientRects().length&&!d.classList.contains("empty")), acc=new Map(), need=new WeakMap();
  function draw(){ const on=!N.hidden; bar.hidden=txt.hidden=!on; if(!on) return; const g=$("#f0bgs"), par=g&&g.offsetHeight?g:null; if(par?txt.parentNode!==par:txt.nextElementSibling!==N) par?par.prepend(txt):N.before(txt);
    const A=los(); if(!A.length) return; let n=0; A.forEach(d=>{ const r=!!read[key(d)]; if(r) n++; d.classList.toggle("fx-read",r); }); bar.firstChild.style.transform=`scaleX(${n/A.length})`;
    const h=`<b>${n}</b> ${L("de","of")} <b>${A.length}</b> ${L(A.length===1?"bloque leído":"bloques leídos",A.length===1?"block read":"blocks read")}`; if(txt.innerHTML!==h) txt.innerHTML=h; }
  setInterval(()=>{ if(D.hidden||N.hidden||!N.offsetHeight) return; const H=innerHeight; for(const d of N.querySelectorAll("details.lo[open]:not(.fx-read)")){ const r=d.getBoundingClientRect(); if(!r.height||r.bottom<0||r.top>H) continue; const t=(acc.get(d)||0)+1; acc.set(d,t);
      if(!need.has(d)) need.set(d,Math.max(4,Math.min(20,(d.textContent||"").split(/\s+/).length/30))); if(r.bottom<=H+60&&t>=need.get(d)){ read[key(d)]=1; try{ localStorage.setItem(K,JSON.stringify(read)); }catch(e){} draw(); } } },1000);
  let q=0; const ask=()=>{ clearTimeout(q); q=setTimeout(draw,80); }; new MutationObserver(ask).observe(R,{attributes:true,attributeFilter:["class","data-f0seg"]}); new MutationObserver(ask).observe(N,{attributes:true,attributeFilter:["hidden"]}); onLang.push(draw); addEventListener("load",()=>setTimeout(draw,400)); draw();
}

/* ================= test ================= */
const Q=$("#quiz"), QL=$("#qlist"); if(!Q||!QL) return;
const FLAG='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 18V3m0 .5h9.500l-2.200 3.500 2.200 3.500H5"/></svg>';
const qs=()=>[...QL.children].filter(q=>/^q\d+$/.test(q.id)); let map=null, cnt=null, cur=-1, wait=0, seen=null;
const answered=q=>$$("input,select,textarea",q).some(i=>i.type==="radio"||i.type==="checkbox"?i.checked:String(i.value||"").trim()!=="");
const mark=q=>{ const b=q.querySelector(":scope>.expl b"); return !b?"":b.classList.contains("pass")?"ok":answered(q)?"ko":"no"; };
const exNav=()=>{ const n=$("#exNav"); return n&&!n.hidden&&n.querySelector(".exn")?n:null; };
const flagTxt=()=>L("Revisar","Review");
function jump(i){ const q=qs()[i]; if(!q) return; if(exNav()&&typeof ev("examGo")==="function"){ R.dataset.fxd="n"; ev("examGo")(i); return; } const far=Math.abs(q.getBoundingClientRect().top)>innerHeight*2.5; q.scrollIntoView({block:"start",behavior:calm()||far?"instant":"smooth"}); if(far&&!calm()) q.animate([{opacity:.2},{opacity:1}],{duration:260}); }
function sync(){ wait=0; const A=qs(), tb=$(".f0-testbar",Q); if(!A.length||Q.hidden){ if(map) map.hidden=true; if(cnt) cnt.textContent=""; return; }
  let na=0,nf=0,ok=0,ko=0,no=0,done=false; const S=A.map(q=>{ let b=q.querySelector(":scope>.qhead .fxflag"); if(!b){ const h=q.querySelector(":scope>.qhead"); if(h){ b=el("button","fxflag",FLAG+"<span></span>"); b.type="button"; b.dataset.noi18n=""; b.setAttribute("aria-pressed","false"); b.onclick=()=>{ const on=b.getAttribute("aria-pressed")!=="true"; b.setAttribute("aria-pressed",String(on)); q.classList.toggle("fx-flag",on); sync(); }; h.append(b); } }
    if(b){ const t=flagTxt(); if(b.lastChild.textContent!==t){ b.lastChild.textContent=t; b.setAttribute("aria-label",L("Marcar para revisar","Mark for review")); } }
    const a=answered(q), f=q.classList.contains("fx-flag"), m=mark(q); if(a) na++; if(f) nf++; if(m){ done=true; m==="ok"?ok++:m==="ko"?ko++:no++; } return {a,f,m}; });
  if(!tb) return; tb.style.setProperty("--fx-p",na/A.length);
  if(!cnt){ cnt=el("span","fxcnt"); cnt.dataset.noi18n=""; } if(cnt.parentNode!==tb) tb.append(cnt);
  const c=done?[ok&&`<b class="g">${ok}</b> ${L(ok===1?"correcta":"correctas","correct")}`,ko&&`<b class="r">${ko}</b> ${L(ko===1?"incorrecta":"incorrectas","incorrect")}`,no&&`<b class="n">${no}</b> ${L("en blanco","blank")}`,nf&&`<b>${nf}</b> ${L("para revisar","to review")}`].filter(Boolean).join(" · "):nf?`<b>${nf}</b> ${L("para revisar","to review")}`:""; if(cnt.innerHTML!==c) cnt.innerHTML=c;
  const X=exNav(), name=(s,i)=>L("Pregunta ","Question ")+(i+1)+": "+[s.m?{ok:L("correcta","correct"),ko:L("incorrecta","incorrect"),no:L("sin responder","not answered")}[s.m]:s.a?L("respondida","answered"):L("sin responder","not answered"),s.f&&L("marcada para revisar","marked for review")].filter(Boolean).join(", ");
  if(X) $$(".exn",X).forEach((b,i)=>{ if(S[i]){ b.classList.toggle("f",S[i].f); b.setAttribute("aria-label",name(S[i],i)); } });
  if(!map){ map=el("div","fxmap"); map.dataset.noi18n=""; map.setAttribute("role","group"); map.addEventListener("click",e=>{ const b=e.target.closest("button"); if(b) jump(+b.dataset.i); }); } if(map.parentNode!==tb) tb.append(map); map.hidden=!!X||A.length<2; map.setAttribute("aria-label",L("Preguntas del test","Test questions"));
  if(map.children.length!==A.length){ map.innerHTML=A.map((_,i)=>`<button type="button" data-i="${i}"><i>${i+1}</i></button>`).join(""); cur=-1; }
  S.forEach((s,i)=>{ const b=map.children[i], k=[s.m||(s.a?"a":""),s.f?"f":"",i===cur?"cur":""].filter(Boolean).join(" "); if(b.className!==k) b.className=k; b.setAttribute("aria-label",name(s,i)); });
  if(done) reveal(A); R.style.setProperty("--fx-tb",tb.offsetHeight+"px"); where(); }
const ask=()=>{ if(!wait) wait=requestAnimationFrame(sync); };
/* la corrección se muestra por pasos (opción, veredicto y explicación, repaso) cuando la pregunta entra en pantalla */
function reveal(A){ if(A[0].dataset.fxr||calm()||!window.IntersectionObserver) return; if(seen) seen.disconnect(); seen=new IntersectionObserver(E=>E.forEach(e=>{ if(!e.isIntersecting) return; seen.unobserve(e.target); e.target.classList.remove("fx-w"); e.target.classList.add("fx-v"); setTimeout(()=>e.target.classList.remove("fx-v"),1100); }),{rootMargin:"0px 0px -6% 0px",threshold:0}); A.forEach(q=>{ q.dataset.fxr="1"; q.classList.add("fx-w"); seen.observe(q); }); }
let sc=0; function where(){ sc=0; if(!map||map.hidden||Q.hidden) return; const A=qs(), y=navB()+(parseFloat(R.style.getPropertyValue("--fx-tb"))||60)+60; let i=0; for(let k=0;k<A.length;k++){ if(A[k].getBoundingClientRect().top<=y) i=k; else break; } if(i===cur) return; if(map.children[cur]) map.children[cur].classList.remove("cur"); cur=i; const b=map.children[i]; if(!b) return; b.classList.add("cur"); map.scrollTo({left:b.offsetLeft-(map.clientWidth-44)/2,behavior:calm()?"instant":"smooth"}); }
addEventListener("scroll",()=>{ if(!sc) sc=requestAnimationFrame(where); },{passive:true});
new MutationObserver(ask).observe(QL,{childList:true,subtree:true}); new MutationObserver(ask).observe(Q,{attributes:true,attributeFilter:["hidden"]}); QL.addEventListener("change",ask); QL.addEventListener("input",ask); onLang.push(ask);
D.addEventListener("click",e=>{ if(e.target.closest("#exNav")) ask(); const b=e.target.closest("#exPrev,#exNext,.exn"); if(!b) return; const c=$("#exNav .exn.cur"); R.dataset.fxd=b.id==="exPrev"||(b.dataset.x&&c&&+b.dataset.x<+c.dataset.x)?"p":"n"; },true);

/* ---- antes de corregir: hoja con lo que queda en blanco y lo marcado (sustituye al aviso del navegador) ---- */
let pass=false, sheet=null;
D.addEventListener("click",e=>{ const f=e.target.closest("#finishBtn"); if(!f||pass||f.disabled||!window.HTMLDialogElement) return; const A=qs(); if(A.length<2) return; const un=[],fl=[]; A.forEach((q,i)=>{ if(!answered(q)) un.push(i); if(q.classList.contains("fx-flag")) fl.push(i); }); if(!un.length&&!fl.length) return;
  e.preventDefault(); e.stopImmediatePropagation(); const d=sheet=el("dialog","fxs"); d.dataset.noi18n=""; const nn=(l,c)=>`<div class="nn${c}">${l.map(i=>`<button type="button" data-i="${i}" aria-label="${L("Ir a la pregunta","Go to question")} ${i+1}">${i+1}</button>`).join("")}</div>`;
  d.innerHTML=`<h2 id="fxsT">${L("¿Corregir ya el test?","Check your answers now?")}</h2>`+(un.length?`<p>${un.length} ${L("sin responder","not answered")}</p>${nn(un,"")}`:"")+(fl.length?`<p>${fl.length} ${L(fl.length===1?"marcada para revisar":"marcadas para revisar","marked for review")}</p>${nn(fl," f")}`:"")+`<div class="bb"><button type="button" class="fxb s" data-a="no" autofocus>${L("Seguir","Keep going")}</button><button type="button" class="fxb" data-a="ok">${L("Corregir","Check answers")}</button></div>`;
  d.setAttribute("aria-labelledby","fxsT"); D.body.append(d); const bye=()=>{ d.close(); d.remove(); sheet=null; };
  d.addEventListener("cancel",x=>{ x.preventDefault(); bye(); }); d.addEventListener("click",x=>{ if(x.target===d) return bye(); const b=x.target.closest("button"); if(!b) return; bye(); if(b.dataset.i) return jump(+b.dataset.i); if(b.dataset.a!=="ok") return;
    const c=window.confirm; pass=true; window.confirm=()=>true; try{ f.click(); if($("#result").hidden&&!f.disabled) f.click(); }finally{ window.confirm=c; pass=false; } });
  d.showModal(); },true);
new MutationObserver(()=>{ if(sheet&&!$("#result").hidden){ sheet.close(); sheet.remove(); sheet=null; } }).observe($("#result"),{attributes:true,attributeFilter:["hidden"]});   // se acabó el tiempo con la hoja abierta

/* ================= tarjetas: las mismas preguntas del test elegido, para repasar volteando ================= */
const SB=$("#startBtn"), SU=$("#setup"); if(!SB||!SU) return; const MAX=20;
const DB=el("button","btn sec"); DB.type="button"; DB.id="fxDeckBtn"; DB.dataset.noi18n=""; const dbT=()=>{ DB.textContent=L("Repasar en tarjetas","Review as cards"); }; dbT(); onLang.push(dbT); SB.after(DB);
function pick(){   // se prepara el test con los mismos botones de siempre y se leen sus preguntas; no se guarda ninguna nota
  SB.click(); if(Q.hidden) return []; const c=ev("current")||[], out=[]; c.forEach((q,i)=>{ const b=$("#q"+i), o=(q.opts||[]).find(x=>x&&x.ok); if(!b||!o||!b.querySelector(".qtext")) return; let f=""; for(let n=b.querySelector(".qtext").nextElementSibling;n&&!n.matches("label.choice");n=n.nextElementSibling) f+=n.outerHTML; const h=b.querySelector(".qhead span");
    out.push({lo:h?h.innerHTML.replace(/^\s*\d+\/\d+\s*·\s*/,""):"",t:b.querySelector(".qtext").innerHTML,f,o:q.opts.map(x=>x.t),k:o.t,e:q.expl||(q.q&&q.q[6])||""}); });
  ["clearInterval(tTimer)","tLimit=0","stopTimer()","stopExamClock()","examOff()"].forEach(ev); QL.innerHTML=""; Q.hidden=true; const tb=$("#timerBar"); if(tb) tb.hidden=true; return out.slice(0,MAX); }
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let dk=null;
DB.addEventListener("click",()=>{ const C=pick(); if(!C.length){ SU.hidden=false; return; } SU.hidden=true; deck(C); });
function shut(){ if(!dk) return; D.removeEventListener("keydown",dk.key); dk.el.remove(); dk=null; SU.hidden=false; const f=ev("renderSetup"); if(typeof f==="function") try{ f(); }catch(e){} scrollTo({top:0,behavior:"instant"}); }
function deck(C){ if(dk) dk.el.remove(); const W=el("div","fxd"), S=dk={el:W,all:C,q:C.slice(),n:C.length,ok:0,miss:new Set(),b:false,busy:false};
  W.innerHTML=`<div class="hd"><button type="button" class="x" data-noi18n><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button><span class="n" data-noi18n aria-live="polite"></span><span class="t"><i></i></span></div><div class="st"></div><div class="bb" data-noi18n></div>`; SU.after(W);
  const st=W.querySelector(".st"), bb=W.querySelector(".bb"), n=W.querySelector(".n"), tr=W.querySelector(".t i"); W.querySelector(".x").onclick=shut;
  const btn=(s,t,f)=>{ const b=el("button","fxb"+(s?" s":"")); b.type="button"; b.textContent=t; b.onclick=f; return b; };
  function foot(){ W.querySelector(".x").setAttribute("aria-label",L("Cerrar las tarjetas","Close the cards")); n.textContent=`${Math.min(S.ok+1,S.n)} / ${S.n}`; tr.style.transform=`scaleX(${S.ok/S.n})`; bb.replaceChildren(...(S.q.length?S.b?[btn(1,L("Repetir","Again"),()=>next(false)),btn(0,L("La sabía","I knew it"),()=>next(true))]:[btn(0,L("Ver respuesta","Show answer"),flip)]:[])); const h=W.querySelector(".hint"); if(h) h.textContent=L("Toca la tarjeta para ver la respuesta","Tap the card to see the answer"); }
  function face(){ const c=S.q[0]; S.b=false; if(!c){ const m=S.miss.size; st.innerHTML=`<div class="fc end" data-noi18n style="justify-content:center"><b>${S.n-m} / ${S.n}</b><p>${L("a la primera. No cuenta para tus notas.","first time. This does not count towards your scores.")}</p></div>`; foot(); n.textContent=`${S.n} / ${S.n}`; if(m) bb.append(btn(0,L("Repasar las falladas","Review the ones I missed"),()=>deck([...S.miss]))); bb.append(btn(m,L("Volver","Back"),shut)); return; }
    st.innerHTML=`<div class="cd"><div class="fc fr"><small class="lo">${c.lo}</small><div class="qt">${c.t}</div>${c.f}<ul>${c.o.map((x,i)=>`<li>${String.fromCharCode(65+i)}. ${esc(x)}</li>`).join("")}</ul><div class="hint" data-noi18n></div></div><div class="fc bk" inert><small class="lo">${c.lo}</small><div class="an">${esc(c.k)}</div><div class="ex expl"><span class="es">${esc(c.e)}</span></div></div></div>`; st.firstChild.addEventListener("click",()=>{ if(!S.drag) flip(); }); foot(); }
  function flip(){ const c=st.firstChild; if(!S.q.length||S.busy) return; S.b=!S.b; c.classList.toggle("b",S.b); c.querySelector(".fr").inert=S.b; c.querySelector(".bk").inert=!S.b; foot(); }
  function next(ok,dx){ if(S.busy||!S.q.length) return; S.busy=true; const c=S.q.shift(); if(ok) S.ok++; else { S.miss.add(c); S.q.push(c); }
    const land=()=>{ face(); S.busy=false; if(!calm()) st.animate([{opacity:0,translate:"0 14px",scale:.975},{opacity:1,translate:"0 0",scale:1}],{duration:260,easing:"cubic-bezier(.22,.8,.24,1)"}); const y=W.getBoundingClientRect().top; if(y<0) scrollTo({top:Math.max(0,scrollY+y-navB()-8),behavior:"instant"}); };
    if(calm()) return land(); const s=ok?1:-1; st.style.translate=""; st.style.rotate=""; st.animate([{translate:`${dx||0}px 0`,rotate:`${(dx||0)/40}deg`,opacity:1},{translate:`${s*Math.max(260,st.offsetWidth*.6)}px 0`,rotate:`${s*7}deg`,opacity:0}],{duration:220,easing:"ease-in"}).onfinish=land; }
  /* deslizar la tarjeta ya volteada: a la derecha, la sabía; a la izquierda, repetir */
  let g=null; st.addEventListener("pointerdown",e=>{ S.drag=false; if(!S.b||S.busy||e.button) return; g={x:e.clientX,y:e.clientY,d:0}; });
  st.addEventListener("pointermove",e=>{ if(!g) return; const d=e.clientX-g.x; if(!S.drag){ if(Math.abs(d)<10||Math.abs(d)<Math.abs(e.clientY-g.y)) return; S.drag=true; try{ st.setPointerCapture(e.pointerId); }catch(_){} } g.d=d; st.style.translate=d+"px 0"; st.style.rotate=d/40+"deg"; });
  const end=e=>{ if(!g) return; const d=g.d; g=null; if(!S.drag) return; setTimeout(()=>{ S.drag=false; },0); if(e.type==="pointerup"&&Math.abs(d)>Math.min(110,st.offsetWidth*.24)) return next(d>0,d); st.style.translate=st.style.rotate=""; if(!calm()) st.animate([{translate:d+"px 0",rotate:d/40+"deg"},{translate:"0 0",rotate:"0deg"}],{duration:320,easing:"cubic-bezier(.34,1.45,.64,1)"}); };
  st.addEventListener("pointerup",end); st.addEventListener("pointercancel",end);
  S.key=e=>{ if(!W.offsetHeight||e.ctrlKey||e.metaKey||e.altKey) return; const k=e.key; if(k==="Escape") shut(); else if(k==="ArrowRight"&&S.b) next(true); else if(k==="ArrowLeft"&&S.b) next(false); else if((k===" "||k==="Enter")&&!e.target.closest("button,a")) { e.preventDefault(); flip(); } }; D.addEventListener("keydown",S.key); S.foot=foot; face(); scrollTo({top:0,behavior:"instant"}); }
onLang.push(()=>{ if(dk) dk.foot(); });
})();
