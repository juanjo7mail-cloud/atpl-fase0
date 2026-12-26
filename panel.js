/* Visor y mandos en una sola pantalla · SOLO plan ATPL, asignaturas (no POH/SOP).
   Pantalla ancha (iPad horizontal, ordenador): el visor a la izquierda y título, mandos y lectura en un panel a la derecha; todo mide 78vh como mucho (.sd).
   Tableta en vertical: el visor se ajusta y los mandos quedan pegados debajo (.pt). Móvil: como estaba. No mueve nodos: solo rejilla CSS. */
(()=>{
"use strict";
const R=document.documentElement, SEL=".f0r3:not(.bare),.f0nv,.f0viz,.f0lab>figure,.vis.hdx";
const S=document.createElement("style"); S.id="panelCss"; S.textContent=`
html.p13 .sd{display:grid!important;grid-template-columns:minmax(0,1fr) var(--pw,330px)!important;grid-template-rows:var(--rows);align-items:start;gap:0!important}
html.p13 .sd>*{grid-column:2;min-width:0;margin-top:0;margin-bottom:0}
html.p13 .sd>.cv_,html.p13 .sd>.st,html.p13 .sd>svg.ns,html.p13 .sd>figure,html.p13 .sd>.f0r3.bare{grid-column:1;grid-row:1/calc(var(--n) + 1);height:var(--vh)!important;max-height:none!important;align-self:stretch;margin:0!important}
html.p13 .sd>figure{display:grid;align-content:center;border-radius:0!important}html.p13 .sd>figure>.f0r3.bare{height:var(--vh);align-self:stretch}html.p13 :is(.sd,.pt) .f0r3.bare>.st{height:100%}
html.p13 .sd>figure>svg{height:var(--vh);max-height:none}
html.p13 .sd>canvas.cv_{height:auto!important;align-self:center;width:100%}
html.p13 .sd>:not(.st,svg.ns,figure,.f0r3.bare,.cv_,.ob_,.cap){border-left:1px solid #E1E9F0;align-self:stretch}
html.p13 .sd>.no,html.p13 .sd>.out{border-top:1px solid #E1E9F0;min-height:0}
html.p13 .sd:not(.ob)>.tx_{overflow:auto;contain:size;height:100%;box-sizing:border-box}
html.p13 .sd.ob>.tx_{grid-column:1/-1;grid-row:calc(var(--n) + 1);border-left:0}
html.p13 .sd>.cap{grid-column:1/-1;grid-row:calc(var(--n) + 2);padding-top:12px!important;border-top:1px solid #E1E9F0}
html.p13 body .wrap .body .sd>:is(.no,.out,.dx){padding:14px 18px!important;font-size:15.5px;line-height:1.5}html.p13 body .wrap .body .sd.ob>:is(.no,.out){padding-inline:22px!important}
html.p13 .sd :is(.nh,.lt){padding:16px 18px 10px!important}html.p13 .sd :is(.nt,.lt){font-size:22px!important;line-height:1.15}html.p13 .sd .no .nq{font-size:18px}
html.p13 .sd .nc{padding:4px 18px 14px!important;gap:10px!important}html.p13 .sd .nr{flex:1 1 100%!important;flex-wrap:wrap;gap:0 10px!important}html.p13 .sd .nr span{flex:1 1 auto}html.p13 .sd .nr input{flex:1 0 100%;order:3}html.p13 .sd .ni{flex:1 1 auto}
html.p13 .sd .ctl{padding:14px 18px!important;border-top:0!important;gap:10px!important;background:#fff!important}html.p13 .sd .ctl .bt{gap:7px!important}html.p13 .sd .ctl .bt .gl{margin:4px 0 -2px!important}
html.p13 .sd.cp :is(.nc,.ctl,.visbtns) button{min-height:40px!important;padding:6px 10px!important;font-size:14px!important}html.p13 .sd.cp :is(.nc,.ctl .bt,.visbtns){gap:6px!important}html.p13 .sd.cp input[type=range]{height:28px!important}
html.p13 .sd.cp :is(.nt,.lt,.vtitle){font-size:20px!important}html.p13 .sd.cp .ctl{padding-block:4px 12px!important;gap:7px!important}html.p13 .sd.cp .ctl .bt{gap:5px!important}html.p13 .sd.cp .nr{line-height:1}html.p13 .sd.cp .ctl .sl{gap:6px 16px!important}html.p13 .vis.hdx.sd{padding:0!important;overflow:hidden}html.p13 .vis.hdx.sd>:not(.f0r3){padding-inline:18px!important;box-sizing:border-box;max-width:none}html.p13 .vis.hdx.sd>.vtitle{padding-top:16px!important;font-size:21px}html.p13 .vis.hdx.sd label.slider{min-height:0}html.p13 .vis.hdx.sd label.slider input{height:34px}
html.p13 .vis.hdx.sd>.visbtns{margin:0!important;padding-block:8px}html.p13 .vis.hdx.sd>:is(.vismsg,.readout){padding-block:8px;margin:0}
html.p13 :is(.sd,.pt){scroll-margin-top:104px!important}html.p13 .nvp{transition:opacity .18s ease}html.p13 .nvp.pv{opacity:0!important;pointer-events:none!important}html.p13 .pt{display:flex!important;flex-direction:column}html.p13 .pt>*{order:3;flex:none}html.p13 .pt>:is(.nh,.lt,.vtitle){order:1}html.p13 .pt>:is(.st,svg.ns,figure,.f0r3.bare,.cv_){order:2}html.p13 .pt>:is(.no,.out,.read,.tx_){order:4}html.p13 .pt>.cap{order:5}
html.p13 .pt>:is(.st,.f0r3.bare),html.p13 .pt>figure>.f0r3.bare{height:var(--vh)!important}html.p13 .pt>figure>canvas.cv_{width:auto!important;height:auto!important;max-width:100%;max-height:var(--vh);margin-inline:auto!important}html.p13 .sd.cx>.ctl .sl{display:grid!important;grid-template-columns:1fr 1fr;gap:4px 16px!important}html.p13 .sd.cx>:is(.ctl,.nc,.row,.visbtns) button{min-height:32px!important;padding:5px 9px!important;font-size:13.5px!important}html.p13 .sd.cx>.ctl{padding-block:8px!important}html.p13 .sd.cx>.lt{padding-block:10px 4px!important;font-size:17px!important}html.p13 .pt.cp>.ctl .sl{display:grid!important;grid-template-columns:1fr 1fr;gap:4px 18px!important}html.p13 .pt.cp>.ctl button{min-height:36px!important;padding:6px 11px!important}html.p13 .pt>svg.ns,html.p13 .pt>figure>svg{height:var(--vh);max-height:none}html.p13 .pt>.nc,html.p13 .pt>.ctl{padding-top:14px!important}
html.p13 .sd>:is(.readout,.row){align-content:start;align-items:start}html.p13 .sd.cp>.ctl label{gap:0 10px!important}html.p13 .sd.cp>.ctl input[type=range]{height:24px!important}html.p13 :is(.sd,.pt) .f0r3.bare{min-height:0!important}html.p13 .vis.hdx.sd>*{margin-block:0!important}html.p13 .vis.hdx.sd>.row{padding-block:8px}html.p13 .vis .f0r3 .zm button svg{width:20px;height:20px}
html.p13 .f0r3.fs{height:auto!important}`;
const put=()=>{ document.head.appendChild(S); };
const C=".st,svg.ns,figure,.f0r3.bare", vis=e=>e.getClientRects().length>0, kids=e=>[...e.children].filter(x=>vis(x)&&x.getBoundingClientRect().height>2);
const mark=el=>{ if(el.tagName==="FIGURE"){ const b=el.querySelector(":scope>.f0r3.bare"); if(!(b&&vis(b))){ const c=el.querySelector(":scope>canvas"); if(c) c.classList.add("cv_"); } else el.querySelectorAll(":scope>.cv_").forEach(c=>c.classList.remove("cv_")); } };
const canvas=el=>kids(el).find(e=>e.matches(C+",.cv_"));
const text=el=>{ const k=kids(el); return k.find(e=>e.matches(".no,.out,.read"))||(el.matches(".vis")?k.filter(e=>e.matches(".vismsg")).pop():undefined); };
const H=e=>e?e.getBoundingClientRect().height:0;
const clear=el=>{ el.classList.remove("sd","pt","ob","cp","cx"); };
/* alto real de la pantalla: dentro de la app la asignatura va en un marco que ya descuenta la cabecera; 106 px son pestañas y título del LO */
const full=()=>{ try{ return Math.max(innerHeight,parent.innerHeight||0); }catch(e){ return innerHeight; } };
const mode=()=>innerWidth>=900&&innerHeight>=480&&innerWidth>innerHeight?"sd":innerWidth>=700&&innerHeight>=700?"pt":"";
function lay(el){
  if(!R.classList.contains("p13")||el.closest(".fs")){ return; } clear(el); mark(el); const m=mode(), cv=canvas(el); if(!m||!cv||!vis(el)) return tell(el); el.querySelectorAll(":scope>.tx_").forEach(e=>e.classList.remove("tx_")); { const t0=text(el); if(t0) t0.classList.add("tx_"); }
  const V=Math.min(full()*.78,innerHeight-106), lab=el.tagName==="FIGURE"?H(el.parentElement.querySelector(":scope>.lt")):0, max=Math.round(V-lab), t=text(el), K=kids(el).filter(e=>e!==cv&&e!==t&&!e.matches(".cap")), flat=cv.matches("svg.ns")||(cv.tagName==="FIGURE"&&cv.querySelector(":scope>svg"))||cv.matches("canvas");
  if(!K.length||(!el.matches(".f0r3,.f0nv,.vis")&&!el.querySelector(".ctl"))) return tell(el);
  const H0=H(cv), all=K.reduce((a,e)=>a+H(e),0)+H(cv)+H(t); if(flat&&all<=max) return tell(el);       // ya cabe entero: no se toca
  if(m==="sd"){ if(el.clientWidth<760) return tell(el);
    const n=K.length+(t?1:0), rows=(n>1?`repeat(${n-1},auto) `:"")+"1fr auto auto"; el.style.setProperty("--n",n); el.style.setProperty("--rows",rows); el.classList.add("sd");
    let h=max; const sv=cv.matches("svg.ns")?cv:cv.querySelector&&cv.querySelector(":scope>svg"); const wide=el.clientWidth>1150;
    const tryIt=(w,cp,ob)=>{ el.style.setProperty("--pw",w+"px"); el.classList.toggle("cp",cp); el.classList.toggle("cx",w===520); el.classList.toggle("ob",ob); const N=ob&&t?n-1:n; el.style.setProperty("--n",N); const it=ob||!t?N-1:kids(el).filter(e=>e!==cv&&!e.matches(".cap")).indexOf(t); const rows=f=>el.style.setProperty("--rows",Array.from({length:N},(_,i)=>i===it?f:"auto").join(" ")+" auto auto"); rows("1fr"); el.style.setProperty("--vh",max+"px"); const lst=kids(el).filter(e=>e!==cv&&!e.matches(".cap")&&!(ob&&e===t))[N-1], used=K.reduce((a,e)=>a+content(e),0); el._rows=h=>rows(ob||!t?(h-used+content(lst))+"px":Math.max(0,h-used)+"px"); return {used,free:max-used,need:ob||!t?0:natural(t)}; };
    const O=wide?[[400,false],[440,true],[500,true],[520,true]]:[[330,false],[380,true],[480,true],[520,true]]; let ok=false, r; for(const [w,c] of O.slice(0,sv&&!wide?2:3)){ r=tryIt(w,c,false); if(r.free>=Math.min(r.need||0,max)){ ok=true; break; } }
    if(!ok&&t) for(const [w,c] of O){ r=tryIt(w,c,true); if(r.free>=16){ ok=true; break; } }
    if(sv&&sv.viewBox&&sv.viewBox.baseVal.width){ const b=sv.viewBox.baseVal, cw=max*b.width/b.height, sp=Math.round(Math.min(620,el.clientWidth-cw)); if(sp>parseFloat(el.style.getPropertyValue("--pw"))) el.style.setProperty("--pw",sp+"px"); const nat=Math.round(cv.getBoundingClientRect().width*b.height/b.width); h=Math.max(Math.min(max,nat),Math.min(max,r.used+(el.classList.contains("ob")?0:r.need||0))); el.style.setProperty("--vh",h+"px"); }
    el._rows(h); { const N=+el.style.getPropertyValue("--n"), g=getComputedStyle(el).gridTemplateRows.split(" ").slice(0,N).reduce((a,x)=>a+parseFloat(x),0); if(g>h+.5) el.style.setProperty("--vh",g.toFixed(1)+"px"); } el._ok=r.used<=max; }
  else { el.classList.add("pt"); el.style.setProperty("--vh","300px"); const cap=H(kids(el).find(e=>e.matches(".cap"))), ow=()=>H(el)-H(canvas(el))-H(t)-cap; let own=ow(); if(max-own<380&&el.matches(".f0viz")){ el.classList.add("cp"); own=ow(); } const h=Math.round(Math.max(300,Math.min(H0,max-own-10))); el.style.setProperty("--vh",h+"px"); el._ok=own+h<=max+1; }
  tell(el); }
const natural=e=>{ const s=e.style.cssText; e.style.cssText+=";contain:none;height:auto;align-self:start;overflow:visible;min-height:0"; const h=Math.ceil(H(e)); e.style.cssText=s; return h; };
const content=e=>{ const a=e.style.alignSelf; e.style.alignSelf="start"; const h=H(e); e.style.alignSelf=a; return h; };
const tell=el=>{ el._w=innerWidth+"x"+innerHeight+"|"+el.clientWidth; el.querySelectorAll(".f0r3").forEach(e=>{ if(e._v) try{ e._v.size(); e._v.kick(); }catch(x){} }); if(el._v) try{ el._v.size(); el._v.kick(); }catch(x){} el.dispatchEvent(new Event("f0panel",{bubbles:true})); };
let q=new Set(), tm=0; const ask=el=>{ q.add(el); if(!tm) tm=requestAnimationFrame(()=>{ tm=0; const L=[...q]; q.clear(); L.forEach(e=>{ try{ lay(e); }catch(x){ clear(e); console.warn("[panel]",x); } }); }); };
/* el botón flotante de navegación se aparta mientras tapa un visor */
let pt_=0; const pill=()=>{ if(pt_) return; pt_=requestAnimationFrame(()=>{ pt_=0; const n=document.querySelector(".nvp"); if(!n) return; const r=n.getBoundingClientRect(); let on=false; if(r.height&&!n.contains(document.activeElement)) for(const e of document.querySelectorAll(".sd,.pt")){ const q=e.getBoundingClientRect(); if(q.height&&q.top<r.bottom&&q.bottom>r.top&&q.left<r.right&&q.right>r.left){ on=true; break; } } n.classList.toggle("pv",on); }); };
addEventListener("scroll",pill,{passive:true}); addEventListener("resize",pill); addEventListener("f0panel",pill,true);
const RO=new ResizeObserver(es=>es.forEach(e=>{ const el=e.target; if(vis(el)&&el._w!==innerWidth+"x"+innerHeight+"|"+el.clientWidth) ask(el); }));
/* se recoloca si el visor se vuelve a montar (idioma), si aparecen o desaparecen mandos o si la lectura deja de caber */
const MO=new MutationObserver(ms=>{ const s=new Set(); ms.forEach(m=>{ const el=m.target.closest&&m.target.closest(SEL); if(!el||!el._p) return; if(m.type==="childList"&&m.target!==el&&!m.target.matches("figure")){ const t=text(el); if(t&&(m.target===t||t.contains(m.target))&&el.classList.contains("sd")&&!el.classList.contains("ob")&&t.scrollHeight>t.clientHeight+4) s.add(el); return; } if(m.type==="attributes"&&m.attributeName==="hidden"&&!m.target.closest(".st")){ s.add(el); return; } if(m.type==="childList") s.add(el); }); s.forEach(ask); });
function scan(r){ r.querySelectorAll(SEL).forEach(el=>{ if(el._p) return; el._p=1; RO.observe(el); MO.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]}); }); }
const go=()=>{ put(); scan(document); const N=document.getElementById("notes")||document.body; new MutationObserver(ms=>{ if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches(SEL)||n.querySelector(SEL))))||ms.some(m=>m.type==="attributes")) scan(document); }).observe(N,{childList:true,subtree:true});
  addEventListener("resize",()=>document.querySelectorAll(SEL).forEach(e=>{ if(vis(e)) ask(e); })); new MutationObserver(()=>document.querySelectorAll(SEL).forEach(e=>{ if(R.classList.contains("p13")){ if(vis(e)) ask(e); } else clear(e); })).observe(R,{attributes:true,attributeFilter:["class"]}); };
window.F0Panel={lay,ask}; if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else go();
})();
