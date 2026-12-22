/* Navegación entre subtemas · SOLO plan ATPL (html.p13), solo en la pestaña de apuntes. ES/EN según documentElement.lang.
   Un botón flotante discreto: ‹ anterior · dónde estás (toca = lista de LOs) · siguiente › · arriba. Y «Siguiente subtema» al final de cada uno. Estilos en skin.css. */
(()=>{
"use strict";
const R=document.documentElement, N=document.getElementById("notes"); if(!N) return;
const L=(a,b)=>/^en/i.test(R.lang)?b:a, p13=()=>R.classList.contains("p13"), calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const ic=d=>`<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const bar=document.createElement("div"), list=document.createElement("div"); bar.className="nvp"; list.className="nvl"; bar.dataset.noi18n=list.dataset.noi18n=""; bar.hidden=list.hidden=true; list.id="nvList";
bar.innerHTML=`<button type="button" data-n="p">${ic("M12.5 4 6.5 10l6 6")}</button><button type="button" class="nvt" data-n="l" aria-expanded="false" aria-controls="nvList"><b></b><span></span></button><button type="button" data-n="n">${ic("M7.5 4l6 6-6 6")}</button><button type="button" data-n="u">${ic("M10 16V4.5M5 9l5-5 5 5")}</button>`;
document.body.append(list,bar);
const [bp,bt,bn,bu]=bar.children, code=bt.firstChild, sub=bt.lastChild;
const seen=e=>e&&e.getClientRects().length>0;
const all=()=>[...N.querySelectorAll("details.lo")].filter(d=>seen(d)&&!d.classList.contains("empty"));
const num=d=>(d.querySelector(":scope>summary .lonum")||{}).textContent||d.dataset.lo||"";
const tit=d=>((d.querySelector(":scope>summary .lotitle")||{}).textContent||"").trim();
const cards=d=>[...d.querySelectorAll(".loCard")].filter(seen);
const off=()=>innerWidth>=700?112:58;
let cur=null, card=null, lang="", raf=0;
function go(el,fade){ const y=Math.max(0,scrollY+el.getBoundingClientRect().top-(el.matches("details")?(innerWidth>=700?48:50):off())), far=Math.abs(y-scrollY)>innerHeight*2.2;
  if(calm()||far){ window.scrollTo({top:y,behavior:"instant"}); if(far&&!calm()){ const f=fade||el; f.classList.remove("nvin"); void f.offsetWidth; f.classList.add("nvin"); setTimeout(()=>f.classList.remove("nvin"),400); } }
  else window.scrollTo({top:y,behavior:"smooth"}); }
function open(d){ if(!d) return; shut(); d.open=true; go(d,d.querySelector(".body")); const s=d.querySelector(":scope>summary"); if(s) s.focus({preventScroll:true}); setTimeout(tick,350); }
function step(k){ const A=all(), i=A.indexOf(cur); return i<0?null:A[i+k]||null; }
function shut(){ list.hidden=true; bt.setAttribute("aria-expanded","false"); }
function menu(){ if(!list.hidden) return shut(); const C=cards(cur); if(C.length<2) return go(cur);
  list.innerHTML=""; C.forEach(c=>{ const b=document.createElement("button"), n=document.createElement("b"), s=document.createElement("span"); b.type="button"; n.textContent=lo(c); s.textContent=((c.querySelector(".loStmt")||{}).textContent||"").trim(); b.append(n,s); if(c===card) b.setAttribute("aria-current","true"); b.onclick=()=>{ shut(); go(c); }; list.append(b); });
  list.hidden=false; bt.setAttribute("aria-expanded","true"); const a=list.querySelector("[aria-current]"); if(a) a.scrollIntoView({block:"nearest"}); }
const lo=c=>"LO "+((c.querySelector(".loBadge")||{}).textContent||"").trim().replace(/^LO\s*/,"").split(".").slice(-1).map(x=>"."+x)[0];
function ends(){ const A=all(); N.querySelectorAll(".nvx").forEach(b=>b.remove()); if(!p13()) return; A.forEach((d,i)=>{ const n=A[i+1], b=d.querySelector(":scope>.body"); if(!n||!b) return; const x=document.createElement("button"); x.type="button"; x.className="nvx"; x.dataset.noi18n=""; x.dataset.o="999"; x.style.order=999; const s=document.createElement("small"), t=document.createElement("span"); s.textContent=L("Siguiente subtema","Next subtopic"); t.textContent=num(n)+" · "+tit(n); x.append(s,t); x.insertAdjacentHTML("beforeend",ic("M7.5 4l6 6-6 6")); x.onclick=()=>open(n); b.append(x); }); }
function tick(){ raf=0; if(!p13()||!seen(N)){ bar.classList.remove("on"); bar.hidden=true; shut(); return; }
  bar.hidden=false; const y=innerHeight*.34, A=all(); let c=null; for(const d of A){ const r=d.getBoundingClientRect(); if(r.top<=y&&r.bottom>y&&d.open){ c=d; break; } }
  if(!c){ bar.classList.remove("on"); shut(); cur=null; return; }
  const ln=Math.min(y,off()+18+Math.max(0,-c.getBoundingClientRect().top)); let k=null; for(const x of cards(c)) if(!k||x.getBoundingClientRect().top<=ln) k=x;
  if(c!==cur) shut();
  if(c!==cur||k!==card||lang!==R.lang){ cur=c; card=k; lang=R.lang; const C=cards(c), i=C.indexOf(k); code.textContent=num(c)+(k&&C.length>1?" · "+lo(k):""); sub.textContent=(k&&(k.querySelector(".loStmt")||{}).textContent||tit(c)).trim();
    bp.disabled=!step(-1); bn.disabled=!step(1);
    const T=(b,t)=>{ b.setAttribute("aria-label",t); b.title=t; }; T(bp,L("Subtema anterior","Previous subtopic")); T(bn,L("Siguiente subtema","Next subtopic")); T(bu,L("Volver al principio del subtema","Back to the start of the subtopic")); T(bt,L("Estás aquí. Ver los LOs de este subtema","You are here. Show the LOs of this subtopic")); }
  bar.classList.add("on"); }
const ask=()=>{ if(!raf) raf=requestAnimationFrame(tick); };
bar.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||!cur) return; const k=b.dataset.n; if(k==="p") open(step(-1)); else if(k==="n") open(step(1)); else if(k==="u"){ shut(); go(cur); } else menu(); });
document.addEventListener("click",e=>{ if(!list.hidden&&!list.contains(e.target)&&!bar.contains(e.target)) shut();
  /* «Ver el visual» hacia un dibujo retirado del plan ATPL sin sustituto propio: lleva a su apartado */
  const g=e.target.closest&&e.target.closest("[data-go]"); if(!g||!p13()) return; const id=g.dataset.go, a=id&&document.getElementById(id); if(!a||!a.hasAttribute("data-mg")||document.querySelector('[data-alt~="'+id+'"]')) return; let n=a; while(n&&(n.hasAttribute("data-mg")||!/^H\d$/.test(n.tagName))) n=n.previousElementSibling; if(!n) n=a.closest("details.lo"); if(!n) return; if(!n.id) n.id="nv-"+id; g.dataset.go=n.id; setTimeout(()=>{ g.dataset.go=id; },0); },true);
addEventListener("keydown",e=>{ if(e.key==="Escape"&&!list.hidden){ shut(); bt.focus(); } });
addEventListener("scroll",ask,{passive:true}); addEventListener("resize",ask); N.addEventListener("toggle",ask,true);
let q=0; const re=()=>{ clearTimeout(q); q=setTimeout(()=>{ re.n=all().length; cur=card=null; ends(); tick(); },120); };
new MutationObserver(re).observe(R,{attributes:true,attributeFilter:["class","lang"]}); new MutationObserver(ask).observe(N,{attributes:true,attributeFilter:["class","style","hidden"]});
document.addEventListener("click",()=>setTimeout(()=>{ const A=all().length; if(A!==re.n){ re.n=A; re(); } else ask(); },160));
re();
})();
