/* Láminas interactivas 2D/3D de los apuntes (serie 2). Se montan en <div class="f0viz" data-viz="…">. Sin librerías: SVG y canvas. */
(function(){
"use strict";
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, R=Math.PI/180, f1=x=>(Math.round(x*10)/10).toString().replace(".",","), f0=x=>Math.round(x).toLocaleString("es-ES");
const CSS=`
.f0viz{margin:14px 0 18px;width:100%;max-width:none;box-sizing:border-box}
.f0viz figure svg{max-height:min(78vh,620px);margin:0 auto}
.f0viz .lt{font:700 12px/1 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#5d6977;margin:0 0 6px}
.f0viz figure{margin:0;background:#12202f;border-radius:8px 8px 0 0;overflow:hidden}
.f0viz svg,.f0viz canvas{display:block;width:100%;height:auto;touch-action:pan-y}
.f0viz svg text{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;fill:#dfe8f1}
.f0viz .ctl .sl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px 22px}
.f0viz .ctl .bt{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.f0viz .ctl{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:0;background:#0f1b29;color:#e9f0f7;padding:12px 14px;font:600 13.5px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif}
.f0viz .ctl label{flex:1 1 240px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px 10px;min-width:0;color:#e9f0f7}
.f0viz .ctl label:has(input[type=checkbox]){flex:0 1 auto;display:flex}
.f0viz .ctl input[type=range]{grid-column:1/-1;order:2;width:100%;margin:0;accent-color:#ffc94d}
.f0viz .ctl .rv{order:1;text-align:right}
.f0viz .ctl .rv{white-space:nowrap}
.f0viz .ctl output{font:600 13.5px ui-monospace,"SF Mono",Menlo,Consolas,monospace;min-width:5.5ch;color:#ffc94d}
.f0viz .ctl button{font:700 13px system-ui,sans-serif;padding:8px 12px;min-height:38px;border-radius:6px;border:1px solid #3a516b;background:#1a2b3f;color:#e9f0f7;cursor:pointer}
.f0viz .ctl button[aria-pressed=true]{background:#ffc94d;border-color:#ffc94d;color:#12202f}
.f0viz .ctl input[type=checkbox]{width:18px;height:18px;accent-color:#ffc94d}
.f0viz .out{margin:0;background:#16283b;color:#e9f0f7;border-radius:0 0 8px 8px;padding:11px 14px;font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;min-height:3.2em}
.f0viz .out b{color:#ffc94d}.f0viz .out .ok{color:#6ee7a0}.f0viz .out .bad{color:#ff8a80}
.f0viz .lt,.f0viz .out,.f0viz .cap,.f0viz figure,.f0viz .ctl{max-width:none!important;width:auto!important;box-sizing:border-box}
.f0viz .cap{font:13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#5d6977;margin:7px 0 0}
.f0viz .ctl .bt .gl{flex:1 0 100%;font:700 11px/1.2 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#9fb3c8;margin:4px 0 -4px}.f0viz .ctl .bt .gl:first-child{margin-top:0}
.f0viz .out ol.cf{margin:6px 0 0;padding-left:1.4em}.f0viz .out ol.cf li{opacity:.55;margin:2px 0}.f0viz .out ol.cf li.on{opacity:1}.f0viz .out ol.cf li.on::marker{color:#ffc94d}
`;
const V={};
const shell=(el,t,fig,ctl,cap)=>{ el.innerHTML=`<p class="lt">${t}</p><figure>${fig}</figure>${ctl?`<div class="ctl">${ctl}</div>`:""}<p class="out" aria-live="polite"></p><p class="cap">${cap}</p>`; const c=el.querySelector(".ctl"); if(c){ const sl=document.createElement("div"), bt=document.createElement("div"); sl.className="sl"; bt.className="bt"; Array.from(c.children).forEach(ch=>(ch.tagName==="LABEL"&&ch.querySelector("input[type=range]")?sl:bt).appendChild(ch)); if(sl.children.length) c.appendChild(sl); if(bt.children.length) c.appendChild(bt); }
  return {out:el.querySelector(".out"),q:s=>el.querySelector(s),qa:s=>el.querySelectorAll(s)}; };
const rng=(id,lab,min,max,val,step,unit)=>`<label>${lab}<input type="range" data-k="${id}" min="${min}" max="${max}" value="${val}" step="${step||1}" aria-label="${lab}"><span class="rv"><output data-o="${id}"></output>${unit||""}</span></label>`;
const bind=(el,fn)=>{ const get=()=>{ const o={}; el.querySelectorAll("[data-k]").forEach(i=>{ o[i.dataset.k]=i.type==="checkbox"?i.checked:+i.value; }); return o; }; const run=()=>{ try{ fn(get()); }catch(e){ try{ console.error("F0Viz",e); }catch(_){} } }; el.addEventListener("input",run); el.addEventListener("change",run); run(); return run; };
const setO=(el,k,v)=>{ const o=el.querySelector(`[data-o="${k}"]`); if(o) o.textContent=v; };
const btns=(el,attr,fn)=>{ const bs=el.querySelectorAll(`[${attr}]`); const pick=v=>{ bs.forEach(b=>b.setAttribute("aria-pressed",b.getAttribute(attr)===String(v)?"true":"false")); fn(v); }; bs.forEach(b=>b.addEventListener("click",()=>pick(b.getAttribute(attr)))); return pick; };
/* filtro global de aeronaves (POH/SOP): ver F0AC en las páginas */
const AFS=["cz","c1","pi"], acHas=a=>!window.F0AC||window.F0AC.has(a), acFirst=()=>AFS.find(acHas)||"cz";
const acBtns=(el,attr)=>{ el.querySelectorAll(`[${attr}]`).forEach(b=>{ b.hidden=!acHas(b.getAttribute(attr)); }); };
const acSub=fn=>{ if(window.F0AC) window.F0AC.onChange(()=>{ try{ fn(); }catch(e){ try{ console.error("F0Viz",e); }catch(_){} } }); };
const acNames={cz:"Cruiser",c1:"C172",pi:"Piper"};
const pol=(cx,cy,r,brg)=>[cx+r*Math.sin(brg*R),cy-r*Math.cos(brg*R)];
const wedge=(cx,cy,r,a,b)=>{ const p=pol(cx,cy,r,a), q=pol(cx,cy,r,b), big=((b-a+360)%360)>180?1:0; return `M${cx} ${cy}L${p[0].toFixed(1)} ${p[1].toFixed(1)}A${r} ${r} 0 ${big} 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}Z`; };

/* ---------- 1 · Luces de navegación en 3D ---------- */
V.navl={t:"3D · Luces de navegación: qué ves y qué significa",cap:"Roja a la izquierda y verde a la derecha, cada una visible 110° desde el morro; blanca de cola, 140° hacia atrás. Fuera de su sector solo queda el reflejo del farol. Modelo 3D: gira el avión con el deslizador.",
tX:"3D · Luces de la aeronave (día y noche · navegación + anticolisión)",capX:"Navegación: roja a la izquierda y verde a la derecha (110° cada una desde el morro) y blanca de cola (140° hacia atrás), fijas. Anticolisión: faro rojo de destellos arriba y abajo del fuselaje y estrobos blancos en las puntas de ala y en la cola. Modelo 3D: gira el avión con el deslizador.",
init(el){
  const X=el.dataset.x==="1";   // versión ampliada (solo en ATPL): día/noche y luces anticolisión
  const tb=(a,v,l,p)=>`<button type="button" ${a}="${v}" aria-pressed="${p?"true":"false"}">${l}</button>`;
  const ext=X?tb("data-dn","1","🌙 Noche",1)+tb("data-dn","0","☀️ Día",0)+tb("data-lt","nav","Navegación",1)+tb("data-lt","bcn","Faro rojo (arriba y abajo)",1)+tb("data-lt","stb","Estrobos blancos (puntas y cola)",1):"";
  const u=shell(el,X?this.tX:this.t,`<canvas height="250"></canvas>`,rng("psi","Rumbo del otro avión respecto a ti",0,359,35,1,"°")+`<button type="button" data-auto aria-pressed="false">Girar solo</button>`+ext,X?this.capX:this.cap), c=u.q("canvas"); let psi=35, auto=false, env=null, envD=null, M2=null, timer=0, last=0;
  const L={night:1,nav:1,bcn:1,stb:1};
  const need=()=>window.F0Real&&window.F0Real.plane3D?Promise.resolve():new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src=(window.F0VIZ_BASE||"../")+"real.js"; s.onload=()=>window.F0Real&&window.F0Real.plane3D?ok():ko(new Error("real.js")); s.onerror=ko; document.head.appendChild(s); });
  const say=()=>{ const PD=window.F0Real.PD, PSI=psi*R, cw=[-PD[0],-PD[1],-PD[2]], cf=cw[0]*Math.cos(PSI)+cw[2]*Math.sin(PSI), cr=-cw[0]*Math.sin(PSI)+cw[2]*Math.cos(PSI), az=Math.atan2(cr,cf)/R, a=Math.abs(az);
    let h=a<8?"Ves <b>roja y verde a la vez</b>: viene <b>de frente</b>. Los dos viráis a la <b>derecha</b>.":a>112?"Ves solo la <b>blanca de cola</b>: lo tienes por detrás, dentro de su sector de 140°. Si te acercas, eres tú quien <b>alcanza</b>: te apartas y adelantas por su <b>derecha</b>.":az>0?"Ves su <b class=\"ok\">verde</b>: te enseña el costado <b>derecho</b> y cruza de tu izquierda a tu derecha. Viene por tu izquierda: <b>tú tienes preferencia</b>, pero vigílalo.":"Ves su <b class=\"bad\">roja</b>: te enseña el costado <b>izquierdo</b> y cruza de tu derecha a tu izquierda. Está a tu derecha: <b>cedes tú el paso</b>.";
    if(X){ if(!L.nav) h=L.night?"<b class=\"bad\">Luces de navegación apagadas de noche: no se permite.</b> Sin ellas no sabes hacia dónde va ni quién cede.":"Navegación apagada: <b>de día no es obligatoria</b>; lo que te avisa de que hay un avión son los <b>destellos anticolisión</b>.";
      const ac=L.bcn||L.stb?`Anticolisión encendida (${[L.bcn?"faro rojo arriba y abajo":"",L.stb?"estrobos blancos en puntas y cola":""].filter(Boolean).join(" + ")}): dice «aquí hay un avión», no hacia dónde va.`:"Anticolisión apagada.";
      h+=`<br>${ac} <b>SERA.3215</b>: de noche, navegación + anticolisión; si están instaladas, las anticolisión también <b>de día</b>. Solo las de <b>destellos</b> se pueden apagar o atenuar si deslumbran o molestan.`; }
    u.out.innerHTML=h; };
  const draw=()=>{ const d=Math.min(2,window.devicePixelRatio||1), w=Math.round((c.clientWidth||300)*d), h=Math.round(250*d); if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } const x=c.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; x.globalCompositeOperation="source-over";
    const day=X&&!L.night;
    if(day){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,"#3f78b8"); g.addColorStop(.62,"#bcd4ea"); g.addColorStop(.63,"#7e9566"); g.addColorStop(1,"#5c7247"); x.fillStyle=g; x.fillRect(0,0,w,h); }
    else{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,"#050a16"); g.addColorStop(.62,"#122036"); g.addColorStop(.63,"#0c1522"); g.addColorStop(1,"#070c14"); x.fillStyle=g; x.fillRect(0,0,w,h);
      x.fillStyle="#fff"; for(let i=0;i<40;i++){ x.globalAlpha=.25+.5*((i*37)%10)/10; x.fillRect(((i*73.7)%1+i*.618)%1*w,((i*31)%17)/17*h*.55,d,d); } x.globalAlpha=1; }
    const pm=Math.min(w/15,h/6.2), st=X?{psi:psi*R,pitch:0,roll:0,ll:L.night?1:0,nav:L.nav?1:0,bc:L.bcn?1:0,st:L.stb?1:0}:{psi:psi*R,pitch:0,roll:0,ll:1};
    window.F0Real.plane3D(x,w/2-pm*1.2*Math.cos(psi*R),h*.74,pm,st,day?envD:env,performance.now()/1000,0,X?M2:undefined); x.globalAlpha=1; x.globalCompositeOperation="source-over"; };
  need().then(()=>{ env=window.F0Real.envAt(new Date(Date.UTC(2026,5,21,23,30)),.05);
    if(X){ envD=window.F0Real.envAt(new Date(Date.UTC(2026,5,21,10,0)),.05); const M=window.F0Real.M;
      // anticolisión completa: faro rojo también en la panza y estrobo blanco en la cola
      M2=M?{F:M.F,O:M.O,D:M.D,RJ:M.RJ,L:M.L.concat([{p:[-1.3,.5,0],k:"b"},{p:[-6.12,2.02,0],k:"s"}])}:undefined;
      const ref=()=>{ u.qa("[data-dn]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.dn===L.night))); u.qa("[data-lt]").forEach(b=>b.setAttribute("aria-pressed",String(!!L[b.dataset.lt]))); say(); draw(); };
      u.qa("[data-dn]").forEach(b=>b.addEventListener("click",()=>{ L.night=+b.dataset.dn; L.nav=L.night; L.bcn=1; L.stb=1; ref(); }));   // de día: navegación apagada y anticolisión encendida
      u.qa("[data-lt]").forEach(b=>b.addEventListener("click",()=>{ const k=b.dataset.lt; L[k]=L[k]?0:1; ref(); })); }
    bind(el,o=>{ psi=o.psi; setO(el,"psi",String(psi).padStart(3,"0")); say(); draw(); });
    u.q("[data-auto]").addEventListener("click",e=>{ auto=!auto; e.currentTarget.setAttribute("aria-pressed",auto); });
    timer=setInterval(()=>{ if(!el.isConnected){ clearInterval(timer); return; } if(document.hidden||!c.offsetParent) return; const r=c.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
      if(auto){ psi=(psi+1.5)%360; const i=u.q('[data-k="psi"]'); i.value=Math.round(psi); setO(el,"psi",String(Math.round(psi)).padStart(3,"0")); say(); } draw(); },70);
  }).catch(()=>{ u.out.textContent="No se ha podido cargar el modelo 3D. Recarga la página con conexión."; });
}};

/* ---------- 2 · Entradas en espera ---------- */
V.hold={t:"Entradas en la espera: directa, paralela o desplazada (gota)",cap:"Espera de ejemplo con tramo de acercamiento 270°. El sector lo decide el rumbo con el que llegas al punto, con ±5° de flexibilidad en los límites. Virajes a la derecha = espera estándar; a la izquierda = no estándar. La trayectoria es esquemática (sin viento).",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 300" role="img" aria-label="Sectores de entrada en una espera y trayectoria animada"><g data-bg></g><path data-tr fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path data-tc fill="none" stroke="#ffc94d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g data-pl><path d="M0 -11L7 9L0 5L-7 9Z" stroke="#12202f" stroke-width="1"/></g></svg>`,rng("h","Rumbo con el que llegas al punto",0,359,120,1,"°")+`<button type="button" data-side="R" aria-pressed="true">Estándar (derecha)</button><button type="button" data-side="L" aria-pressed="false">No estándar (izquierda)</button><button type="button" data-go>▶ Repetir</button>`,this.cap), svg=u.q("svg"), bg=u.q("[data-bg]"), tr=u.q("[data-tr]"), tc=u.q("[data-tc]"), pl=u.q("[data-pl]");
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches), cx=200, cy=150, IB=270, RT=17, LG=112, DS=1.5, col=["","#f6b73c","#58c4f0","#6ee7a0"], n3=a=>((a%360)+360)%360, p3=a=>String(Math.round(n3(a))).padStart(3,"0");
  let side="R", H=120, P=[], nE=0, k=3, i=0, raf=0, last=0, wait=0, vis=true;
  function build(){ const s=side==="R"?1:-1, d=n3((H-IB)*s); k=(d<=110||d>=290)?3:d<180?2:1;
    let x=-105*Math.sin(H*R), y=-105*Math.cos(H*R), h=H; const pts=[[x,y,h]], dth=DS/RT/R;
    const mv=()=>{ x+=DS*Math.sin(h*R); y+=DS*Math.cos(h*R); pts.push([x,y,h]); };
    const fwd=dist=>{ for(let q=0;q<dist;q+=DS) mv(); }, toX=X=>{ let g=0; while(x<X&&g++<400) mv(); };
    const turn=(tg,dir)=>{ tg=n3(tg); if(!dir){ dir=n3(tg-h)<=180?1:-1; } let g=0; while(g++<600){ const df=dir>0?n3(tg-h):n3(h-tg); if(df<=dth){ h=tg; break; } h=n3(h+dir*dth); mv(); } };
    const track=()=>{ let g=0; while(x>DS&&g++<900){ const want=n3(IB-cl(y*2.6,-50,50)), df=((want-h+540)%360)-180; h=n3(h+cl(df,-dth,dth)); mv(); } x=0; y=0; h=IB; pts.push([0,0,IB]); };
    fwd(105); x=0; y=0;
    if(k===3){ turn(90,s); toX(LG); turn(IB,s); track(); }
    else if(k===2){ turn(90-30*s,0); fwd(LG*.95); turn(IB,s); track(); }
    else { turn(90,0); fwd(LG*.85); turn(IB-45*s,-s); track(); }
    nE=pts.length; turn(90,s); toX(LG); turn(IB,s); track(); P=pts; }
  function scene(){ const s=side==="R"?1:-1, y=cy-s*34, name=["","PARALELA (sector 1)","DESPLAZADA o en gota (sector 2)","DIRECTA (sector 3)"][k];
    const pos=(a,b)=>s>0?wedge(cx,cy,118,(IB+a+180)%360,(IB+b+180)%360):wedge(cx,cy,118,(IB-b+180+360)%360,(IB-a+180+360)%360), op=j=>k===j?.36:.11;
    bg.innerHTML=`<rect width="400" height="300" fill="#12202f"/>
     <path d="${pos(290,470)}" fill="${col[3]}" opacity="${op(3)}"/><path d="${pos(110,180)}" fill="${col[2]}" opacity="${op(2)}"/><path d="${pos(180,290)}" fill="${col[1]}" opacity="${op(1)}"/>
     <path d="M${cx} ${cy}H${cx+LG}A17 17 0 0 ${s>0?0:1} ${cx+LG} ${y}H${cx}A17 17 0 0 ${s>0?0:1} ${cx} ${cy}" fill="none" stroke="#dfe8f1" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="5 4"/>
     <path d="M${cx+70} ${cy-4}l-9 4 9 4z" fill="#dfe8f1" opacity=".7"/><path d="M${cx+40} ${y-4}l9 4-9 4z" fill="#dfe8f1" opacity=".7"/>
     <circle cx="${cx}" cy="${cy}" r="5" fill="#ffc94d"/><text x="${cx-9}" y="${cy+s*20+4}" font-size="11" text-anchor="end">punto de espera</text><text x="${cx+56}" y="${cy+s*15+4}" font-size="10" fill="#9fb3c8">acercamiento 270°</text>
     <text x="12" y="20" font-size="11" fill="${col[3]}">■ directa · 180°</text><text x="12" y="36" font-size="11" fill="${col[1]}">■ paralela · 110°</text><text x="12" y="52" font-size="11" fill="${col[2]}">■ desplazada · 70°</text>
     <text x="388" y="290" font-size="10.5" text-anchor="end" fill="#9fb3c8">${s>0?"virajes a la derecha":"virajes a la izquierda"}</text>`;
    tr.setAttribute("stroke",col[k]); pl.firstChild.setAttribute("fill",col[k]);
    u.out.innerHTML=`Llegas con rumbo <b>${p3(H)}°</b> → entrada <b>${name}</b>. `+(k===3?"Sobrevuelas el punto y viras directamente al tramo de alejamiento.":k===2?`Sobrevuelas el punto, tomas un rumbo <b>30° abierto</b> respecto al alejamiento (<b>${p3(IB+180-30*s)}°</b>) hacia dentro de la espera durante 1 min y viras hacia el lado de la espera para interceptar el acercamiento.`:`Sobrevuelas el punto, vuelas <b>paralelo</b> al acercamiento en sentido contrario (090°) durante 1 min, viras a la <b>${s>0?"izquierda":"derecha"}</b> (hacia el lado de la espera) y vuelves al punto.`)+` Después, el circuito normal (en amarillo).`; }
  const seg=(a,b)=>{ let d=""; for(let j=a;j<b;j++) d+=(j===a?"M":"L")+(cx+P[j][0]).toFixed(1)+" "+(cy-P[j][1]).toFixed(1); return d; };
  function paint(){ const n=Math.max(1,Math.min(P.length,Math.round(i))), p=P[n-1]; tr.setAttribute("d",seg(0,Math.min(n,nE))); tc.setAttribute("d",n>nE?seg(nE-1,n):""); pl.setAttribute("transform",`translate(${(cx+p[0]).toFixed(1)} ${(cy-p[1]).toFixed(1)}) rotate(${p[2].toFixed(1)})`); }
  function frame(now){ raf=0; if(!el.isConnected) return; if(!vis||document.hidden){ last=0; return; } const dt=Math.min(.05,last?(now-last)/1000:.016); last=now;
    if(i>=P.length){ wait+=dt; if(wait>1.6){ i=0; wait=0; } } else i+=dt*52; paint(); raf=requestAnimationFrame(frame); }
  const start=()=>{ build(); scene(); i=RM?P.length:0; wait=0; last=0; paint(); if(!RM&&!raf) raf=requestAnimationFrame(frame); };
  if("IntersectionObserver" in window) new IntersectionObserver(es=>{ vis=es.some(e=>e.isIntersecting); if(vis&&!raf&&!RM){ last=0; raf=requestAnimationFrame(frame); } }).observe(svg);
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&vis&&!raf&&!RM&&el.isConnected){ last=0; raf=requestAnimationFrame(frame); } });
  u.q("[data-go]").addEventListener("click",start);
  btns(el,"data-side",v=>{ side=v; start(); }); bind(el,o=>{ H=o.h; setO(el,"h",p3(H)); start(); });
}};

/* ---------- 3 · PAPI ---------- */
V.papi={t:"PAPI: lo que ves según tu senda",cap:"Cuatro luces a la izquierda de la pista. Ajustes típicos para una senda de 3°: 2°30', 2°50', 3°10' y 3°30'. «Rojo sobre blanco, vas bien; todo rojo, vas muerto.»",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 190" role="img" aria-label="Indicación del PAPI"></svg>`,rng("a","Ángulo de tu aproximación",20,40,30,1),this.cap), svg=u.q("svg"), SET=[2.5,2.83,3.17,3.5];
  bind(el,o=>{ const a=o.a/10; setO(el,"a",f1(a)+"°"); const nw=SET.filter(s=>a>s).length, x0=250, y0=150, sc=58;   // nw = luces blancas
    let L=""; for(let i=0;i<4;i++){ const white=i<nw; L+=`<circle cx="${52+i*30}" cy="52" r="11" fill="${white?"#fff":"#ff3b30"}" stroke="#0b1622" stroke-width="2"/><circle cx="${52+i*30}" cy="52" r="17" fill="${white?"#fff":"#ff3b30"}" opacity=".18"/>`; }
    const ln=(deg,c,dash)=>`<path d="M${x0} ${y0}L${x0-240} ${y0-240*Math.tan(deg*R)*sc/14}" stroke="${c}" stroke-width="${dash?1:2}" ${dash?'stroke-dasharray="4 4"':""} fill="none"/>`, py=y0-150*Math.tan(a*R)*sc/14;
    svg.innerHTML=`<rect width="400" height="190" fill="#12202f"/><text x="20" y="22" font-size="11" fill="#9fb3c8">Vista desde la cabina (lejos de la pista ← → junto a la pista)</text>${L}
      <rect x="182" y="34" width="60" height="36" rx="3" fill="#2a3442"/><path d="M212 38v28" stroke="#dfe8f1" stroke-width="2" stroke-dasharray="5 4"/><text x="212" y="86" font-size="10" text-anchor="middle" fill="#9fb3c8">pista</text>
      <path d="M0 ${y0}H400" stroke="#3a516b" stroke-width="2"/><rect x="${x0}" y="${y0-3}" width="120" height="6" fill="#2a3442"/>${ln(2.5,"#ff8a80",1)}${ln(3.5,"#fff",1)}${ln(3,"#6ee7a0")}
      <text x="18" y="${y0-240*Math.tan(3*R)*sc/14-6}" font-size="10" fill="#6ee7a0">senda de 3°</text>
      <g transform="translate(${x0-150} ${py})"><path d="M-12 0h20l5 2-5 2h-20zM-10 0l-4-7h4l5 7z" fill="#ffc94d"/></g>`;
    u.out.innerHTML=["<b class=\"bad\">4 rojas</b>: muy bajo (por debajo de 2°30'). Corrige ya o frustra.","<b>3 rojas y 1 blanca</b>: algo bajo.","<b class=\"ok\">2 blancas y 2 rojas</b>: en la senda.","<b>3 blancas y 1 roja</b>: algo alto.","<b>4 blancas</b>: muy alto (por encima de 3°30')."][nw]+" Las rojas quedan siempre del lado de la pista."; });
}};

/* ---------- 4 · Turbina: presión, temperatura y velocidad ---------- */
V.turbine={t:"Reactor: cómo cambian presión, temperatura y velocidad",cap:"Curvas cualitativas de un turborreactor simple. Lo que se pregunta: dónde está el máximo de cada una.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 230" role="img" aria-label="Sección de un reactor con sus curvas"></svg>`,`<label><input type="checkbox" data-k="p" checked>Presión</label><label><input type="checkbox" data-k="t" checked>Temperatura</label><label><input type="checkbox" data-k="v" checked>Velocidad</label>`,this.cap), svg=u.q("svg");
  const X=[20,80,190,250,310,380], pts=a=>a.map((y,i)=>`${i?"L":"M"}${X[i]} ${200-y*1.25}`).join(""), P=[14,20,100,95,34,12], T=[10,12,46,104,70,58], Vv=[30,26,22,34,48,104];
  bind(el,o=>{ svg.innerHTML=`<rect width="400" height="230" fill="#12202f"/>
     <path d="M20 44Q50 36 80 40L190 52L250 44L310 50L380 58V78L310 86L250 92L190 84L80 96Q50 100 20 92Z" fill="#1d3147" stroke="#3a516b"/>
     ${[["admisión",50],["compresor",135],["combustión",220],["turbina",280],["tobera",345]].map(a=>`<text x="${a[1]}" y="30" font-size="10" text-anchor="middle" fill="#9fb3c8">${a[0]}</text>`).join("")}
     ${X.slice(1,5).map(x=>`<path d="M${x} 36V204" stroke="#2c4159" stroke-dasharray="3 4"/>`).join("")}
     ${Array.from({length:7},(_,i)=>`<path d="M${92+i*14} 54V82" stroke="#58c4f0" stroke-width="2.5"/>`).join("")}<ellipse cx="220" cy="68" rx="20" ry="11" fill="#ff7a3c" opacity=".85"/>${[262,278,294].map(x=>`<path d="M${x} 50V86" stroke="#f6b73c" stroke-width="3"/>`).join("")}
     <path d="M20 204H384" stroke="#3a516b"/>
     ${o.p?`<path d="${pts(P)}" fill="none" stroke="#58c4f0" stroke-width="2.6"/><circle cx="190" cy="${200-125}" r="4" fill="#58c4f0"/><text x="186" y="${200-131}" font-size="10" text-anchor="end" fill="#58c4f0">P máx.</text>`:""}
     ${o.t?`<path d="${pts(T)}" fill="none" stroke="#ff8a80" stroke-width="2.6"/><circle cx="250" cy="${200-130}" r="4" fill="#ff8a80"/><text x="256" y="${200-134}" font-size="10" fill="#ff8a80">T máx.</text>`:""}
     ${o.v?`<path d="${pts(Vv)}" fill="none" stroke="#6ee7a0" stroke-width="2.6"/><circle cx="380" cy="${200-130}" r="4" fill="#6ee7a0"/><text x="376" y="${200-136}" font-size="10" text-anchor="end" fill="#6ee7a0">V máx.</text>`:""}`;
    u.out.innerHTML=`<b>Presión</b> máxima: a la salida del compresor (difusor). <b>Temperatura</b> máxima: en la cámara de combustión. <b>Velocidad</b> máxima: en la tobera de escape. En la combustión la presión se mantiene casi constante (cae un poco).`; });
}};

/* ---------- 5 · TCAS ---------- */
V.tcas={t:"TCAS II: de tráfico a resolución",cap:"Los umbrales dependen de la altitud (nivel de sensibilidad): TA entre 20 y 48 s y RA entre 15 y 35 s antes del punto de máximo acercamiento. Aquí, valores típicos de altura media.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 240" role="img" aria-label="Pantalla TCAS"></svg>`,rng("t","Tiempo hasta el punto de máximo acercamiento",0,70,60,1," s"),this.cap), svg=u.q("svg");
  bind(el,o=>{ const t=70-o.t; setO(el,"t",t); const cx=200, cy=190, y=cy-12-t*2.3, st=t<=25?3:t<=40?2:t<=55?1:0;
    const sym=[`<path d="M0 -8L7 0L0 8L-7 0Z" fill="none" stroke="#58c4f0" stroke-width="2"/>`,`<path d="M0 -8L7 0L0 8L-7 0Z" fill="#58c4f0"/>`,`<circle r="8" fill="#f6b73c"/>`,`<rect x="-8" y="-8" width="16" height="16" fill="#ff3b30"/>`][st], colr=["#58c4f0","#58c4f0","#f6b73c","#ff3b30"][st];
    svg.innerHTML=`<rect width="400" height="240" fill="#0b1622"/><circle cx="${cx}" cy="${cy}" r="${25*2.3+12}" fill="none" stroke="#ff3b30" stroke-dasharray="3 5" opacity=".7"/><circle cx="${cx}" cy="${cy}" r="${40*2.3+12}" fill="none" stroke="#f6b73c" stroke-dasharray="3 5" opacity=".7"/>
      <text x="${cx+74}" y="${cy-4}" font-size="10" fill="#ff8a80">RA ≈ 25 s</text><text x="${cx+108}" y="${cy-26}" font-size="10" fill="#f6b73c">TA ≈ 40 s</text>
      <path d="M${cx} ${cy-9}l6 14-6-3-6 3z" fill="#fff"/><g transform="translate(${cx} ${y})">${sym}<text x="13" y="-2" font-size="11" fill="${colr}">${st===3?"−02":"−0"+(t>50?"9":t>40?"6":"4")} ↑</text></g>`;
    u.out.innerHTML=[`<b>Otro tráfico</b> (rombo hueco): lejos y sin amenaza.`,`<b>Tráfico próximo</b> (rombo relleno): a menos de 6 NM y ±1 200 ft. Sin acción.`,`<b style="color:#f6b73c">TA · «TRAFFIC, TRAFFIC»</b> (círculo ámbar): búscalo fuera. <b>No maniobres</b> con un TA.`,`<b class="bad">RA · «CLIMB, CLIMB»</b> (cuadrado rojo): sigue la orden <b>vertical</b> de inmediato, aunque el ATC diga otra cosa, y avisa «TCAS RA».`][st]; });
}};

/* ---------- 6 · Balanza de masas y centrado ---------- */
V.balance={t:"Masa × brazo = momento: mueve la carga y mira el CG",cap:"Avión de ejemplo: 700 kg en vacío con el CG a 2,20 m del datum. Límites de CG: 2,15 m (delantero) y 2,45 m (trasero).",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 190" role="img" aria-label="Balanza de centrado"></svg>`,rng("m","Carga",0,300,160,5," kg")+rng("b","Brazo de la carga",150,400,300,5," m"),this.cap), svg=u.q("svg"), X=a=>40+(a-1.4)*120;
  bind(el,o=>{ const m=o.m, b=o.b/100, M0=700, B0=2.2, mt=M0+m, cg=(M0*B0+m*b)/mt, ok=cg>=2.15&&cg<=2.45; setO(el,"m",m); setO(el,"b",b.toFixed(2).replace(".",","));
    svg.innerHTML=`<rect width="400" height="190" fill="#12202f"/><rect x="${X(2.15)}" y="96" width="${X(2.45)-X(2.15)}" height="14" fill="#6ee7a0" opacity=".3"/><text x="${(X(2.15)+X(2.45))/2}" y="62" font-size="10" text-anchor="middle" fill="#6ee7a0">límites de CG</text>
      <path d="M30 110H372" stroke="#dfe8f1" stroke-width="4"/>${[1.5,2,2.5,3,3.5,4].map(a=>`<path d="M${X(a)} 110v6" stroke="#9fb3c8"/><text x="${X(a)}" y="128" font-size="9.5" text-anchor="middle" fill="#9fb3c8">${f1(a)} m</text>`).join("")}
      <rect x="${X(B0)-26}" y="${110-40}" width="52" height="38" rx="4" fill="#3a516b"/><text x="${X(B0)}" y="${110-17}" font-size="11" text-anchor="middle">700 kg</text>
      ${m?`<rect x="${X(b)-18}" y="${110-8-m*.16}" width="36" height="${6+m*.16}" rx="3" fill="#f6b73c"/><text x="${X(b)}" y="${110-12-m*.16}" font-size="11" text-anchor="middle" fill="#f6b73c">${m} kg</text>`:""}
      <path d="M${X(cg)} 114l-11 20h22z" fill="${ok?"#6ee7a0":"#ff3b30"}"/><text x="${X(cg)}" y="150" font-size="12" text-anchor="middle" fill="${ok?"#6ee7a0":"#ff8a80"}" font-weight="700">CG ${cg.toFixed(2).replace(".",",")} m</text>
      <text x="30" y="176" font-size="10" fill="#9fb3c8">datum →</text>`;
    u.out.innerHTML=`Momento total = 700 × 2,20 + ${m} × ${b.toFixed(2).replace(".",",")} = <b>${f0(M0*B0+m*b)} kg·m</b> · masa total <b>${mt} kg</b> → CG = <b>${cg.toFixed(2).replace(".",",")} m</b>. ${ok?'<span class="ok">Dentro de límites.</span>':cg<2.15?'<span class="bad">Fuera por delante: más estable, pero cuesta rotar y recoger.</span>':'<span class="bad">Fuera por detrás: inestable; es el caso más peligroso.</span>'}`; });
}};

/* ---------- 7 · Vx, Vy y el viento ---------- */
V.climb={t:"Vx y Vy: el viento cambia el ángulo, no el régimen",cap:"Avión de ejemplo: Vx 62 kt con 640 ft/min y Vy 76 kt con 720 ft/min. Obstáculo de 300 ft a 0,5 NM del final de la pista.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 210" role="img" aria-label="Trayectorias de ascenso"></svg>`,rng("w","Viento (− en cola · + en cara)",-25,25,0,1," kt"),this.cap), svg=u.q("svg");
  bind(el,o=>{ const hw=o.w; setO(el,"w",(hw>0?"+":"")+hw); const A=[{n:"Vx",tas:62,roc:640,c:"#f6b73c"},{n:"Vy",tas:76,roc:720,c:"#58c4f0"}], D=.5, XS=440, YS=.3, x0=40, y0=180;
    A.forEach(a=>{ a.gs=a.tas-hw; a.hd=a.roc*(D/a.gs*60); a.gr=a.roc/(a.gs*101.27)*100; });
    svg.innerHTML=`<rect width="400" height="210" fill="#12202f"/><path d="M0 ${y0}H400" stroke="#3a516b" stroke-width="2"/><rect x="0" y="${y0-3}" width="${x0}" height="6" fill="#2a3442"/>
      <rect x="${x0+D*XS-6}" y="${y0-300*YS}" width="12" height="${300*YS}" fill="#5d6977"/><text x="${x0+D*XS}" y="${y0-300*YS-5}" font-size="10" text-anchor="middle" fill="#9fb3c8">300 ft</text>
      ${A.map(a=>{ const xe=.76, he=a.roc*(xe/a.gs*60), yy=Math.max(8,y0-he*YS), xx=he*YS>y0-8?x0+xe*XS*((y0-8)/(he*YS)):x0+xe*XS; return `<path d="M${x0} ${y0}L${xx.toFixed(1)} ${yy.toFixed(1)}" stroke="${a.c}" stroke-width="2.6"/><text x="${Math.min(372,xx+4)}" y="${yy+4}" font-size="11" fill="${a.c}">${a.n}</text><circle cx="${x0+D*XS}" cy="${Math.max(8,y0-a.hd*YS)}" r="3.5" fill="${a.c}"/>`; }).join("")}
      <text x="${x0+D*XS/2}" y="${y0+18}" font-size="10" text-anchor="middle" fill="#9fb3c8">0,5 NM</text><g transform="translate(330 30)"><path d="M${hw>=0?24:-24} 0H${hw>=0?-18:18}m0 0l${hw>=0?8:-8} -5m${hw>=0?-8:8} 5l${hw>=0?8:-8} 5" stroke="#dfe8f1" stroke-width="2" fill="none" opacity="${hw?1:.25}"/><text y="20" font-size="10" text-anchor="middle" fill="#9fb3c8">${hw>0?"viento en cara":hw<0?"viento en cola":"calma"}</text></g>`;
    u.out.innerHTML=A.map(a=>`<b style="color:${a.c}">${a.n}</b>: ${a.roc} ft/min · gradiente <b>${f1(a.gr)} %</b> · sobre el obstáculo a <b class="${a.hd>=350?"ok":a.hd>=300?"":"bad"}">${f0(a.hd)} ft</b>`).join("<br>")+`<br>El régimen (ft/min) no cambia con el viento; el gradiente sobre el suelo, sí: el viento en cara lo <b>mejora</b>.`; });
}};

/* ---------- 9 · Estabilidad: ELR frente a DALR y SALR ---------- */
V.stabil={t:"Estabilidad: compara el gradiente real con las adiabáticas",cap:"DALR 1 °C/100 m (3 °C/1 000 ft) · SALR 0,6 °C/100 m (≈ 1,8 °C/1 000 ft) de media. ELR = gradiente real del ambiente.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 240" role="img" aria-label="Curvas de estado y adiabáticas"></svg>`,rng("e","Gradiente real (ELR)",-4,14,7,1," °C/100 m"),this.cap), svg=u.q("svg"), X=t=>60+(t+20)*7.6, Y=h=>210-h*.062;
  bind(el,o=>{ const e=o.e/10; setO(el,"e",f1(e)); const ln=(g,c,w,d)=>`<path d="M${X(20)} ${Y(0)}L${X(20-g*30)} ${Y(3000)}" stroke="${c}" stroke-width="${w}" ${d?`stroke-dasharray="${d}"`:""} fill="none"/>`;
    const k=e>1?0:e>.6?1:e>0?2:e===0?3:4, col=["#ff8a80","#f6b73c","#6ee7a0","#6ee7a0","#58c4f0"][k];
    svg.innerHTML=`<rect width="400" height="240" fill="#12202f"/><path d="M60 14V210H384" stroke="#3a516b" fill="none"/>${[0,1000,2000,3000].map(h=>`<text x="54" y="${Y(h)+4}" font-size="9.5" text-anchor="end" fill="#9fb3c8">${h} m</text><path d="M60 ${Y(h)}H384" stroke="#1d3147"/>`).join("")}
      ${[-20,-10,0,10,20].map(t=>`<text x="${X(t)}" y="226" font-size="9.5" text-anchor="middle" fill="#9fb3c8">${t} °C</text>`).join("")}
      <path d="M${X(20)} ${Y(0)}L${X(-10)} ${Y(3000)}L${X(2)} ${Y(3000)}Z" fill="#f6b73c" opacity=".12"/>
      ${ln(1,"#dfe8f1",1.6,"6 4")}${ln(.6,"#dfe8f1",1.6,"2 4")}${ln(e,col,3.2)}
      <text x="${X(-10)-4}" y="${Y(3000)-5}" font-size="10" text-anchor="end">DALR</text><text x="${X(2)+4}" y="${Y(3000)-5}" font-size="10">SALR</text><text x="${cl(X(20-e*30),70,350)}" y="${Y(3000)+14}" font-size="10" text-anchor="middle" fill="${col}" font-weight="700">ELR</text>`;
    u.out.innerHTML=[`<b class="bad">Inestabilidad absoluta</b> (ELR mayor que la DALR): cualquier burbuja sigue subiendo, saturada o no. Convección fuerte.`,`<b style="color:#f6b73c">Inestabilidad condicional</b> (ELR entre SALR y DALR): estable para el aire <b>seco</b>, inestable si está <b>saturado</b>. Es lo más habitual.`,`<b class="ok">Estabilidad absoluta</b> (ELR menor que la SALR): la burbuja queda más fría que el entorno y vuelve a bajar. Estratos, calima, aire tranquilo.`,`<b class="ok">Isotermia</b>: la temperatura no cambia con la altura. Muy estable.`,`<b style="color:#58c4f0">Inversión</b>: la temperatura <b>sube</b> con la altura. Estabilidad máxima: tapa la convección, atrapa humo y niebla, y suele traer cizalladura.`][k]; });
}};

/* ---------- 10 · Fases de la tormenta ---------- */
V.tstorm={t:"Las tres fases de una tormenta",cap:"Una célula aislada dura alrededor de una hora. La fase de madurez empieza con la primera precipitación que llega al suelo.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 230" role="img" aria-label="Fases de una célula de tormenta"></svg>`,`<button type="button" data-ph="0" aria-pressed="true">1 · Cúmulo</button><button type="button" data-ph="1" aria-pressed="false">2 · Madurez</button><button type="button" data-ph="2" aria-pressed="false">3 · Disipación</button>`,this.cap), svg=u.q("svg");
  const up=(x,y1,y2)=>`<path d="M${x} ${y1}V${y2}m0 0l-6 9m6-9l6 9" stroke="#ff8a80" stroke-width="2.6" fill="none"/>`, dn=(x,y1,y2)=>`<path d="M${x} ${y1}V${y2}m0 0l-6 -9m6 9l6 -9" stroke="#58c4f0" stroke-width="2.6" fill="none"/>`;
  const rain=(x0,x1,n)=>Array.from({length:n},(_,i)=>`<path d="M${x0+(x1-x0)*i/(n-1)} 176l-4 22" stroke="#9fd0ff" stroke-width="1.6"/>`).join("");
  btns(el,"data-ph",v=>{ v=+v; const cloud=["M150 170Q130 168 134 150Q118 140 136 122Q134 96 164 96Q176 70 204 82Q236 70 246 100Q272 104 264 130Q282 148 258 164Q254 172 240 170Z",
      "M120 172Q98 168 106 146Q88 128 112 112Q104 80 138 74Q120 50 96 44H316Q288 50 270 74Q300 86 290 116Q312 134 292 152Q300 170 276 172Z",
      "M130 150Q112 148 118 130Q104 112 130 100Q112 70 84 62H326Q296 70 276 98Q296 112 282 132Q292 148 270 150Z"][v];
    svg.innerHTML=`<rect width="400" height="230" fill="#12202f"/><path d="M0 200H400" stroke="#3a516b" stroke-width="2"/><path d="${cloud}" fill="${v===2?"#5d6977":"#aab8c8"}" opacity="${v===2?.8:.92}"/>
      ${v===0?up(170,166,112)+up(200,170,98)+up(232,166,112):v===1?up(150,166,90)+up(180,170,70)+dn(232,86,188)+dn(262,96,188)+rain(222,276,6)+`<path d="M92 200q30-18 60 0" stroke="#58c4f0" stroke-width="2" fill="none" stroke-dasharray="4 4"/><text x="60" y="216" font-size="10" fill="#58c4f0">frente de racha</text>`:dn(160,96,188)+dn(200,90,188)+dn(240,96,188)+rain(150,250,7)}
      <text x="12" y="20" font-size="11" fill="#9fb3c8">${["tropopausa lejos · techo en ascenso","yunque en la tropopausa","solo queda el yunque"][v]}</text><text x="388" y="20" font-size="11" text-anchor="end" fill="#ffc94d">${["15–20 min","20–30 min","30 min o más"][v]}</text>`;
    u.out.innerHTML=[`<b>Cúmulo</b> (crecimiento): <b>solo ascendencias</b>, sin precipitación al suelo. Engelamiento y turbulencia dentro de la nube.`,`<b class="bad">Madurez</b>: <b>ascendencias y descendencias</b> a la vez. Empieza con la primera lluvia. Es la más violenta: granizo, rayos, turbulencia severa, frente de racha y microrráfagas.`,`<b>Disipación</b>: <b>solo descendencias</b>. La lluvia afloja y la nube se deshace desde abajo, pero aún puede haber rayos y cizalladura.`][v]; })(0);
}};

/* ---------- 11 · Mach crítico y onda de choque ---------- */
V.mach={t:"Del Mach crítico a la onda de choque",cap:"Perfil de ejemplo con Mcrit = 0,72. El aire se acelera sobre el extradós: allí se alcanza Mach 1 mucho antes de que el avión vuele a Mach 1.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 200" role="img" aria-label="Perfil con zona supersónica y onda de choque"></svg>`,rng("m","Mach de vuelo",60,98,66,1),this.cap), svg=u.q("svg");
  bind(el,o=>{ const M=o.m/100, MC=.72; setO(el,"m","M "+M.toFixed(2).replace(".",",")); const k=cl((M-MC)/.24,0,1), xs=150+k*150, hs=10+k*46, lo=cl((M-.84)/.14,0,1), xl=190+lo*105;
    svg.innerHTML=`<rect width="400" height="200" fill="#12202f"/>${[40,70,150,180].map((y,i)=>`<path d="M10 ${y}H60Q200 ${y+(i<2?-16*(2-i)*.5:6)} 390 ${y}" stroke="#2c4159" fill="none"/>`).join("")}
      ${M>MC?`<path d="M96 100Q${(96+xs)/2} ${100-hs*1.9} ${xs} ${112-k*4}Z" fill="#ff8a80" opacity=".28"/><path d="M${xs} ${112-k*4}V${112-k*4-hs*1.05}" stroke="#ff3b30" stroke-width="3"/><text x="${xs+5}" y="${104-hs}" font-size="10" fill="#ff8a80">onda de choque</text><text x="${(100+xs)/2}" y="${92-hs*.4}" font-size="10" text-anchor="middle" fill="#ffc9c4">M &gt; 1</text>${k>.25?`<path d="M${xs+3} ${112-k*4}q14 -${6+k*9} 30 -2q14 -${4+k*8} 28 0" stroke="#f6b73c" stroke-width="1.6" fill="none"/><text x="${Math.min(330,xs+34)}" y="${128-k*4}" font-size="9.5" fill="#f6b73c">flujo desprendido</text>`:""}`:""}
      ${lo>0?`<path d="M120 122Q${(120+xl)/2} ${124+lo*30} ${xl} 120Z" fill="#ff8a80" opacity=".22"/><path d="M${xl} 120V${120+10+lo*22}" stroke="#ff3b30" stroke-width="2.4"/>`:""}
      <path d="M70 116Q76 96 130 92Q230 88 340 118Q230 128 130 126Q78 126 70 116Z" fill="#dfe8f1"/>
      <text x="14" y="22" font-size="11" fill="#9fb3c8">flujo libre →</text>`;
    u.out.innerHTML=M<MC-.005?`Por debajo de <b>Mcrit</b>: todo el flujo es subsónico. Solo cuenta la compresibilidad.`:M<MC+.03?`<b>Mcrit (0,72)</b>: aparece el primer punto a <b>Mach 1 local</b> sobre el extradós. Todavía sin onda de choque apreciable ni aumento brusco de resistencia.`:M<.86?`Zona supersónica sobre el ala, cerrada por una <b>onda de choque normal</b>. Detrás, la capa límite se desprende: <b>resistencia de onda</b> y bataneo de alta velocidad. La resistencia se dispara (Mach de divergencia).`:`La onda del extradós se va hacia el borde de salida y aparece otra en el intradós. El centro de presiones se retrasa: el avión tiende a <b>picar (Mach tuck)</b>; lo compensa el Mach trim.`; });
}};

/* ---------- 12 · RNP ---------- */
V.rnp={t:"RNP: qué significa el número",cap:"El avión debe estar dentro de ±1 × RNP el 95 % del tiempo de vuelo. El límite de contención es ±2 × RNP. RNP = RNAV + vigilancia y alerta a bordo.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 170" role="img" aria-label="Pasillo de navegación RNP"></svg>`,[["10","RNAV 10"],["4","RNP 4"],["5","RNAV 5"],["1","RNAV 1 / RNP 1"],["0.3","RNP APCH final"]].map((a,i)=>`<button type="button" data-rnp="${a[0]}|${a[1]}" aria-pressed="${i===3}">${a[1]}</button>`).join(""),this.cap), svg=u.q("svg");
  const USE={"RNAV 10":"oceánico y remoto; se sigue llamando «RNP 10» aunque <b>no exige</b> alerta a bordo.","RNP 4":"oceánico y remoto con separaciones reducidas; exige alerta a bordo.","RNAV 5":"ruta continental (B-RNAV en Europa).","RNAV 1 / RNP 1":"salidas, llegadas y tramos iniciales (P-RNAV en Europa para RNAV 1).","RNP APCH final":"tramo final de una aproximación RNP: 0,3 NM (1 NM en inicial, intermedio y frustrada)."};
  btns(el,"data-rnp",v=>{ const [n,name]=v.split("|"), x=+n, h=x>=10?30:x>=4?26:x>=1?20:13;
    svg.innerHTML=`<rect width="400" height="170" fill="#12202f"/><rect x="20" y="${85-2*h}" width="360" height="${4*h}" fill="#f6b73c" opacity=".14"/><rect x="20" y="${85-h}" width="360" height="${2*h}" fill="#6ee7a0" opacity=".22"/>
      <path d="M20 85H380" stroke="#dfe8f1" stroke-dasharray="8 6"/><path d="M40 ${85+h*.4}q60 -${h*.9} 120 -${h*.2}t120 ${h*.5}t80 -${h*.6}" stroke="#ffc94d" stroke-width="2" fill="none"/><path d="M356 ${85-h*.42}l14 3-10 8z" fill="#ffc94d"/>
      <text x="386" y="${85-h+4}" font-size="10" text-anchor="end" fill="#6ee7a0">±${String(x).replace(".",",")} NM · 95 %</text><text x="386" y="${85-2*h+12}" font-size="10" text-anchor="end" fill="#f6b73c">±${String(2*x).replace(".",",")} NM · contención</text>`;
    u.out.innerHTML=`<b>${name}</b>: precisión lateral de <b>${String(x).replace(".",",")} NM</b> el 95 % del tiempo. Uso: ${USE[name]}`; })("1|RNAV 1 / RNP 1");
}};

/* ---------- 13 · Microrráfaga en aproximación ---------- */
V.wshear={t:"Microrráfaga en final: lo que le pasa al avión",cap:"Diámetro de unos 4 km y vida de 1 a 5 minutos. La primera señal (la IAS sube) invita a quitar potencia: es justo lo contrario de lo que hará falta después.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 220" role="img" aria-label="Aproximación a través de una microrráfaga"></svg>`,rng("x","Posición en la aproximación",0,100,10,1," %"),this.cap), svg=u.q("svg");
  bind(el,o=>{ const p=o.x/100; setO(el,"x",o.x); const x=30+p*300, gs=y=>70+(y-30)*.393, dev=p<.3?-14*Math.sin(p/.3*Math.PI/2):p<.5?-14+ (p-.3)/.2*14:p<.85?(p-.5)/.35*34:34, y=gs(x)+dev, ph=p<.3?0:p<.5?1:p<.85?2:3;
    const ar=(x1,y1,x2,y2)=>{ const a=Math.atan2(y2-y1,x2-x1); return `<path d="M${x1} ${y1}L${x2} ${y2}M${x2} ${y2}l${-8*Math.cos(a-.5)} ${-8*Math.sin(a-.5)}M${x2} ${y2}l${-8*Math.cos(a+.5)} ${-8*Math.sin(a+.5)}" stroke="#58c4f0" stroke-width="2" fill="none"/>`; };
    svg.innerHTML=`<rect width="400" height="220" fill="#12202f"/><path d="M110 8Q90 6 96 22Q84 34 104 40H250Q270 34 258 22Q262 6 240 8Z" fill="#5d6977"/>
      ${ar(160,44,160,150)}${ar(180,44,180,160)}${ar(200,44,200,150)}${ar(152,172,78,180)}${ar(208,172,282,180)}
      <path d="M0 190H400" stroke="#3a516b" stroke-width="2"/><rect x="330" y="187" width="70" height="6" fill="#2a3442"/><path d="M30 70L330 ${gs(330)}" stroke="#6ee7a0" stroke-dasharray="6 5"/><text x="34" y="62" font-size="10" fill="#6ee7a0">senda</text>
      <g transform="translate(${x} ${y}) rotate(${ph===2?12:ph===3?-10:6})"><path d="M-14 0h22l6 2.5-6 2.5h-22zM-12 0l-4-8h4l6 8z" fill="#ffc94d"/></g>
      <text x="${x}" y="${y-14}" font-size="11" text-anchor="middle" fill="${["#6ee7a0","#f6b73c","#ff8a80","#6ee7a0"][ph]}" font-weight="700">${["IAS ↑","se hunde","IAS ↓↓","recuperando"][ph]}</text>`;
    u.out.innerHTML=[`<b>1 · Viento en cara que aumenta</b>: la IAS sube y el avión se va <b>por encima</b> de la senda. La tentación es reducir potencia: no lo hagas.`,`<b>2 · Descendencia</b>: bajo el núcleo, el aire cae y el régimen de descenso se dispara.`,`<b class="bad">3 · Viento en cola</b>: la IAS se desploma y el avión queda <b>por debajo</b> de la senda, con poca energía y cerca del suelo.`,`<b class="ok">Recuperación</b>: <b>empuje máximo</b>, actitud de cabeceo de escape y <b>sin tocar tren ni flaps</b> hasta estar fuera. Lo mejor: no entrar; frustra o espera.`][ph]; });
}};

/* ---------- 14 · SIGWX de alto nivel: lee la etiqueta y mira qué cruzas ---------- */
V.sigwx={t:"SIGWX de alto nivel: qué dice cada elemento y qué cruzas a tu nivel",cap:"Mapa de ejemplo (FL250–FL630). Toca un elemento para ver cómo se lee su etiqueta y mueve tu nivel de vuelo para ver cuáles te afectan. Los niveles se dan siempre como base/cima en centenas de pies.",
init(el){
  const FL={cat:[280,380],cb:[200,420],jet:[300,390],tp:350}, EX={
   jet:["Corriente en chorro","Flecha gruesa con púas: cada púa larga = <b>10 kt</b>, la corta <b>5 kt</b>, el triángulo <b>50 kt</b>. Se dibuja si el viento máximo es de <b>80 kt o más</b>. La caja <b>FL340</b> es el nivel del núcleo y los números a los lados (+/−) dan hasta dónde sigue el viento por encima y por debajo. Aquí: 120 kt en el núcleo, cizalladura fuerte en los bordes."],
   cat:["Turbulencia en aire claro (CAT)","Zona <b>discontinua</b> con la etiqueta de intensidad (MOD o SEV) y la capa <b>base/cima</b>. Aquí MOD entre FL280 y FL380. No la ves en el radar ni en el cielo: se evita cambiando de nivel o de ruta. Suele ir pegada al jet y a la tropopausa."],
   cb:["Cumulonimbos (CB)","Contorno <b>festoneado</b> (como una nube). <b>ISOL</b> = aislados, <b>OCNL</b> = ocasionales, <b>FRQ</b> = frecuentes; <b>EMBD</b> = ocultos dentro de otras nubes. La cifra es <b>base/cima</b>: aquí FL200/FL420. Se bordean por barlovento a ≥10 NM (20 NM si es severa) y nunca por debajo del yunque."],
   tp:["Altura de la tropopausa","Número dentro de un recuadro, en centenas de pies: <b>350</b> = FL350. Un <b>H</b> marca el máximo y una <b>L</b> el mínimo local. Más alta sobre el ecuador y las altas presiones, más baja hacia los polos y en las bajas. El jet está justo bajo la tropopausa."],
   fr:["Frente frío en superficie","Línea con <b>triángulos</b> hacia donde avanza; el número y la flecha son la <b>velocidad de desplazamiento</b> en kt. Los frentes se dibujan solo si llevan fenómenos significativos asociados (CB, turbulencia)."]};
  const u=shell(el,this.t,`<svg viewBox="0 0 400 250" role="img" aria-label="Mapa SIGWX de alto nivel de ejemplo"></svg>`,rng("l","Tu nivel de vuelo FL",250,450,340,10,"")+`<button type="button" data-s="jet" aria-pressed="false">Jet</button><button type="button" data-s="cat" aria-pressed="false">CAT</button><button type="button" data-s="cb" aria-pressed="false">CB</button><button type="button" data-s="tp" aria-pressed="false">Tropopausa</button><button type="button" data-s="fr" aria-pressed="false">Frente</button>`,this.cap), svg=u.q("svg"); let sel="";
  const hit=(r,l)=>l>=r[0]&&l<=r[1];
  const draw=l=>{ const ac=(k,r)=>hit(r,l)?"#ff6a5c":"#9fb3c8", op=k=>sel===k?1:.88, ring=k=>sel===k?` stroke-width="3.4"`:``;
    const barb=(x,y,n)=>`<path d="M${x} ${y}l-4 -9m4 9l0 0" stroke="#dfe8f1" stroke-width="1.6"/>`;
    svg.innerHTML=`<rect width="400" height="250" fill="#12202f"/>
     <g stroke="#2a3f57" stroke-width=".8" fill="none">${[40,90,140,190].map(y=>`<path d="M10 ${y}H390"/>`).join("")}${[60,130,200,270,340].map(x=>`<path d="M${x} 10V210"/>`).join("")}</g>
     <path d="M10 160C40 150 60 120 95 126C130 132 150 100 190 108C210 112 230 90 260 98C300 110 330 84 390 90V210H10Z" fill="#1b3047" opacity=".7"/>
     <g opacity="${op("cat")}"><path d="M120 80L215 66L252 98L226 146L150 150L112 118Z" fill="${hit(FL.cat,l)?"#ff6a5c":"#58c4f0"}" fill-opacity=".1" stroke="${ac("cat",FL.cat)}" stroke-dasharray="7 5" stroke-width="2"${ring("cat")}/><text x="182" y="125" font-size="10.5" text-anchor="middle" font-weight="700" fill="${ac("cat",FL.cat)}">MOD CAT</text><text x="182" y="138" font-size="10" text-anchor="middle" fill="${ac("cat",FL.cat)}">FL280/380</text></g>
     <g opacity="${op("jet")}"><path d="M20 170C90 120 170 112 250 96S350 60 382 40" fill="none" stroke="${hit(FL.jet,l)?"#ff6a5c":"#6ee7a0"}" stroke-width="${sel==="jet"?6:4.4}" stroke-linecap="round"/><path d="M382 40l-14 3 8 11z" fill="${hit(FL.jet,l)?"#ff6a5c":"#6ee7a0"}"/>
       <path d="M350 55l-7 -15l11 4zM336 62l-5 -13M326 67l-5 -13M316 71l-5 -9" stroke="#dfe8f1" stroke-width="1.8" fill="#dfe8f1"/>
       <rect x="205" y="86" width="64" height="18" rx="2" fill="#12202f" stroke="#dfe8f1"/><text x="237" y="99" font-size="11" text-anchor="middle" font-weight="700">120/FL340</text><text x="296" y="34" font-size="9.5" fill="#9fb3c8">+20</text><text x="296" y="46" font-size="9.5" fill="#9fb3c8">−30</text></g>
     <g opacity="${op("cb")}"><path d="M268 150q-8-12 6-16q-2-13 14-12q4-12 18-6q14-8 20 6q16 0 12 14q12 8 0 16q2 12-14 10q-8 12-22 4q-14 8-22-4q-18 2-12-12q-10-4-0-0z" fill="${hit(FL.cb,l)?"#ff6a5c":"#f6b73c"}" fill-opacity=".14" stroke="${ac("cb",FL.cb)}" stroke-width="2.2"${ring("cb")}/><text x="308" y="147" font-size="9" text-anchor="middle" font-weight="700" fill="${ac("cb",FL.cb)}">ISOL EMBD CB</text><text x="308" y="160" font-size="10" text-anchor="middle" fill="${ac("cb",FL.cb)}">200/420</text></g>
     <g opacity="${op("tp")}">${[[56,60,"390"],[318,196,"300"]].map(a=>`<rect x="${a[0]-17}" y="${a[1]-10}" width="34" height="19" rx="2" fill="#12202f" stroke="${sel==="tp"?"#ffc94d":"#9fb3c8"}" stroke-width="${sel==="tp"?2.6:1.2}"/><text x="${a[0]}" y="${a[1]+4}" font-size="11.5" text-anchor="middle" font-weight="700">${a[2]}</text>`).join("")}<text x="34" y="40" font-size="13" font-weight="700" fill="#ffc94d">H</text><text x="344" y="196" font-size="13" font-weight="700" fill="#ffc94d">L</text></g>
     <g opacity="${op("fr")}"><path d="M54 198C84 176 104 150 112 118" fill="none" stroke="#58c4f0" stroke-width="${sel==="fr"?3.6:2.4}"/>${[[64,190],[84,172],[98,152]].map(p=>`<path d="M${p[0]} ${p[1]}l10 -2l-3 -9z" fill="#58c4f0"/>`).join("")}<text x="48" y="214" font-size="10" fill="#9fb3c8">30 kt →</text></g>
     <rect x="10" y="222" width="380" height="20" rx="3" fill="#0f1b29"/><text x="18" y="236" font-size="11" font-weight="700" fill="#ffc94d">FL${l}</text>
     ${[["CAT",FL.cat],["CB",FL.cb],["JET",FL.jet]].map((a,i)=>`<text x="${70+i*100}" y="236" font-size="11" fill="${hit(a[1],l)?"#ff8a80":"#6ee7a0"}">${a[0]} ${hit(a[1],l)?"dentro":"libre"}</text>`).join("")}`;
    const sf=l>FL.tp?"estratosfera (sobre la tropopausa de FL350)":"troposfera (bajo la tropopausa de FL350)";
    const L=[]; L.push(hit(FL.cb,l)?`<b class="bad">CB</b>: tu nivel está <b>dentro</b> de la capa FL200/FL420. Desvío lateral por barlovento ≥10 NM; no se sube por encima del yunque ni se pasa por debajo.`:`<b class="ok">CB</b>: la capa FL200/FL420 no incluye tu nivel; con la cima por encima te toca rodear igualmente. `);
    L.push(hit(FL.cat,l)?`<b class="bad">CAT moderada</b> (FL280/380): abróchate, y pide otro nivel o ruta.`:`<b class="ok">CAT</b>: fuera de FL280/380.`); L.push(hit(FL.jet,l)?`<b>Jet</b>: estás en su capa (FL300/390); cizalladura vertical fuerte en los bordes.`:`<b>Jet</b>: fuera de su capa.`);
    u.out.innerHTML=(sel?`<b style="color:#ffc94d">${EX[sel][0]}.</b> ${EX[sel][1]}<br><br>`:"")+`A <b>FL${l}</b> vas en ${sf}.<br>`+L.join("<br>"); };
  let lv=340; bind(el,o=>{ lv=o.l; setO(el,"l",o.l); draw(lv); });
  btns(el,"data-s",v=>{ sel=sel===v?"":v; el.querySelectorAll("[data-s]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===sel?"true":"false")); draw(lv); });
}};

/* ---------- 15 · Triángulo de velocidades ---------- */
V.wtri={t:"Triángulo de velocidades: del rumbo deseado al heading y la GS",cap:"Aire + viento = suelo. El viento se da «de dónde viene»; el vector viento apunta hacia donde sopla. WCA = asen(V·sen β ÷ TAS) y GS = TAS·cos WCA − V·cos β, con β = dirección del viento − track.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 270" role="img" aria-label="Triángulo de velocidades"></svg>`,rng("t","Track deseado",0,359,90,1,"°")+rng("a","TAS",100,480,220,5," kt")+rng("d","Viento de",0,359,30,1,"°")+rng("v","Viento",0,90,40,1," kt"),this.cap), svg=u.q("svg");
  const p3=n=>String(Math.round((n%360+360)%360)||360).padStart(3,"0");
  bind(el,o=>{ ["t","d"].forEach(k=>setO(el,k,p3(o[k]))); setO(el,"a",o.a); setO(el,"v",o.v);
    const TAS=o.a, W=o.v, b=(o.d-o.t)*R, s=W*Math.sin(b)/TAS;
    if(Math.abs(s)>=1){ svg.innerHTML=`<rect width="400" height="270" fill="#12202f"/><text x="200" y="135" font-size="13" text-anchor="middle" fill="#ff8a80">El viento transversal supera a la TAS</text>`; u.out.innerHTML=`<b class="bad">No hay solución</b>: con ese viento de costado no puedes mantener el track ni apuntando el morro contra él.`; return; }
    const wca=Math.asin(s)/R, hdg=o.t+wca, gs=TAS*Math.cos(wca*R)-W*Math.cos(b), xw=W*Math.sin(b), hw=W*Math.cos(b);
    const sc=Math.min(1.05,190/Math.max(TAS,gs,1)), O=[70,190], pt=(a,l)=>[O[0]+l*Math.sin(a*R)*sc, O[1]-l*Math.cos(a*R)*sc], A=pt(hdg,TAS), G=pt(o.t,gs), wd=(o.d+180);
    const ar=(P,Q,c,w)=>{ const a=Math.atan2(Q[1]-P[1],Q[0]-P[0]), h=9; return `<path d="M${P[0].toFixed(1)} ${P[1].toFixed(1)}L${Q[0].toFixed(1)} ${Q[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" fill="none"/><path d="M${Q[0].toFixed(1)} ${Q[1].toFixed(1)}l${(-h*Math.cos(a-.4)).toFixed(1)} ${(-h*Math.sin(a-.4)).toFixed(1)}l${(h*.9*Math.sin(a)).toFixed(1)} ${(-h*.9*Math.cos(a)).toFixed(1)}z" fill="${c}"/>`; };
    const sw=pt(o.d,70), ex=[60,230];
    svg.innerHTML=`<rect width="400" height="270" fill="#12202f"/><circle cx="${O[0]}" cy="${O[1]}" r="3" fill="#dfe8f1"/><path d="M${O[0]} ${O[1]}V30" stroke="#2f4560" stroke-dasharray="4 4"/><text x="${O[0]+5}" y="34" font-size="10" fill="#9fb3c8">N</text>
     ${ar(O,A,"#ffc94d",3)}${ar(A,G,"#ff8a80",3)}${ar(O,G,"#6ee7a0",3)}
     <text x="${(O[0]+A[0])/2-8}" y="${(O[1]+A[1])/2-6}" font-size="11" text-anchor="end" fill="#ffc94d">HDG ${p3(hdg)} · TAS ${TAS}</text>
     <text x="${(A[0]+G[0])/2+8}" y="${(A[1]+G[1])/2}" font-size="11" fill="#ff8a80">viento ${W} kt</text>
     <text x="${(O[0]+G[0])/2+8}" y="${(O[1]+G[1])/2+16}" font-size="11" fill="#6ee7a0">TRK ${p3(o.t)} · GS ${Math.round(gs)}</text>
     <g transform="translate(330 60)"><circle r="34" fill="none" stroke="#2f4560"/><text y="-40" font-size="9.5" text-anchor="middle" fill="#9fb3c8">viene de ${p3(o.d)}</text><g transform="rotate(${wd})"><path d="M0 -24V24M0 24l-6 -9m6 9l6 -9" stroke="#ff8a80" stroke-width="2.4" fill="none"/></g></g>`;
    u.out.innerHTML=`β = ${p3(o.d)} − ${p3(o.t)} = <b>${Math.round(o.d-o.t)}°</b> → componente de costado <b>${Math.abs(Math.round(xw))} kt</b> ${xw>0?"por la <b>derecha</b>":xw<0?"por la <b>izquierda</b>":""}; ${hw>=0?"de cara":"de cola"} <b>${Math.abs(Math.round(hw))} kt</b>.<br>WCA <b>${wca>=0?"+":"−"}${Math.abs(wca).toFixed(1).replace(".",",")}°</b> → <b>HDG ${p3(hdg)}°</b> (corriges <b>hacia el viento</b>) · <b class="ok">GS ${Math.round(gs)} kt</b>.`; });
}};

/* ---------- 16 · ILS: aguja del localizador y de la senda ---------- */
V.ils={t:"ILS: qué marcan las agujas según dónde estés",cap:"Localizador: escala completa a ±2,5° (2 puntos = ±2,5°). Senda de planeo: escala completa a ±0,7° (2 puntos = ±0,7°). «Vuela hacia la aguja»: si la aguja está a la izquierda, la pista está a la izquierda.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 270" role="img" aria-label="Vista superior, lateral e indicador ILS"></svg>`,rng("d","Distancia al umbral",1,12,6,.5," NM")+rng("x","Desviación lateral (+ derecha de la pista)",-900,900,350,25," m")+rng("h","Desviación vertical (+ por encima)",-500,500,-150,25," ft"),this.cap), svg=u.q("svg");
  bind(el,o=>{ const D=o.d, NM=1852, loc=Math.atan(o.x/(D*NM))/R, nom=Math.tan(3*R)*D*6076, gs=Math.atan2(o.h,D*6076)/R, kL=cl(-loc/1.25,-2,2), kG=cl(gs/.35,-2,2);
    setO(el,"d",f1(D)); setO(el,"x",(o.x>0?"+":"")+o.x); setO(el,"h",(o.h>0?"+":"")+o.h);
    const px=x=>10+(12-x)/12*190, lx=px(D), ly=60+(o.x/900)*34, ys=h=>235-h/4000*100, cx=300, cy=135, dx=kL*26;
    svg.innerHTML=`<rect width="400" height="270" fill="#12202f"/>
     <text x="10" y="16" font-size="10.5" fill="#9fb3c8">Vista superior</text><path d="M10 60H200" stroke="#2f4560" stroke-dasharray="4 4"/><path d="M200 60L${px(12)} ${60-38}M200 60L${px(12)} ${60+38}" stroke="#58c4f0" stroke-opacity=".5"/><path d="M200 60L${px(6)} ${60-19}M200 60L${px(6)} ${60+19}" stroke="#58c4f0" stroke-opacity=".25"/><rect x="198" y="55" width="10" height="10" fill="#3a516b"/><text x="196" y="82" font-size="9.5" text-anchor="end" fill="#9fb3c8">pista</text>
     <g transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(90)"><path d="M0 -8L5.5 7L0 3.5L-5.5 7Z" fill="#ffc94d"/></g>
     <text x="10" y="120" font-size="10.5" fill="#9fb3c8">Vista lateral</text><path d="M10 235H200" stroke="#3a516b" stroke-width="2"/><path d="M200 235L10 ${ys(Math.tan(3*R)*12*6076)}" stroke="#6ee7a0" stroke-width="2"/><text x="16" y="${ys(Math.tan(3*R)*12*6076)+16}" font-size="9.5" fill="#6ee7a0">senda de 3°</text>
     <g transform="translate(${lx.toFixed(1)} ${ys(nom+o.h).toFixed(1)})"><path d="M-9 0h16l5 2-5 2h-16zM-8 0l-4-6h4l5 6z" fill="#ffc94d"/></g>
     <rect x="252" y="87" width="96" height="96" rx="8" fill="#0b1622" stroke="#3a516b"/>${[-2,-1,1,2].map(i=>`<circle cx="${cx+i*26}" cy="${cy}" r="3.4" fill="none" stroke="#9fb3c8"/><circle cx="${cx}" cy="${cy+i*20}" r="3.4" fill="none" stroke="#9fb3c8"/>`).join("")}
     <path d="M${cx-20} ${cy}H${cx+20}M${cx} ${cy-20}V${cy+20}" stroke="#2f4560"/>
     <path d="M${(cx+dx).toFixed(1)} 96V174" stroke="${Math.abs(kL)>=2?"#ff8a80":"#ffc94d"}" stroke-width="4" stroke-linecap="round"/><path d="M262 ${(cy+kG*20).toFixed(1)}H338" stroke="${Math.abs(kG)>=2?"#ff8a80":"#ffc94d"}" stroke-width="4" stroke-linecap="round"/>
     <text x="300" y="206" font-size="10.5" text-anchor="middle" fill="#9fb3c8">LOC ${loc>=0?"+":""}${loc.toFixed(2).replace(".",",")}° · GS ${gs>=0?"+":""}${gs.toFixed(2).replace(".",",")}°</text>`;
    const side=Math.abs(kL)<.15?"centrado":(kL<0?"a la <b>izquierda</b>":"a la <b>derecha</b>"), upd=Math.abs(kG)<.15?"centrada":(kG>0?"<b>abajo</b>":"<b>arriba</b>"), c1=kL<-.15?"izquierda":kL>.15?"derecha":"";
    u.out.innerHTML=`Estás ${Math.abs(Math.round(o.x))} m ${o.x>0?"a la derecha":o.x<0?"a la izquierda":"sobre el eje"} y ${Math.abs(Math.round(o.h))} ft ${o.h>0?"sobre":o.h<0?"bajo":"en"} la senda. Aguja del LOC ${side} (${Math.abs(kL)>=2?"<b class='bad'>tope</b>":(Math.abs(loc/1.25)).toFixed(1).replace(".",",")+" puntos"}), aguja de la senda ${upd} (${Math.abs(kG)>=2?"<b class='bad'>tope</b>":Math.abs(gs/.35).toFixed(1).replace(".",",")+" puntos"}).<br>`+(c1?`<b>Vuela hacia la aguja</b>: corrige a la <b>${o.x>0?"izquierda":"derecha"}</b>.`:`Rumbo correcto.`)+` ${kG>.15?"Estás alto: aumenta el régimen de descenso.":kG<-.15?"Estás bajo: no desciendas más hasta recuperar la senda.":""}<br><span style="color:#9fb3c8">Con los mismos ${Math.abs(o.x)} m, a 2 NM la aguja se va a tope y a 10 NM apenas se mueve: la sensibilidad crece al acercarte al umbral.</span>`; });
}};

/* ---------- 17 · VOR / NDB: dónde estás y qué marcan CDI y RMI ---------- */
V.radnav={t:"VOR y NDB: arrastra el avión y mira el CDI, el RMI y la marcación relativa",cap:"Arrastra el avión (o toca el mapa) para cambiar de radial. El CDI solo depende de dónde estás y del curso seleccionado, nunca de tu rumbo: escala completa ±10° (5 puntos, 2° por punto). La aguja del RMI siempre apunta a la estación: la punta marca el QDM y la cola el QDR. RB = QDM − rumbo.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 270" role="img" aria-label="Mapa alrededor de la estación con CDI y RMI"><g data-bg></g><g data-dy></g><g data-ac style="touch-action:none;cursor:grab"><circle r="24" fill="#fff" fill-opacity="0"/><path d="M0 -15L10 12L0 7L-10 12Z" fill="#ffc94d" stroke="#12202f" stroke-width="1.2"/></g></svg>`,rng("c","Curso seleccionado (OBS)",0,359,90,1,"°")+rng("h","Tu rumbo",0,359,60,1,"°")+`<button type="button" data-m="V" aria-pressed="true">VOR</button><button type="button" data-m="N" aria-pressed="false">NDB (ADF)</button>`,this.cap), svg=u.q("svg"), bg=u.q("[data-bg]"), dy=u.q("[data-dy]"), ac=u.q("[data-ac]");
  const SX=125, SY=135, n3=a=>((a%360)+360)%360, p3=a=>String(Math.round(n3(a))||360).padStart(3,"0"), n180=a=>((a+540)%360)-180;
  let px=70, py=-52, mode="V", C=90, HD=60;
  bg.innerHTML=`<rect width="400" height="270" fill="#12202f"/><circle cx="${SX}" cy="${SY}" r="112" fill="#16283b" stroke="#2f4560"/>`+[0,30,60,90,120,150,180,210,240,270,300,330].map(a=>{ const p=pol(SX,SY,112,a), q=pol(SX,SY,101,a), t=pol(SX,SY,91,a); return `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="#58708c"/><text x="${t[0].toFixed(1)}" y="${(t[1]+3.5).toFixed(1)}" font-size="9" text-anchor="middle" fill="#7f95ad">${a?String(a).padStart(3,"0"):"N"}</text>`; }).join("");
  const dial=(cx,cy,lab)=>`<circle cx="${cx}" cy="${cy}" r="48" fill="#0b1622" stroke="#3a516b" stroke-width="1.5"/><text x="${cx}" y="${cy+62}" font-size="10" text-anchor="middle" fill="#9fb3c8">${lab}</text>`;
  function draw(){ const dist=Math.hypot(px,py), qdr=n3(Math.atan2(px,-py)/R), qdm=n3(qdr+180), rb=n3(qdm-HD), d=n180(qdr-C), from=Math.abs(d)<=90, e=from?d:n180(qdr-C-180), amb=Math.abs(Math.abs(d)-90)<4, right=from?d>0:e<0, dots=cl((from?-d:e)/2,-5,5), V_=mode==="V";
    const a=pol(SX,SY,112,C), b=pol(SX,SY,112,C+180), ax=SX+px, ay=SY+py;
    ac.setAttribute("transform",`translate(${ax.toFixed(1)} ${ay.toFixed(1)}) rotate(${HD})`);
    // CDI
    const cx=325, c1=60, c2=196, nx=cx+dots*7.6;
    let s=`<path d="M${SX} ${SY}L${ax.toFixed(1)} ${ay.toFixed(1)}" stroke="#ffc94d" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    if(V_) s+=`<path d="M${b[0].toFixed(1)} ${b[1].toFixed(1)}L${a[0].toFixed(1)} ${a[1].toFixed(1)}" stroke="#6ee7a0" stroke-width="2"/><g transform="translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) rotate(${C})"><path d="M0 -3L6 9H-6Z" fill="#6ee7a0"/></g>`;
    s+=V_?`<circle cx="${SX}" cy="${SY}" r="7" fill="#12202f" stroke="#dfe8f1" stroke-width="1.6"/><path d="M${SX-4} ${SY-3.5}h8l4 3.5-4 3.5h-8l-4-3.5z" fill="#dfe8f1"/>`:`<circle cx="${SX}" cy="${SY}" r="8" fill="none" stroke="#dfe8f1" stroke-dasharray="2 2.5" stroke-width="1.6"/><circle cx="${SX}" cy="${SY}" r="3" fill="#dfe8f1"/>`;
    s+=dial(cx,c1,V_?`CDI · OBS ${p3(C)}`:"CDI: el ADF no tiene");
    if(V_){ s+=[-5,-4,-3,-2,-1,1,2,3,4,5].map(j=>`<circle cx="${cx+j*7.6}" cy="${c1}" r="1.9" fill="#9fb3c8"/>`).join("")+`<circle cx="${cx}" cy="${c1}" r="4" fill="none" stroke="#9fb3c8"/>
      <path d="M${nx.toFixed(1)} ${c1-36}V${c1+36}" stroke="${Math.abs(dots)>=5?"#ff8a80":"#ffc94d"}" stroke-width="3.4" stroke-linecap="round"/>
      <rect x="${cx-15}" y="${c1+16}" width="30" height="14" rx="2" fill="#12202f" stroke="#3a516b"/><text x="${cx}" y="${c1+26.5}" font-size="9.5" text-anchor="middle" font-weight="700" fill="${amb?"#ff8a80":"#fff"}">${amb?"OFF":from?"FROM":"TO"}</text>
      <path d="${from?`M${cx} ${c1-16}l-6 -9h12z`:`M${cx} ${c1-25}l-6 9h12z`}" fill="${amb?"none":"#fff"}"/>`; }
    else s+=`<text x="${cx}" y="${c1+4}" font-size="10" text-anchor="middle" fill="#58708c">solo aguja (RMI/RBI)</text>`;
    // RMI
    s+=dial(cx,c2,`RMI · rumbo ${p3(HD)}`)+`<g transform="rotate(${-HD} ${cx} ${c2})">`+[0,30,60,90,120,150,180,210,240,270,300,330].map(t=>{ const p=pol(cx,c2,46,t), q=pol(cx,c2,40,t), w=pol(cx,c2,32,t); return `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="#dfe8f1"/><text x="${w[0].toFixed(1)}" y="${(w[1]+3).toFixed(1)}" font-size="8.5" text-anchor="middle" transform="rotate(${t} ${w[0].toFixed(1)} ${w[1].toFixed(1)})" fill="${t%90?"#9fb3c8":"#fff"}">${t===0?"N":t===90?"E":t===180?"S":t===270?"W":t/10}</text>`; }).join("")+`</g>
      <path d="M${cx} ${c2-50}l-5 -8h10z" fill="#ff8a80"/>
      <g transform="rotate(${rb} ${cx} ${c2})"><path d="M${cx} ${c2+26}V${c2-24}" stroke="#ffc94d" stroke-width="3" stroke-linecap="round"/><path d="M${cx} ${c2-31}l-6 11h12z" fill="#ffc94d"/><circle cx="${cx}" cy="${c2}" r="3" fill="#0b1622" stroke="#ffc94d"/></g>`;
    dy.innerHTML=s;
    const where=rb<=20||rb>=340?"delante":rb<160?"a tu <b>derecha</b>":rb<=200?"detrás":"a tu <b>izquierda</b>";
    let t=`Estás en el <b>radial ${p3(qdr)}</b> (QDR ${p3(qdr)} · <b>QDM ${p3(qdm)}</b>). Con rumbo ${p3(HD)}°: <b>RB ${p3(rb)}°</b> → la estación queda ${where}.<br>`;
    if(V_){ t+=amb?`CDI con OBS ${p3(C)}: <b class="bad">zona de ambigüedad</b> (estás a 90° del curso): bandera OFF y aguja sin información útil.`:`CDI con OBS ${p3(C)}: bandera <b>${from?"FROM":"TO"}</b> y aguja ${Math.abs(dots)<.25?"<b class='ok'>centrada</b>":`<b>${f1(Math.abs(dots))} puntos a la ${dots<0?"izquierda":"derecha"}</b>${Math.abs(dots)>=5?" (a tope)":""}`}. `+(Math.abs(dots)<.25?`Estás sobre el curso.`:`El curso ${p3(C)} te queda a la <b>${right?"izquierda":"derecha"}</b>: para interceptarlo con 30°, rumbo <b>${p3(C+(right?-30:30))}°</b>.`);
      if(!amb&&Math.abs(n180(HD-C))>90) t+=` <span style="color:#9fb3c8">Ojo: vuelas en sentido contrario al curso seleccionado, así que la aguja parece ir «al revés».</span>`; }
    else t+=`ADF: no hay curso que seleccionar. Para ir a la estación sin viento, pon la aguja arriba (RB 000): rumbo <b>${p3(qdm)}°</b>. En el RMI lees el QDM en la punta sin hacer cuentas; con un RBI fijo, QDM = rumbo + RB.`;
    u.out.innerHTML=t; }
  const toV=e=>{ const r=svg.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*400-SX,(e.clientY-r.top)/r.height*270-SY]; };
  const place=(x,y)=>{ const dd=Math.hypot(x,y)||1, k=cl(dd,22,104)/dd; px=x*k; py=y*k; draw(); };
  let drag=false; ac.addEventListener("pointerdown",e=>{ drag=true; try{ ac.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); });
  ac.addEventListener("pointermove",e=>{ if(drag){ const p=toV(e); place(p[0],p[1]); } }); const end=()=>{ drag=false; }; ac.addEventListener("pointerup",end); ac.addEventListener("pointercancel",end);
  svg.addEventListener("click",e=>{ const p=toV(e); if(Math.hypot(p[0],p[1])<=114) place(p[0],p[1]); });
  btns(el,"data-m",v=>{ mode=v; draw(); }); bind(el,o=>{ C=o.c; HD=o.h; setO(el,"c",p3(C)); setO(el,"h",p3(HD)); draw(); });
}};

/* ---------- 18 · Altimetría: QNH, QFE, 1013, transición y temperatura ---------- */
V.altim={t:"Altimetría: QNH, QFE, nivel de transición y temperatura",cap:"Cifras de examen: 27 ft por hPa y 4 % de la altura sobre el aeródromo por cada 10 °C de desviación ISA (4 ft por cada 1 000 ft y °C). Altitud de transición del ejemplo: 6 000 ft; el nivel de transición es el primer nivel de vuelo utilizable por encima de ella (aquí, niveles cada 500 ft). «De alta a baja, peligro abajo»: al volar hacia menos presión o más frío sin corregir, el avión está más bajo de lo que indica.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 270" role="img" aria-label="Corte vertical con niveles de presión, terreno y avión"></svg>`,rng("q","QNH real",960,1050,1013,1," hPa")+rng("e","Elevación del aeródromo",0,5000,2000,100," ft")+rng("t","Temperatura respecto a ISA",-30,30,0,5," °C")+rng("i","El altímetro indica",1000,12000,8000,100," ft")+`<button type="button" data-sub="Q" aria-pressed="true">Reglado en QNH</button><button type="button" data-sub="S" aria-pressed="false">Reglado en 1013</button>`,this.cap), svg=u.q("svg"); let sub="Q", O=null;
  const Y=ft=>236-ft*216/13000, TA=6000, sg=n=>(n>0?"+":n<0?"−":"")+f0(Math.abs(n));
  const draw=()=>{ const o=O; if(!o) return; const k=1+.004*o.t, tr=h=>h<=o.e?h:o.e+(h-o.e)*k, d13=(1013-o.q)*27, altQ=o.i+(sub==="S"?-d13:0), tru=tr(altQ), qfe=o.q-o.e/27, pa=altQ+d13, tlfl=(Math.floor((TA+d13)/500+1e-9)+1)*5, tlalt=tlfl*100-d13, layer=tlalt-TA, s13=-d13, agl=tru-o.e, err=tru-o.i;
    const ye=Y(o.e), yI=Y(cl(o.i,-900,13000)), yT=Y(cl(tru,-900,13000));
    let s=`<rect width="400" height="270" fill="#12202f"/><rect x="0" y="${Y(0)}" width="400" height="${270-Y(0)}" fill="#14324a"/><path d="M0 ${Y(0)}H400" stroke="#58c4f0" stroke-width="1.4"/><text x="394" y="${Y(0)+12}" font-size="9.5" text-anchor="end" fill="#58c4f0">nivel del mar</text>`;
    for(let h=2000;h<=12000;h+=2000){ if(h<=o.e) continue; const y=Y(tr(h)); if(y<8) continue; s+=`<path d="M40 ${y.toFixed(1)}H400" stroke="#3a516b" stroke-width="1" stroke-dasharray="3 5"/><text x="36" y="${(y+3.5).toFixed(1)}" font-size="9" text-anchor="end" fill="#7f95ad">${h/1000}k</text>`; }
    s+=`<path d="M0 270V${ye+4}Q20 ${ye} 46 ${ye}H178Q204 ${ye} 222 ${ye+14}T268 ${Math.min(Y(0)+1,ye+60)}T330 ${Y(0)+1}H400V270Z" fill="#2b3b2f" stroke="#55705a"/><rect x="70" y="${ye-2.5}" width="90" height="3.6" fill="#9fb3c8"/><text x="115" y="${ye+14}" font-size="9.5" text-anchor="middle" fill="#cfe0d2">aeródromo ${f0(o.e)} ft · QFE ${Math.round(qfe)}</text>`;
    const y13=Y(cl(tr(s13),-1100,13500)); s+=`<path d="M0 ${y13.toFixed(1)}H400" stroke="#f6b73c" stroke-width="1.6" stroke-dasharray="9 4"/><text x="6" y="${(y13-4).toFixed(1)}" font-size="9.5" fill="#f6b73c">1013 hPa${Math.abs(d13)<1?" = nivel del mar":s13>0?" (sobre el mar)":" (bajo el mar)"}</text>`;
    const yTA=Y(tr(TA)), yTL=Y(tr(tlalt)); if(TA>o.e){ s+=`<path d="M210 ${yTA.toFixed(1)}H400" stroke="#6ee7a0" stroke-width="1.5"/><text x="396" y="${(yTA+11).toFixed(1)}" font-size="9.5" text-anchor="end" fill="#6ee7a0">TA 6 000 ft</text><path d="M210 ${yTL.toFixed(1)}H400" stroke="#e58bd8" stroke-width="1.5"/><text x="396" y="${(yTL-4).toFixed(1)}" font-size="9.5" text-anchor="end" fill="#e58bd8">TL FL${String(tlfl).padStart(3,"0")}</text>`; }
    const pln=(x,y,f,st)=>`<g transform="translate(${x} ${y.toFixed(1)})"><path d="M-13 0h20l7 2.4-7 2.4h-20zM-12 0l-5-7h5l6 7zM-3 2l-6 7h5l7-7z" fill="${f}" ${st}/></g>`;
    if(Math.abs(yT-yI)>3) s+=pln(250,yI-2,"none",`stroke="#9fb3c8" stroke-width="1.2" stroke-dasharray="3 2"`)+`<text x="232" y="${(yI+1).toFixed(1)}" font-size="9.5" text-anchor="end" fill="#9fb3c8">indica ${f0(o.i)}</text>`;
    if(Math.abs(yT-yI)>3) s+=`<path d="M250 ${(yI+(yT>yI?6:-6)).toFixed(1)}V${(yT+(yT>yI?-8:10)).toFixed(1)}" stroke="${err<0?"#ff8a80":"#6ee7a0"}" stroke-width="1.6"/>`;
    s+=pln(250,yT-2,agl<=0?"#ff8a80":"#ffc94d","")+`<text x="270" y="${(yT+2).toFixed(1)}" font-size="10" font-weight="700" fill="${err<-20?"#ff8a80":"#ffc94d"}">real ${f0(tru)} ft</text>`;
    svg.innerHTML=s;
    const why=[]; if(sub==="S"&&Math.abs(d13)>=1) why.push(`1013 puesto con QNH ${o.q}: ${sg(-d13)} ft`); if(o.t&&altQ>o.e) why.push(`ISA ${o.t>0?"+":"−"}${Math.abs(o.t)} °C: ${sg((altQ-o.e)*(k-1))} ft`);
    u.out.innerHTML=`Altitud <b>indicada ${f0(o.i)} ft</b> → <b class="${err<-20?"bad":err>20?"ok":""}">verdadera ${f0(tru)} ft</b>`+(why.length?` (${why.join(" · ")})`:` (sin error: atmósfera ISA y reglaje correcto)`)+`. ${agl<=0?`<b class="bad">Por debajo del terreno del aeródromo.</b>`:`Sobre el aeródromo: <b>${f0(agl)} ft</b>.`}`+(err<-20?` <b class="bad">Estás más bajo de lo que crees: peligro abajo.</b>`:err>20?` Estás más alto de lo que indica: margen a favor.`:"")+
      `<br><b>QFE ${Math.round(qfe)} hPa</b> (= QNH − elevación ÷ 27): con él leerías la altura sobre la pista. Altitud de presión <b>${f0(pa)} ft</b> (FL${String(Math.max(0,Math.round(pa/100))).padStart(3,"0")}).`+
      `<br>Transición: TA 6 000 ft → <b>TL FL${String(tlfl).padStart(3,"0")}</b>; capa de transición de <b>${f0(layer)} ft</b>. ${o.q<1013?"Con QNH bajo, el nivel de transición sube.":o.q>1013?"Con QNH alto, el nivel de transición baja.":""}`; };
  btns(el,"data-sub",v=>{ sub=v; draw(); }); bind(el,o=>{ O=o; setO(el,"q",o.q); setO(el,"e",f0(o.e)); setO(el,"t",(o.t>0?"+":o.t<0?"−":"")+Math.abs(o.t)); setO(el,"i",f0(o.i)); draw(); });
}};

/* ---------- 19 · Cinta de velocidades: todas las V de cada avión ---------- */
V.tape={t:"Cinta de velocidades: arcos de colores y todas las V",cap:"Valores de los apuntes (Cruiser · C172 · Piper). Toca un marcador para ver qué protege o qué consigue, y mueve «Tu velocidad» para ver en qué arco estás. Límites con el POH; VR, Vx, Vy y planeo con el SOP.",
init(el){
  const D={
   cz:{n:"PS-28 Cruiser",s0:31,s1:37,r:55,x:55,y:62,g:60,fe:75,a:[88,88],no:108,ne:138,xw:"12 kt"},
   c1:{n:"Cessna 172",s0:41,s1:47,r:60,x:60,y:70,g:65,fe:85,a:[80,97],no:128,ne:160,xw:null},
   pi:{n:"Piper PA-28",s0:44,s1:50,r:65,x:64,y:75,g:73,fe:103,a:[88,111],no:126,ne:160,xw:null}};
  const I={s0:["VS0 · pérdida con flaps","Inicio del arco blanco. Por debajo no se sostiene el vuelo ni en configuración de aterrizaje."],s1:["VS1 · pérdida limpia","Inicio del arco verde. Con flaps arriba y potencia mínima, por debajo de aquí el ala entra en pérdida."],
   r:["VR · rotación","Aquí tiras de la palanca y levantas el morro. Rotar antes deja el ala sin velocidad suficiente; rotar muy tarde alarga la carrera."],x:["Vx · mejor ángulo","El mayor ascenso por distancia recorrida: se usa para superar un obstáculo. Es menor que Vy."],
   y:["Vy · mejor régimen","El mayor ascenso por minuto: llegas antes a la altitud, con menos ángulo. Es la velocidad de ascenso normal."],g:["Mejor planeo","Con el motor parado da la máxima distancia: es el primer paso del fallo de motor (Planear)."],
   fe:["VFE · flaps extendidos","Fin del arco blanco. Por encima, con flaps abajo, se puede dañar la estructura del flap."],a:["VA · maniobra","Por debajo, un mando a fondo entra en pérdida antes de romper el avión; por encima, no. Baja si baja la masa. Su rango depende del peso."],
   no:["VNO · operación normal","Fin del arco verde. Por encima (arco amarillo) solo en aire en calma: la turbulencia puede sobrecargar la estructura."],ne:["VNE · nunca exceder","Línea roja: nunca, ni en aire en calma."],xw:["Viento cruzado máximo","Componente de través máximo demostrado. No es un límite estructural, pero sí tu referencia."]};
  const u=shell(el,this.t,`<svg viewBox="0 0 420 316" role="img" aria-label="Cinta de velocidades"></svg>`,rng("v","Tu velocidad",20,170,70,1," kt")+`<button type="button" data-a="cz" aria-pressed="true">Cruiser</button><button type="button" data-a="c1" aria-pressed="false">Cessna 172</button><button type="button" data-a="pi" aria-pressed="false">Piper</button>`,this.cap), svg=u.q("svg");
  let ac="cz", sel="s1", V0=70; const Y=v=>292-(v-10)*1.62;
  const draw=()=>{ const d=D[ac], v=V0; let s=`<rect width="420" height="316" fill="#12202f"/><rect x="40" y="8" width="62" height="300" rx="4" fill="#0b1622" stroke="#3a516b"/>`;
    for(let t=10;t<=180;t+=5){ const y=Y(t); if(y<10||y>306) continue; const big=t%10===0; s+=`<path d="M${big?86:94} ${y.toFixed(1)}H102" stroke="#9fb3c8" stroke-width="${big?1.4:1}"/>`+(t%20===0?`<text x="80" y="${(y+4).toFixed(1)}" font-size="11" text-anchor="end">${t}</text>`:""); }
    const ar=(a,b,x,w,c)=>`<rect x="${x}" y="${Y(b).toFixed(1)}" width="${w}" height="${(Y(a)-Y(b)).toFixed(1)}" fill="${c}"/>`;
    s+=ar(d.s0,d.fe,102,5,"#f2f4f6")+ar(d.s1,d.no,107,7,"#2eaa55")+ar(d.no,d.ne,107,7,"#e6b422")+`<path d="M102 ${Y(d.ne).toFixed(1)}H122" stroke="#e5382f" stroke-width="3.4"/>`;
    const mk=[["s0",d.s0],["s1",d.s1],["r",d.r],["x",d.x],["y",d.y],["g",d.g],["fe",d.fe],["a",d.a[0]],["no",d.no],["ne",d.ne]].filter(m=>true).sort((a,b)=>b[1]-a[1]); let last=-99; const pos=[]; mk.forEach(m=>{ let y=Y(m[1]); if(y-last<14) y=last+14; pos.push([m,y]); last=y; });
    const lab={s0:"VS0",s1:"VS1",r:"VR",x:"VX",y:"VY",g:"PLANEO",fe:"VFE",a:"VA",no:"VNO",ne:"VNE"}, col={s0:"#f2f4f6",s1:"#6ee7a0",r:"#58c4f0",x:"#58c4f0",y:"#58c4f0",g:"#e58bd8",fe:"#f2f4f6",a:"#ffc94d",no:"#e6b422",ne:"#ff8a80"};
    pos.forEach(([m,y])=>{ const k=m[0], yy=Y(m[1]), on=sel===k, val=k==="a"?(d.a[0]===d.a[1]?d.a[0]:d.a[0]+"–"+d.a[1]):m[1];
      s+=`<g data-m="${k}" style="cursor:pointer"><path d="M124 ${yy.toFixed(1)}L${on?146:140} ${(y).toFixed(1)}H150" fill="none" stroke="${col[k]}" stroke-width="${on?2:1}" opacity="${on?1:.7}"/><rect x="150" y="${(y-9).toFixed(1)}" width="${on?150:128}" height="18" rx="3" fill="${on?col[k]:"#16283b"}" stroke="${col[k]}" stroke-opacity=".6"/><text x="156" y="${(y+4).toFixed(1)}" font-size="11.5" font-weight="700" style="fill:${on?"#0b1622":col[k]}">${lab[k]}</text><text x="${on?294:272}" y="${(y+4).toFixed(1)}" font-size="11.5" font-weight="700" text-anchor="end" style="fill:${on?"#0b1622":"#dfe8f1"}">${val}</text></g>`; });
    const vy=cl(Y(v),12,304); s+=`<path d="M30 ${vy.toFixed(1)}l10 -7v14z" fill="#ffc94d"/><rect x="2" y="${(vy-10).toFixed(1)}" width="30" height="20" rx="3" fill="#0b1622" stroke="#ffc94d"/><text x="17" y="${(vy+4.5).toFixed(1)}" font-size="12" font-weight="700" text-anchor="middle" style="fill:#ffc94d">${v}</text>`;
    s+=`<text x="316" y="22" font-size="11" style="fill:#9fb3c8">${d.n}</text><text x="316" y="38" font-size="10" style="fill:#9fb3c8">kt · KIAS</text>`;
    svg.innerHTML=s;
    const st=v<d.s0?["bad","Por debajo de VS0: pérdida en cualquier configuración."]:v<d.s1?["bad","Entre VS0 y VS1: solo se sostiene con flaps. Limpio, estás en pérdida."]:v<=d.fe?["ok","Arco verde y blanco: puedes usar flaps."]:v<=d.no?["ok","Arco verde: flaps arriba obligatoriamente (superas VFE)."]:v<=d.ne?["bad","Arco amarillo: solo en aire en calma, mandos suaves."]:["bad","Por encima de VNE: fuera de límites."];
    const i=I[sel], val=sel==="a"?(d.a[0]===d.a[1]?d.a[0]:d.a[0]+" a "+d.a[1]):(sel==="xw"?d.xw:d[sel]);
    u.out.innerHTML=`<b style="color:#ffc94d">${i[0]}${val?` · ${val}${sel==="xw"?"":" KIAS"}`:""}.</b> ${i[1]}<br><b class="${st[0]}">A ${v} kt:</b> ${st[1]}`+(d.xw?` <span style="color:#9fb3c8">· Viento cruzado máx. demostrado: ${d.xw}.</span>`:` <span style="color:#9fb3c8">· Viento cruzado máx.: no consta en tus apuntes.</span>`); };
  svg.addEventListener("click",e=>{ const g=e.target.closest("[data-m]"); if(g){ sel=g.dataset.m; draw(); } });
  btns(el,"data-a",v=>{ ac=v; el.querySelectorAll("[data-a]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===v?"true":"false")); draw(); });
  bind(el,o=>{ V0=o.v; setO(el,"v",V0); draw(); });
  const capEl=u.q(".cap"), cap0=capEl?capEl.textContent:"";
  const vs=()=>{ acBtns(el,"data-a"); if(!acHas(ac)){ ac=acFirst(); el.querySelectorAll("[data-a]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===ac?"true":"false")); }
    if(capEl) capEl.textContent=cap0.replace("(Cruiser · C172 · Piper)","("+AFS.filter(acHas).map(k=>acNames[k]).join(" · ")+")"); draw(); };
  acSub(vs); vs();
}};

/* ---------- 20 · Sistemas: los tres aviones cara a cara ---------- */
V.syscmp={t:"Sistemas de los tres aviones, cara a cara",cap:"Resumen visual de los apuntes. Cada pestaña compara lo que más cae: tensiones, tren, combustible, flaps y mandos, instrumentos.",
init(el){
  const C={cz:["PS-28 Cruiser","#e58bd8"],c1:["Cessna 172","#58c4f0"],pi:["Piper PA-28","#ffc94d"]};
  const bar=(v,m,c)=>`<span style="display:inline-block;width:14px;height:${Math.round(v/m*46)+4}px;background:${c};border-radius:2px 2px 0 0;vertical-align:bottom"></span>`;
  const spring=c=>`<svg viewBox="0 0 30 44" width="30" height="44"><path d="M15 2v6l-8 3 16 5-16 5 16 5-16 5 8 3v6" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
  const oleo=c=>`<svg viewBox="0 0 30 44" width="30" height="44"><rect x="9" y="2" width="12" height="20" rx="2" fill="none" stroke="${c}" stroke-width="2"/><rect x="12" y="14" width="6" height="26" fill="${c}"/><path d="M11 8h8M11 12h8" stroke="${c}" stroke-width="1.4" opacity=".6"/></svg>`;
  const free=c=>`<svg viewBox="0 0 30 44" width="30" height="44"><path d="M15 4v22" stroke="${c}" stroke-width="2.4"/><circle cx="15" cy="34" r="7" fill="none" stroke="${c}" stroke-width="2"/><path d="M4 12a14 14 0 0 1 22 0M26 12l-4 -1M26 12l-1 4" fill="none" stroke="${c}" stroke-width="1.5"/></svg>`;
  const flaps=(arr,cont,c)=>{ const x=a=>10+a/40*180; return `<svg viewBox="0 0 200 34" width="100%" height="34"><path d="M10 14H190" stroke="#3a516b" stroke-width="2"/>${cont?`<rect x="10" y="11" width="${x(30)-10}" height="6" rx="3" fill="${c}" opacity=".35"/>`:""}${arr.map(a=>`<circle cx="${x(a)}" cy="14" r="5" fill="${c}"/><text x="${x(a)}" y="31" font-size="10" text-anchor="middle" style="fill:#9fb3c8">${a}°</text>`).join("")}</svg>`; };
  const T={
   e:{n:"Eléctrico",m:"Cessna 24/28 · Piper 12/14 · Cruiser 12: la batería y el alternador, un número por encima.",
     k:{cz:["12 V",`${bar(12,28,"#e58bd8")}<small> batería</small>`,"Generador 250 W AC → regulador-rectificador 12 V 20 A DC. Una sola bus bar."],c1:["24 / 28 V",`${bar(24,28,"#58c4f0")}${bar(28,28,"#58c4f0")}<small> batería · alternador</small>`,"Batería 24 V 14 Ah y alternador 28 V 60 A. Primary bus y avionics bus."],pi:["12 / 14 V",`${bar(12,28,"#ffc94d")}${bar(14,28,"#ffc94d")}<small> batería · alternador</small>`,"Batería de plomo-ácido 12 V y alternador 14 V 60 A."]}},
   t:{n:"Tren y frenos",m:"Muelle = Cessna (principal) y Cruiser (doble muelle). Aire-aceite = Piper en las dos y Cessna solo en el morro.",
     k:{cz:["Doble muelle",spring("#e58bd8")+free("#e58bd8")+"<small> principal · morro libre</small>","Principal mecánica de doble muelle. Morro libre (free castering): se gira con frenado diferencial."],c1:["Muelle + aire-aceite",spring("#58c4f0")+oleo("#58c4f0")+"<small> principal · morro</small>","Principal de muelle con frenos de disco hidráulicos. Morro aire-aceite: 10°, hasta 30° con frenos."],pi:["Aire-aceite",oleo("#ffc94d")+oleo("#ffc94d")+"<small> 24 psi · 30 psi</small>","Principal 24 psi (4,5 in) y morro 30 psi (3,25 in). Frenos solo en las principales, incluido el de parking."]}},
   f:{n:"Combustible",m:"Piper = 3 drenajes y 2 bombas. Cessna = BOTH. Cruiser = gascolator y Left/Right/Off.",
     k:{cz:["Left · Right · Off","<small>bomba del motor (retorno) + eléctrica · gascolator</small>","2 depósitos ventilados. Si el izquierdo está lleno, empieza con LEFT. Diferencia máxima entre depósitos: 30 L."],c1:["BOTH","<small>selector con posición BOTH</small>","2 depósitos (izquierdo y derecho). Primer y filtro en el diagrama."],pi:["3 drenajes","<small>bomba eléctrica + bomba del motor</small>","2 depósitos principales con válvula selectora. Tras el selector: filtro, bombas y carburador."]}},
   m:{n:"Flaps y mandos",m:"Piper manual · Cessna y Cruiser eléctricos. Solo el Piper lleva stabilator.",
     k:{cz:["Up · 12° · 30°",flaps([0,12,30],true,"#e58bd8"),"Flaps eléctricos continuos. Compensadores eléctricos (alabeo en el alerón derecho). Elevador."],c1:["10° · 20° · Full",flaps([0,10,20,40],false,"#58c4f0"),"Flaps eléctricos. Cola con elevador y mandos por cables. Full = 40° según el SOP."],pi:["10° · 25° · 40°",flaps([0,10,25,40],false,"#ffc94d"),"Flaps manuales de tres posiciones. Stabilator con anti-balance tab y compensadores manuales."]}},
   i:{n:"Instrumentos",m:"Cruiser = pantallas Dynon. Piper = relojes + vacío. Pitot siempre en el ala izquierda.",
     k:{cz:["Dynon SkyView","<small>PFD y MAP</small>","SV-D1000. La pitot-estática bajo el ala izquierda alimenta los instrumentos de reserva y las pantallas."],c1:["Estática en el fuselaje","<small>pitot bajo el ala izquierda</small>","La estática va a los lados del fuselaje. Estática alterna desde la cabina con ventanas cerradas, calefacción y defroster."],pi:["Relojes + vacío","<small>presión total y estática: ala izquierda</small>","El vacío mueve el horizonte, el DGI y el coordinador de virajes. Poca succión: filtro bloqueado."]}}};
  const u=shell(el,this.t,`<div data-g style="padding:12px"></div>`,Object.keys(T).map((k,i)=>`<button type="button" data-t="${k}" aria-pressed="${i?"false":"true"}">${T[k].n}</button>`).join(""),this.cap), g=u.q("[data-g]");
  const draw=k=>{ const t=T[k]; g.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:10px">`+["cz","c1","pi"].filter(acHas).map(a=>`<div style="background:#0b1622;border:1px solid #2f4560;border-top:3px solid ${C[a][1]};border-radius:6px;padding:10px 12px;min-width:0"><div style="font:700 11px/1 system-ui;letter-spacing:.12em;text-transform:uppercase;color:${C[a][1]}">${C[a][0]}</div><div style="font:700 21px/1.15 'Barlow Condensed','Arial Narrow',system-ui,sans-serif;margin:8px 0 6px;color:#f4f8fb">${t.k[a][0]}</div><div style="display:flex;align-items:flex-end;gap:6px;min-height:50px;color:#9fb3c8;font-size:11.5px;flex-wrap:wrap">${t.k[a][1].replace(/<small>/g,"<small style=\"font:500 11.5px system-ui\">")}</div><div style="margin-top:8px;font:500 12.5px/1.4 system-ui;color:#cfdbe7">${t.k[a][2]}</div></div>`).join("")+`</div>`;
    const tm=window.F0AC&&!window.F0AC.all()?t.m.replace(/\.\s+/g,".\u0001").split("\u0001").filter(x=>window.F0AC.okText(x)).join(" "):t.m;
    u.out.innerHTML=tm?`<b style="color:#ffc94d">Truco:</b> ${tm}`:""; };
  let curT="e";
  btns(el,"data-t",v=>{ curT=v; el.querySelectorAll("[data-t]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===v?"true":"false")); draw(v); }); draw("e");
  acSub(()=>draw(curT));
}};

/* ---------- 21 · SOP: fallo de motor tras el despegue ---------- */
V.efail={t:"Fallo de motor sin pista: planear, elegir campo, asegurar cabina",cap:"P·E·A = Planear · Elegir campo · Asegurar cabina. El límite de 500 ft es siempre sobre el terreno (AGL). El alabeo máximo es 2/3 del arco: ±30° → 20°; ±45° → 30°.",
init(el){
  const A={cz:["PS-28 Cruiser",60,["Fuel pump · OFF","Fuel selector · OFF","Flaps · as required","TWR · MAYDAY + intenciones","Ignition · OFF","BATT & GEN · OFF","Objetos punzantes · REMOVE","Canopy / puertas · UNLOCK"]],c1:["Cessna 172",65,["Mixture · IDLE CUT-OFF","Fuel selector · OFF","Flaps · as required","TWR · MAYDAY + intenciones","Ignition · OFF","BATT & GEN · OFF","Objetos punzantes · REMOVE","Puertas / ventanas · UNLOCK"]],pi:["Piper PA-28",73,["Mixture · IDLE CUT-OFF","Fuel pump · OFF","Fuel selector · OFF","Flaps · as required","TWR · MAYDAY + intenciones","Ignition · OFF","BATT & GEN · OFF","Objetos punzantes · REMOVE","Puertas / ventanas · UNLOCK"]]};
  const grp=(a,i)=>{ const fc=a==="pi"?3:2; return i<fc?"c":i===fc?"f":i===fc+1?"m":i<fc+4?"e":"s"; };
  const u=shell(el,this.t,`<svg viewBox="0 0 400 270" role="img" aria-label="Zona de campos posibles según la altura"></svg><div data-l style="padding:8px 12px 12px"></div>`,rng("h","Altura sobre el terreno",100,1000,300,50," ft AGL")+`<button type="button" data-a="cz" aria-pressed="true">Cruiser</button><button type="button" data-a="c1" aria-pressed="false">Cessna 172</button><button type="button" data-a="pi" aria-pressed="false">Piper</button><button type="button" data-n>Asegurar cabina ▸</button>`,this.cap), svg=u.q("svg"), L=u.q("[data-l]");
  let ac="cz", H=300, n=-1; const p=(a,r)=>[200+r*Math.sin(a*R),170-r*Math.cos(a*R)], fan=(a,r,c,o)=>{ const [x1,y1]=p(-a,r), [x2,y2]=p(a,r); return `<path d="M200 170L${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z" fill="${c}" fill-opacity="${o}" stroke="${c}"/>`; };
  const draw=()=>{ const lo=H<500, th=lo?30:45, bank=lo?20:30, a=A[ac];
    svg.innerHTML=`<rect width="400" height="270" fill="#12202f"/><rect x="190" y="196" width="20" height="64" fill="#2b3b4d"/><path d="M200 200V256" stroke="#9fb3c8" stroke-dasharray="6 5"/><text x="216" y="238" font-size="10" style="fill:#9fb3c8">pista</text>
     ${fan(80,128,"#ff8a80",.12)}${fan(th,128,"#6ee7a0",.28)}${!lo?`<path d="M200 170L200 250" stroke="#ffc94d" stroke-width="2" stroke-dasharray="4 4"/><text x="206" y="204" font-size="10" style="fill:#ffc94d">o pista contraria</text>`:""}
     <g transform="translate(200 170)"><path d="M0 -14L9 12L0 7L-9 12Z" fill="#ffc94d" stroke="#12202f"/></g>
     <text x="200" y="22" font-size="12" font-weight="700" text-anchor="middle" style="fill:#6ee7a0">Campos a ±${th}° del rumbo · alabeo máx. ${bank}°</text><text x="200" y="38" font-size="10.5" text-anchor="middle" style="fill:#9fb3c8">${lo?"Por debajo de 500 ft: no vuelvas, elige delante":"Por encima de 500 ft: ±45° o la pista contraria"}</text>
     <text x="22" y="112" font-size="10.5" style="fill:#ff8a80">zona no válida</text><text x="${200+80*Math.sin(th*R)}" y="${170-96*Math.cos(th*R)-4}" font-size="10" style="fill:#6ee7a0">${th}°</text>
     <rect x="12" y="236" width="104" height="24" rx="4" fill="#0b1622" stroke="#e58bd8"/><text x="64" y="252" font-size="11.5" font-weight="700" text-anchor="middle" style="fill:#e58bd8">Planeo ${a[1]} kt</text>`;
    L.innerHTML=`<div style="font:700 11px/1 system-ui;letter-spacing:.1em;color:#9fb3c8;margin-bottom:6px">3 · ASEGURAR CABINA · ${a[0].toUpperCase()}</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:5px">`+a[2].map((s,i)=>{ const g=grp(ac,i), c={c:"#f6b73c",f:"#58c4f0",m:"#ff8a80",e:"#e58bd8",s:"#6ee7a0"}[g], on=i<=n; return `<div style="padding:6px 8px;border-radius:5px;border-left:4px solid ${c};background:${on?"#1e3550":"#0b1622"};color:${on?"#fff":"#9fb3c8"};font:600 12.5px/1.3 system-ui;opacity:${i>n&&n>=0?.55:1}">${i+1}. ${s}</div>`; }).join("")+`</div><div style="margin-top:6px;font:500 11.5px/1.4 system-ui;color:#9fb3c8"><span style="color:#f6b73c">■</span> combustible · <span style="color:#58c4f0">■</span> flaps · <span style="color:#ff8a80">■</span> MAYDAY · <span style="color:#e58bd8">■</span> electricidad · <span style="color:#6ee7a0">■</span> seguridad</div>`;
    u.out.innerHTML=`<b style="color:#ffc94d">${a[0]}:</b> mejor planeo <b>${a[1]} kt</b>. A <b>${f0(H)} ft AGL</b> ${lo?"tienes menos de 500 ft: campo delante, ±30°, alabeo máx. 20°":"superas 500 ft: ±45° o pista contraria, alabeo máx. 30°"}. Cabina en orden: 3 de combustible · flaps · MAYDAY · 2 de electricidad · 2 de seguridad.`; };
  btns(el,"data-a",v=>{ ac=v; n=-1; el.querySelectorAll("[data-a]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===v?"true":"false")); draw(); });
  u.q("[data-n]").addEventListener("click",()=>{ n=n+1; if(n>=A[ac][2].length) n=-1; draw(); });
  bind(el,o=>{ H=o.h; setO(el,"h",f0(H)); draw(); });
  const vs=()=>{ acBtns(el,"data-a"); if(!acHas(ac)){ ac=acFirst(); n=-1; el.querySelectorAll("[data-a]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===ac?"true":"false")); } draw(); };
  acSub(vs); vs();
}};

/* ---------- 031 · Envolvente de masa y centrado en % MAC ---------- */
V.cgmac={t:"Masa y centrado: carga el avión y sigue el CG en la envolvente (% MAC)",cap:"Avión de ejemplo (monomotor de 4 plazas, cifras redondeadas; datum en el cortafuegos): vacío 680 kg con brazo 1,00 m · asientos delanteros 0,94 m · traseros 1,85 m · equipaje 2,41 m (máx. 54 kg) · combustible 1,22 m (0,72 kg/L, máx. 200 L). LEMAC a 0,80 m y MAC de 1,50 m. MTOM 1 157 kg. Límite delantero: 6 % MAC hasta 885 kg y 16 % MAC a la MTOM; trasero: 27 % MAC.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 452" role="img" aria-label="Esquema lateral del avión con las estaciones de carga, regla de la MAC y envolvente de masa frente a CG en porcentaje de MAC"></svg>`,
    rng("f","Asientos delanteros",0,200,160,5," kg")+rng("r","Asientos traseros",0,200,0,5," kg")+rng("b","Equipaje",0,54,20,1," kg")+rng("l","Combustible al despegue",0,200,140,5," L")+rng("t","Combustible del viaje (trip)",0,200,60,5," L"),this.cap), svg=u.q("svg");
  const E={m:680,a:1.00}, LE=.80, MAC=1.50, MTOM=1157, AFT=27, KG=.72, fwd=m=>m<=885?6:6+(m-885)/(MTOM-885)*10, pc=a=>(a-LE)/MAC*100;
  const ST=[{k:"f",a:.94,n:"Delante",c:"#58c4f0"},{k:"r",a:1.85,n:"Detrás",c:"#b78cf0"},{k:"b",a:2.41,n:"Equipaje",c:"#f6b73c"},{k:"l",a:1.22,n:"Combustible",c:"#6ee7a0"}];
  const XS=a=>62+a*45;   // esquema lateral: 45 px por metro, datum (cortafuegos) en x = 62
  const XR=p=>40+p*8;    // regla de la MAC: 0–40 % en 320 px
  const XE=p=>52+(p-0)*9.4, YE=m=>436-(m-650)*.40;   // envolvente: 0–34 % MAC · 650–1 200 kg
  const fmt=x=>x.toFixed(2).replace(".",",");
  bind(el,o=>{ const t=Math.min(o.t,o.l); ["f","r","b","l"].forEach(k=>setO(el,k,o[k])); setO(el,"t",t);
    const load=fuelL=>{ const items=[[E.m,E.a],[o.f,.94],[o.r,1.85],[o.b,2.41],[fuelL*KG,1.22]], m=items.reduce((s,i)=>s+i[0],0), mo=items.reduce((s,i)=>s+i[0]*i[1],0); return {m,mo,cg:mo/m,p:pc(mo/m)}; };
    const TO=load(o.l), LD=load(o.l-t), ZF=load(0), ok=P=>P.m<=MTOM+1e-9&&P.p>=fwd(P.m)-1e-9&&P.p<=AFT+1e-9, oT=ok(TO), oL=ok(LD), oZ=ok(ZF);
    const col=b=>b?"#6ee7a0":"#ff3b30";
    // esquema lateral del avión de ala alta
    const fus=`<path d="M${XS(-1.05)} 64q4 -14 16 -16H${XS(0)}l6 -18H${XS(2.1)}l22 14H${XS(6.2)}l16 -26h10l-4 30v10l-34 4H${XS(1.6)}l-20 4H${XS(0)}l-26 -2q-10 -2 -12 -14z" fill="#2a3f57" stroke="#9fb3c8" stroke-width="1.2"/>
      <path d="M${XS(0)} 30H${XS(2.1)}" stroke="#9fb3c8" stroke-width="1"/><path d="M${XS(.15)} 34l14 -2V44h-14z M${XS(.62)} 32h22v12h-22z M${XS(1.38)} 32h18l8 12h-26z" fill="#58c4f0" opacity=".35"/>
      <rect x="${XS(LE)}" y="22" width="${MAC*45}" height="6" rx="3" fill="#dfe8f1"/><text x="${XS(LE+MAC/2)}" y="16" font-size="9.5" text-anchor="middle" fill="#9fb3c8">ala · MAC</text>
      <path d="M${XS(-1.05)+2} 52v18" stroke="#dfe8f1" stroke-width="2"/><path d="M${XS(0)} 44v56" stroke="#ffc94d" stroke-dasharray="3 3"/><text x="${XS(0)+4}" y="100" font-size="9.5" fill="#ffc94d">datum</text>
      <circle cx="${XS(-.5)}" cy="91" r="5" fill="#1a2b3f" stroke="#9fb3c8"/><circle cx="${XS(1.65)}" cy="91" r="6" fill="#1a2b3f" stroke="#9fb3c8"/>`;
    const st=ST.slice().sort((a,b)=>a.a-b.a).map((s,i)=>{ const m=s.k==="l"?o.l*KG:o[s.k], r=m>0?3+Math.sqrt(m)*.5:2.5, y=60, lx=58+i*95;
      return `<path d="M${XS(s.a)} ${y}L${XS(s.a)} 96L${lx} 112" stroke="${s.c}" stroke-width=".9" fill="none" opacity=".7"/><circle cx="${XS(s.a)}" cy="${y}" r="${r.toFixed(1)}" fill="${s.c}" fill-opacity="${m>0?.85:.25}" stroke="#12202f"/><text x="${lx}" y="124" font-size="9.5" text-anchor="middle" fill="${s.c}">${s.n} ${f0(m)} kg</text><text x="${lx}" y="135" font-size="8.5" text-anchor="middle" fill="#9fb3c8">brazo ${s.a.toFixed(2).replace(".",",")} m</text>`; }).join("");
    const cgS=`<path d="M${XS(TO.cg)} 40l-6 -10h12z" fill="${col(oT)}"/><text x="${XS(TO.cg)}" y="12" font-size="10" font-weight="700" text-anchor="middle" fill="${col(oT)}">CG</text>`;
    // regla de la MAC
    const fl=fwd(TO.m), rule=`<text x="40" y="150" font-size="10" fill="#9fb3c8">Regla de la MAC (0 % = LEMAC · 100 % = TEMAC)</text>
      <rect x="${XR(0)}" y="156" width="${XR(40)-XR(0)}" height="12" fill="#1a2b3f"/><rect x="${XR(fl)}" y="156" width="${XR(AFT)-XR(fl)}" height="12" fill="#6ee7a0" opacity=".28"/>
      ${[0,10,20,30,40].map(p=>`<path d="M${XR(p)} 168v5" stroke="#9fb3c8"/><text x="${XR(p)}" y="184" font-size="9.5" text-anchor="middle" fill="#9fb3c8">${p} %</text>`).join("")}
      <path d="M${XR(fl)} 152v20M${XR(AFT)} 152v20" stroke="#6ee7a0" stroke-width="1.5"/>
      ${[[ZF,"#9fb3c8","ZFM"],[LD,"#58c4f0","LM"],[TO,"#ffc94d","TOM"]].map(q=>`<path d="M${XR(cl(q[0].p,-2,42))} 154l-5 -8h10z" fill="${q[1]}"/>`).join("")}`;
    // envolvente
    const env=`<rect x="${XE(0)}" y="${YE(1200)}" width="${XE(34)-XE(0)}" height="${YE(650)-YE(1200)}" fill="#0f1b29"/>
      ${[700,800,900,1000,1100,1200].map(m=>`<path d="M${XE(0)} ${YE(m)}H${XE(34)}" stroke="#22364c"/><text x="${XE(0)-4}" y="${YE(m)+3}" font-size="9.5" text-anchor="end" fill="#9fb3c8">${f0(m)}</text>`).join("")}
      ${[0,5,10,15,20,25,30].map(p=>`<path d="M${XE(p)} ${YE(1200)}V${YE(650)}" stroke="#22364c"/><text x="${XE(p)}" y="${YE(650)+12}" font-size="9.5" text-anchor="middle" fill="#9fb3c8">${p}</text>`).join("")}
      <text x="${XE(17)}" y="${YE(650)+24}" font-size="10" text-anchor="middle" fill="#9fb3c8">CG en % MAC</text><text x="14" y="${YE(925)}" font-size="10" fill="#9fb3c8" transform="rotate(-90 14 ${YE(925)})" text-anchor="middle">masa (kg)</text>
      <path d="M${XE(6)} ${YE(680)}V${YE(885)}L${XE(16)} ${YE(MTOM)}H${XE(AFT)}V${YE(680)}Z" fill="#6ee7a0" fill-opacity=".14" stroke="#6ee7a0" stroke-width="1.6"/>
      <text x="${XE(21.5)}" y="${YE(MTOM)-5}" font-size="9.5" text-anchor="middle" fill="#6ee7a0">MTOM ${f0(MTOM)} kg</text>
      <path d="M${XE(cl(ZF.p,-1,35))} ${YE(ZF.m)}L${XE(cl(LD.p,-1,35))} ${YE(LD.m)}L${XE(cl(TO.p,-1,35))} ${YE(Math.min(TO.m,1210))}" stroke="#dfe8f1" stroke-width="1.3" stroke-dasharray="4 3" fill="none"/>
      ${[[ZF,"#9fb3c8","ZFM",oZ],[LD,"#58c4f0","LM",oL],[TO,"#ffc94d","TOM",oT]].map(q=>{ const x=XE(cl(q[0].p,-1,35)), y=YE(Math.min(q[0].m,1210)); return `<circle cx="${x}" cy="${y}" r="5.5" fill="${q[1]}" stroke="${q[3]?"#12202f":"#ff3b30"}" stroke-width="${q[3]?1:3}"/><text x="${x+8}" y="${y+4}" font-size="10" font-weight="700" fill="${q[1]}">${q[2]}</text>`; }).join("")}`;
    svg.innerHTML=`<rect width="400" height="452" fill="#12202f"/>${fus}${st}${cgS}${rule}${env}`;
    const line=(n,P,b)=>`<b>${n}</b>: ${f0(P.m)} kg · momento ${f0(P.mo)} kg·m · CG ${fmt(P.cg)} m = <b>${f1(P.p)} % MAC</b> ${b?'<span class="ok">✓</span>':`<span class="bad">✗ ${P.m>MTOM?"pasa la MTOM":P.p<fwd(P.m)?"por delante del límite":"por detrás del límite"}</span>`}`;
    u.out.innerHTML=`${line("Despegue (TOM)",TO,oT)}<br>${line("Aterrizaje (LM)",LD,oL)}<br>${line("Sin combustible (ZFM)",ZF,oZ)}<br>% MAC = (CG − LEMAC) ÷ MAC × 100 = (${fmt(TO.cg)} − 0,80) ÷ 1,50 × 100. ${o.l>0?(TO.cg<1.22?"El combustible (1,22 m) está <b>detrás</b> del CG: al quemarlo, el CG <b>avanza</b>.":"El combustible (1,22 m) está <b>delante</b> del CG: al quemarlo, el CG <b>se retrasa</b>."):""}`; });
}};

/* ---------- 032 · Despegue, aterrizaje y gradiente (Clase B) ---------- */
V.todr={t:"Performance: despegue, aterrizaje y ascenso frente a TORA, TODA, ASDA y LDA",cap:"Avión de ejemplo a MTOM en ISA a nivel del mar, asfalto seco, sin viento ni pendiente: despegue hasta 50 ft 480 m (carrera 260 m), aterrizaje desde 50 ft 400 m (carrera 190 m), 700 ft/min a 70 KIAS. Factores orientativos (CAA Safety Sense 7): despegue +10 %/1 000 ft, hierba seca ×1,20, mojada ×1,30, ±5 % por cada 1 % de pendiente; aterrizaje +5 %/1 000 ft, asfalto mojado ×1,15, hierba seca ×1,15, mojada ×1,35. Viento con la regla de Clase B: 50 % del de cara y 150 % del de cola. Pista: TORA 800 m · TODA 900 m (CWY 100) · ASDA 850 m (SWY 50) · LDA 700 m (umbral desplazado 100 m).",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 352" role="img" aria-label="Pista con TORA, TODA, ASDA y LDA, distancias de despegue y aterrizaje y perfil de ascenso"></svg>`,
    rng("s","Pendiente (− bajada · + subida)",-2,2,0,.5," %")+rng("w","Viento (− cola · + cara)",-10,20,0,1," kt")+rng("da","Altitud de densidad",0,8000,0,250," ft")
    +`<button type="button" data-sf="0" aria-pressed="true">Asfalto seco</button><button type="button" data-sf="1" aria-pressed="false">Asfalto mojado</button><button type="button" data-sf="2" aria-pressed="false">Hierba seca</button><button type="button" data-sf="3" aria-pressed="false">Hierba mojada</button>`
    +`<button type="button" data-fl="1" aria-pressed="true">Flaps recomendados (10° / 30°)</button><button type="button" data-fl="0" aria-pressed="false">Flaps 0°</button>`,this.cap), svg=u.q("svg");
  const RW={tora:800,toda:900,asda:850,lda:700,dth:100}, X=m=>18+m*.39, SF=[["asfalto seco",1,1],["asfalto mojado",1,1.15],["hierba seca",1.2,1.15],["hierba mojada",1.3,1.35]];
  let sf=0, fl=1, last={};
  const draw=o=>{ const w=o.w, s=o.s, da=o.da, weT=w>0?.5*w:1.5*w, wind=(V,we)=>Math.pow((V-we)/V,2);
    // despegue
    const fT=Math.pow(1.1,da/1000)*SF[sf][1]*(1+.05*s)*wind(55,weT)*(fl?1:1.12), tod=480*fT, gr=260*fT;
    // aterrizaje (pendiente: cuesta abajo alarga)
    const fL=Math.pow(1.05,da/1000)*SF[sf][2]*(1-.05*s)*wind(60,weT)*(fl?1:1.35), ld=400*fL, lr=190*fL, ldr=ld/.7;
    // ascenso: régimen cae con la altitud de densidad; flaps de despegue restan un 10 %; el gradiente es sobre el suelo
    const roc=700*(1-.07*da/1000)*(fl?.9:1), tas=70*(1+.02*da/1000), gs=tas-w, grd=roc/(gs*101.27)*100, ang=Math.atan(grd/100)/R;
    const c1=tod*1.25<=RW.tora, c2=tod<=RW.tora&&tod*1.15<=RW.toda&&tod*1.3<=RW.asda, okT=c1||c2, okL=ldr<=RW.lda;
    const dim=(a,b,y,t,c)=>`<path d="M${X(a)} ${y}H${X(b)}M${X(a)} ${y-4}v8M${X(b)} ${y-4}v8" stroke="${c}" stroke-width="1.3"/><text x="${(X(a)+X(b))/2}" y="${y-4}" font-size="9.5" text-anchor="middle" fill="${c}">${t}</text>`;
    const rwy=(y,lab,dy)=>`<rect x="${X(0)}" y="${y-5}" width="${X(RW.tora)-X(0)}" height="10" fill="#3b4652"/><rect x="${X(RW.tora)}" y="${y-5}" width="${X(RW.asda)-X(RW.tora)}" height="10" fill="#6b5a2a"/>
      <path d="M${X(RW.tora)+3} ${y-3}l5 3l-5 3M${X(RW.tora)+10} ${y-3}l5 3l-5 3" stroke="#f6b73c" fill="none"/><rect x="${X(RW.tora)}" y="${y-9}" width="${X(RW.toda)-X(RW.tora)}" height="18" fill="none" stroke="#58c4f0" stroke-dasharray="3 3"/>
      <path d="M${X(0)} ${y}H${X(RW.tora)}" stroke="#dfe8f1" stroke-dasharray="6 6" stroke-width=".8"/><text x="${X(0)}" y="${y+(dy||20)}" font-size="9.5" fill="#9fb3c8">${lab}</text>`;
    const yT=96, h50=26, xLo=X(Math.min(gr,1000)), xT=X(Math.min(tod,1000));
    const toP=`<path d="M${X(0)} ${yT-1}H${xLo}" stroke="#ffc94d" stroke-width="3"/><path d="M${xLo} ${yT-1}Q${(xLo+xT)/2} ${yT-2} ${xT} ${yT-h50}" stroke="#ffc94d" stroke-width="2.4" fill="none"/>
      <path d="M${xT} ${yT-h50}l${Math.min(60,400-xT)} ${-Math.min(60,400-xT)*Math.tan(ang*R)*6}" stroke="#ffc94d" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${xT}" cy="${yT-h50}" r="3.5" fill="#ffc94d"/><text x="${xT>340?xT-7:xT+7}" y="${yT-h50+12}" font-size="9.5" text-anchor="${xT>340?"end":"start"}" fill="#ffc94d">50 ft</text>`;
    const yL=196, xTh=X(RW.dth), xTd=X(Math.min(RW.dth+ld-lr,1000)), xSt=X(Math.min(RW.dth+ld,1000));
    const ldP=`<path d="M${xTh} ${yL-h50}Q${(xTh+xTd)/2} ${yL-4} ${xTd} ${yL-1}" stroke="#58c4f0" stroke-width="2.4" fill="none"/><path d="M${xTd} ${yL-1}H${xSt}" stroke="#58c4f0" stroke-width="3"/><circle cx="${xTh}" cy="${yL-h50}" r="3.5" fill="#58c4f0"/>
      <path d="M${xTh} ${yL-12}v22" stroke="#dfe8f1" stroke-width="2"/><text x="${xTh}" y="${yL+20}" font-size="9.5" text-anchor="middle" fill="#dfe8f1">umbral</text>`;
    // perfil de ascenso a escala real (vertical ×5)
    const px0=40, py0=338, pxs=150/1000;   // 1 000 m horizontales = 150 px; la altura se dibuja ×3
    const prof=`<rect x="${px0-30}" y="246" width="372" height="102" fill="#0f1b29"/><text x="${px0-24}" y="262" font-size="10" fill="#9fb3c8">Ascenso tras los 50 ft (altura ×3)</text>
      <path d="M${px0} ${py0}H${px0+330}" stroke="#3a516b" stroke-width="2"/>${[0,500,1000,1500,2000].map(m=>`<path d="M${px0+m*pxs} ${py0}v4" stroke="#9fb3c8"/><text x="${px0+m*pxs}" y="${py0+13}" font-size="9" text-anchor="middle" fill="#9fb3c8">${f0(m)} m</text>`).join("")}
      <clipPath id="tdc"><rect x="${px0}" y="266" width="330" height="${py0-266}"/></clipPath>
      <g clip-path="url(#tdc)"><path d="M${px0} ${py0}l2000 ${-2000*.05*3}" stroke="#9fb3c8" stroke-width="1" stroke-dasharray="3 3"/><path d="M${px0} ${py0}l2000 ${-2000*grd/100*3}" stroke="#ffc94d" stroke-width="2.4"/></g>
      ${(()=>{ const ex=Math.min(330,(py0-270)/(grd/100*3)), e5=Math.min(330,(py0-270)/(.05*3)); return `<text x="${Math.min(px0+e5+4,360)}" y="${py0-e5*.05*3+10}" font-size="9" fill="#9fb3c8">5 %</text><text x="${Math.min(px0+ex,348)}" y="${Math.max(280,py0-ex*grd/100*3-6)}" font-size="10.5" font-weight="700" text-anchor="end" fill="#ffc94d">${f1(grd)} % · ${f1(ang)}°</text>`; })()}`;
    svg.innerHTML=`<rect width="400" height="352" fill="#12202f"/><text x="18" y="16" font-size="10.5" font-weight="700" fill="#ffc94d">DESPEGUE →</text>
      ${dim(0,RW.tora,32,"TORA "+RW.tora,"#dfe8f1")}${dim(0,RW.asda,48,"ASDA "+RW.asda,"#f6b73c")}${dim(0,RW.toda,64,"TODA "+RW.toda,"#58c4f0")}${rwy(yT,"carrera y despegue hasta 50 ft"+(s?` · pista ${s>0?"cuesta arriba":"cuesta abajo"} ${f1(Math.abs(s))} %`:""))}${toP}
      <text x="18" y="134" font-size="10.5" font-weight="700" fill="#58c4f0">ATERRIZAJE →</text>${dim(RW.dth,RW.dth+RW.lda,150,"LDA "+RW.lda,"#dfe8f1")}${dim(RW.dth,RW.dth+Math.min(ldr,900),166,"LDR = LD ÷ 0,7 · "+f0(ldr),okL?"#6ee7a0":"#ff8a80")}${rwy(yL,"desde 50 ft sobre el umbral hasta parar",32)}${ldP}${prof}`;
    u.out.innerHTML=`<b>Despegue</b> (${SF[sf][0]}, flaps ${fl?"10°":"0°"}): carrera <b>${f0(gr)} m</b> · hasta 50 ft <b>${f0(tod)} m</b> (factor ×${fT.toFixed(2).replace(".",",")}). TOD × 1,25 = ${f0(tod*1.25)} m ${c1?"≤":">"} TORA · o bien TOD ≤ TORA, × 1,15 = ${f0(tod*1.15)} ${tod*1.15<=RW.toda?"≤":">"} TODA y × 1,3 = ${f0(tod*1.3)} ${tod*1.3<=RW.asda?"≤":">"} ASDA → ${okT?'<span class="ok">cumple</span>':'<span class="bad">no cumple</span>'}.<br><b>Aterrizaje</b> (flaps ${fl?"30°":"0°"}): <b>${f0(ld)} m</b> desde 50 ft · requerida ÷ 0,7 = <b>${f0(ldr)} m</b> ${okL?'<span class="ok">≤ LDA</span>':'<span class="bad">> LDA: no cumple</span>'}.<br><b>Ascenso</b>: ${f0(roc)} ft/min a ${f0(tas)} kt TAS, ${f0(gs)} kt sobre el suelo → gradiente <b>${f1(grd)} %</b> (${f1(ang)}°). ${w>0?"El viento de cara <b>aumenta el ángulo</b> sobre el suelo, no el régimen.":w<0?"El viento de cola <b>aplana el ángulo</b> sobre el suelo.":""}${da?" La altitud de densidad alarga las carreras y reduce el régimen.":""}`; };
  btns(el,"data-sf",v=>{ sf=+v; draw(last); }); btns(el,"data-fl",v=>{ fl=+v; draw(last); });
  bind(el,o=>{ last=o; setO(el,"s",(o.s>0?"+":"")+f1(o.s)); setO(el,"w",(o.w>0?"+":"")+o.w); setO(el,"da",f0(o.da)); draw(o); });
}};

/* ---------- 033 · PET y PNR (PSR) animados ---------- */
V.pet={t:"PET y PNR (PSR): muévelos con el viento y la autonomía",cap:"O = velocidad sobre el suelo en la ida (TAS − viento de cara); H = en la vuelta (TAS + viento). PET = D × H ÷ (O + H). PNR: tiempo = autonomía × H ÷ (O + H) y distancia = autonomía × O × H ÷ (O + H). Autonomía segura = sin contar la reserva.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 300" role="img" aria-label="Ruta entre A y B con el PET y el PNR, y gráfica de la distancia al PNR según el viento"></svg>`,rng("d","Distancia A–B",300,1500,900,50," NM")+rng("v","TAS",120,480,300,10," kt")+rng("w","Viento en la ida (− cola · + cara)",-80,80,40,5," kt")+rng("e","Autonomía segura",2,10,4,.5," h")+`<button type="button" data-play aria-pressed="false">▶ Volar hasta el PNR y volver</button>`,this.cap), svg=u.q("svg");
  let st=null, anim=null, raf=0;
  const X=(x,D)=>30+cl(x/D,0,1.08)*320, hm=t=>{ const h=Math.floor(t), m=Math.round((t-h)*60); return (m===60?h+1:h)+" h "+String(m===60?0:m).padStart(2,"0")+" min"; };
  const draw=()=>{ const o=st, D=o.d, O=o.v-o.w, H=o.v+o.w, E=o.e, pet=D*H/(O+H), tpet=pet/O, tp=E*H/(O+H), pnr=tp*O, p0=E*o.v/2;
    let px=null, fuel=1, back=false;
    if(anim){ const k=cl((performance.now()-anim)/7000,0,1), T=k*E; back=T>tp; px=back?pnr-(T-tp)*H:T*O; fuel=1-k; if(k>=1){ anim=null; u.q("[data-play]").setAttribute("aria-pressed","false"); } }
    const dmin=E*(o.v*o.v-6400)/(2*o.v), XC=w=>40+(w+80)/160*320, YC=d=>280-(d-dmin)/Math.max(1,p0-dmin)*80;   // gráfica: viento −80…+80 kt; eje vertical ampliado entre el PNR con 80 kt y el de calma
    const curve=Array.from({length:33},(_,i)=>{ const ww=-80+i*5, dd=E*(o.v*o.v-ww*ww)/(2*o.v); return `${i?"L":"M"}${XC(ww).toFixed(1)} ${YC(dd).toFixed(1)}`; }).join("");
    const ymax=YC(p0);
    svg.innerHTML=`<rect width="400" height="300" fill="#12202f"/>
      <path d="M30 70H350" stroke="#dfe8f1" stroke-width="3"/><circle cx="30" cy="70" r="6" fill="#dfe8f1"/><circle cx="350" cy="70" r="6" fill="#dfe8f1"/><text x="30" y="94" font-size="12" text-anchor="middle">A</text><text x="350" y="94" font-size="12" text-anchor="middle">B</text>
      <path d="M190 70V36" stroke="#5d6977" stroke-dasharray="3 3"/><text x="190" y="30" font-size="9.5" text-anchor="middle" fill="#9fb3c8">mitad</text>
      <path d="M${X(pet,D)} 70V46" stroke="#6ee7a0" stroke-width="2"/><circle cx="${X(pet,D)}" cy="70" r="5" fill="#6ee7a0"/><text x="${X(pet,D)}" y="18" font-size="11" font-weight="700" text-anchor="middle" fill="#6ee7a0">PET</text>
      <path d="M${X(pnr,D)} 70V100" stroke="#f6b73c" stroke-width="2"/><circle cx="${X(pnr,D)}" cy="70" r="5" fill="#f6b73c"/><text x="${X(pnr,D)}" y="114" font-size="11" font-weight="700" text-anchor="middle" fill="#f6b73c">PNR${pnr>D?" (más allá de B)":""}</text>
      <path d="M${X(p0,D)} 66v16" stroke="#f6b73c" stroke-dasharray="2 2" opacity=".7"/><text x="${X(p0,D)+4}" y="88" font-size="9" fill="#f6b73c" opacity=".85">en calma</text>
      <path d="M${o.w>=0?320:280} 128H${o.w>=0?280:320}m0 0l${o.w>=0?7:-7} -4m${o.w>=0?-7:7} 4l${o.w>=0?7:-7} 4" stroke="#9fb3c8" stroke-width="1.6" fill="none" opacity="${o.w?1:.2}"/><text x="330" y="132" font-size="10" fill="#9fb3c8">${o.w?"viento":"calma"}</text>
      ${px!=null?`<g transform="translate(${X(px,D)} 70) scale(${back?-1:1} 1)"><path d="M10 0L-6 -3L-9 -9H-11L-9 0L-11 9H-9L-6 3Z" fill="#ffc94d"/></g>`:""}
      <rect x="30" y="122" width="120" height="8" fill="#1a2b3f"/><rect x="30" y="122" width="${120*fuel}" height="8" fill="${fuel>.15?"#6ee7a0":"#ff3b30"}"/><text x="30" y="144" font-size="9.5" fill="#9fb3c8">combustible utilizable</text>
      <rect x="30" y="160" width="350" height="136" fill="#0f1b29"/><text x="40" y="176" font-size="10" fill="#9fb3c8">Distancia al PNR según el viento (misma TAS y autonomía)</text>
      <path d="M${XC(0)} 182V284" stroke="#3a516b" stroke-dasharray="3 3"/><path d="M40 284H360" stroke="#3a516b"/><text x="360" y="276" font-size="9" text-anchor="end" fill="#9fb3c8">${f0(dmin)} NM</text><text x="44" y="${YC(p0)+14}" font-size="9" fill="#9fb3c8">${f0(p0)} NM</text>
      ${[-80,-40,0,40,80].map(ww=>`<text x="${XC(ww)}" y="${296}" font-size="9" text-anchor="middle" fill="#9fb3c8">${ww>0?"+":""}${ww}</text>`).join("")}
      <path d="${curve}" stroke="#f6b73c" stroke-width="2" fill="none"/><circle cx="${XC(o.w)}" cy="${YC(pnr)}" r="5" fill="#f6b73c"/><text x="${XC(0)}" y="${ymax-6}" font-size="9.5" text-anchor="middle" fill="#f6b73c">máximo sin viento</text>`;
    u.out.innerHTML=`O = <b>${O} kt</b> · H = <b>${H} kt</b><br><b class="ok">PET</b>: a <b>${f0(pet)} NM</b> de A (${hm(tpet)}). ${o.w>0?"Con viento de cara en la ida queda <b>pasada la mitad</b>: se desplaza hacia el viento.":o.w<0?"Con viento de cola en la ida queda <b>antes de la mitad</b>.":"Sin viento, justo en la mitad."}<br><b style="color:#f6b73c">PNR</b>: a <b>${f0(pnr)} NM</b> de A (${hm(tp)} de ida y ${hm(E-tp)} de vuelta). ${o.w?`Distancia al PNR = autonomía × (TAS² − viento²) ÷ (2 × TAS): con cualquier viento, de cara o de cola, es <b>menor</b> que en calma (${f0(p0)} NM), porque lo que ganas en un tramo lo pierdes con creces en el otro.`:"Sin viento es el máximo posible: cualquier viento lo acercará a A."}`;
    if(anim){ cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{ if(el.isConnected) draw(); }); } };
  u.q("[data-play]").addEventListener("click",e=>{ anim=performance.now(); e.currentTarget.setAttribute("aria-pressed","true"); draw(); });
  bind(el,o=>{ st=o; ["d","v","e"].forEach(k=>setO(el,k,String(o[k]).replace(".",","))); setO(el,"w",(o.w>0?"+":"")+o.w); draw(); });
}};

/* ---------- 040 · Ilusiones visuales en la aproximación ---------- */
V.illus={t:"Ilusiones de aproximación: lo que ves, lo que crees y la senda que acabas volando",cap:"Modelo simplificado: el piloto intenta que la pista se vea con la forma de siempre (30 m de ancho, plana, senda de 3°). El «agujero negro» sigue el experimento de Kraft: sin referencias del terreno se mantiene constante el ángulo con que se ven las luces de la pista, y la trayectoria resultante es un arco que queda muy por debajo de la senda. Pista de 2 000 m. El PAPI dice siempre la verdad.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 352" role="img" aria-label="Vista del piloto y perfil lateral de la aproximación con la senda real y la percibida"></svg>`,
    `<button type="button" data-ill="n" aria-pressed="true">Normal</button><button type="button" data-ill="w" aria-pressed="false">Pista ancha</button><button type="button" data-ill="s" aria-pressed="false">Pista estrecha</button><button type="button" data-ill="u" aria-pressed="false">Cuesta arriba</button><button type="button" data-ill="d" aria-pressed="false">Cuesta abajo</button><button type="button" data-ill="b" aria-pressed="false">Agujero negro (noche)</button>`
    +rng("W","Anchura de la pista",15,60,30,1," m")+rng("sl","Pendiente de la pista",-3,3,0,.5," %")+rng("x","Distancia a la pista",.5,5,3,.1," NM"),this.cap), svg=u.q("svg");
  const L=2000, G=3*R, NM=1852, hole={on:false};
  const set=(k,v)=>{ const i=el.querySelector(`[data-k="${k}"]`); i.value=v; };
  const flown=(dm,W,sl)=>{ if(hole.on){ const D=5*NM, h0=D*Math.tan(G), k=(D*(D+L)+h0*h0)/(2*h0), x=-dm; return k-Math.sqrt(Math.max(0,k*k-x*(x-L))); }
    const g=Math.asin(cl(Math.sin(G)*W/30,-1,1))-Math.atan(sl/100); return dm*Math.tan(Math.max(.3*R,g)); };
  const gFlown=(W,sl)=>Math.max(.3*R,Math.asin(cl(Math.sin(G)*W/30,-1,1))-Math.atan(sl/100))/R;
  const draw=o=>{ const W=o.W, sl=o.sl, dm=o.x*NM, h=dm*Math.tan(G), night=hole.on;
    // vista del piloto desde la senda correcta de 3°
    const f=dm*1.15, cx=200, cy=104, aim=300, p=Math.atan2(h,dm+aim), cp=Math.cos(p), sp=Math.sin(p);
    const P=(x,z,y0)=>{ const yy=(y0==null?Math.max(0,x)*sl/100:y0), dx=x+dm, dy=yy-h, dep=dx*cp-dy*sp, up=dx*sp+dy*cp; return [cx+f*z/dep, cy-f*up/dep]; };
    const hz=cy-f*Math.tan(p), poly=(pts)=>pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join("")+"Z";
    const rw=poly([P(0,-W/2),P(L,-W/2),P(L,W/2),P(0,W/2)]), gh=poly([P(0,-15,0),P(L,-15,0),P(L,15,0),P(0,15,0)]);
    const cline=Array.from({length:20},(_,i)=>{ const a=P(60+i*96,0), b=P(60+i*96+40,0); return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }).join("");
    const thb=Array.from({length:8},(_,i)=>{ const z=-W/2+W*(i+.5)/8, a=P(6,z), b=P(36,z); return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }).join("");
    const th=Math.atan2(h+1.5,dm+aim)/R, S=[3.5,3.17,2.83,2.5], papi=S.map((sv,i)=>{ const q=P(aim,-W/2-15-i*9,0); return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.6" fill="${th>sv?"#fffdf2":"#ff3b30"}"/>`; }).join("");
    const lights=night?Array.from({length:22},(_,i)=>{ const x=i*L/21, a=P(x,-W/2), b=P(x,W/2); return `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="1.5" fill="#ffe9b0"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="1.5" fill="#ffe9b0"/>`; }).join("")
      +Array.from({length:9},(_,i)=>{ const q=P(0,-W/2+W*i/8); return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1.6" fill="#6ee7a0"/>`; }).join(""):"";
    const town=night?Array.from({length:40},(_,i)=>{ const q=P(-dm*.15+((i*733)%2400)+400,((i*397)%1600)-800+(i%2?900:-900),0); return q[1]>hz&&q[1]<185?`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1" fill="#ffcf8a" opacity=".7"/>`:""; }).join(""):"";
    const view=`<defs><clipPath id="ilc"><rect x="0" y="0" width="400" height="182"/></clipPath></defs><g clip-path="url(#ilc)">
      <rect width="400" height="${Math.max(0,hz)}" fill="${night?"#060b16":"#7fb2e6"}"/><rect y="${hz}" width="400" height="${182-hz}" fill="${night?"#05080d":"#6f8a4e"}"/>
      <path d="${rw}" fill="${night?"#080b10":"#3f464f"}" stroke="${night?"none":"#cfd6dd"}" stroke-width=".8"/>${night?"":`<path d="${cline}${thb}" stroke="#f2f2ee" stroke-width="1.4"/>`}
      ${night?"":`<path d="${gh}" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="4 3" opacity=".95"/>`}${lights}${town}${papi}</g>
      <rect x="6" y="${night?156:142}" width="236" height="${night?20:34}" rx="4" fill="#12202f" opacity=".8"/><text x="12" y="${night?170:156}" font-size="10" fill="#dfe8f1">Vista con zoom desde la senda correcta de 3°</text>${night?"":`<text x="12" y="170" font-size="9.5" fill="#ffffff">- - - imagen habitual (30 m, plana)</text>`}`;
    // perfil lateral
    const X=nm=>335-nm*58, Y=ft=>336-ft*.085, ft=m=>m/.3048;
    const pts=Array.from({length:51},(_,i)=>{ const nm=5-i*.1, hh=flown(nm*NM,W,sl); return `${i?"L":"M"}${X(nm).toFixed(1)} ${Y(ft(hh)).toFixed(1)}`; }).join("");
    const ter=nm=>430*Math.max(0,1-Math.pow((nm-2.6)/.95,2));   // colina oscura antes de la pista
    const hill=night?`<path d="M${X(3.6)} ${Y(0)}${Array.from({length:41},(_,i)=>{ const nm=3.6-i*.05; return `L${X(nm).toFixed(1)} ${Y(ter(nm)).toFixed(1)}`; }).join("")}Z" fill="#2b3a2a"/>`:"";
    const hf=flown(dm,W,sl), hT=h, dFt=ft(hf-hT), plane=(x,y,c)=>`<path d="M${x+7} ${y}l-10 -3v-4h-2v4l-4 3l4 3v4h2v-4z" fill="${c}"/>`;
    const minClr=night?Math.min(...Array.from({length:41},(_,i)=>{ const nm=3.6-i*.05; return ft(flown(nm*NM,W,sl))-ter(nm); })):null;
    const prof=`<rect x="0" y="190" width="400" height="162" fill="#0f1b29"/><text x="390" y="205" font-size="10" text-anchor="end" fill="#9fb3c8">Perfil lateral (altura exagerada)</text>
      <path d="M0 ${Y(0)}H400" stroke="#3a516b" stroke-width="2"/><rect x="${X(0)}" y="${Y(0)-2}" width="${2000/NM*58}" height="4" fill="#9fb3c8"/>${hill}
      ${[0,1,2,3,4,5].map(n=>`<text x="${X(n)}" y="${Y(0)+12}" font-size="9" text-anchor="middle" fill="#9fb3c8">${n} NM</text>`).join("")}
      <path d="M${X(5)} ${Y(ft(5*NM*Math.tan(G)))}L${X(0)} ${Y(0)}" stroke="#6ee7a0" stroke-width="2"/><path d="M12 ${Y(0)-34}h18" stroke="#6ee7a0" stroke-width="2"/><text x="34" y="${Y(0)-31}" font-size="9.5" fill="#6ee7a0">senda real de 3°</text><path d="M12 ${Y(0)-20}h18" stroke="#ff8a80" stroke-width="2" stroke-dasharray="5 3"/><text x="34" y="${Y(0)-17}" font-size="9.5" fill="#ff8a80">senda que acabas volando</text>
      <clipPath id="ilp"><rect x="0" y="212" width="400" height="140"/></clipPath><path d="${pts}" stroke="#ff8a80" stroke-width="2.2" stroke-dasharray="6 4" fill="none" clip-path="url(#ilp)"/>
      ${plane(X(o.x),Y(ft(hT)),"#6ee7a0")}${plane(X(o.x),Y(ft(hf)),"#ff8a80")}<path d="M${X(o.x)} ${Y(ft(hT))}V${Y(ft(hf))}" stroke="#dfe8f1" stroke-dasharray="2 2"/>`;
    svg.innerHTML=`<rect width="400" height="352" fill="#12202f"/>${view}${prof}`;
    const g2=gFlown(W,sl), pr=Math.round(dFt);
    let msg;
    if(night) msg=`<b>Agujero negro</b>: de noche, sin luces en el terreno, solo ves la pista. Si mantienes la forma de las luces, vuelas un <b>arco por debajo de la senda</b>: a ${f1(o.x)} NM vas <b class="bad">${f0(Math.abs(pr))} ft bajo</b> y el margen mínimo con el terreno se queda en <b class="${minClr<200?"bad":""}">${f0(Math.max(0,minClr))} ft</b>. Solución: altímetro, senda ILS/PAPI y altitudes mínimas por distancia.`;
    else if(Math.abs(g2-3)<.1) msg=`Pista de 30 m y plana: la imagen coincide con la habitual y vuelas la <b class="ok">senda correcta de 3°</b>. El PAPI muestra <b>2 blancas y 2 rojas</b>.`;
    else{ const hi=g2>3; msg=`${W>30?"La pista <b>ancha</b> parece más cerca y más baja":W<30?"La pista <b>estrecha</b> parece más lejos y más alta":""}${W!==30&&sl?"; además, ":""}${sl>0?"la pendiente <b>ascendente</b> la hace parecer más empinada: crees ir <b>alto</b>":sl<0?"la pendiente <b>descendente</b> la aplana: crees ir <b>bajo</b>":""}. Para ver la imagen de siempre acabas volando una senda de <b>${f1(g2)}°</b>: a ${f1(o.x)} NM vas <b class="bad">${f0(Math.abs(pr))} ft ${hi?"alto":"bajo"}</b>. ${hi?"Riesgo: aproximación alta, recoges alto y aterrizas largo.":"Riesgo: aproximación baja, recoges tarde o tocas antes del umbral."} El <b>PAPI</b> te lo diría: desde tu posición verías ${hi?"más blancas":"más rojas"}.`; }
    u.out.innerHTML=msg.charAt(0).toUpperCase()+msg.slice(1); };
  let last=null;
  btns(el,"data-ill",v=>{ hole.on=v==="b"; const pre={n:[30,0],w:[45,0],s:[18,0],u:[30,2],d:[30,-2],b:[45,0]}[v]; set("W",pre[0]); set("sl",pre[1]); el.querySelector('[data-k="W"]').dispatchEvent(new Event("input",{bubbles:true})); });
  bind(el,o=>{ last=o; setO(el,"W",o.W); setO(el,"sl",(o.sl>0?"+":"")+f1(o.sl)); setO(el,"x",f1(o.x)); draw(o); });
}};

/* ---------- 040 · Tiempo útil de conciencia (TUC) ---------- */
V.tuc={t:"Hipoxia: tiempo útil de conciencia (TUC) según la altitud de cabina",cap:"Valores orientativos de la tabla de estos apuntes (sentado en reposo · con actividad moderada · tras descompresión rápida). El TUC es el tiempo para darte cuenta y actuar, no hasta perder el conocimiento; el EPT es aún más corto. Escala de tiempo logarítmica.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 290" role="img" aria-label="Gráfica del tiempo útil de conciencia frente a la altitud de cabina"></svg>`,
    rng("a","Altitud de cabina",18000,40000,30000,500," ft")+`<button type="button" data-tu="0" aria-pressed="false">Sentado en reposo</button><button type="button" data-tu="1" aria-pressed="true">Con actividad moderada</button><button type="button" data-tu="2" aria-pressed="false">Tras descompresión rápida</button>`,this.cap), svg=u.q("svg");
  const T=[[18000,[2400,1800,1350]],[20000,[600,300,180]],[25000,[300,180,120]],[30000,[90,45,30]],[35000,[45,30,20]],[40000,[25,18,12]]];
  const N=["sentado en reposo","con actividad moderada","tras descompresión rápida"], C=["#58c4f0","#ffc94d","#ff8a80"];
  const tuc=(a,k)=>{ let i=0; while(i<T.length-2&&a>T[i+1][0]) i++; const A=T[i], B=T[i+1], f=cl((a-A[0])/(B[0]-A[0]),0,1); return Math.exp(lerp(Math.log(A[1][k]),Math.log(B[1][k]),f)); };
  const X=a=>48+(a-18000)/22000*330, Y=s=>246-(Math.log10(s)-1)/(Math.log10(3600)-1)*214;
  const fmt=s=>s>=90?(s>=600?f0(s/60)+" min":f1(s/60)+" min"):f0(s)+" s";
  let k=1, last=null;
  const draw=o=>{ const a=o.a, v=tuc(a,k);
    const curves=[0,1,2].map(j=>`<path d="${Array.from({length:45},(_,i)=>{ const aa=18000+i*500; return `${i?"L":"M"}${X(aa).toFixed(1)} ${Y(tuc(aa,j)).toFixed(1)}`; }).join("")}" stroke="${C[j]}" stroke-width="${j===k?3:1.4}" fill="none" opacity="${j===k?1:.55}"/>`).join("");
    const grid=[10,30,60,300,600,1800,3600].map(s=>`<path d="M48 ${Y(s)}H378" stroke="#22364c"/><text x="44" y="${Y(s)+3}" font-size="9" text-anchor="end" fill="#9fb3c8">${s<60?s+" s":s/60+" min"}</text>`).join("")
      +[20000,25000,30000,35000,40000].map(x=>`<path d="M${X(x)} 32V246" stroke="#22364c"/><text x="${X(x)}" y="260" font-size="9" text-anchor="middle" fill="#9fb3c8">${f0(x/1000)}k</text>`).join("");
    svg.innerHTML=`<rect width="400" height="290" fill="#12202f"/>${grid}<text x="213" y="274" font-size="10" text-anchor="middle" fill="#9fb3c8">altitud de cabina (ft)</text>
      ${[0,1,2].map(j=>`<rect x="${60+j*112}" y="8" width="10" height="10" fill="${C[j]}"/><text x="${74+j*112}" y="17" font-size="9" fill="#9fb3c8">${["reposo","actividad","descompresión"][j]}</text>`).join("")}
      ${curves}<path d="M${X(a)} 32V246" stroke="#dfe8f1" stroke-dasharray="3 3"/><circle cx="${X(a)}" cy="${Y(v)}" r="6" fill="${C[k]}" stroke="#12202f" stroke-width="2"/>
      <text x="${cl(X(a),70,330)}" y="${Math.max(44,Y(v)-12)}" font-size="12" font-weight="700" text-anchor="middle" fill="${C[k]}">${fmt(v)}</text>
`;
    u.out.innerHTML=`A <b>${f0(a)} ft</b> de cabina, ${N[k]}: TUC ≈ <b>${fmt(v)}</b>${a>=25000?". Tu primera acción: <b>mascarilla de oxígeno al 100 %</b> y después descenso de emergencia; no hay tiempo para diagnosticar":". Ponte el oxígeno antes de que la euforia te quite el juicio"}. La actividad, el tabaco, el cansancio y una descompresión rápida lo <b>acortan</b>.`; };
  btns(el,"data-tu",v=>{ k=+v; if(last) draw(last); });
  bind(el,o=>{ last=o; setO(el,"a",f0(o.a)); draw(o); });
}};


/* ---------- 090 · Alcance VHF por línea de vista ---------- */
V.vhf={t:"Alcance VHF: línea de vista, curvatura de la Tierra y terreno",cap:"Fórmula de examen: d (NM) = 1,23 × (√H1 + √H2), con H en ft. Ya incluye la refracción normal (radio terrestre efectivo de 4/3). La curvatura del dibujo está muy exagerada en vertical para que se vea. La sierra se sitúa a mitad de camino.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 230" role="img" aria-label="Perfil entre la antena de tierra y el avión con el rayo de línea de vista"></svg>`,
    rng("h1","Altitud del avión (H1)",500,40000,10000,500," ft")+rng("h2","Altura de la antena de tierra (H2)",0,2500,100,25," ft")+rng("d","Distancia a la estación",10,300,120,5," NM")+rng("m","Sierra a mitad de camino",0,12000,0,250," ft"),this.cap), svg=u.q("svg");
  const RE=4587;   // radio efectivo en NM (4/3 del real) → 1,23 √h
  bind(el,o=>{ setO(el,"h1",f0(o.h1)); setO(el,"h2",f0(o.h2)); setO(el,"d",o.d); setO(el,"m",f0(o.m));
    const dmax=1.23*(Math.sqrt(o.h1)+Math.sqrt(o.h2)), D=o.d, bulge=x=>x*(D-x)/(2*RE)*6076, los=x=>lerp(o.h2,o.h1,x/D);
    let minC=1e9, xm=0; for(let i=1;i<100;i++){ const x=D*i/100, ter=Math.max(0,o.m*(1-Math.pow((x-D/2)/(D*.12),2))), c=los(x)-bulge(x)-ter; if(c<minC){ minC=c; xm=x; } }
    const ok=D<=dmax&&minC>=0, curvBlock=D>dmax, terBlock=!curvBlock&&minC<0;
    const top=Math.max(o.h1,o.m+bulge(D/2),2000)*1.12, X=x=>30+x/D*340, Y=h=>196-h/top*170;
    const ground=Array.from({length:61},(_,i)=>{ const x=D*i/60, ter=Math.max(0,o.m*(1-Math.pow((x-D/2)/(D*.12),2))); return `${i?"L":"M"}${X(x).toFixed(1)} ${Y(bulge(x)+ter).toFixed(1)}`; }).join("");
    const curve=Array.from({length:61},(_,i)=>{ const x=D*i/60; return `${i?"L":"M"}${X(x).toFixed(1)} ${Y(bulge(x)).toFixed(1)}`; }).join("");
    // en el dibujo la Tierra "sube" en medio (se representa la curvatura como un abombamiento) y el rayo es recto
    const col=ok?"#6ee7a0":"#ff8a80";
    svg.innerHTML=`<rect width="400" height="230" fill="#12202f"/>
      <path d="${ground}L${X(D)} 210L${X(0)} 210Z" fill="#2b3b2f" stroke="#55705a"/><path d="${curve}" stroke="#58c4f0" stroke-width="1" stroke-dasharray="3 3" fill="none" opacity=".6"/>
      <path d="M${X(0)} ${Y(0)}V${Y(o.h2)}" stroke="#dfe8f1" stroke-width="2.5"/><path d="M${X(0)-6} ${Y(o.h2)}l6 -8l6 8" stroke="#dfe8f1" fill="none"/><text x="${X(0)+4}" y="${Y(o.h2)-10}" font-size="9.5" fill="#9fb3c8">antena ${f0(o.h2)} ft</text>
      <path d="M${X(0)} ${Y(o.h2)}L${X(D)} ${Y(o.h1)}" stroke="${col}" stroke-width="2" ${ok?"":`stroke-dasharray="6 4"`}/>
      ${terBlock?`<circle cx="${X(xm)}" cy="${Y(los(xm))}" r="6" fill="none" stroke="#ff3b30" stroke-width="2"/>`:""}
      <g transform="translate(${X(D)} ${Y(o.h1)})"><path d="M-12 0h18l6 2-6 2h-18zM-10 0l-4-7h4l5 7z" fill="#ffc94d"/></g><text x="${X(D)-4}" y="${Y(o.h1)-10}" font-size="9.5" text-anchor="end" fill="#ffc94d">avión ${f0(o.h1)} ft</text>
      ${dmax<D*1.3?`<path d="M${X(Math.min(dmax,D))} 200v12" stroke="#ffc94d" stroke-width="2"/><text x="${Math.min(X(Math.min(dmax,D)),370)}" y="224" font-size="9.5" text-anchor="${X(Math.min(dmax,D))>330?"end":"middle"}" fill="#ffc94d">alcance ${f0(dmax)} NM</text>`:""}
      <text x="12" y="20" font-size="10" fill="#9fb3c8">√${f0(o.h1)} = ${f1(Math.sqrt(o.h1))} · √${f0(o.h2)} = ${f1(Math.sqrt(o.h2))}</text>`;
    u.out.innerHTML=`d = 1,23 × (√${f0(o.h1)} + √${f0(o.h2)}) = 1,23 × (${f1(Math.sqrt(o.h1))} + ${f1(Math.sqrt(o.h2))}) = <b>${f0(dmax)} NM</b>. `+
      (ok?`A ${o.d} NM <span class="ok">hay línea de vista</span>: comunicas.`:curvBlock?`A ${o.d} NM estás <span class="bad">por debajo del horizonte radio</span>: la curvatura de la Tierra corta la señal. Sube o acércate.`:`Dentro del alcance teórico, pero <span class="bad">la sierra corta el rayo</span>: el terreno manda sobre la fórmula.`)+
      `<br>Para duplicar el alcance hace falta <b>cuadruplicar</b> la altura (o la potencia), porque cuenta la <b>raíz</b>.`; });
}};

/* ---------- 090 · Señales luminosas de la torre ---------- */
V.lgun={t:"Pistola de señales luminosas de la torre: qué te ordenan",cap:"Señales de la torre a aeronaves (Anexo 2 de OACI y SERA, apéndice 1). Acuse de recibo: en vuelo, de día alabeando (salvo en base y final) y de noche con dos destellos de los faros o de las luces de navegación; en tierra, de día moviendo alerones o timón y de noche con dos destellos de los faros.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 200" role="img" aria-label="Torre emitiendo la señal luminosa elegida hacia el avión"></svg>`,
    `<button type="button" data-gw="air" aria-pressed="true">En vuelo</button><button type="button" data-gw="gnd" aria-pressed="false">En tierra</button>`
    +`<button type="button" data-sg="G" aria-pressed="true">Verde fija</button><button type="button" data-sg="g" aria-pressed="false">Destellos verdes</button><button type="button" data-sg="R" aria-pressed="false">Roja fija</button><button type="button" data-sg="r" aria-pressed="false">Destellos rojos</button><button type="button" data-sg="w" aria-pressed="false">Destellos blancos</button><button type="button" data-sg="W" aria-pressed="false">Blanca fija</button><button type="button" data-sg="p" aria-pressed="false">Bengala roja</button>`,this.cap), svg=u.q("svg");
  const M={air:{G:"Autorizado a <b>aterrizar</b>.",g:"<b>Regrese para aterrizar</b>: se le dará la autorización para aterrizar y rodar a su debido tiempo.",R:"<b>Ceda el paso</b> a otras aeronaves y <b>siga en el circuito</b>.",r:"<b>Aeródromo peligroso: no aterrice.</b>",w:"<b>Aterrice en este aeródromo y diríjase a la plataforma</b>; la autorización para aterrizar y rodar se dará a su debido tiempo.",W:"La blanca fija <b>no tiene significado</b> en la tabla de señales de la torre. Trampa típica: solo existen <b>destellos</b> blancos.",p:"<b>A pesar de cualquier instrucción anterior, no aterrice por ahora.</b>"},
           gnd:{G:"Autorizado a <b>despegar</b>.",g:"Autorizado a <b>rodar</b>.",R:"<b>Pare.</b>",r:"<b>Apártese del área de aterrizaje</b> en uso.",w:"<b>Regrese al punto de partida</b> en el aeródromo.",W:"La blanca fija <b>no tiene significado</b> en la tabla de señales de la torre.",p:"La bengala roja es una señal para aeronaves <b>en vuelo</b>: no hay significado en tierra."}};
  const C={G:"#3dff7a",g:"#3dff7a",R:"#ff3b30",r:"#ff3b30",w:"#ffffff",W:"#ffffff",p:"#ff5a3c"};
  let gw="air", sg="G", raf=0;
  const draw=()=>{ const t=performance.now()/1000, flash="grw".includes(sg), on=sg==="p"?true:!flash||(t%1)<.5, c=C[sg];
    const air=gw==="air", ax=air?300:300, ay=air?60:166;
    const beam=on&&!(sg==="p")?`<path d="M96 54L${ax-14} ${ay-10}L${ax-14} ${ay+10}Z" fill="${c}" opacity=".22"/><circle cx="96" cy="54" r="7" fill="${c}"/><circle cx="96" cy="54" r="16" fill="${c}" opacity=".25"/>`:`<circle cx="96" cy="54" r="7" fill="#3a516b"/>`;
    const pyro=sg==="p"?(()=>{ const k=(t%2.2)/2.2, x=96+k*120, y=54-Math.sin(k*Math.PI)*46; return `<path d="M96 54Q${96+60} ${54-92} ${x} ${y}" stroke="#ff9a7a" stroke-width="1.5" stroke-dasharray="2 3" fill="none"/><circle cx="${x}" cy="${y}" r="5" fill="${c}"/><circle cx="${x}" cy="${y}" r="12" fill="${c}" opacity=".3"/>`; })():"";
    svg.innerHTML=`<rect width="400" height="200" fill="#0c1726"/><path d="M0 180H400" stroke="#3a516b" stroke-width="2"/><rect x="0" y="180" width="400" height="20" fill="#16283b"/>
      <path d="M78 180L84 66H108L114 180Z" fill="#3a516b"/><path d="M74 66L70 40H122L118 66Z" fill="#58c4f0" opacity=".35" stroke="#9fb3c8"/><path d="M68 40H124" stroke="#9fb3c8" stroke-width="2"/><text x="96" y="196" font-size="9.5" text-anchor="middle" fill="#9fb3c8">torre</text>
      ${beam}${pyro}
      <g transform="translate(${ax} ${ay})"><path d="M-18 0h28l8 3-8 3h-28zM-16 0l-6-10h6l8 10zM-4 3l-8 10h6l10-10z" fill="#ffc94d"/></g>
      <text x="${ax}" y="${air?30:150}" font-size="10" text-anchor="middle" fill="#9fb3c8">${air?"avión en vuelo":"avión en tierra"}</text>`;
    u.out.innerHTML=`<b style="color:${c==="#ffffff"?"#dfe8f1":c}">${{G:"Verde fija",g:"Destellos verdes",R:"Roja fija",r:"Destellos rojos",w:"Destellos blancos",W:"Blanca fija",p:"Bengala roja"}[sg]}</b> · ${air?"en vuelo":"en tierra"}: ${M[gw][sg]}`;
    cancelAnimationFrame(raf); if(el.isConnected&&("grwp".includes(sg))) raf=requestAnimationFrame(()=>{ const r=svg.getBoundingClientRect(); if(r.bottom>0&&r.top<innerHeight&&!document.hidden) draw(); else setTimeout(draw,400); }); };
  btns(el,"data-gw",v=>{ gw=v; draw(); }); btns(el,"data-sg",v=>{ sg=v; draw(); }); draw();
}};

/* ---------- 081 · Capa límite: transición, desprendimiento, generadores de vórtices y slat ---------- */
V.blayer={t:"Capa límite: laminar, turbulenta y desprendida; qué cambian los generadores de vórtices y el slat",cap:"Modelo cualitativo de un perfil con pérdida desde el borde de salida. La capa laminar roza menos pero aguanta poco el gradiente de presión adverso; la turbulenta tiene más energía cerca de la pared y tarda más en desprenderse. Los generadores de vórtices la energizan; el slat abre una ranura que sopla aire rápido sobre el extradós.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 300" role="img" aria-label="Perfil con la capa límite y gráfica de coeficiente de sustentación frente al ángulo de ataque"></svg>`,
    rng("a","Ángulo de ataque",0,26,6,.5,"°")+`<button type="button" data-vg aria-pressed="false">Generadores de vórtices</button><button type="button" data-sl aria-pressed="false">Slat extendido</button>`,this.cap), svg=u.q("svg");
  let vg=false, sl=false, A=6;
  const yt=x=>.6*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x*x*x-.1015*x*x*x*x), yc=x=>.04*(x<.4?(2*.4*x-x*x)/.16:((1-2*.4)+2*.4*x-x*x)/.36);
  const C=240, ox=70, oy=120, P=(x,up)=>[ox+x*C, oy-(yc(x)+(up?1:-1)*yt(x))*C];
  const model=()=>{ const as=15+(vg?2.5:0)+(sl?7:0), a0=9+(vg?3:0)+(sl?6:0), clmax=1.45+(vg?.1:0)+(sl?.45:0);
    const xt=cl(.42-.02*A,.04,.42), xs=A<=a0?1:cl(1-(A-a0)/(as-a0)*.62,.15,1), stall=A>as;
    const CL=a=>a<=as?Math.min(clmax,.2+.1*a*(clmax/(.2+.1*as))):Math.max(.55,clmax-(a-as)*.09);
    return {as,a0,clmax,xt,xs:stall?Math.min(xs,.3):xs,stall,CL}; };
  const draw=()=>{ const m=model(), N=60;
    const up=Array.from({length:N+1},(_,i)=>P(i/N,true)), lo=Array.from({length:N+1},(_,i)=>P(i/N,false));
    const foil=`M${up.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")}L${lo.slice().reverse().map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")}Z`;
    // capa límite sobre el extradós: laminar fina, turbulenta más gruesa, desprendida tras xs
    const nrm=x=>{ const a=P(Math.max(0,x-.01),true), b=P(Math.min(1,x+.01),true), dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy); return [dy/l,-dx/l]; };
    const th=x=>x<m.xt?1.5+x*4:3+(x-m.xt)*(18+(vg?-4:0));
    const layer=(x0,x1,col,o)=>{ if(x1<=x0) return ""; const n=24, a=[], b=[]; for(let i=0;i<=n;i++){ const x=lerp(x0,x1,i/n), p=P(x,true), q=nrm(x), t=th(x); a.push(p); b.push([p[0]+q[0]*t,p[1]+q[1]*t]); }
      return `<path d="M${a.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")}L${b.reverse().map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")}Z" fill="${col}" opacity="${o}"/>`; };
    const sep=m.xs<1?(()=>{ const p=P(m.xs,true), e=P(1,true); const r=8+ (1-m.xs)*40; let s=`<path d="M${p[0]} ${p[1]}Q${(p[0]+e[0])/2} ${p[1]-r*1.6} ${e[0]+30} ${e[1]-r*.6}" stroke="#ff8a80" stroke-width="1.6" fill="none"/>`;
      for(let i=0;i<4;i++){ const k=(i+.5)/4, x=lerp(p[0],e[0]+20,k), y=lerp(p[1],e[1],k)-r*.7*Math.sin(Math.PI*k); s+=`<path d="M${(x+5).toFixed(1)} ${y.toFixed(1)}a5 5 0 1 1 -3 -4" stroke="#ff8a80" stroke-width="1.3" fill="none"/>`; } return s; })():"";
    const stream=Array.from({length:4},(_,i)=>{ const y=40+i*16-(i===3?0:0); return `<path d="M10 ${y}H60" stroke="#58c4f0" stroke-width="1" opacity=".5"/>`; }).join("");
    const vgs=vg?[.11,.15,.19].map(x=>{ const p=P(x,true); return `<path d="M${(p[0]-3).toFixed(1)} ${(p[1]-.5).toFixed(1)}l3 -6l3 6" stroke="#ffc94d" stroke-width="1.4" fill="none"/>`; }).join(""):"";
    const slat=sl?(()=>{ const a=P(0,true); return `<path d="M${a[0]-22} ${a[1]+14}Q${a[0]-26} ${a[1]-8} ${a[0]-4} ${a[1]-12}Q${a[0]-14} ${a[1]-2} ${a[0]-14} ${a[1]+12}Z" fill="#9fb3c8"/><path d="M${a[0]-26} ${a[1]+22}Q${a[0]-8} ${a[1]+6} ${a[0]+14} ${a[1]-10}" stroke="#6ee7a0" stroke-width="1.6" fill="none"/>`; })():"";
    const CLx=a=>238+a/26*150, CLy=c=>286-c/2.1*70;
    const curve=Array.from({length:53},(_,i)=>{ const a=i*.5; return `${i?"L":"M"}${CLx(a).toFixed(1)} ${CLy(m.CL(a)).toFixed(1)}`; }).join("");
    svg.innerHTML=`<rect width="400" height="300" fill="#12202f"/>${stream}
      <g transform="rotate(${A} ${ox+.25*C} ${oy})">${slat}<path d="${foil}" fill="#dfe8f1"/>
        ${layer(0,Math.min(m.xt,m.xs),"#58c4f0",.85)}${layer(m.xt,m.xs,"#f6b73c",.8)}${sep}${vgs}
        ${m.xt<m.xs?`<path d="M${P(m.xt,true)[0]} ${P(m.xt,true)[1]-4}v-14" stroke="#f6b73c"/><text x="${P(m.xt,true)[0]}" y="${P(m.xt,true)[1]-21}" font-size="9.5" text-anchor="middle" fill="#f6b73c">transición</text>`:""}
        ${m.xs<1?`<circle cx="${P(m.xs,true)[0]}" cy="${P(m.xs,true)[1]}" r="3.5" fill="#ff3b30"/>`:""}</g>
      <rect x="12" y="12" width="10" height="10" fill="#58c4f0"/><text x="26" y="21" font-size="10" fill="#58c4f0">laminar</text><rect x="78" y="12" width="10" height="10" fill="#f6b73c"/><text x="92" y="21" font-size="10" fill="#f6b73c">turbulenta</text><rect x="160" y="12" width="10" height="10" fill="#ff8a80"/><text x="174" y="21" font-size="10" fill="#ff8a80">desprendida</text>
      <rect x="226" y="208" width="168" height="88" fill="#0f1b29"/><path d="M238 286H392M238 286V212" stroke="#3a516b"/><text x="232" y="220" font-size="9" fill="#9fb3c8">CL</text><text x="390" y="282" font-size="9" text-anchor="end" fill="#9fb3c8">AoA</text>
      <path d="${curve}" stroke="#6ee7a0" stroke-width="2" fill="none"/><circle cx="${CLx(A)}" cy="${CLy(m.CL(A))}" r="4" fill="${m.stall?"#ff3b30":"#ffc94d"}"/>
      <text x="${CLx(m.as)}" y="${CLy(m.clmax)-6}" font-size="9" text-anchor="middle" fill="#6ee7a0">CLmáx ${f1(m.clmax)} a ${f1(m.as)}°</text>`;
    u.out.innerHTML=`AoA <b>${f1(A)}°</b>: transición laminar→turbulenta al <b>${f0(m.xt*100)} %</b> de la cuerda; ${m.xs>=1?"la capa límite sigue <b class=\"ok\">pegada</b> hasta el borde de salida.":m.stall?"<b class=\"bad\">PÉRDIDA</b>: el desprendimiento ha avanzado por casi todo el extradós y el CL cae.":`desprendimiento desde el <b>${f0(m.xs*100)} %</b> de la cuerda (avanza desde el borde de salida al subir el ángulo).`}<br>`
      +`Al subir el ángulo, el punto de transición <b>avanza</b> y el de desprendimiento también. ${vg?"Los <b>generadores de vórtices</b> mezclan aire rápido en la capa límite: retrasan el desprendimiento y suben un poco el ángulo de pérdida, a cambio de algo más de resistencia. ":""}${sl?"El <b>slat</b> abre una ranura que re-energiza la capa límite desde el borde de ataque: el CLmáx y el ángulo de pérdida suben mucho, así que la pérdida llega a un ángulo de ataque mayor (más morro arriba). ":""}${!vg&&!sl?"Prueba con los generadores de vórtices y con el slat.":""}`; };
  btns(el,"data-vg",()=>{ vg=!vg; u.q("[data-vg]").setAttribute("aria-pressed",vg); draw(); }); btns(el,"data-sl",()=>{ sl=!sl; u.q("[data-sl]").setAttribute("aria-pressed",sl); draw(); });
  bind(el,o=>{ A=o.a; setO(el,"a",f1(A)); draw(); });
}};

/* ---------- 081 · Dutch roll frente a inestabilidad espiral ---------- */
V.dynstab={t:"Dutch roll frente a inestabilidad espiral: quién manda, la lateral o la direccional",cap:"Modelo cualitativo tras una ráfaga que alabea el avión 10°. Dutch roll: oscilación acoplada de alabeo y guiñada cuando la estabilidad lateral (diedro, flecha) domina sobre la direccional (deriva). Espiral: cuando domina la direccional, el alabeo crece despacio y el avión se mete en una espiral descendente cada vez más cerrada.",
init(el){
  const u=shell(el,this.t,`<svg viewBox="0 0 400 230" role="img" aria-label="Vista desde atrás del avión y trayectoria vista desde arriba"></svg>`,
    rng("lat","Estabilidad lateral (diedro)",1,10,7,1,"")+rng("dir","Estabilidad direccional (deriva)",1,10,4,1,"")+`<button type="button" data-yd aria-pressed="false">Amortiguador de guiñada</button><button type="button" data-go>▶ Ráfaga</button>`,this.cap), svg=u.q("svg");
  let lat=7, dir=4, yd=false, t0=performance.now(), raf=0, vis=true;
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  const sim=T=>{ const r=lat/dir, dr=cl((r-.9)*1.3,0,1.6), zeta=.18/(1+dr)+(yd?.9:0), w=2.6, sp=.11*(dir-lat)/9;
    let phi=0, psi=0, x=0, y=0; const tr=[]; const dt=1/20;
    for(let t=0;t<=T;t+=dt){ const dutch=10*Math.exp(-zeta*t)*Math.sin(w*t)*(.2+dr), spiral=10*Math.exp(sp*t*1.6)*(sp>0?1:Math.exp(sp*t*2));
      phi=cl(dutch+(sp>0?spiral:spiral*.6),-75,75); const beta=dutch*.6*Math.cos(w*t);
      psi+=Math.tan(phi*R)*9.81/60*dt*3; x+=Math.sin(psi)*dt*6; y-=Math.cos(psi)*dt*6; tr.push([x,y]); }
    return {phi,psi,tr,dr,sp}; };
  const draw=()=>{ raf=0; if(!el.isConnected) return; const T=RM?6:((performance.now()-t0)/1000)%14, s=sim(T), phi=s.phi;
    const tr=s.tr.map((p,i)=>`${i?"L":"M"}${(300+p[0]).toFixed(1)} ${(196+p[1]).toFixed(1)}`).join(""), L=s.tr[s.tr.length-1];
    svg.innerHTML=`<rect width="400" height="230" fill="#12202f"/><text x="100" y="18" font-size="10" text-anchor="middle" fill="#9fb3c8">Vista desde atrás</text><text x="300" y="18" font-size="10" text-anchor="middle" fill="#9fb3c8">Trayectoria vista desde arriba</text>
      <path d="M200 26V222" stroke="#22364c"/>
      <g transform="translate(100 120)"><path d="M-90 0H90" stroke="#58c4f0" stroke-dasharray="4 4" opacity=".5"/>
        <g transform="rotate(${phi.toFixed(1)})"><path d="M-70 ${-2}L-6 2H6L70 -2" stroke="#dfe8f1" stroke-width="4" fill="none" transform="translate(0 0)"/><path d="M-70 -2L-6 4M70 -2L6 4" stroke="#dfe8f1" stroke-width="3" opacity="${lat/12}"/><circle r="9" fill="#dfe8f1"/><path d="M0 -8V-34" stroke="#dfe8f1" stroke-width="3"/><path d="M-20 -6H20" stroke="#dfe8f1" stroke-width="2.5"/></g>
        <text y="72" font-size="12" font-weight="700" text-anchor="middle" fill="${Math.abs(phi)>30?"#ff8a80":"#ffc94d"}">alabeo ${f0(phi)}°</text></g>
      <path d="${tr}" stroke="#ffc94d" stroke-width="2" fill="none"/><circle cx="${(300+L[0]).toFixed(1)}" cy="${(196+L[1]).toFixed(1)}" r="4" fill="#ffc94d"/><circle cx="300" cy="196" r="3" fill="#9fb3c8"/>`;
    const mode=s.dr>.15&&s.sp<=0?"dutch":s.sp>0?"spiral":"ok";
    u.out.innerHTML=(mode==="dutch"?`<b>Dutch roll</b>: la estabilidad <b>lateral (${lat})</b> domina sobre la <b>direccional (${dir})</b>. El avión se balancea y guiña a la vez, con el morro dibujando un «ocho»; es rápido e incómodo. ${yd?"El <b class=\"ok\">amortiguador de guiñada</b> lo apaga en pocos ciclos.":"Remedio: <b>amortiguador de guiñada</b> (yaw damper)."}`
      :mode==="spiral"?`<b class="bad">Inestabilidad espiral</b>: la estabilidad <b>direccional (${dir})</b> domina sobre la <b>lateral (${lat})</b>. La deriva mete el morro en el viraje, el ala exterior va más rápida y sustenta más, y el alabeo crece poco a poco: espiral descendente cada vez más cerrada. Es <b>lenta</b>: el piloto la corrige con alabeo.`
      :`Equilibrio razonable entre estabilidad lateral y direccional: la perturbación se amortigua sola.`)+`<br>Regla: <b>mucho diedro → Dutch roll</b>; <b>mucha deriva → espiral</b>. Los diseñadores aceptan algo de inestabilidad espiral porque es lenta y fácil de corregir.`;
    if(!RM&&vis&&!document.hidden) raf=requestAnimationFrame(draw); };
  if("IntersectionObserver" in window) new IntersectionObserver(es=>{ vis=es.some(e=>e.isIntersecting); if(vis&&!raf) raf=requestAnimationFrame(draw); }).observe(svg);
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&vis&&!raf&&el.isConnected) raf=requestAnimationFrame(draw); });
  u.q("[data-go]").addEventListener("click",()=>{ t0=performance.now(); if(!raf) draw(); });
  u.q("[data-yd]").addEventListener("click",e=>{ yd=!yd; e.currentTarget.setAttribute("aria-pressed",yd); t0=performance.now(); if(!raf) draw(); });
  bind(el,o=>{ lat=o.lat; dir=o.dir; setO(el,"lat",lat); setO(el,"dir",dir); t0=performance.now(); if(!raf) draw(); });
}};


/* ---------- Partes del avión en 3D: gira, toca, mueve los mandos ---------- */
V.parts3d=(()=>{
const PT={   // clave: [español, inglés (examen), explicación]
  fuselage:["Fuselaje","Fuselage","Cuerpo principal: aloja tripulación, pasaje y carga, y une alas, empenaje y tren. Casi todos son <b>semi-monocoque</b> (cuadernas + larguerillos + larguerones + piel). <b>Trampa:</b> en el monocoque puro la carga la lleva solo la piel."],
  cockpit:["Cabina y parabrisas","Cockpit · windshield","Puesto de pilotaje. En los presurizados el parabrisas es <b>multicapa y calefactado</b>: el calor sirve de anti-hielo y lo hace más flexible frente al impacto de aves."],
  engine:["Motor y capó","Engine · cowling","El capó canaliza el aire de refrigeración; las <b>cowl flaps</b> regulan la temperatura de culata (abiertas en ascenso, cerradas en descenso)."],
  prop:["Hélice y cono","Propeller · spinner","La pala tiene más ángulo de paso en la <b>raíz</b> que en la <b>punta</b> (torsión) para que el ángulo de ataque sea parecido en toda la pala, porque la punta va mucho más rápida."],
  firewall:["Cortafuegos","Firewall","Mamparo resistente al fuego entre el motor y la cabina. Detrás del cortafuegos empieza la cabina: por eso suele ser el <b>datum</b> de masa y centrado en muchos ligeros."],
  wing:["Ala","Wing","Genera la sustentación y en muchos aviones lleva el combustible. Puede ser <b>cantilever</b> (sin montantes) o arriostrada con montantes (<b>strut-braced</b>, como la C172). El combustible en el ala alivia la flexión en la raíz."],
  le:["Borde de ataque","Leading edge","Lo primero que encuentra el aire y donde más hielo se acumula. Aquí van el <b>slat</b>, el flap Krueger y las botas o el anti-hielo."],
  te:["Borde de salida","Trailing edge","Donde se juntan extradós e intradós. Aquí van el <b>flap</b> (hacia la raíz) y el <b>alerón</b> (hacia la punta)."],
  root:["Raíz del ala","Wing root","Unión ala-fuselaje. Soporta el <b>mayor momento flector</b> y tiene la cuerda más larga. En vuelo el ala flexa hacia arriba y la raíz es la que más trabaja."],
  tip:["Punta del ala","Wingtip","Lleva la luz de navegación (<b>roja a la izquierda, verde a la derecha</b>). Aquí nace el torbellino de punta, origen de la resistencia inducida; los winglets la reducen."],
  aileron:["Alerón","Aileron","Borde de salida, hacia la <b>punta</b>. Mando primario de <b>alabeo</b> (eje longitudinal). Se mueven al revés uno del otro. <b>Guiñada adversa:</b> el alerón que baja da más resistencia y el morro se va al lado contrario del viraje; se corrige con alerón diferencial o Frise y con timón."],
  flap:["Flap","Flap","Borde de salida, hacia la <b>raíz</b>. Aumenta el <b>CL máx</b> y la resistencia, baja la velocidad de pérdida y <b>reduce el α crítico</b>. El Fowler además retrocede y aumenta la superficie."],
  slat:["Slat","Slat","Por delante del borde de ataque: al salir deja una <b>ranura</b> que energiza la capa límite y <b>aumenta el α crítico</b> y el CL máx. No es un flap: el flap de borde de ataque es el <b>Krueger</b>."],
  spoiler:["Spoiler / aerofreno","Spoiler · speed brake","En el <b>extradós</b>, delante del flap. Quita sustentación y mete resistencia. En vuelo: aerofreno simétrico o ayuda al alabeo (sale solo en el <b>ala que baja</b>). En tierra: ground spoilers para cargar el peso en las ruedas y frenar mejor."],
  hstab:["Estabilizador horizontal","Horizontal stabiliser · tailplane","Da la <b>estabilidad longitudinal</b> (cabeceo). Normalmente empuja hacia <b>abajo</b> para equilibrar el morro pesado. Si es todo móvil se llama <b>stabilator</b> (Piper)."],
  elevator:["Timón de profundidad","Elevator","Mando primario de <b>cabeceo</b> (eje lateral). Tirar → elevator <b>arriba</b> → la cola baja → morro arriba."],
  trim:["Compensador","Trim tab","Se mueve al <b>contrario</b> que su superficie y la mantiene deflectada sin fuerza en los mandos. Trim morro arriba → tab <b>abajo</b> → elevator arriba. Quita fuerza, no cambia la estabilidad."],
  fin:["Estabilizador vertical (deriva)","Fin · vertical stabiliser","Da la <b>estabilidad direccional</b> (guiñada): como una veleta, devuelve el morro hacia el viento relativo. Si domina sobre la lateral, aparece la inestabilidad espiral."],
  rudder:["Timón de dirección","Rudder","Mando primario de <b>guiñada</b> (eje vertical). Pedal derecho → rudder a la derecha → morro a la derecha. Coordina los virajes y corrige la guiñada adversa y, en bimotor, la de fallo de motor."],
  nosegear:["Tren de morro","Nose gear","En triciclo, se dirige con los pedales o un tiller (<b>nose-wheel steering</b>). El <b>shimmy damper</b> evita la vibración de la rueda."],
  maingear:["Tren principal","Main gear","Justo <b>detrás del CG</b>: lleva ≈ <b>90 %</b> del peso. Amortiguador oleoneumático: el <b>nitrógeno</b> hace de muelle y el <b>aceite</b> amortigua (o ballesta de acero en muchos ligeros)."],
  spar:["Larguero","Spar","Viga principal de raíz a punta: aguanta la <b>flexión</b> (cargas verticales). Suele haber delantero y trasero; con la piel forman el <b>cajón de torsión</b> (wing box). Trial: «stresses due to vertical loads» → spar."],
  rib:["Costilla","Rib","≈ <b>Perpendicular</b> al larguero. Da la <b>forma del perfil</b> y pasa la carga de la piel al larguero. Trial: «maintain the aerodynamic shape» → ribs."],
  stringer:["Larguerillo","Stringer","<b>Paralelo</b> al larguero (o a lo largo del fuselaje). Rigidiza la piel para que no pandee. Stringer ≠ rib."],
  skin:["Revestimiento","Skin","Da y mantiene la forma aerodinámica y, en el semi-monocoque, también trabaja: lleva cortante y torsión."],
  frame:["Cuaderna","Frame · former","Anillos del <b>fuselaje</b> que le dan la forma. <b>No confundir:</b> cuadernas en el fuselaje, costillas en el ala."],
  longeron:["Larguerón de fuselaje","Longeron","Elemento longitudinal robusto del fuselaje: lleva la mayor parte de la flexión del fuselaje. Más fuerte que un larguerillo."]
};
const STR=["spar","rib","stringer","skin","frame","longeron","firewall"];
const CT={   // mandos: [etiqueta, explicación, deflexiones]
  roll:["Palanca a la derecha","Alerón derecho <b>arriba</b> (menos sustentación) e izquierdo <b>abajo</b> (más) → alabeo a la derecha sobre el eje <b>longitudinal</b>. El spoiler del ala que baja también sube un poco. La guiñada adversa lleva el morro a la izquierda: pedal derecho para coordinar."],
  pitch:["Tirar de la palanca","Elevator <b>arriba</b> → la cola baja → <b>morro arriba</b>, sobre el eje <b>lateral</b>."],
  yaw:["Pedal derecho","Rudder a la <b>derecha</b> → la cola va a la izquierda → <b>morro a la derecha</b>, sobre el eje <b>vertical</b>."],
  trim:["Trim morro arriba","Tab <b>abajo</b> → la fuerza del aire en el tab empuja el elevator <b>arriba</b> y lo deja ahí sin esfuerzo. El compensador siempre va al <b>contrario</b> que su superficie."],
  flaps:["Flaps abajo","Más curvatura (y superficie, si es Fowler): ↑ CL máx, ↑ resistencia, ↓ velocidad de pérdida y ↓ α crítico. Suele aparecer un momento de morro abajo."],
  slats:["Slats fuera","Se abre una ranura en el borde de ataque: ↑ α crítico y ↑ CL máx. La ranura sopla aire rápido sobre el extradós."],
  spoil:["Aerofrenos","Los dos spoilers arriba a la vez: menos sustentación y más resistencia para descender o frenar sin acelerar."]
};
const GR={
  wing:{t:"3D · El ala: gírala, toca cada parte y mueve alerones, flaps, slats y spoilers",n:"el ala",p:["wing","le","te","root","tip","aileron","flap","slat","spoiler"],s:["spar","rib","stringer","skin"],c:["roll","flaps","slats","spoil"],v:[-28,34]},
  tail:{t:"3D · Empenaje: estabilizadores, timones y compensador",n:"el empenaje",p:["hstab","elevator","trim","fin","rudder"],s:["spar","rib","skin"],c:["pitch","yaw","trim"],v:[-140,18]},
  controls:{t:"3D · Mandos de vuelo: mueve cada superficie y mira qué hace",n:"los mandos de vuelo",p:["aileron","elevator","rudder","trim","flap","slat","spoiler"],s:["spar","rib"],c:["roll","pitch","yaw","trim","flaps","slats","spoil"],v:[-40,26]},
  gear:{t:"3D · Tren de aterrizaje triciclo",n:"el tren",p:["nosegear","maingear","fuselage","wing"],s:["frame","spar"],c:[],v:[-38,-9],z:1.45},
  fuselage:{t:"3D · Fuselaje, cabina, motor y estructura",n:"el fuselaje",p:["fuselage","cockpit","engine","prop","firewall"],s:["frame","longeron","stringer","skin","firewall"],c:[],v:[-52,14]}
};
GR.all={n:"el avión",p:["fuselage","cockpit","engine","prop","wing","le","te","root","tip","aileron","flap","slat","spoiler","hstab","elevator","trim","fin","rudder","nosegear","maingear"],s:["spar","rib","stringer","skin","frame","longeron","firewall"],c:["roll","pitch","yaw","trim","flaps","slats","spoil"],v:[-35,24]};
const QZ=[["la viga que aguanta la flexión (cargas verticales)","spar"],["la pieza perpendicular al larguero que da la forma del perfil","rib"],["la pieza paralela al larguero que rigidiza la piel","stringer"],["el dispositivo que aumenta el α crítico","slat"],
  ["la superficie que sale solo en el ala que baja y le quita sustentación","spoiler"],["la superficie que sube el CL máx pero reduce el α crítico","flap"],["el mando primario de alabeo","aileron"],["el mando primario de cabeceo","elevator"],["el mando primario de guiñada","rudder"],
  ["la superficie que se mueve al contrario que su mando","trim"],["lo que da la estabilidad direccional","fin"],["lo que da la estabilidad longitudinal","hstab"],["donde se acumula más hielo","le"],["la zona con el mayor momento flector","root"],["donde está la luz verde","tip"],
  ["el tren que lleva ≈ 90 % del peso","maingear"],["el tren con shimmy damper","nosegear"],["los anillos que dan forma al fuselaje","frame"],["el mamparo entre motor y cabina","firewall"],["el borde donde van flap y alerón","te"]];
/* geometría (m): x adelante (morro +), y arriba, z hacia la punta derecha */
const vs=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], va=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], vm=(a,k)=>[a[0]*k,a[1]*k,a[2]*k], vx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], vd=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], vn=a=>{ const l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; }, vl=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const rotA=(p,a,b,ang)=>{ if(!ang) return p; const k=vn(vs(b,a)), v=vs(p,a), c=Math.cos(ang*R), s=Math.sin(ang*R); return va(a,va(va(vm(v,c),vm(vx(k,v),s)),vm(k,vd(k,v)*(1-c)))); };
const naca=f=>5*(.2969*Math.sqrt(f)-.126*f-.3516*f*f+.2843*f*f*f-.1036*f*f*f*f);
const COL={fuselage:[232,236,241],cockpit:[54,84,116],engine:[214,220,228],prop:[70,74,82],spin:[196,52,46],firewall:[176,118,64],wing:[222,227,233],le:[222,227,233],te:[222,227,233],root:[222,227,233],tip:[222,227,233],tipR:[200,40,36],tipG:[40,170,90],
  aileron:[176,194,216],flap:[176,194,216],slat:[176,194,216],spoiler:[160,180,206],hstab:[222,227,233],elevator:[176,194,216],trim:[150,170,198],fin:[222,227,233],rudder:[176,194,216],stripe:[30,90,170],
  nosegear:[120,128,140],maingear:[120,128,140],tyre:[38,42,48],spar:[232,150,60],rib:[120,190,240],stringer:[160,220,170],skin:[200,215,230],frame:[120,190,240],longeron:[232,150,60]};
function build(D,str){   // D: deflexiones (grados)
  const F=[];   // caras: {p,k(part),c(color),a,l(línea)}
  const face=(p,k,c,a)=>F.push({p,k,c:c||COL[k],a:a==null?1:a}), line=(p,k,w,cl)=>F.push({p,k,c:COL[k],a:1,l:w||2,cl});
  /* fuselaje: secciones (x, semiancho, alto arriba, alto abajo) */
  const ST=[[3.6,.40,.36,.40],[3.05,.50,.46,.48],[2.2,.57,.55,.52],[1.45,.60,.86,.55],[.45,.60,.90,.55],[-.6,.56,.82,.50],[-1.8,.45,.62,.40],[-3.0,.32,.46,.28],[-3.95,.2,.34,.16],[-4.6,.11,.27,.08]], NR=16;
  const ring=i=>{ const s=ST[i], o=[]; for(let k=0;k<NR;k++){ const t=2*Math.PI*k/NR, sn=Math.sin(t), cs=Math.cos(t); o.push([s[0],(cs>=0?s[2]:s[3])*Math.sign(cs)*Math.pow(Math.abs(cs),.8),s[1]*Math.sign(sn)*Math.pow(Math.abs(sn),.8)]); } return o; };
  const RG=ST.map((s,i)=>ring(i));
  for(let i=0;i<ST.length-1;i++) for(let k=0;k<NR;k++){ const a=RG[i][k], b=RG[i][(k+1)%NR], c=RG[i+1][(k+1)%NR], d=RG[i+1][k], x0=ST[i][0], x1=ST[i+1][0], cm=Math.cos(2*Math.PI*(k+.5)/NR);
    let p="fuselage"; if(x1>=2.2) p="engine"; else if(x0<=2.2&&x1>=1.45&&cm>.2) p="cockpit"; else if(x0<=1.45&&x1>=-.6&&cm>.25&&cm<.8) p="cockpit";
    const stripe=p==="fuselage"&&Math.abs(cm+.05)<.2&&x1<2.2;
    face([a,b,c,d],str&&p!=="engine"&&p!=="cockpit"?"skin":p,stripe?COL.stripe:null,str&&p!=="engine"?.16:1); }
  face(RG[0].slice().reverse(),"engine"); face(RG[ST.length-1],str?"skin":"fuselage",null,str?.16:1);
  if(str){ face(RG[2],"firewall",null,.9);
    for(let i=1;i<ST.length-1;i++) if(i!==2) line(RG[i],"frame",2.2,1);
    for(const k of [2,6,10,14]) line(RG.map(r=>r[k]),"longeron",3); for(const k of [0,4,8,12]) line(RG.slice(2).map(r=>r[k]),"stringer",1.6); }
  /* hélice */
  { const tip=[4.02,0,0], base=[3.6,0,0], n=10; for(let k=0;k<n;k++){ const t0=2*Math.PI*k/n, t1=2*Math.PI*(k+1)/n; face([tip,[3.6,.24*Math.cos(t0),.24*Math.sin(t0)],[3.6,.24*Math.cos(t1),.24*Math.sin(t1)]],"prop",COL.spin); }
    for(const ph of [D.ph,D.ph+180]){ const c=Math.cos(ph*R), s=Math.sin(ph*R), r0=.2, r1=1.0, w0=.13, w1=.07; const P=(r,w,sg)=>[3.72+sg*w*.35,r*c-sg*w*s*.94,r*s+sg*w*c*.94];
      face([P(r0,w0,1),P(r1,w1,1),P(r1,w1,-1),P(r0,w0,-1)],"prop"); } }
  /* superficie sustentadora genérica */
  const surf=(o)=>{ const N=o.v?[0,0,1]:[0,1,0];
    const P=(s,f,sd)=>{ const le=vl(o.R,o.T,s), c=lerp(o.c0,o.c1,s); return va(va(le,[-c*f,0,0]),vm(N,sd*o.th*c*naca(f)*(sd?1:0)+(o.cm||0)*c*4*f*(1-f))); };
    const mv=o.mv||{}, own=(fm,sm,top)=>o.part(fm,sm,top);
    const tf=(p,pt,s)=>{ const M=mv[pt]; return M?M(p,s):p; };
    for(let j=0;j<o.S.length-1;j++) for(let i=0;i<o.F.length-1;i++){ const f0=o.F[i], f1=o.F[i+1], s0=o.S[j], s1=o.S[j+1], fm=(f0+f1)/2, sm=(s0+s1)/2;
      for(const sd of [1,-1]){ const pt=own(fm,sm,sd>0); const q=[P(s0,f0,sd),P(s0,f1,sd),P(s1,f1,sd),P(s1,f0,sd)].map(p=>tf(p,pt,sm));
        face(q,str?"skin":pt,o.col&&o.col(pt,sm,sd),str?.16:1); } }
    // tapas de punta y de superficies móviles
    const cap=(s,fa,fb,pt)=>{ const fs=o.F.filter(f=>f>=fa-1e-6&&f<=fb+1e-6), top=fs.map(f=>P(s,f,1)), bot=fs.slice().reverse().map(f=>P(s,f,-1)); const q=top.concat(bot).map(p=>tf(p,pt,s)); face(q,str?"skin":pt,null,str?.16:1); };
    cap(1,0,1,o.tipPart||o.base); for(const c of o.caps||[]) for(const s of [c[2],c[3]]) cap(s,c[0],c[1],c[4]);
    if(o.le) line(o.S.map(s=>P(s,0,0)),"le",4); if(o.te) line(o.S.map(s=>tf(P(s,1,0),own(.99,s===1?.999:s+1e-3,true),s)),"te",4);
    if(str){ for(const f of o.spars||[]) for(let j=0;j<o.S.length-1;j++){ const s0=o.S[j], s1=o.S[j+1]; if(s1>.95) continue; face([P(s0,f,1),P(s1,f,1),P(s1,f,-1),P(s0,f,-1)],"spar",null,.95); }
      for(const s of o.ribs||[]){ const fs=o.F.filter(f=>f<=.74); face(fs.map(f=>P(s,f,1)).concat(fs.slice().reverse().map(f=>P(s,f,-1))),"rib",null,.85); }
      for(const f of o.strg||[]){ line(o.S.filter(s=>s<=.95).map(s=>P(s,f,1)),"stringer",1.8); line(o.S.filter(s=>s<=.95).map(s=>P(s,f,-1)),"stringer",1.8); } }
    return P; };
  /* alas */
  for(const sg of [1,-1]){ const R0=[1.15,-.32,.5*sg], T0=[.78,.12,5.6*sg], c0=1.75, c1=1.05, side=sg>0?"R":"L";
    const pf=(fm,sm,top)=>fm>.74&&sm>.06&&sm<.57?"flap":fm>.74&&sm>.60&&sm<.94?"aileron":fm<.12&&sm>.40&&sm<.94?"slat":top&&fm>.55&&fm<.70&&sm>.30&&sm<.57?"spoiler":sm>.94?"tip":sm<.06?"root":"wing";
    const Pm=(s,f)=>{ const le=vl(R0,T0,s), c=lerp(c0,c1,s); return va(le,[-c*f,.02*c*4*f*(1-f),0]); };
    const hinge=(f,s0,s1)=>{ let a=Pm(s0,f), b=Pm(s1,f); if(b[2]<a[2]){ const t=a; a=b; b=t; } return [a,b]; };
    const hA=hinge(.74,.60,.94), hF=hinge(.74,.06,.57), hS=hinge(.55,.30,.57), hL=hinge(.12,.40,.94);
    const ail=sg>0?-D.ail:D.ail, spl=Math.max(D.spl,sg>0?D.sroll:0), fl=D.flap, sl=D.slat;
    const mv={aileron:p=>rotA(p,hA[0],hA[1],ail),
      flap:(p,s)=>{ const c=lerp(c0,c1,s); return va(rotA(p,hF[0],hF[1],fl),[-.16*c*fl/35,-.03*c*fl/35,0]); },
      spoiler:p=>rotA(p,hS[0],hS[1],-spl),
      slat:(p,s)=>{ const c=lerp(c0,c1,s), k=sl/20; return va(rotA(p,hL[0],hL[1],-14*k),[.11*c*k,-.05*c*k,0]); }};
    surf({R:R0,T:T0,c0,c1,th:.13,cm:.02,F:[0,.03,.12,.25,.40,.55,.70,.74,.87,1],S:[0,.06,.18,.30,.40,.57,.60,.77,.94,1],part:pf,mv,base:"wing",tipPart:"tip",le:1,te:1,
      caps:[[.74,1,.06,.57,"flap"],[.74,1,.60,.94,"aileron"],[0,.12,.40,.94,"slat"]],
      col:(pt,sm,sd)=>pt==="tip"&&sm>.97?(sg>0?COL.tipG:COL.tipR):null,
      spars:[.25,.70],ribs:[.06,.18,.30,.40,.57,.77,.94],strg:[.42,.6]}); }
  /* estabilizador horizontal, timón de profundidad y compensador */
  for(const sg of [1,-1]){ const R0=[-3.55,.2,.1*sg], T0=[-3.98,.24,1.9*sg], c0=1.0, c1=.62;
    const Pm=(s,f)=>va(vl(R0,T0,s),[-lerp(c0,c1,s)*f,0,0]); const hg=(f,s0,s1)=>{ let a=Pm(s0,f), b=Pm(s1,f); if(b[2]<a[2]){ const t=a; a=b; b=t; } return [a,b]; };
    const hE=hg(.62,0,1), hT=hg(.86,.2,.6);
    const pf=(fm,sm)=>fm>.86&&sg>0&&sm>.2&&sm<.6?"trim":fm>.62?"elevator":"hstab";
    const mv={elevator:p=>rotA(p,hE[0],hE[1],D.elev),trim:p=>rotA(rotA(p,hT[0],hT[1],D.tab),hE[0],hE[1],D.elev)};
    surf({R:R0,T:T0,c0,c1,th:.09,F:[0,.05,.15,.3,.45,.62,.74,.86,1],S:[0,.2,.4,.6,.8,1],part:pf,mv,base:"hstab",tipPart:"hstab",caps:sg>0?[[.86,1,.2,.6,"trim"]]:[],spars:[.3],ribs:[.2,.6]}); }
  /* deriva y timón de dirección */
  { const R0=[-3.25,.38,0], T0=[-4.12,1.78,0], c0=1.35, c1=.72, Pm=(s,f)=>va(vl(R0,T0,s),[-lerp(c0,c1,s)*f,0,0]), a=Pm(0,.62), b=Pm(1,.62);
    surf({v:1,R:R0,T:T0,c0,c1,th:.09,F:[0,.05,.15,.3,.45,.62,.74,.86,1],S:[0,.25,.5,.75,1],part:fm=>fm>.62?"rudder":"fin",mv:{rudder:p=>rotA(p,a,b,D.rud)},base:"fin",tipPart:"fin",spars:[.3],ribs:[.25,.5,.75]}); }
  /* tren triciclo */
  const wheel=(c,r,w,k)=>{ const n=12, A=[], B=[]; for(let i=0;i<n;i++){ const t=2*Math.PI*i/n; A.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t),c[2]-w/2]); B.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t),c[2]+w/2]); }
    for(let i=0;i<n;i++) face([A[i],A[(i+1)%n],B[(i+1)%n],B[i]],k,COL.tyre); face(A,k,[150,156,166]); face(B.slice().reverse(),k,[150,156,166]); };
  const leg=(a,b,k,w)=>{ face([va(a,[w,0,0]),va(b,[w,0,0]),va(b,[-w,0,0]),va(a,[-w,0,0])],k); face([va(a,[0,0,w]),va(b,[0,0,w]),va(b,[0,0,-w]),va(a,[0,0,-w])],k); };
  leg([2.55,-.45,0],[2.55,-1.05,0],"nosegear",.05); wheel([2.55,-1.08,0],.2,.12,"nosegear"); face([[2.75,-.88,-.1],[2.35,-.88,-.1],[2.35,-.88,.1],[2.75,-.88,.1]],"nosegear");
  for(const sg of [1,-1]){ leg([-.1,-.45,.45*sg],[-.2,-1.02,1.3*sg],"maingear",.06); wheel([-.2,-1.04,1.36*sg],.26,.16,"maingear"); }
  return F;
}
return {t:"3D · Partes del avión: gíralo, toca cada pieza y mueve los mandos",
cap:"Avión genérico de ala baja con tren triciclo. Para que lo veas todo en un modelo, lleva también slats y spoilers, que en un monomotor ligero real no existen: son de los aviones de transporte. Arrastra para girar (en el móvil, en horizontal). Toca una pieza o elígela en los botones.",
init(el){
  const G=GR[el.dataset.part]||GR.all, gk=el.dataset.part||"all";
  const chip=k=>`<button type="button" data-p="${k}" aria-pressed="false">${PT[k][0]}</button>`;
  const ctl=`<div class="p3r"><span class="p3l">Modo</span><button type="button" data-m="ext" aria-pressed="true">Exterior</button><button type="button" data-m="str" aria-pressed="false">Estructura</button>${G.c.length?`<button type="button" data-m="ctl" aria-pressed="false">Mandos</button>`:""}<button type="button" data-m="quiz" aria-pressed="false">Ponme a prueba</button></div>
  <div class="p3r"><span class="p3l">Vista</span><button type="button" data-v="34">3/4</button><button type="button" data-v="top">Planta</button><button type="button" data-v="side">Lado</button><button type="button" data-v="front">Frente</button><button type="button" data-v="rear">Atrás</button><label class="p3c"><input type="checkbox" data-lab checked> Nombres</label></div>
  <div class="p3r" data-pe>${G.p.map(chip).join("")}</div><div class="p3r" data-ps hidden>${G.s.map(chip).join("")}</div>
  <div class="p3r" data-pc hidden>${G.c.map(k=>`<button type="button" data-c="${k}" aria-pressed="false">${CT[k][0]}</button>`).join("")}<button type="button" data-c="0">Neutro</button></div>
  <div class="p3r"><select data-all aria-label="Otra pieza"><option value="">Otra pieza del avión…</option>${Object.keys(PT).map(k=>`<option value="${k}">${PT[k][0]} · ${PT[k][1]}</option>`).join("")}</select></div>`;
  const u=shell(el,G.t||this.t,`<canvas class="p3cv" aria-label="Avión en 3D: arrastra para girarlo y toca una pieza"></canvas>`,ctl,this.cap), c=u.q("canvas"), ctx=c.getContext("2d");
  if(!document.getElementById("p3css")){ const s=document.createElement("style"); s.id="p3css"; s.textContent=`.f0viz .p3r{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0}.f0viz .p3r[hidden]{display:none}.f0viz .p3l{font:700 11px/1 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8fa3b8;min-width:4.2em}.f0viz .p3c{flex:0 1 auto!important;display:flex!important;gap:6px;align-items:center;font-weight:600}.f0viz .p3r select{font:600 13px system-ui,sans-serif;min-height:38px;padding:6px 10px;border-radius:6px;border:1px solid #3a516b;background:#1a2b3f;color:#e9f0f7;max-width:100%}.f0viz .p3cv{cursor:grab;touch-action:pan-y}.f0viz .p3cv:active{cursor:grabbing}.f0viz .ctl .p3r button{min-height:36px;padding:7px 11px}`; document.head.appendChild(s); }
  const VW={"34":G.v,top:[0,89],side:[0,4],front:[90,8],rear:[-90,12]};
  let yaw=G.v[0], pit=G.v[1], tY=yaw, tP=pit, mode="ext", sel=null, quiz=null, score=[0,0], labs=true, raf=0, drawn=[], lastT=0, vis=true;
  const D={ail:0,elev:0,rud:0,tab:0,flap:0,slat:0,spl:0,sroll:0,ph:20}, DT={...D}, on=new Set();
  const setCtl=()=>{ DT.ail=on.has("roll")?22:0; DT.sroll=on.has("roll")?18:0; DT.elev=(on.has("pitch")?-18:0)+(on.has("trim")?-9:0); DT.tab=on.has("trim")?16:0; DT.rud=on.has("yaw")?22:0; DT.flap=on.has("flaps")?35:0; DT.slat=on.has("slats")?20:0; DT.spl=on.has("spoil")?40:0;
    u.qa("[data-c]").forEach(b=>b.setAttribute("aria-pressed",on.has(b.dataset.c)?"true":"false")); };
  const say=h=>{ u.out.innerHTML=h; };
  const info=k=>`<b>${PT[k][0]}</b> · <i>${PT[k][1]}</i> — ${PT[k][2]}`;
  const parts=()=>mode==="str"?G.s:G.p;
  const pick=k=>{ sel=k; u.qa("[data-p]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p===k?"true":"false")); const s=u.q("[data-all]"); if(s) s.value=PT[k]&&!u.q(`[data-p="${k}"]`)?k:"";
    if(k&&STR.includes(k)&&mode!=="str"&&mode!=="quiz") setMode("str",1); if(k&&!STR.includes(k)&&mode==="str") setMode("ext",1);
    if(k) say(info(k)); kick(); };
  const ask=()=>{ const pool=QZ.filter(q=>(G.p.includes(q[1])||G.s.includes(q[1]))&&(!quiz||q[1]!==quiz[1])); quiz=pool[Math.floor(Math.random()*pool.length)]||QZ[0]; sel=null; say(`Toca <b>${quiz[0]}</b> <span style="color:#8fa3b8">· aciertos ${score[0]}/${score[1]}</span>`); kick(); };
  function setMode(m,keep){ mode=m; u.qa("[data-m]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m?"true":"false"));
    u.q("[data-pe]").hidden=m==="str"||m==="ctl"; u.q("[data-ps]").hidden=m!=="str"; const pc=u.q("[data-pc]"); if(pc) pc.hidden=m!=="ctl";
    if(m!=="ctl"&&on.size){ on.clear(); setCtl(); }
    if(m==="quiz"){ score=[0,0]; quiz=null; ask(); return; }
    quiz=null; if(!keep){ sel=null; u.qa("[data-p]").forEach(b=>b.setAttribute("aria-pressed","false"));
      say(m==="str"?`Piel casi transparente para ver por dentro. Toca: ${G.s.filter(x=>x!=="skin").map(x=>"<b>"+PT[x][0].toLowerCase()+"</b>").join(", ")} o la piel.`:m==="ctl"?"Pulsa un mando y mira qué superficie se mueve y hacia dónde. Puedes combinar varios.":`Toca cualquier pieza (aquí, ${G.n}) o elígela en los botones. Arrastra para girar.`); }
    kick(); }
  /* proyección y dibujo */
  let W=0,H=0,dp=1;
  const size=()=>{ dp=Math.min(2,window.devicePixelRatio||1); const cw=c.clientWidth||320, fg=c.closest('.sd,.pt'), vh=fg?parseInt(fg.style.getPropertyValue('--vh')):0, ch=vh?vh:Math.round(cl(cw*.5,260,420)); if(c.width!==Math.round(cw*dp)||c.height!==Math.round(ch*dp)){ c.width=Math.round(cw*dp); c.height=Math.round(ch*dp); c.style.height=ch+"px"; } W=c.width; H=c.height; };
  const proj=(p,cy,sy,cp,sp,k,ox,oy)=>{ const x1=p[0]*cy+p[2]*sy, z1=-p[0]*sy+p[2]*cy, y2=(p[1]-.1)*cp-z1*sp, z2=(p[1]-.1)*sp+z1*cp, f=24/(24-z2); return [ox+x1*k*f,oy-y2*k*f,z2,x1,y2]; };
  const L=vn([-.35,.62,.7]);
  function draw(now){ raf=0; size(); const dt=Math.min(.05,((now||0)-lastT)/1000||.016); lastT=now||0; let moving=false;
    const ez=(a,b,r)=>{ const d=b-a; if(Math.abs(d)>.05){ moving=true; return a+d*Math.min(1,dt*r); } return b; };
    let dy=((tY-yaw+540)%360)-180; yaw=Math.abs(dy)>.1?(moving=true,yaw+dy*Math.min(1,dt*5)):tY; pit=ez(pit,tP,5);
    for(const k of ["ail","elev","rud","tab","flap","slat","spl","sroll"]) D[k]=ez(D[k],DT[k],4.5);
    if(sel==="prop"||sel==="engine"){ D.ph=(D.ph+dt*240)%360; moving=true; }
    const F=build(D,mode==="str"||(mode==="quiz"&&quiz&&STR.includes(quiz[1]))), cy=Math.cos(yaw*R), sy=Math.sin(yaw*R), cp=Math.cos(pit*R), sp=Math.sin(pit*R), k=Math.min((W-(labs&&mode!=="quiz"&&W/dp>=560?240*dp:16*dp))/12.2,H/(5.4+2.6*Math.abs(Math.sin(pit*R))+1.4*Math.abs(Math.sin(yaw*R))))*(G.z||1), ox=W*.5, oy=H*(.5+.06*Math.sin(pit*R));
    for(const f of F){ f.q=f.p.map(p=>proj(p,cy,sy,cp,sp,k,ox,oy)); let z=0; for(const q of f.q) z+=q[2]; f.z=z/f.q.length+(f.l?.05:0)+(f.k==="skin"?-.02:0); }
    F.sort((a,b)=>a.z-b.z);
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,"#1b3048"); g.addColorStop(.62,"#12202f"); g.addColorStop(1,"#0c1622"); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    { const gy=[0,-1.32,0]; ctx.strokeStyle="rgba(140,170,200,.10)"; ctx.lineWidth=dp; for(let i=-8;i<=8;i++){ for(const sw of [0,1]){ const a=proj(sw?[i,gy[1],-8]:[-8,gy[1],i],cy,sy,cp,sp,k,ox,oy), b=proj(sw?[i,gy[1],8]:[8,gy[1],i],cy,sy,cp,sp,k,ox,oy); if(pit>-2){ ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); } } } }
    const act=new Set(); if(mode==="ctl"){ const M={roll:["aileron","spoiler"],pitch:["elevator"],yaw:["rudder"],trim:["trim","elevator"],flaps:["flap"],slats:["slat"],spoil:["spoiler"]}; on.forEach(x=>M[x].forEach(p=>act.add(p))); } if(sel) act.add(sel);
    const hi=act.size?act:null, dim=mode!=="ctl"&&!!sel, AC=[255,201,77]; drawn=[];
    for(const f of F){ const q=f.q, isS=!!hi&&hi.has(f.k); let c3=f.c;
      if(f.l){ ctx.beginPath(); ctx.moveTo(q[0][0],q[0][1]); for(let i=1;i<q.length;i++) ctx.lineTo(q[i][0],q[i][1]); if(f.cl) ctx.closePath();
        const col=isS?AC:dim?mixC(c3,[60,76,94],.55):c3; ctx.strokeStyle=`rgb(${col.map(Math.round)})`; ctx.lineWidth=(isS?f.l+2:f.l)*dp; ctx.lineJoin="round"; ctx.globalAlpha=f.k==="le"||f.k==="te"?(isS?1:mode==="str"?0:.0):1; if(ctx.globalAlpha>0) ctx.stroke(); ctx.globalAlpha=1; drawn.push(f); continue; }
      const n=vn(vx(vs([q[1][3],q[1][4],q[1][2]],[q[0][3],q[0][4],q[0][2]]),vs([q[2][3],q[2][4],q[2][2]],[q[0][3],q[0][4],q[0][2]]))), sh=.42+.58*Math.abs(vd(n,L));
      if(isS) c3=AC; else if(dim) c3=mixC(c3,[64,80,98],.5);
      const glass=f.k==="cockpit"&&!isS, spec=glass?Math.pow(Math.abs(vd(n,vn([L[0]*.4,L[1],L[2]+.6]))),12)*120:0;
      const col=c3.map(v=>cl(v*sh+spec,0,255)|0); ctx.beginPath(); ctx.moveTo(q[0][0],q[0][1]); for(let i=1;i<q.length;i++) ctx.lineTo(q[i][0],q[i][1]); ctx.closePath();
      ctx.globalAlpha=isS&&f.a<.5?.55:f.a; ctx.fillStyle=`rgb(${col})`; ctx.fill(); ctx.strokeStyle=f.a<.5?`rgba(190,210,230,${isS?.9:.28})`:`rgb(${col.map(v=>v*.86|0)})`; ctx.lineWidth=(f.a<.5?.8:.7)*dp; ctx.stroke(); ctx.globalAlpha=1; drawn.push(f); }
    // contorno del seleccionado por encima de todo, para que se vea aunque quede detrás
    if(hi){ ctx.save(); ctx.strokeStyle="rgba(255,201,77,.85)"; ctx.lineWidth=1.6*dp; ctx.setLineDash([4*dp,3*dp]); for(const f of F) if(hi.has(f.k)&&!f.l){ const q=f.q; ctx.beginPath(); ctx.moveTo(q[0][0],q[0][1]); for(let i=1;i<q.length;i++) ctx.lineTo(q[i][0],q[i][1]); ctx.closePath(); ctx.stroke(); } ctx.restore(); }
    // nombres con líneas guía en dos columnas
    if(labs&&mode!=="quiz"){ const ks=(mode==="str"?G.s.filter(x=>x!=="skin"):mode==="ctl"?["aileron","elevator","rudder","trim","flap","slat","spoiler"].filter(x=>G.p.includes(x)||gk==="controls"||gk==="all"):G.p);
      const narrow=W/dp<560, ks2=narrow?(sel&&ks.includes(sel)?[sel]:sel?[sel]:[]):ks; const C=[]; for(const kk of ks2){ const fk=F.filter(f=>f.k===kk); if(!fk.length) continue; let z0=1e9, z1=-1e9; for(const f of fk){ z0=Math.min(z0,f.z); z1=Math.max(z1,f.z); }
        let ax=0, ay=0, wt=0; for(const f of fk){ if(f.z<z1-.35*(z1-z0)-1e-6) continue; let cx2=0, cy2=0; for(const q of f.q){ cx2+=q[0]; cy2+=q[1]; } cx2/=f.q.length; cy2/=f.q.length; let A=1; if(!f.l&&f.q.length>2){ A=0; for(let a=0,b=f.q.length-1;a<f.q.length;b=a++) A+=f.q[b][0]*f.q[a][1]-f.q[a][0]*f.q[b][1]; A=Math.abs(A)/2+1; } else if(f.l) A=50*dp; ax+=cx2*A; ay+=cy2*A; wt+=A; }
        C.push({k:kk,ax:ax/wt,ay:ay/wt}); }
      const fs=Math.round(cl(W/dp/48,10.5,13))*dp; ctx.font=`600 ${fs}px system-ui,-apple-system,"Segoe UI",sans-serif`; const gap=fs*1.55;
      for(const side of [0,1]){ const S=C.filter(o=>side?o.ax>=W/2:o.ax<W/2).sort((a,b)=>a.ay-b.ay); let y=fs*1.2; for(const o of S){ o.ly=Math.max(y,Math.min(o.ay,H-fs*.8)); y=o.ly+gap; }
        let over=y-gap-(H-fs*.8); if(over>0) for(let i=S.length-1;i>=0;i--){ S[i].ly-=over; over=Math.max(0,(i>0?S[i-1].ly+gap-S[i].ly:0)); }
        for(const o of S){ const t=PT[o.k][0], tw=ctx.measureText(t).width, lx=side?W-8*dp-tw:8*dp, ex=side?lx-5*dp:lx+tw+5*dp, isS=!!hi&&hi.has(o.k);
          ctx.strokeStyle=isS?"rgba(255,201,77,.95)":"rgba(220,232,244,.45)"; ctx.lineWidth=dp*(isS?1.5:1); ctx.beginPath(); ctx.moveTo(ex,o.ly-fs*.32); ctx.lineTo(o.ax,o.ay); ctx.stroke(); ctx.fillStyle=isS?"#ffc94d":"rgba(220,232,244,.55)"; ctx.beginPath(); ctx.arc(o.ax,o.ay,2.2*dp,0,7); ctx.fill();
          ctx.fillStyle="rgba(12,22,34,.72)"; ctx.fillRect(lx-3*dp,o.ly-fs*.95,tw+6*dp,fs*1.3); ctx.fillStyle=isS?"#ffc94d":"#e3ecf5"; ctx.fillText(t,lx,o.ly); } } }
    // ejes de referencia en modo mandos
    if(mode==="ctl"){ ctx.font=`600 ${11*dp}px system-ui,sans-serif`; ctx.fillStyle="rgba(200,215,230,.7)"; ctx.fillText("Arrastra para verlo desde otro ángulo",8*dp,H-8*dp); }
    if(moving&&vis) raf=requestAnimationFrame(draw); }
  const mixC=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const kick=()=>{ if(!raf&&el.isConnected) raf=requestAnimationFrame(draw); };
  /* selección por toque */
  const hit=(x,y)=>{ const P=[], segD=(px,py,a,b)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], l=dx*dx+dy*dy||1, t=cl(((px-a[0])*dx+(py-a[1])*dy)/l,0,1); return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy); };
    for(let i=drawn.length-1;i>=0;i--){ const f=drawn[i]; if(f.l){ if(f.k==="le"||f.k==="te"){ if(mode==="str") continue; } for(let j=0;j<f.q.length-1;j++) if(segD(x,y,f.q[j],f.q[j+1])<7*dp){ P.push(f.k); break; } continue; }
      const q=f.q; let ins=false; for(let a=0,b=q.length-1;a<q.length;b=a++){ if(((q[a][1]>y)!==(q[b][1]>y))&&(x<(q[b][0]-q[a][0])*(y-q[a][1])/(q[b][1]-q[a][1])+q[a][0])) ins=!ins; } if(ins) P.push(f.k); }
    if(!P.length) return null;
    const pref=["le","te"]; const edge=P.find(k=>pref.includes(k)); if(edge&&P.indexOf(edge)<3) return edge;
    if(P[0]==="skin"){ const inner=P.find(k=>k!=="skin"); if(inner) return inner; } return P[0]; };
  let dn=null;
  c.addEventListener("pointerdown",e=>{ dn={x:e.clientX,y:e.clientY,y0:yaw,p0:pit,m:false,t:e.pointerType}; if(e.pointerType==="mouse") c.setPointerCapture(e.pointerId); });
  c.addEventListener("pointermove",e=>{ if(!dn) return; const dx=e.clientX-dn.x, dy=e.clientY-dn.y; if(Math.hypot(dx,dy)>5) dn.m=true; if(!dn.m) return; tY=yaw=dn.y0-dx*.45; if(dn.t==="mouse") tP=pit=cl(dn.p0+dy*.35,-60,89); kick(); });
  const up=e=>{ if(!dn) return; const was=dn; dn=null; if(was.m) return; const r=c.getBoundingClientRect(), k=hit((e.clientX-r.left)*dp,(e.clientY-r.top)*dp); if(!k) return;
    if(mode==="quiz"&&quiz){ score[1]++; const ok=k===quiz[1]; if(ok) score[0]++; sel=k; kick();
      say(`<b class="${ok?"ok":"bad"}">${ok?"Correcto":"No"}</b> · ${info(k)}${ok?"":`<br>Buscabas: ${info(quiz[1])}`}`); const q0=quiz; setTimeout(()=>{ if(mode==="quiz"&&quiz===q0) ask(); },ok?1900:4200); return; }
    if(mode==="ctl"){ sel=k; say(info(k)); kick(); return; }
    if(STR.includes(k)&&mode!=="str") setMode("str",1); pick(k); };
  c.addEventListener("pointerup",up); c.addEventListener("pointercancel",()=>{ dn=null; });
  u.qa("[data-m]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.m)));
  u.qa("[data-v]").forEach(b=>b.addEventListener("click",()=>{ const v=VW[b.dataset.v]; tY=v[0]; tP=v[1]; kick(); }));
  u.qa("[data-p]").forEach(b=>b.addEventListener("click",()=>pick(b.dataset.p)));
  u.qa("[data-c]").forEach(b=>b.addEventListener("click",()=>{ const k=b.dataset.c; if(k==="0") on.clear(); else if(on.has(k)) on.delete(k); else on.add(k); setCtl();
    say(k==="0"||!on.size?"Todo en neutro.":[...on].map(x=>`<b>${CT[x][0]}:</b> ${CT[x][1]}`).join("<br>")); kick(); }));
  const sa=u.q("[data-all]"); sa.addEventListener("change",()=>{ if(sa.value){ const k=sa.value; if(mode==="quiz"||mode==="ctl") setMode(STR.includes(k)?"str":"ext",1); pick(k); } });
  u.q("[data-lab]").addEventListener("change",e=>{ labs=e.currentTarget.checked; kick(); });
  if("IntersectionObserver" in window) new IntersectionObserver(es=>{ vis=es.some(e=>e.isIntersecting); if(vis) kick(); }).observe(c);
  window.addEventListener("resize",kick);
  setMode("ext");
}};
})();

/* ---------- Simulador de fallo de comunicaciones IFR (SERA.14083 · OACI Anexo 2, 3.6.5.2): perfil nivel–tiempo animado ---------- */
V.comfail={t:"Simulador · Fallo de comunicaciones: qué haces y cuándo",cap:"",
init(el){
  el.setAttribute("data-noi18n","");   // la lámina se pinta ella misma en ES o EN
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } }, L=(es,en)=>EN()?en:es;
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  const st={w:"imc",r:"sv",e:0,v:"awy"}; let SG=[], MK=[], info=null, T=0, run=!RM, vis=false, raf=0, last=0, wait=0, ph=-1, u=null, c=null, io=null;
  const ETA=45, EAT=58, XM=94, YM=140;
  const COL={try:"#ff8a80",hold:"#ffc94d",join:"#ff9f43",fpl:"#58c4f0",route:"#9fb3c8",iaf:"#c792ea",app:"#6ee7a0",vmc:"#6ee7a0"};
  function build(){ SG=[]; MK=[]; const sg=(t0,t1,f0,f1,k)=>SG.push({t0,t1,f0,f1,k});
    if(st.w==="vmc"){ const oa=st.r==="oaci";
      sg(0,2,64,80,"try"); sg(2,6,80,80,"vmc"); sg(6,15,80,15,"vmc"); sg(15,18,15,0,"vmc");
      MK=[{t:0,l:L("⚡ fallo · ","⚡ failure · ")+(oa?"7600":"7601")},{t:18,l:L("aterriza · informa","lands · reports"),c:"#6ee7a0"}];
      info={code:oa?"7600":"7601",steps:[["try",L("Intenta restablecer el contacto (canal anterior, otro canal, otras dependencias u otras aeronaves). <b>No es una emergencia</b>: nada de 7700.","Try to re-establish contact (previous channel, another channel, other units or other aircraft). <b>It is not an emergency</b>: no 7700.")],
        ["try",oa?L("OACI (fuera de Europa): <b>7600</b>. El Anexo 2 no tiene 7601 y permite completar el vuelo IFR si lo considera aconsejable.","ICAO (outside Europe): <b>7600</b>. Annex 2 has no 7601 and allows the IFR flight to be completed if considered advisable."):L("SERA (solo en Europa): IFR que decide seguir en VMC → transpondedor <b>7601</b>.","SERA (Europe only): IFR flight deciding to continue in VMC → squawk <b>7601</b>.")],
        ["vmc",L("Sigue en <b>VMC</b> y aterriza en el <b>aeródromo adecuado más cercano</b>.","Continue in <b>VMC</b> and land at the <b>nearest suitable aerodrome</b>.")],["vmc",L("Informa de la llegada por el medio más rápido. <b>No</b> hay 20/7 min ni EAT que esperar.","Report the arrival by the quickest means. There are <b>no</b> 20/7 minutes or EAT to wait for.")]],H:0,t0:0,end:18}; return; }
    const H=st.r==="oaci"?7:20, tS=st.r==="sv"?1:st.r==="nv"?5:2, tE=tS+H, D=st.e?EAT:ETA, lim=Math.max(ETA,st.e?EAT:ETA)+30, vec=st.v!=="awy";
    sg(0,2,64,80,"try"); if(vec){ sg(2,tE-3,80,80,"hold"); sg(tE-3,tE,80,80,"join"); } else sg(2,tE,80,80,"hold"); sg(tE,tE+4,80,120,"fpl"); sg(tE+4,ETA,120,120,"route"); if(st.e) sg(ETA,EAT,120,120,"iaf"); sg(D,D+9,120,20,"app"); sg(D+9,D+13,20,0,"app");
    MK=[{t:0,l:L("⚡ fallo · 7600","⚡ failure · 7600")},{t:tS,l:st.r==="sv"?L("▶ reloj: 7600","▶ clock: 7600"):st.r==="nv"?L("▶ reloj: no notifica","▶ clock: no report"):L("▶ reloj: nivel alcanzado","▶ clock: level reached"),c:"#ffc94d"},{t:tE,l:`${H} min ✓`,c:"#ffc94d"},{t:ETA,l:st.e?"ETA":L("ETA · desciende","ETA · descend"),c:st.e?"#dfe8f1":"#6ee7a0",v:1}];
    if(vec) MK.push({t:tE-3,l:st.v==="vec"?L("↪ ruta antes del punto significativo","↪ route before significant point"):L("↪ límite → ruta","↪ limit → route"),c:"#ff9f43"});
    if(st.e) MK.push({t:EAT,l:L("EAT · desciende","EAT · descend"),c:"#6ee7a0",v:1});
    info={H,tS,tE,D,lim,end:D+13,steps:[
      ["try",L("Intenta restablecer el contacto y pon <b>7600</b> (y/o ADS-B en modo de pérdida de comunicaciones). No es una emergencia: nada de 7700.","Try to re-establish contact and squawk <b>7600</b> (and/or ADS-B loss-of-communications mode). It is not an emergency: no 7700.")],
      ["hold",L(`Mantén el <b>último nivel y velocidad asignados</b> (o la altitud mínima, si es más alta) <b>${H} min</b> desde `,`Maintain the <b>last assigned level and speed</b> (or the minimum flight altitude, if higher) for <b>${H} min</b> from `)+(st.r==="sv"?L("que no notificaste o pusiste el <b>7600</b> (con vigilancia ATS, SERA).","the failure to report or setting <b>7600</b> (with ATS surveillance, SERA)."):st.r==="nv"?L("que <b>no pudiste notificar</b> en el punto obligatorio (sin vigilancia ATS, SERA).","the <b>failure to report</b> over the compulsory point (without ATS surveillance, SERA)."):L("lo <b>último</b> de: alcanzar el último nivel asignado, poner 7600 o no notificar (OACI, con vigilancia).","the <b>latest</b> of: reaching the last assigned level, setting 7600 or failing to report (ICAO, with surveillance)."))],
      ...(vec?[["join",st.v==="vec"?L("<b>Vectorado o RNAV sin límite</b>: vuelve a la ruta del plan vigente <b>no más tarde del siguiente punto significativo</b>, respetando la altitud mínima.","<b>Vectored or RNAV offset without a limit</b>: rejoin the current flight plan route <b>no later than the next significant point</b>, respecting the minimum flight altitude."):L("<b>Vectorado o RNAV con límite</b>: sigue hasta el <b>límite especificado</b> y después vuelve a la última ruta autorizada.","<b>Vectored or RNAV offset with a limit</b>: continue to the <b>specified limit</b>, then rejoin the last acknowledged route.")]]:[]),
      ["fpl",L("Después, <b>ajusta nivel y velocidad al plan de vuelo</b> vigente (FL120), el enmendado por los mensajes de retraso o modificación.","Then <b>adjust level and speed to the current flight plan</b> (FL120), as amended by delay or modification messages.")],
      ["route",L("Sigue la ruta hasta la radioayuda o el fijo que sirve al destino (IAF).","Follow the route to the navigation aid or fix serving the destination (IAF).")],
      ...(st.e?[["iaf",L("Espera sobre el IAF hasta la <b>EAT</b>: solo vale porque la <b>recibiste y la colacionaste</b>.","Hold over the IAF until the <b>EAT</b>: it only counts because you <b>received and acknowledged</b> it.")]]:[]),
      ["app",L(`Inicia el descenso a la <b>${st.e?"EAT":"ETA"}</b>${st.e?"":" del plan vigente (sin EAT colacionada)"}, haz la aproximación instrumental y aterriza, si es posible, en los <b>30 min</b> siguientes a la ETA o la EAT, la que sea más tarde (antes del minuto ${lim}). Sin noticias, el ATS declara INCERFA.`,`Start the descent at the <b>${st.e?"EAT":"ETA"}</b>${st.e?"":" of the current flight plan (no acknowledged EAT)"}, fly the instrument approach and land, if possible, within <b>30 min</b> after the ETA or the EAT, whichever is later (before minute ${lim}). With no news, ATS declares INCERFA.`)]]}; }
  const flAt=t=>{ for(const g of SG) if(t>=g.t0&&t<=g.t1) return g.f0+(g.f1-g.f0)*(g.t1>g.t0?(t-g.t0)/(g.t1-g.t0):0); return null; };
  const kAt=t=>{ for(const g of SG) if(t>=g.t0&&t<=g.t1) return g.k; return SG.length?SG[SG.length-1].k:"try"; };
  function say(force){ const k=kAt(T), done=T>=info.end-.01; let i=info.steps.findIndex(s=>s[0]===k); if(k==="try"&&T>=1&&st.w!=="vmc") i=0; if(st.w==="vmc") i=T<1?0:T<2?1:done?3:2; if(done&&st.w!=="vmc") i=info.steps.length-1;
    if(i===ph&&!force) return; ph=i;
    const head=st.w==="vmc"?L(`<b>Fallo en VMC</b> · ${st.r==="oaci"?"OACI":"SERA"}: `,`<b>Failure in VMC</b> · ${st.r==="oaci"?"ICAO":"SERA"}: `):L(`<b>IFR en IMC</b> · ${st.r==="sv"?"SERA, con vigilancia ATS":st.r==="nv"?"SERA, sin vigilancia ATS":"OACI Anexo 2, con vigilancia ATS"} · ${st.e?"con EAT":"sin EAT"}: `,`<b>IFR in IMC</b> · ${st.r==="sv"?"SERA, with ATS surveillance":st.r==="nv"?"SERA, without ATS surveillance":"ICAO Annex 2, with ATS surveillance"} · ${st.e?"with EAT":"no EAT"}: `);
    u.out.innerHTML=head+(st.w==="vmc"?L("el reloj de 20/7 min y la EAT no se aplican.","the 20/7-minute clock and the EAT do not apply."):L(`mantienes FL80 <b>${info.H} min</b> y aterrizas antes del minuto <b>${info.lim}</b>.`,`you keep FL80 for <b>${info.H} min</b> and land before minute <b>${info.lim}</b>.`))+`<ol class="cf">${info.steps.map((s,j)=>`<li class="${j===i?"on":""}">${s[1]}</li>`).join("")}</ol>`; }
  function draw(){ const d=Math.min(2,window.devicePixelRatio||1), cw=c.clientWidth||320, w=Math.round(cw*d), h=Math.round(300*d); if(c.width!==w||c.height!==h){ c.width=w; c.height=h; }
    const x=c.getContext("2d"); x.setTransform(d,0,0,d,0,0); const W=cw, Hh=300, sm=W<480, fs=sm?10.5:12;
    const Lf=sm?30:40, Rr=10, Tp=26+4*(fs+4), Bt=34, px=t=>Lf+(W-Lf-Rr)*t/XM, py=f=>Tp+(Hh-Tp-Bt)*(1-f/YM);
    const g=x.createLinearGradient(0,0,0,Hh); g.addColorStop(0,"#0f1d2d"); g.addColorStop(1,"#162a40"); x.fillStyle=g; x.fillRect(0,0,W,Hh);
    x.fillStyle="#9fb3c8"; x.font=`600 ${fs-1}px system-ui,sans-serif`; x.textAlign="right";
    if(st.w==="imc"){ x.fillStyle="rgba(170,182,196,.13)"; x.fillRect(Lf,py(135),W-Lf-Rr,py(25)-py(135)); x.fillStyle="#9fb3c8"; x.fillText(L("en nubes (IMC)","in cloud (IMC)"),W-Rr-4,py(135)+fs+2); }
    else x.fillText(L("fuera de nubes (VMC)","clear of cloud (VMC)"),W-Rr-4,py(135)+fs+2);
    x.strokeStyle="rgba(223,232,241,.18)"; x.lineWidth=1; x.font=`${fs-1}px system-ui,sans-serif`; x.fillStyle="#9fb3c8"; x.textAlign="right";
    for(const f of [0,40,80,120]){ x.beginPath(); x.moveTo(Lf,py(f)); x.lineTo(W-Rr,py(f)); x.stroke(); x.fillText(f?"FL"+f:L("suelo","ground"),Lf-4,py(f)+4); }
    x.textAlign="center"; for(let t=0;t<=90;t+=sm?20:10){ x.fillText(t+"′",px(t),Hh-Bt+16); } x.fillText(L("minutos desde el fallo","minutes since the failure"),px(XM/2),Hh-4);
    if(st.w==="imc"){ const a=Math.max(ETA,st.e?EAT:ETA); x.fillStyle="rgba(110,231,160,.10)"; x.fillRect(px(a),py(135),px(info.lim)-px(a),py(0)-py(135)); x.fillStyle="#6ee7a0"; x.textAlign="center"; x.fillText(L("30 min para aterrizar","30 min to land"),px((a+info.lim)/2),py(0)-6);
      x.fillStyle="rgba(255,201,77,.16)"; x.fillRect(px(info.tS),py(98),px(info.tE)-px(info.tS),py(62)-py(98)); }
    x.lineCap="round"; x.lineJoin="round";
    for(const s of SG){ x.strokeStyle="rgba(223,232,241,.22)"; x.lineWidth=2; x.setLineDash([4,4]); x.beginPath(); x.moveTo(px(s.t0),py(s.f0)); x.lineTo(px(s.t1),py(s.f1)); x.stroke(); }
    x.setLineDash([]);
    for(const s of SG){ if(T<=s.t0) continue; const t1=Math.min(T,s.t1), f1=s.f0+(s.f1-s.f0)*(s.t1>s.t0?(t1-s.t0)/(s.t1-s.t0):0); x.strokeStyle=COL[s.k]; x.lineWidth=3.5; x.beginPath(); x.moveTo(px(s.t0),py(s.f0)); x.lineTo(px(t1),py(f1)); x.stroke();
      if(s.k==="iaf"){ x.lineWidth=1.6; for(let t=s.t0+1.5;t<t1-1;t+=3.2){ x.beginPath(); x.ellipse(px(t),py(120)-7,Math.max(5,px(1.4)-px(0)),6,0,0,7); x.stroke(); } } }
    x.font=`600 ${fs}px system-ui,sans-serif`; const lane=[-1e9,-1e9,-1e9,-1e9];
    for(const m of MK.slice().sort((a,b)=>a.t-b.t)){ const X=px(m.t); x.strokeStyle=m.c||"#ff8a80"; x.globalAlpha=m.v?.8:.55; x.lineWidth=1; x.setLineDash(m.v?[3,3]:[]); x.beginPath(); x.moveTo(X,Tp-4); x.lineTo(X,py(0)); x.stroke(); x.setLineDash([]); x.globalAlpha=1;
      const tw=x.measureText(m.l).width; let tx=X; if(tx-tw/2<2) tx=2+tw/2; if(tx+tw/2>W-2) tx=W-2-tw/2; let r=lane.findIndex(v=>v<tx-tw/2-6); if(r<0) r=lane.indexOf(Math.min(...lane)); lane[r]=tx+tw/2;
      x.textAlign="center"; x.fillStyle=m.c||"#ff8a80"; x.fillText(m.l,tx,Tp-8-r*(fs+4)); }
    const f=flAt(Math.min(T,info.end))??0, ax=px(Math.min(T,info.end)), ay=py(f); x.fillStyle="#fff"; x.beginPath(); x.arc(ax,ay,5,0,7); x.fill(); x.strokeStyle=COL[kAt(T)]; x.lineWidth=2; x.beginPath(); x.arc(ax,ay,9,0,7); x.stroke();
    let clk; if(st.w==="vmc") clk=`T+${Math.floor(T)}′ · ${info.code}`; else { const el2=Math.max(0,Math.min(T,info.tE)-info.tS), mm=Math.floor(el2), ss=Math.floor((el2-mm)*60); clk=T<info.tS?L(`⏱ ${info.H} min: aún no empieza`,`⏱ ${info.H} min: not started yet`):T<info.tE?L(`⏱ ${String(mm).padStart(2,"0")}:${String(ss).padStart(2,"0")} / ${info.H}:00 · mantén FL80`,`⏱ ${String(mm).padStart(2,"0")}:${String(ss).padStart(2,"0")} / ${info.H}:00 · keep FL80`):L(`⏱ ${info.H} min cumplidos ✓`,`⏱ ${info.H} min done ✓`); }
    x.textAlign="left"; x.font=`700 ${fs+1}px ui-monospace,Menlo,Consolas,monospace`; x.fillStyle=st.w==="imc"&&T>=info.tS&&T<info.tE?"#ffc94d":"#e9f0f7"; x.fillText(clk,8,fs+4); }
  function frame(now){ raf=0; if(!vis||document.hidden||!c||!c.isConnected) return; const dt=Math.min(.1,(now-(last||now))/1000); last=now;
    if(run){ if(T<info.end) T=Math.min(info.end,T+dt*5.5); else { wait+=dt; if(wait>3.5){ wait=0; T=0; ph=-1; } } }
    say(); draw(); raf=requestAnimationFrame(frame); }
  const kick=()=>{ if(!raf&&vis&&!document.hidden){ last=0; raf=requestAnimationFrame(frame); } };
  const reset=()=>{ build(); T=RM&&!run?info.end:0; wait=0; ph=-1; say(1); draw(); kick(); };
  function setup(){
    if(raf){ cancelAnimationFrame(raf); raf=0; } if(io){ io.disconnect(); io=null; }
    const B=(a,v,l)=>`<button type="button" ${a}="${v}" aria-pressed="${String(st[{"data-w":"w","data-r":"r","data-e":"e","data-v":"v"}[a]])===v?"true":"false"}">${l}</button>`;
    const ctl=`<span class="gl">${L("Condiciones","Conditions")}</span>`+B("data-w","imc","IMC")+B("data-w","vmc","VMC")
      +`<span class="gl">${L("Servicio y norma","Service and rules")}</span>`+B("data-r","sv",L("Con vigilancia ATS (SERA · 20 min)","With ATS surveillance (SERA · 20 min)"))+B("data-r","nv",L("Sin vigilancia ATS (SERA · 20 min)","Without ATS surveillance (SERA · 20 min)"))+B("data-r","oaci",L("OACI Anexo 2 · fuera de Europa, con vigilancia (7 min)","ICAO Annex 2 · outside Europe, with surveillance (7 min)"))
      +`<span class="gl">${L("Ruta en el momento del fallo","Route at the time of failure")}</span>`+B("data-v","awy",L("En la aerovía","On the airway"))+B("data-v","vec",L("Vectorado / RNAV sin límite","Vectored / RNAV without a limit"))+B("data-v","lim",L("Vectorado / RNAV con límite","Vectored / RNAV with a limit"))
      +`<span class="gl">${L("Aproximación","Approach")}</span>`+B("data-e","0",L("Sin EAT colacionada","No acknowledged EAT"))+B("data-e","1",L("Con EAT recibida y colacionada","EAT received and acknowledged"))
      +`<span class="gl">${L("Animación","Animation")}</span>`+`<button type="button" data-go="1">${L("↺ Repetir","↺ Replay")}</button><button type="button" data-pz="1" aria-pressed="${run?"false":"true"}">${run?L("⏸ Pausa","⏸ Pause"):L("▶ Seguir","▶ Resume")}</button>`;
    u=shell(el,L("Simulador · Fallo de comunicaciones: qué haces y cuándo","Simulator · Communications failure: what to do and when"),`<canvas height="300" role="img" aria-label="${L("Perfil de nivel frente a tiempo del procedimiento de fallo de comunicaciones","Level versus time profile of the communications failure procedure")}"></canvas>`,ctl,
      L("Perfil esquemático de un vuelo IFR que pierde la radio subiendo a su último nivel asignado (FL80; plan de vuelo FL120). ETA al fijo de destino (IAF) a los 45 min; EAT de ejemplo a los 58 min. Reloj acelerado. El 7601 solo existe bajo SERA (Europa).","Schematic profile of an IFR flight losing the radio while climbing to its last assigned level (FL80; flight plan FL120). ETA at the destination fix (IAF) at 45 min; example EAT at 58 min. Accelerated clock. 7601 only exists under SERA (Europe)."));
    c=u.q("canvas");
    const pick=(a,k)=>u.qa(`[${a}]`).forEach(b=>b.addEventListener("click",()=>{ st[k]=k==="e"?+b.getAttribute(a):b.getAttribute(a); u.qa(`[${a}]`).forEach(o=>o.setAttribute("aria-pressed",String(o===b))); reset(); }));
    pick("data-w","w"); pick("data-r","r"); pick("data-e","e"); pick("data-v","v");
    u.q("[data-go]").addEventListener("click",()=>{ run=true; const p=u.q("[data-pz]"); p.setAttribute("aria-pressed","false"); p.textContent=L("⏸ Pausa","⏸ Pause"); reset(); });
    u.q("[data-pz]").addEventListener("click",e=>{ run=!run; e.currentTarget.setAttribute("aria-pressed",String(!run)); e.currentTarget.textContent=run?L("⏸ Pausa","⏸ Pause"):L("▶ Seguir","▶ Resume"); kick(); });
    if("IntersectionObserver" in window){ io=new IntersectionObserver(es=>{ vis=es.some(e=>e.isIntersecting); if(vis) kick(); }); io.observe(c); } else vis=true;
    reset(); }
  document.addEventListener("visibilitychange",kick); window.addEventListener("resize",()=>{ if(c&&c.isConnected) draw(); });
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) setup(); });
  setup();
}};

V.vfrlab={t:"2D · VFR, VFR especial, VFR nocturno y plan de vuelo",
init(el){
  el.setAttribute("data-noi18n","");   // la lámina se pinta ella misma en ES o EN
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es, N=x=>String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,EN()?",":" ");
  const st={tab:"amsl",elev:2269,alt:3200,cls:"G",night:0,ctr:1,ceil:700,gv:1800,kind:"ctl",delay:20,tas0:300,tas:312,eta:3};
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const R=(k,lab,mn,mx,stp,unit)=>`<label>${lab}<input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${stp}" value="${st[k]}" aria-label="${lab}"><span class="rv"><output data-o="${k}"></output>${unit}</span></label>`;
  const tabs=()=>`<span class="gl">${L("Lámina","Plate")}</span>`+B("data-t","amsl",L("AMSL o AGL","AMSL or AGL"),st.tab==="amsl")+B("data-t","go",L("¿VFR, SVFR o nada?","VFR, SVFR or nothing?"),st.tab==="go")+B("data-t","fpl",L("Plan de vuelo","Flight plan"),st.tab==="fpl");
  let u=null;
  // ---------- 1 · AMSL o AGL ----------
  function figAmsl(){ return `<svg viewBox="0 0 420 300" style="max-width:640px;margin:0 auto" role="img" aria-label="${L("Corte vertical: elevación del aeródromo, 3 000 ft AMSL, 1 000 ft AGL y posición del avión","Vertical cut: aerodrome elevation, 3,000 ft AMSL, 1,000 ft AGL and aircraft position")}"></svg>`; }
  function drawAmsl(){ const s=u.q("svg"); const top=Math.min(14000,Math.max(4600,st.alt*1.3,st.elev+2300)), Y=v=>285-255*v/top, x0=8, x1=412;
    const band=Math.max(3000,st.elev+1000), agl=st.alt-st.elev, low=st.alt<=band, hi=st.alt>=10000, fg=st.cls==="G";
    let h=`<rect x="0" y="0" width="420" height="300" fill="#12202f"/>`;
    if(top>10000) h+=`<line x1="${x0}" x2="${x1}" y1="${Y(10000)}" y2="${Y(10000)}" stroke="#9fb3c8" stroke-dasharray="2 5"/><text x="${x1-2}" y="${Y(10000)-6}" text-anchor="end" font-size="14" fill="#9fb3c8">${N(10000)} ft AMSL · 8 km</text>`;
    h+=`<rect x="${x0}" y="${Y(band)}" width="${x1-x0}" height="${Y(0)-Y(band)}" fill="${fg?"rgba(110,231,160,.12)":"rgba(255,201,77,.10)"}"/>`;
    h+=`<path d="M${x0} ${Y(0)} L${x0} ${Y(st.elev*.85)} L80 ${Y(st.elev)} L360 ${Y(st.elev)} L395 ${Y(st.elev*.9)} L${x1} ${Y(st.elev*.9)} L${x1} ${Y(0)} Z" fill="#4b5d3a"/><rect x="130" y="${Y(st.elev)-3}" width="150" height="4" fill="#cfd8e2"/>`;
    h+=`<text x="205" y="${Math.min(296,Y(st.elev)+20)}" text-anchor="middle" font-size="14">${L("aeródromo","aerodrome")} ${N(st.elev)} ft</text>`;
    const ln=(v,c,t,dy)=>`<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${c}" stroke-width="2.5" stroke-dasharray="8 5"/><text x="${x0+4}" y="${Y(v)+dy}" font-size="14" fill="${c}" font-weight="700">${t}</text>`;
    const a3=3000, a1=st.elev+1000, close=Math.abs(Y(a3)-Y(a1))<20;
    h+=ln(a3,a3>=a1?"#ffc94d":"#9fb3c8",`${N(3000)} ft AMSL`,(a3>=a1||!close)?-6:17);
    h+=ln(a1,a1>a3?"#ffc94d":"#9fb3c8",`${N(1000)} ft AGL = ${N(a1)} ft AMSL`,(a1>a3||!close)?-6:17);
    const ay=Y(st.alt), ax=330; h+=`<g transform="translate(${ax} ${ay})"><path d="M-24 0 L20 0 L27 -3 L20 -1 Z" fill="#fff" stroke="#fff" stroke-width="2"/><path d="M-4 0 L-13 -11 L-7 -11 L6 0 Z M-4 0 L-13 11 L-7 11 L6 0 Z M-22 0 L-26 -8 L-22 -8 L-17 0 Z" fill="#fff"/></g>`;
    h+=`<line x1="${ax+34}" x2="${ax+34}" y1="${ay}" y2="${Y(st.elev)}" stroke="#7fd3ff" stroke-width="2"/><text x="${ax+30}" y="${(ay+Y(st.elev))/2+5}" text-anchor="end" font-size="14" font-weight="700" fill="#7fd3ff">${N(agl)} ft AGL</text><rect x="${ax-40}" y="${ay-36}" width="80" height="20" rx="4" fill="#12202f" opacity=".85"/><text x="${ax}" y="${ay-21}" text-anchor="middle" font-size="14" font-weight="700">${N(st.alt)} ft</text>`;
    h+=`<text x="${x1-2}" y="18" text-anchor="end" font-size="14" fill="#9fb3c8">${L("Clase","Class")} ${fg?"F / G":"B · C · D · E"}</text>`;
    s.innerHTML=h;
    const min=hi?L("<b>8 km</b> · 1 500 m y 1 000 ft de las nubes","<b>8 km</b> · 1,500 m and 1,000 ft from cloud"):(low&&fg?L("<b>5 km</b> · <b>libre de nubes</b> y con la <b>superficie a la vista</b> (1 500 m a 140 kt o menos si la autoridad lo permite)","<b>5 km</b> · <b>clear of cloud</b> with the <b>surface in sight</b> (1,500 m at 140 kt or less if the authority permits)"):L("<b>5 km</b> · <b>1 500 m</b> en horizontal y <b>1 000 ft</b> en vertical de las nubes","<b>5 km</b> · <b>1,500 m</b> horizontally and <b>1,000 ft</b> vertically from cloud"));
    u.out.innerHTML=L(`La franja baja acaba en lo más alto entre 3 000 ft AMSL y ${N(st.elev)} + 1 000 = ${N(a1)} ft AMSL → <b>${N(band)} ft AMSL</b>. Vuelas a ${N(st.alt)} ft AMSL (${N(agl)} ft AGL): `,`The lower band ends at the higher of 3,000 ft AMSL and ${N(st.elev)} + 1,000 = ${N(a1)} ft AMSL → <b>${N(band)} ft AMSL</b>. You fly at ${N(st.alt)} ft AMSL (${N(agl)} ft AGL): `)
      +(low?`<span class="ok">${L("dentro de la franja baja","inside the lower band")}</span>`:`<span class="bad">${L("por encima de la franja baja","above the lower band")}</span>`)+`.<br>${L("Mínimos VMC","VMC minima")}: ${min}.`+(low&&!fg?`<br>${L("En B, C, D y E la franja baja no cambia nada: «libre de nubes» solo vale en F y G.","In B, C, D and E the lower band changes nothing: «clear of cloud» only applies in F and G.")}`:"")+(agl<0?`<br><span class="bad">${L("Por debajo del aeródromo: sube el avión.","Below the aerodrome: raise the aircraft.")}</span>`:""); }
  // ---------- 2 · ¿VFR, SVFR o nada? ----------
  function figGo(){ return `<div class="vlg" role="img" aria-label="${L("Comparativa VFR, VFR especial y VFR nocturno","Comparison of VFR, Special VFR and night VFR")}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;padding:10px;background:#12202f"></div>`; }
  function drawGo(){ const s=u.q(".vlg"); const n=st.night, ctr=st.ctr, c=st.ceil, v=st.gv;
    const vfr=ctr? (c>=1500&&v>=5000):null, svfr=ctr&&!n&&c>=600&&v>=1500, cols=[
      {k:"vfr",t:L("VFR de día","VFR by day"),r:[L("Techo ≥ 1 500 ft (en CTR)","Ceiling ≥ 1,500 ft (in CTR)"),L("Visibilidad en tierra ≥ 5 km","Ground visibility ≥ 5 km"),L("8 o 5 km en vuelo","8 or 5 km in flight"),L("1 500 m · 1 000 ft de las nubes","1,500 m · 1,000 ft from cloud")],on:!n},
      {k:"svfr",t:L("VFR especial","Special VFR"),r:[L("Solo en un CTR · de día","CTR only · by day"),L("Techo ≥ 600 ft","Ceiling ≥ 600 ft"),L("Visibilidad ≥ 1 500 m","Visibility ≥ 1,500 m"),L("Libre de nubes · ≤ 140 kt IAS","Clear of cloud · ≤ 140 kt IAS")],on:!n&&ctr},
      {k:"nvfr",t:L("VFR nocturno","Night VFR"),r:[L("Techo ≥ 1 500 ft","Ceiling ≥ 1,500 ft"),L("5 km, sin reducciones","5 km, no reductions"),L("Plan de vuelo · radio","Flight plan · radio"),L("2 000 / 1 000 ft en 8 km","2,000 / 1,000 ft within 8 km")],on:!!n}];
    const ok={vfr:n?null:vfr,svfr:n?false:svfr,nvfr:n?(c>=1500&&v>=5000):null};
    s.innerHTML=cols.map(o=>{ const g=ok[o.k], col=g===true?"#6ee7a0":g===false?"#ff8a80":"#9fb3c8";
      return `<div style="border:${o.on?2.5:1}px solid ${col};border-radius:10px;padding:10px 12px;background:${o.on?"#1a2b3f":"#152232"};opacity:${o.on?1:.6};color:#dfe8f1;font:14px/1.4 system-ui,sans-serif"><div style="font-weight:800;font-size:16px;color:${col};margin-bottom:4px">${o.t}</div>${o.r.map(t=>`<div>• ${t}</div>`).join("")}<div style="font-weight:700;color:${col};margin-top:6px">${g===true?L("✓ se puede","✓ allowed"):g===false?L("✗ no se puede","✗ not allowed"):L("— no aplica aquí","— not applicable")}</div></div>`; }).join("");
    let t;
    if(!ctr) t=L("Fuera de un CTR <b>no existe el VFR especial</b>, y la regla de 1 500 ft y 5 km de SERA.5005(b) es para operar en un CTR. Fuera, el VFR depende de los mínimos VMC en vuelo (lámina «AMSL o AGL»).","Outside a CTR <b>Special VFR does not exist</b>, and the 1,500 ft and 5 km rule of SERA.5005(b) is for operating in a CTR. Outside, VFR depends on the in-flight VMC minima («AMSL or AGL» plate).")+(n?L(" De noche: techo ≥ 1 500 ft, 5 km y plan de vuelo si sales de las inmediaciones."," At night: ceiling ≥ 1,500 ft, 5 km and a flight plan if leaving the vicinity."):"");
    else if(n) t=(c>=1500&&v>=5000?L("<span class=\"ok\">VFR nocturno posible</span>: techo y visibilidad cumplen.","<span class=\"ok\">Night VFR possible</span>: ceiling and visibility are met."):L("<span class=\"bad\">No se puede volar VFR</span>: de noche hacen falta techo ≥ 1 500 ft y 5 km.","<span class=\"bad\">VFR not possible</span>: at night a ceiling ≥ 1,500 ft and 5 km are needed."))+L(" Y <b>el VFR especial no se aplica de noche</b>, aunque el techo pase de 600 ft."," And <b>Special VFR does not apply at night</b>, even with a ceiling above 600 ft.");
    else if(vfr) t=L("<span class=\"ok\">VFR normal</span>: techo ≥ 1 500 ft y visibilidad en tierra ≥ 5 km. No hace falta VFR especial.","<span class=\"ok\">Normal VFR</span>: ceiling ≥ 1,500 ft and ground visibility ≥ 5 km. No Special VFR needed.");
    else if(svfr) t=L("<span class=\"bad\">Por debajo de 1 500 ft o 5 km</span>: sin autorización no despegas, no aterrizas ni entras en el circuito. <span class=\"ok\">Con VFR especial, sí</span>: techo ≥ 600 ft y visibilidad ≥ 1 500 m; en vuelo, libre de nubes, superficie a la vista, 1 500 m y 140 kt IAS como máximo.","<span class=\"bad\">Below 1,500 ft or 5 km</span>: without a clearance you do not take off, land or enter the circuit. <span class=\"ok\">With Special VFR you can</span>: ceiling ≥ 600 ft and visibility ≥ 1,500 m; in flight, clear of cloud, surface in sight, 1,500 m and 140 kt IAS maximum.");
    else t=L("<span class=\"bad\">Ni VFR ni VFR especial</span>: ","<span class=\"bad\">Neither VFR nor Special VFR</span>: ")+(c<600?L("techo por debajo de 600 ft. ","ceiling below 600 ft. "):"")+(v<1500?L("Visibilidad en tierra por debajo de 1 500 m. El ATC aún puede autorizar el cruce del CTR sin aterrizar si el piloto informa de 1 500 m en vuelo.","Ground visibility below 1,500 m. ATC may still clear a transit of the CTR without landing if the pilot reports 1,500 m in flight."):"");
    u.out.innerHTML=t; }
  // ---------- 3 · Plan de vuelo ----------
  function figFpl(){ return `<svg viewBox="0 0 420 270" style="max-width:640px;margin:0 auto" role="img" aria-label="${L("Plazos del plan de vuelo antes y después de la EOBT","Flight plan time limits before and after the EOBT")}"></svg>`; }
  function drawFpl(){ const s=u.q("svg"); const P=[[-7200,12],[-180,120],[-60,175],[0,232],[15,262],[30,300],[60,362],[90,408]], X=m=>{ for(let i=1;i<P.length;i++) if(m<=P[i][0]){ const a=P[i-1],b=P[i]; return a[1]+(b[1]-a[1])*(m-a[0])/(b[0]-a[0]); } return 408; };
    let h=`<rect width="420" height="270" fill="#12202f"/><line x1="8" x2="412" y1="130" y2="130" stroke="#9fb3c8" stroke-width="2"/>`;
    h+=`<rect x="${X(-7200)}" y="112" width="${X(-180)-X(-7200)}" height="36" rx="4" fill="rgba(88,196,240,.22)" stroke="#58c4f0"/><text x="${(X(-7200)+X(-180))/2}" y="127" text-anchor="middle" font-size="13" font-weight="700" fill="#bfe8fb">ATFM</text><text x="${(X(-7200)+X(-180))/2}" y="143" text-anchor="middle" font-size="12.5" fill="#bfe8fb">${L("120 h → 3 h antes","120 h → 3 h before")}</text>`;
    const mk=(m,lab,c,up,sub,lv)=>{ const x=X(m), y0=up?(lv?40:70):130, y1=up?130:(lv?236:196); return `<line x1="${x}" x2="${x}" y1="${y0}" y2="${y1}" stroke="${c}" stroke-width="2"/><text x="${x}" y="${up?y0-6:y1+15}" text-anchor="middle" font-size="14" font-weight="700" fill="${c}">${lab}</text>`+(sub?`<text x="${x}" y="${up?y0-22:y1+31}" text-anchor="middle" font-size="12.5" fill="#9fb3c8">${sub}</text>`:""); };
    h+=mk(-60,"−60 min","#58c4f0",1,L("fronteras · ATS","borders · ATS"),1);
    h+=mk(0,"EOBT","#ffffff",1,"",0);
    const act=st.kind==="ifr"?15:st.kind==="ctl"?30:60;
    h+=mk(15,"+15","#ffc94d",0,"NM",0)+mk(30,"+30","#ffc94d",0,L("controlado","controlled"),1)+mk(60,"+60","#ffc94d",0,L("no controlado","uncontrolled"),0);
    const xd=X(Math.min(90,st.delay)); h+=`<circle cx="${xd}" cy="130" r="9" fill="${st.delay>act?"#ff8a80":"#6ee7a0"}"/><text x="${Math.min(380,xd)}" y="${st.delay<8?100:104}" text-anchor="middle" font-size="13" fill="#dfe8f1">${st.delay}′</text>`;
    s.innerHTML=h;
    const kind=st.kind==="ifr"?L("IFR bajo ATFM","IFR under ATFM"):st.kind==="ctl"?L("vuelo controlado","controlled flight"):L("vuelo no controlado","uncontrolled flight");
    const dl=st.delay>act?L(`<span class="bad">Más de ${act} min</span>: `,`<span class="bad">More than ${act} min</span>: `)+(st.kind==="ifr"?L("comunica la nueva EOBT al Network Manager.","report the new EOBT to the Network Manager."):L("enmienda el plan o presenta otro y cancela el anterior.","amend the flight plan or file a new one and cancel the old one.")):L(`<span class="ok">Hasta ${act} min</span>: no hace falta tocar el plan por el retraso.`,`<span class="ok">Up to ${act} min</span>: no need to touch the flight plan for the delay.`);
    const pct=(st.tas-st.tas0)/st.tas0*100, tasOk=Math.abs(pct)<5;
    u.out.innerHTML=`<b>${kind}</b>, ${L("retraso","delay")} ${st.delay} min. ${dl}<br>${L("Cambio involuntario en crucero","Inadvertent change in cruise")}: TAS ${st.tas} ${L("frente a","vs")} ${st.tas0} kt = ${pct>=0?"+":""}${pct.toFixed(1).replace(".",EN()?".":",")} % → `+(tasOk?`<span class="ok">${L("menos del 5 %: nada que informar","less than 5 %: nothing to report")}</span>`:`<span class="bad">${L("±5 % o más: informa al ATS","±5 % or more: inform ATS")}</span>`)+` · ETA ${L("con","off by")} ${st.eta} min → `+(st.eta>2?`<span class="bad">${L("más de 2 min: da la ETA corregida","more than 2 min: give the revised ETA")}</span>`:`<span class="ok">${L("2 min o menos: no hace falta","2 min or less: not required")}</span>`)+`.<br>`+L("Plan presentado en vuelo (AFIL): al menos <b>10 min</b> antes del punto de entrada. Plan sin cerrar: <b>INCERFA</b> a los 30 min de la ETA.","Flight plan filed in flight (AFIL): at least <b>10 min</b> before the entry point. Flight plan not closed: <b>INCERFA</b> 30 min after the ETA."); }
  // ---------- montaje ----------
  function render(){
    const T={amsl:[figAmsl(),R("elev",L("Elevación del aeródromo","Aerodrome elevation"),0,5000,1," ft")+R("alt",L("Altitud del avión","Aircraft altitude"),500,12000,100," ft AMSL")+tabs()+`<span class="gl">${L("Espacio aéreo","Airspace")}</span>`+B("data-c","G",L("Clase F o G","Class F or G"),st.cls==="G")+B("data-c","D",L("Clase B, C, D o E","Class B, C, D or E"),st.cls==="D")+B("data-p","1",L("Cuatro Vientos: 2 269 ft · a 3 200 ft","Cuatro Vientos: 2,269 ft · at 3,200 ft"),0),drawAmsl,L("Corte vertical esquemático. La línea amarilla es el límite que manda: lo más alto entre 3 000 ft AMSL y 1 000 ft sobre el terreno.","Schematic vertical cut. The yellow line is the limit that applies: the higher of 3,000 ft AMSL and 1,000 ft above terrain.")],
      go:[figGo(),R("ceil",L("Techo","Ceiling"),0,3000,50," ft")+R("gv",L("Visibilidad en tierra","Ground visibility"),0,10000,100," m")+tabs()+`<span class="gl">${L("Situación","Situation")}</span>`+B("data-n","0",L("De día","By day"),!st.night)+B("data-n","1",L("De noche","At night"),!!st.night)+B("data-z","1",L("Dentro de un CTR","Inside a CTR"),!!st.ctr)+B("data-z","0",L("Fuera de un CTR","Outside a CTR"),!st.ctr),drawGo,L("Para despegar, aterrizar o entrar en el circuito de un aeródromo. Mueve el techo y la visibilidad, y cambia de día a noche.","To take off, land or enter the circuit of an aerodrome. Move the ceiling and visibility, and switch between day and night.")],
      fpl:[figFpl(),R("delay",L("Retraso sobre la EOBT","Delay after the EOBT"),0,90,1," min")+R("tas",L("TAS media en crucero (plan: 300 kt)","Average cruise TAS (plan: 300 kt)"),270,330,1," kt")+R("eta",L("Error de la ETA al siguiente punto","ETA error at the next point"),0,6,1," min")+tabs()+`<span class="gl">${L("Tipo de vuelo","Type of flight")}</span>`+B("data-y","ifr",L("IFR bajo ATFM","IFR under ATFM"),st.kind==="ifr")+B("data-y","ctl",L("Controlado","Controlled"),st.kind==="ctl")+B("data-y","unc",L("No controlado","Uncontrolled"),st.kind==="unc"),drawFpl,L("Escala de tiempo comprimida. Plazos de SERA.4001–4020 y SERA.8020(b).","Compressed time scale. Time limits from SERA.4001–4020 and SERA.8020(b).")]}[st.tab];
    u=shell(el,L("2D · VFR, VFR especial, VFR nocturno y plan de vuelo","2D · VFR, Special VFR, night VFR and flight plan"),T[0],T[1],T[3]);
    const fn=T[2];
    bind(el,o=>{ Object.keys(o).forEach(k=>{ st[k]=o[k]; setO(el,k,k==="gv"||k==="elev"||k==="alt"||k==="ceil"?N(o[k]):o[k]); }); fn(); });
    el.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("click",()=>{ st.tab=b.dataset.t; render(); }));
    const set=(a,k,num)=>el.querySelectorAll(`[${a}]`).forEach(b=>b.addEventListener("click",()=>{ st[k]=num?+b.getAttribute(a):b.getAttribute(a); render(); }));
    set("data-c","cls"); set("data-n","night",1); set("data-z","ctr",1); set("data-y","kind");
    el.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>{ st.elev=2269; st.alt=3200; render(); }));
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};

V.hydro={t:"2D · Hidroplaneo: presión del neumático, agua y velocidad",
init(el){
  el.setAttribute("data-noi18n","");   // la lámina se pinta ella misma en ES o EN
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es, F=(x,d)=>(+x).toFixed(d==null?0:d).replace(".",EN()?".":",");
  const st={psi:203,gs:110,surf:"flood",wheel:"rot",unit:"bar"};
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const BAR=14.5038;
  let u=null;
  function fig(){ return `<svg viewBox="0 0 420 250" style="max-width:640px;margin:0 auto" role="img" aria-label="${L("Neumático rodando sobre la pista: huella, agua y zona de contacto","Tyre rolling on the runway: footprint, water and contact zone")}"></svg>`; }
  function calc(){ const r=Math.sqrt(st.psi), vr=9*r, vn=7.7*r, vp=st.wheel==="rot"?vr:vn, wet=st.surf!=="dry";
    let kind="ok", c=1;
    if(st.surf==="flood"){ c=Math.max(0,1-Math.pow(st.gs/vp,2)); if(st.gs>=vp) kind="dyn"; else if(st.gs>=.85*vp) kind="near"; }
    if(st.surf==="film") c=.8;
    if(st.wheel==="lock"&&wet&&st.gs>=vn) kind="rev";
    else if(st.surf==="film"&&kind==="ok") kind="visc";
    return {r,vr,vn,vp,c,kind}; }
  function draw(){ const k=calc(), s=u.q("svg"), G=190, R0=58, lift=(k.kind==="dyn"||k.kind==="rev")?14:0, cy=G-R0-lift, cx=200;
    let h=`<rect width="420" height="250" fill="#12202f"/><rect x="0" y="${G}" width="420" height="60" fill="#3c4046"/><line x1="0" x2="420" y1="${G+30}" y2="${G+30}" stroke="#f4f4f0" stroke-width="3" stroke-dasharray="26 18" opacity=".55"/>`;
    // agua
    if(st.surf==="flood"){ h+=`<rect x="0" y="${G-16}" width="420" height="16" fill="#3b8fd6" opacity=".55"/><path d="M0 ${G-16} Q30 ${G-20} 60 ${G-16} T120 ${G-16} T180 ${G-16} T240 ${G-16} T300 ${G-16} T360 ${G-16} T420 ${G-16}" stroke="#9fd2ff" fill="none" stroke-width="1.5" opacity=".8"/>`; }
    if(st.surf==="film"){ h+=`<rect x="0" y="${G-3}" width="420" height="3" fill="#7fc4ff" opacity=".75"/>`; }
    // neumático
    h+=`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="#222a33" stroke="#05080c" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${R0-17}" fill="#5d6977"/><circle cx="${cx}" cy="${cy}" r="9" fill="#12202f"/>`;
    if(st.wheel==="rot") for(let i=0;i<6;i++){ const a=i*60*R+.4; h+=`<line x1="${cx+11*Math.cos(a)}" y1="${cy+11*Math.sin(a)}" x2="${cx+(R0-19)*Math.cos(a)}" y2="${cy+(R0-19)*Math.sin(a)}" stroke="#12202f" stroke-width="3"/>`; }
    else h+=`<line x1="${cx-40}" y1="${cy}" x2="${cx+40}" y2="${cy}" stroke="#ff8a80" stroke-width="3"/><line x1="${cx}" y1="${cy-40}" x2="${cx}" y2="${cy+40}" stroke="#ff8a80" stroke-width="3"/>`;
    // huella: zona 3 (contacto) en la parte de atrás; el resto, agua
    const FL=100, x0=cx-FL*.5, cw=FL*k.c;
    if(!lift){ if(st.surf==="flood"){ h+=`<path d="M${x0+cw} ${G} L${x0+FL} ${G} L${x0+FL+46} ${G-26} L${x0+FL+30} ${G-30} Z" fill="#9fd2ff" opacity=".85"/><text x="${x0+FL+6}" y="${G-34}" font-size="11" fill="#9fd2ff">${L("cuña de agua","water wedge")}</text>`; }
      h+=`<rect x="${x0}" y="${G-4}" width="${Math.max(0,cw)}" height="6" fill="${k.kind==="near"?"#ffc94d":"#6ee7a0"}" rx="2"/>`; }
    else h+=`<path d="M${x0-10} ${G-4} Q${cx} ${G-30} ${x0+FL+10} ${G-4}" fill="none" stroke="#9fd2ff" stroke-width="3" opacity=".9"/>`;
    if(k.kind==="rev"){ for(let i=0;i<7;i++){ const bx=x0+8+i*14, by=G-10-((i*7)%9); h+=`<circle cx="${bx}" cy="${by}" r="${3+(i%3)}" fill="#e9f0f7" opacity=".85"/>`; } h+=`<rect x="${x0-40}" y="${G-3}" width="40" height="3" fill="#1a1d21"/>`; }
    // flecha y etiqueta de zona
    h+=`<path d="M300 62 L370 62 M360 55 L370 62 L360 69" stroke="#9fb3c8" stroke-width="2" fill="none"/><text x="335" y="52" text-anchor="middle" font-size="12">${L("marcha","travel")}</text>`;
    const tag={ok:[L("Contacto completo","Full contact"),"#6ee7a0"],visc:[L("Viscoso: película fina sobre superficie lisa (ilustrativo)","Viscous: thin film on a smooth surface (illustrative)"),"#ffc94d"],near:[L("Cerca de Vp (umbral ilustrativo): la huella se acorta","Close to Vp (illustrative threshold): the footprint shrinks"),"#ffc94d"],dyn:[L("HIDROPLANEO DINÁMICO: el neumático flota","DYNAMIC HYDROPLANING: the tyre floats"),"#ff8a80"],rev:[L("GOMA REVERTIDA: vapor bajo el neumático","REVERTED RUBBER: steam under the tyre"),"#ff8a80"]}[k.kind];
    h+=`<text x="12" y="24" font-size="14" font-weight="700" fill="${tag[1]}">${tag[0]}</text>`;
    h+=`<text x="12" y="${G+48}" font-size="12" fill="#9fb3c8">${L("Contacto con la pista","Runway contact")}: ${Math.round(k.c*100)} %</text>`;
    s.innerHTML=h;
    const p=st.psi, bar=p/BAR, rr=k.r;
    const pr=st.unit==="bar"?`${F(bar,1)} bar × 14,5 = <b>${F(p)} psi</b>`.replace("14,5",EN()?"14.5":"14,5"):`<b>${F(p)} psi</b> (${F(bar,1)} bar)`;
    const msg={ok:L("<span class=\"ok\">Sin hidroplaneo</span>: la pista está seca.","<span class=\"ok\">No hydroplaning</span>: the runway is dry."),
      visc:L(`<span class="bad">Riesgo de hidroplaneo viscoso</span>: no depende de 9 √P. Una película muy fina sobre goma o pintura quita adherencia a <b>velocidades mucho menores</b> que el dinámico.`,`<span class="bad">Viscous hydroplaning risk</span>: it does not follow 9 √P. A very thin film over rubber or paint removes grip at <b>much lower speeds</b> than dynamic.`),
      near:L(`Faltan <b>${F(k.vp-st.gs)} kt</b> para Vp: el hidroplaneo dinámico está cerca.`,`<b>${F(k.vp-st.gs)} kt</b> short of Vp: dynamic hydroplaning is close.`),
      dyn:L(`<span class="bad">Hidroplaneo dinámico</span>: GS ${F(st.gs)} kt ≥ Vp ${F(k.vp)} kt. La cuña de agua levanta la huella y no hay frenada ni control direccional.`,`<span class="bad">Dynamic hydroplaning</span>: GS ${F(st.gs)} kt ≥ Vp ${F(k.vp)} kt. The water wedge lifts the footprint: no braking and no directional control.`),
      rev:L(`<span class="bad">Goma revertida</span>: rueda <b>bloqueada</b> a alta velocidad sobre pista mojada. El calor vaporiza el agua, la goma revierte y el vapor levanta el neumático.`,`<span class="bad">Reverted rubber</span>: <b>locked</b> wheel at high speed on a wet runway. Heat vaporises the water, the rubber reverts and the steam lifts the tyre.`)}[k.kind];
    const dyn=st.surf==="flood"&&k.kind==="ok"?L(`Por debajo de Vp (${F(k.vp)} kt): aún no hay hidroplaneo dinámico.`,`Below Vp (${F(k.vp)} kt): no dynamic hydroplaning yet.`):"";
    u.out.innerHTML=`${L("Presión","Pressure")}: ${pr}<br>${L("Rueda girando","Rotating wheel")}: 9 × √${F(p)} = <b>${F(k.vr)} kt</b> · ${L("sin girar o bloqueada","non-rotating or locked")}: 7,7 × √${F(p)} = <b>${F(k.vn)} kt</b><br>${msg} ${dyn}`.replace(/7,7/g,EN()?"7.7":"7,7");
  }
  function render(){
    const sl=`<label>${L("Presión del neumático","Tyre pressure")}<input type="range" data-k="psi" min="30" max="230" step="1" value="${st.psi}" aria-label="${L("Presión del neumático","Tyre pressure")}"><span class="rv"><output data-o="psi"></output></span></label>`
      +`<label>${L("Velocidad sobre el suelo (GS)","Ground speed (GS)")}<input type="range" data-k="gs" min="20" max="180" step="1" value="${st.gs}" aria-label="GS"><span class="rv"><output data-o="gs"></output> kt</span></label>`
      +`<span class="gl">${L("Unidad de la presión","Pressure unit")}</span>`+B("data-u","bar","bar",st.unit==="bar")+B("data-u","psi","psi",st.unit==="psi")
      +`<span class="gl">${L("Superficie","Surface")}</span>`+B("data-s","dry",L("Seca","Dry"),st.surf==="dry")+B("data-s","film",L("Película fina, lisa o con goma","Thin film, smooth or rubbered"),st.surf==="film")+B("data-s","flood",L("Agua estancada (más de 3 mm)","Standing water (over 3 mm)"),st.surf==="flood")
      +`<span class="gl">${L("Rueda","Wheel")}</span>`+B("data-w","rot",L("Girando","Rotating"),st.wheel==="rot")+B("data-w","nor",L("Sin girar (toma)","Non-rotating (touchdown)"),st.wheel==="nor")+B("data-w","lock",L("Bloqueada (frenada)","Locked (braking)"),st.wheel==="lock");
    u=shell(el,L("2D · Hidroplaneo: presión del neumático, agua y velocidad","2D · Hydroplaning: tyre pressure, water and speed"),fig(),sl,L("Modelo cualitativo de la huella: el contacto se reduce hasta cero cuando la GS llega a Vp. Las fórmulas 9 √P y 7,7 √P (P en psi, V en kt) son las del temario. La goma revertida se marca con rueda bloqueada, pista mojada y GS ≥ Vp sin girar (simplificación). El aviso de viscoso y el de «cerca de Vp» (85 % de Vp) son umbrales ilustrativos: no tienen fórmula de examen.","Qualitative footprint model: contact shrinks to zero when GS reaches Vp. The 9 √P and 7.7 √P formulas (P in psi, V in kt) are the syllabus ones. Reverted rubber is flagged with a locked wheel, a wet runway and GS ≥ non-rotating Vp (simplification). The viscous warning and the “close to Vp” warning (85 % of Vp) are illustrative thresholds: they have no exam formula."));
    bind(el,o=>{ st.psi=o.psi; st.gs=o.gs; setO(el,"psi",st.unit==="bar"?F(o.psi/BAR,1)+" bar":F(o.psi)+" psi"); setO(el,"gs",F(o.gs)); draw(); });
    const set=(a,k)=>el.querySelectorAll(`[${a}]`).forEach(b=>b.addEventListener("click",()=>{ st[k]=b.getAttribute(a); render(); }));
    set("data-u","unit"); set("data-s","surf"); set("data-w","wheel");
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};
V.wakevx={t:"2D · Estela turbulenta: vórtices vistos desde detrás y perfil seguro",
init(el){
  el.setAttribute("data-noi18n","");   // la lámina se pinta ella misma en ES o EN
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es, F=x=>String(Math.round(x));
  const st={tab:"rear",cat:"H",wind:"calm",t:12};
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const CAT={H:{span:60,fpm:400,cap:800},M:{span:34,fpm:300,cap:500}}, WIND={calm:{kt:0,life:3},light:{kt:4,life:3},strong:{kt:15,life:2}};
  let u=null;
  const tabs=()=>`<span class="gl">${L("Vista","View")}</span>`+B("data-t","rear",L("Desde detrás","From behind"),st.tab==="rear")+B("data-t","land",L("Perfil: aterrizar detrás","Profile: landing behind"),st.tab==="land")+B("data-t","to",L("Perfil: despegar detrás","Profile: taking off behind"),st.tab==="to");
  function fig(){ return `<svg viewBox="0 0 420 300" style="max-width:640px;margin:0 auto" role="img" aria-label="${L("Vista trasera de un avión con sus dos vórtices de punta de ala","Rear view of an aircraft with its two wingtip vortices")}"></svg>`; }
  // flecha circular: sentido horario (dir=1) o, reflejada, antihorario (dir=-1)
  const vort=(x,y,r,dir,op)=>{ const a0=-60*R, a1=230*R, p=a=>[x+r*Math.cos(a),y+r*Math.sin(a)], A=p(a0), Z=p(a1), ang=(a1+Math.PI/2)/R;
    const g=`<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(255,255,255,.06)"/><path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)} A${r} ${r} 0 1 1 ${Z[0].toFixed(1)} ${Z[1].toFixed(1)}" fill="none" stroke="#ffc94d" stroke-width="3.5" stroke-linecap="round"/><polygon points="0,-7 12,0 0,7" fill="#ffc94d" transform="translate(${Z[0].toFixed(1)} ${Z[1].toFixed(1)}) rotate(${ang.toFixed(1)})"/>`;
    return `<g opacity="${op.toFixed(2)}"${dir<0?` transform="translate(${2*x} 0) scale(-1 1)"`:""}>${g}</g>`; };
  function drawRear(){ const s=u.q("svg"), c=CAT[st.cat], w=WIND[st.wind], t=st.t/10, life=w.life, str=Math.max(0,1-t/life), z=Math.min(c.fpm*t,c.cap);
    const cx=210, y0=62, ypx=ft=>y0+ft*.18, sp=c.span*0.78*3, dm=w.kt*30.9*t, dpx=Math.min(80,dm*.25), vy=ypx(z), r=st.cat==="H"?26:19;
    let h=`<rect width="420" height="300" fill="#12202f"/><rect y="285" width="420" height="15" fill="#3c4046"/>`;
    // avión visto desde detrás
    const wl=c.span*3/2; h+=`<path d="M${cx-wl} ${y0-6} L${cx-8} ${y0} L${cx+8} ${y0} L${cx+wl} ${y0-6}" stroke="#e9f0f7" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${cx}" cy="${y0-2}" r="9" fill="#e9f0f7"/><rect x="${cx-2}" y="${y0-26}" width="4" height="20" fill="#e9f0f7"/><line x1="${cx-14}" x2="${cx+14}" y1="${y0-24}" y2="${y0-24}" stroke="#e9f0f7" stroke-width="3"/>`;
    if(st.cat==="H") [-1,1].forEach(k=>{ h+=`<circle cx="${cx+k*wl*.45}" cy="${y0+3}" r="4.5" fill="#9fb3c8"/>`; });
    h+=`<text x="12" y="20" font-size="12" fill="#9fb3c8">${L("Vista desde detrás","Seen from behind")}</text><rect x="268" y="8" width="144" height="18" rx="9" fill="rgba(255,201,77,.14)" stroke="#ffc94d" stroke-width="1"/><text x="340" y="21" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffc94d">${L("VALORES ILUSTRATIVOS","ILLUSTRATIVE VALUES")}</text>`;
    // trayectoria de origen
    h+=`<line x1="12" x2="408" y1="${y0}" y2="${y0}" stroke="#ff8a80" stroke-width="1.5" stroke-dasharray="6 6" opacity=".7"/><text x="14" y="${y0+16}" font-size="11" fill="#ff8a80">${L("trayectoria del avión","aircraft flight path")}</text>`;
    // vórtices: izquierdo horario, derecho antihorario
    const xl=cx-sp/2+dpx, xr=cx+sp/2+dpx;
    if(str>0.02){ h+=vort(xl,vy,r,1,Math.max(.25,str))+vort(xr,vy,r,-1,Math.max(.25,str)); h+=`<text x="${xl}" y="${vy+r+16}" text-anchor="middle" font-size="12" fill="#ffc94d">${L("↻ horario","↻ clockwise")}</text><text x="${xr}" y="${vy+r+16}" text-anchor="middle" font-size="12" fill="#ffc94d">${L("↺ antihorario","↺ anticlockwise")}</text>`;
      // aire que baja entre vórtices
      h+=`<path d="M${(xl+xr)/2} ${vy-12} v${r+6}" stroke="#7fd3ff" stroke-width="2.5" marker-end="url(#ah)"/><text x="${(xl+xr)/2}" y="${vy+r+40}" text-anchor="middle" font-size="11" fill="#7fd3ff">${L("aire que baja","downwash")}</text>`; }
    else h+=`<text x="210" y="${vy+4}" text-anchor="middle" font-size="14" fill="#6ee7a0">${L("Disipada (≈ "+life+" min · orientativo)","Dissipated (≈ "+life+" min · illustrative)")}</text>`;
    h+=`<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#7fd3ff"/></marker></defs>`;
    if(w.kt>0&&str>0.02) h+=`<path d="M20 ${y0+210} h60 m-9 -7 l9 7 l-9 7" stroke="#9fb3c8" stroke-width="2" fill="none"/><text x="20" y="${y0+198}" font-size="11" fill="#9fb3c8">${L("viento cruzado","crosswind")} ${w.kt} kt</text>`;
    s.innerHTML=h;
    u.out.innerHTML=`${L("Tiempo desde el paso","Time since the pass")}: <b>${(t).toFixed(1).replace(".",EN()?".":",")} min</b> · ${L("por debajo de la trayectoria","below the flight path")}: <b>${F(z)} ft</b> (${c.fpm} ft/min ${L("hasta","up to")} ${c.cap} ft) · ${L("deriva","drift")}: <b>${F(dm)} m</b> · ${L("intensidad","strength")}: <b>${Math.round(str*100)} %</b>`
      +`<br>${str<=0.02?`<span class="ok">${L("Ya se ha disipado. Regla práctica orientativa: en aire en calma, unos 3 min; la duración real depende del viento, la turbulencia y la estabilidad del aire.","Already dissipated. Rule of thumb (illustrative): in calm air, about 3 min; the real lifetime depends on wind, turbulence and air stability.")}</span>`:(t<2?`<span class="bad">${L("Aún intensa: la separación en tiempo (2–3 min) existe por esto.","Still strong: this is why the time separation (2–3 min) exists.")}</span>`:L("Pierde fuerza, pero sigue siendo peligrosa para un avión ligero.","Weaker, but still dangerous for a light aircraft."))}`;
  }
  function profile(kind){ const s=u.q("svg"); let h=`<rect width="420" height="300" fill="#12202f"/><rect y="230" width="420" height="70" fill="#3c4046"/><line x1="10" x2="410" y1="262" y2="262" stroke="#f4f4f0" stroke-width="3" stroke-dasharray="22 14" opacity=".5"/>`;
    const ln=(a,c,w,d)=>`<path d="${a}" stroke="${c}" stroke-width="${w}" fill="none" ${d?'stroke-dasharray="7 6"':""} stroke-linecap="round"/>`;
    if(kind==="land"){ const TD=250, MY=315, gs=(x)=>230-Math.max(0,(TD-x))*.30, mp=(x)=>230-Math.max(0,(MY-x))*.30-28;
      h+=`<path d="M20 ${gs(20)} L${TD} 230 L${TD+70} 245 L20 245 Z" fill="rgba(255,138,128,.16)"/>`;   // zona de estela bajo la senda
      h+=ln(`M20 ${gs(20)} L${TD} 230`,"#ff8a80",3,1)+ln(`M20 ${mp(20)} L${MY} 202 L${MY+10} 230`,"#6ee7a0",4);
      h+=`<line x1="${TD}" x2="${TD}" y1="218" y2="242" stroke="#ff8a80" stroke-width="3"/><text x="${TD}" y="256" text-anchor="end" font-size="12" fill="#ffb0b0">${L("su toma","its touchdown")}</text><line x1="${MY+10}" x2="${MY+10}" y1="218" y2="242" stroke="#6ee7a0" stroke-width="3"/><text x="410" y="276" text-anchor="end" font-size="12" fill="#b6f5cf">${L("tu toma: más allá","your touchdown: beyond")}</text>`;
      h+=`<text x="30" y="${mp(30)-10}" font-size="12" fill="#b6f5cf">${L("tú: por encima de su senda","you: above its path")}</text><text x="30" y="${gs(30)+16}" font-size="12" fill="#ffb0b0">${L("precedente (pesado) y su estela","preceding heavy and its wake")}</text>`;
      u.out.innerHTML=L("<b>Aterrizar detrás de un pesado</b>: vuela <b>por encima</b> de su senda y toma <b>más allá</b> de su punto de toma. Los vórtices bajan y no suben a tu senda.","<b>Landing behind a heavy</b>: fly <b>above</b> its path and touch down <b>beyond</b> its touchdown point. The vortices sink and do not rise into your path."); }
    else { const RO=210, MY2=150, cl=x=>230-Math.max(0,(x-RO))*.34, my=x=>230-Math.max(0,(x-MY2))*.46;
      h+=`<path d="M${RO} 230 L400 ${cl(400)} L400 236 L${RO} 236 Z" fill="rgba(255,138,128,.16)"/>`;
      h+=ln(`M10 230 L${RO} 230 L400 ${cl(400)}`,"#ff8a80",3,1)+ln(`M10 230 L${MY2} 230 L330 ${my(330)}`,"#6ee7a0",4);
      h+=`<line x1="${RO}" x2="${RO}" y1="216" y2="244" stroke="#ff8a80" stroke-width="3"/><text x="${RO+6}" y="212" font-size="12" fill="#ffb0b0">${L("su rotación","its rotation")}</text><line x1="${MY2}" x2="${MY2}" y1="216" y2="244" stroke="#6ee7a0" stroke-width="3"/><text x="${MY2-6}" y="212" text-anchor="end" font-size="12" fill="#b6f5cf">${L("tú rotas antes","you rotate before")}</text>`;
      h+=`<text x="330" y="${my(330)-10}" text-anchor="end" font-size="12" fill="#b6f5cf">${L("tú: por encima de su trayectoria","you: above its path")}</text>`;
      u.out.innerHTML=L("<b>Despegar detrás de un pesado</b>: empieza desde el principio de la pista, <b>rota antes</b> de su punto de rotación y sube <b>por encima</b> de su trayectoria. Desde una intersección: 3 min.","<b>Taking off behind a heavy</b>: use the start of the runway, <b>rotate before</b> its rotation point and climb <b>above</b> its path. From an intersection: 3 min."); }
    s.innerHTML=h; }
  function render(){
    const rear=st.tab==="rear";
    const ctl=rear?`<label>${L("Tiempo desde el paso","Time since the pass")}<input type="range" data-k="t" min="0" max="40" step="1" value="${st.t}" aria-label="${L("Tiempo","Time")}"><span class="rv"><output data-o="t"></output> min</span></label>`
        +tabs()+`<span class="gl">${L("Avión que genera la estela","Generating aircraft")}</span>`+B("data-c","H",L("Pesado","Heavy"),st.cat==="H")+B("data-c","M",L("Medio","Medium"),st.cat==="M")+`<span class="gl">${L("Viento","Wind")}</span>`+B("data-w","calm",L("Calma","Calm"),st.wind==="calm")+B("data-w","light",L("Cruzado flojo 4 kt","Light crosswind 4 kt"),st.wind==="light")+B("data-w","strong",L("Cruzado fuerte 15 kt","Strong crosswind 15 kt"),st.wind==="strong"):tabs();
    u=shell(el,L("2D · Estela turbulenta: vórtices vistos desde detrás y perfil seguro","2D · Wake turbulence: vortices seen from behind and the safe profile"),fig(),ctl,L("Modelo cualitativo (cifras del temario): los vórtices descienden 300–500 ft/min y se estabilizan unos 500–900 ft por debajo; en aire en calma duran ≈ 3 min (regla práctica orientativa, no un valor fijo). El viento fuerte los deshace antes; esa vida más corta y los umbrales del dibujo son ilustrativos. La deriva está escalada para que se vea.","Qualitative model (syllabus figures): vortices sink 300–500 ft/min and settle about 500–900 ft below; in calm air they last ≈ 3 min (rule of thumb, not a fixed value). Strong wind breaks them up sooner; that shorter life and the thresholds in the drawing are illustrative. Drift is scaled so it can be seen."));
    el.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("click",()=>{ st.tab=b.dataset.t; render(); }));
    if(rear){ bind(el,o=>{ st.t=o.t; setO(el,"t",(o.t/10).toFixed(1).replace(".",EN()?".":",")); drawRear(); });
      el.querySelectorAll("[data-c]").forEach(b=>b.addEventListener("click",()=>{ st.cat=b.dataset.c; render(); })); el.querySelectorAll("[data-w]").forEach(b=>b.addEventListener("click",()=>{ st.wind=b.dataset.w; render(); })); }
    else profile(st.tab);
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};

/* escena WebGL (r3d7.js): solo en ATPL; en la Fase Inicial o sin WebGL se ve el SVG de siempre */
const HD3=(svg,hd,st,ex)=>{ if(!svg||!document.documentElement.classList.contains("p13")||svg.closest('[data-ph="init"]')) return; if(svg._k3){ svg._k3.kick(); return; } svg._k3={kick(){}}; (window.F0HDQ=window.F0HDQ||[]).push({c:svg,o:{hd,st,ex},S:svg._k3}); };
V.taclr={t:"2D · Altimetría: altitud verdadera y margen sobre el obstáculo",
init(el){
  el.setAttribute("data-noi18n","");   // la lámina se pinta ella misma en ES o EN
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es;
  const N=(x,sgn)=>{ const v=Math.round(x), a=Math.abs(v), s=a>=1000?String(a).replace(/\B(?=(\d{3})+(?!\d))/g,EN()?",":"."):String(a); return (v<0?"−":(sgn&&v>0?"+":""))+s; };
  const P=x=>{ const v=Math.round(x*10)/10; return (v<0?"−":"")+String(Math.abs(v)).replace(".",EN()?".":","); };
  const PRE={
    fl100:{sub:1013,qnh:1003,elev:5000,ind:10000,dev:-20,obs:8327},
    q141:{sub:1023,qnh:1023,elev:0,ind:14100,dev:15,obs:15000},
    q4824:{sub:1021,qnh:983,elev:1650,ind:7500,dev:0,obs:1650}};
  const st=Object.assign({trap:false,pre:"fl100"},PRE.fl100);
  let u=null;
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const plane=(x,y,c,dash,op)=>`<g transform="translate(${x} ${y})" opacity="${op||1}"><path d="M-22 0 L14 -3 Q22 -3 24 0 Q22 3 14 3 L-22 3 Z M-6 -1 L4 -12 L9 -12 L4 -1 Z M-6 2 L2 10 L7 10 L3 2 Z M-22 0 L-26 -9 L-20 -9 L-15 -1 Z" fill="${dash?"none":c}" stroke="${c}" stroke-width="${dash?1.6:1}" ${dash?'stroke-dasharray="3 2"':""}/></g>`;
  function calc(){ const be=(st.sub-st.qnh)*27, alt=st.ind-be, h=alt-st.elev, pc=4*st.dev/10, te=pc/100*h, ta=alt+te, clr=ta-st.obs,
      teW=pc/100*alt, taW=alt+teW, clrW=taW-st.obs; return {be,alt,h,pc,te,ta,clr,teW,taW,clrW}; }
  function draw(){ const k=calc(), svg=u.q("svg");
    const mx=Math.max(st.ind,k.ta,k.alt,st.obs,st.elev,st.trap?k.taW:0), top=mx*1.12+1500, Y=f=>268-f*236/top, XS=50, XP=232;
    let h=`<rect width="420" height="300" fill="#12202f"/>`;
    const stp=top>16000?4000:top>8000?2000:1000;
    for(let f=0;f<=top;f+=stp){ h+=`<path d="M34 ${Y(f)}H420" stroke="#1d3147"/><text x="30" y="${Y(f)+4}" font-size="10" text-anchor="end" fill="#9fb3c8">${N(f)}</text>`; }
    // terreno: meseta de la estación, montaña y bajada
    const gS=Y(st.elev), gP=Y(st.obs), gR=Y(Math.max(0,Math.min(st.obs,st.elev)*.6));
    h+=`<path d="M34 ${gS} L110 ${gS} C150 ${gS} 190 ${gP+40} ${XP} ${gP} C280 ${gP+30} 330 ${gR} 420 ${gR} L420 268 L34 268 Z" fill="#2d3b2c" stroke="#6f8f5f" stroke-width="1.5"/>`;
    h+=`<path d="M${XP-14} ${gP+10} L${XP} ${gP} L${XP+12} ${gP+9}" stroke="#e9f0f7" stroke-width="2.5" fill="none" opacity=".75"/>`;
    h+=`<path d="M34 ${Y(0)}H420" stroke="#58c4f0" stroke-dasharray="5 4" opacity=".7"/><text x="414" y="${Y(0)-4}" font-size="10" text-anchor="end" fill="#58c4f0">MSL</text>`;
    // estación del QNH
    h+=`<path d="M${XS} ${gS} V${gS-22}" stroke="#dfe8f1" stroke-width="2"/><path d="M${XS} ${gS-22} L${XS+16} ${gS-18} L${XS} ${gS-14} Z" fill="#ffc94d"/><text x="${XS-4}" y="${gS+14}" font-size="10" fill="#dfe8f1">${L("Estación","Station")} · QNH ${st.qnh} · ${N(st.elev)} ft</text>`;
    // altura sobre la estación (la base del 4 %)
    if(k.h>0){ const xb=XS+34; h+=`<path d="M${xb} ${gS} V${Y(k.alt)}" stroke="#f6b73c" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M${xb-5} ${gS}H${xb+5}M${xb-5} ${Y(k.alt)}H${xb+5}" stroke="#f6b73c"/><text x="${xb+6}" y="${(gS+Y(k.alt))/2}" font-size="10" fill="#f6b73c">h = ${N(k.h)} ft</text><text x="${xb+6}" y="${(gS+Y(k.alt))/2+12}" font-size="9.5" fill="#f6b73c">${L("(base del 4 %)","(4 % base)")}</text>`; }
    // avión indicado (gris punteado), errores a la izquierda y etiquetas a la derecha
    h+=`<path d="M${XP-60} ${Y(st.ind)}H${XP+40}" stroke="#9fb3c8" stroke-dasharray="2 3"/>`+plane(XP,Y(st.ind),"#9fb3c8",true);
    const xa=XP-40, xt=XP-56, ar=(x,y1,y2,c,lab,ly)=>`<path d="M${x} ${y1} V${y2}" stroke="${c}" stroke-width="2.5"/><path d="M${x-4} ${y2+(y2>y1?-6:6)} L${x} ${y2} L${x+4} ${y2+(y2>y1?-6:6)}" stroke="${c}" fill="none" stroke-width="2"/><text x="${x-6}" y="${ly}" font-size="10" text-anchor="end" fill="${c}">${lab}</text>`;
    if(Math.abs(k.be)>=1) h+=ar(xa,Y(st.ind),Y(k.alt),"#58c4f0",N(-k.be,1),Math.min(Y(st.ind),Y(k.alt))-4);
    if(Math.abs(k.te)>=1) h+=ar(xt,Y(k.alt),Y(k.ta),"#f6b73c",N(k.te,1),Math.max(Y(k.alt),Y(k.ta))+13);
    if(st.trap){ h+=plane(388,Y(k.taW),"#ff8a80",true,.95)+`<text x="418" y="${Y(k.taW)+22}" font-size="9.5" text-anchor="end" fill="#ff8a80">${L("4 % AMSL","4 % AMSL")} ✗ ${N(k.taW)}</text>`; }
    const cc=k.clr<0?"#ff8a80":k.clr<1000?"#ffc94d":"#6ee7a0";
    const yI=Y(st.ind), yT=Y(k.ta), sep=Math.abs(yI-yT)<16;
    h+=`<text x="${XP+30}" y="${sep&&yI>yT?yI+16:yI-7}" font-size="10" fill="#9fb3c8">${L("Indicada","Indicated")} ${N(st.ind)}</text>`;
    h+=`<path d="M${XP} ${gP} V${yT+5}" stroke="${cc}" stroke-width="2" stroke-dasharray="${k.clr<0?"0":"5 3"}"/>`+plane(XP,yT,"#ffffff",false)
      +`<text x="${XP+30}" y="${sep&&yI<=yT?yT+16:yT-7}" font-size="10.5" font-weight="700" fill="#ffffff">${L("Verdadera","True")} ${N(k.ta)}</text>`;
    const ym=(gP+yT)/2+4, yc=Math.abs(ym-yT)<22?yT+32:ym;
    h+=`<text x="${XP-12}" y="${yc}" text-anchor="end" font-size="11" font-weight="700" fill="${cc}">${k.clr<0?L("¡IMPACTO!","IMPACT!"):(L("Margen","Clearance")+" "+N(k.clr))}</text>`;
    h+=`<text x="${XP}" y="${Math.min(282,gP+22)}" font-size="10" text-anchor="middle" fill="#dfe8f1">${N(st.obs)} ft</text>`;
    svg.innerHTML=h; HD3(svg,"taclr",()=>({sub:st.sub,qnh:st.qnh,elev:st.elev,ind:st.ind,dev:st.dev,obs:st.obs,trap:st.trap?1:0}),{calc});
    // paso a paso
    const dir=k.be>0?L("vas más bajo","you are lower"):k.be<0?L("vas más alto","you are higher"):L("sin error","no error");
    const tdir=k.te<0?L("con frío, hacia abajo","cold, downwards"):k.te>0?L("con calor, hacia arriba","warm, upwards"):L("sin error","no error");
    const status=k.clr<0?`<span class="bad">${L("por debajo del obstáculo","below the obstacle")}</span>`:k.clr<1000?`<span class="bad">${L("menos de 1.000 ft","less than 1,000 ft")}</span>`:`<span class="ok">${L("1.000 ft o más","1,000 ft or more")}</span>`;
    let o=`<ol class="cf">`
      +`<li class="on">${L("Error barométrico","Barometric error")}: (${st.sub} − ${st.qnh}) × 27 = <b>${N(Math.abs(k.be))} ft</b> (${dir}) → ${L("altitud","altitude")} ${N(st.ind)} ${k.be>=0?"−":"+"} ${N(Math.abs(k.be))} = <b>${N(k.alt)} ft</b></li>`
      +`<li class="on">${L("Altura sobre la estación del QNH","Height above the QNH station")}: ${N(k.alt)} − ${N(st.elev)} = <b>${N(k.h)} ft</b>${k.h<0?" · "+L("el avión está por debajo de la estación: la regla del 4 % deja de tener sentido","the aircraft is below the station: the 4 % rule no longer makes sense"):""}</li>`
      +`<li class="on">${L("Error de temperatura","Temperature error")}: 4 % × ${P(st.dev/10)} = <b>${P(k.pc)} %</b> ${L("de","of")} ${N(k.h)} = <b>${N(k.te,1)} ft</b> (${tdir})</li>`
      +`<li class="on">${L("Altitud verdadera","True altitude")}: ${N(k.alt)} ${k.te>=0?"+":"−"} ${N(Math.abs(k.te))} = <b>${N(k.ta)} ft</b></li>`
      +`<li class="on">${L("Margen sobre el obstáculo","Clearance over the obstacle")}: ${N(k.ta)} − ${N(st.obs)} = <b>${N(k.clr)} ft</b> · ${status}</li></ol>`;
    if(st.trap) o+=`<span class="bad">${L("Trampa","Trap")}</span>: ${L("si aplicas el","if you apply the")} ${P(Math.abs(k.pc))} % ${L("a la altitud AMSL","to the AMSL altitude")} (${N(k.alt)}) ${L("sale","you get")} ${N(Math.abs(k.teW))} ft ${k.teW<0?L("hacia abajo","downwards"):L("hacia arriba","upwards")} → ${N(k.taW)} ft · ${L("margen","clearance")} ${N(k.clrW)} ft. ${Math.abs(k.clrW-k.clr)<1?L("Aquí coincide porque la estación está al nivel del mar.","Here it matches because the station is at sea level."):L("Es la opción equivocada típica.","It is the typical wrong option.")}<br>`;
    if(st.pre==="q141"&&st.ind===14100&&st.obs===15000&&st.dev===15) o+=L("Pregunta de los 14.100 ft: el examen hace 6 % de 15.000 = 900 → 15.000 − 900 = <b>14.100</b>. Aquí el 6 % va sobre la lectura (14.100) y da ≈ 15.000: es la misma respuesta, solo cambia el redondeo.","The 14,100 ft question: the exam does 6 % of 15,000 = 900 → 15,000 − 900 = <b>14,100</b>. Here the 6 % is applied to the reading (14,100) and gives ≈ 15,000: same answer, only the rounding differs.");
    if(st.pre==="q4824"&&st.obs===1650&&st.elev===1650) o+=L("Aquí el «obstáculo» es el terreno de B: el margen es la <b>altura sobre B</b>. La altitud verdadera (6.474 ft) es el distractor.","Here the «obstacle» is the terrain at B: the clearance is the <b>height above B</b>. The true altitude (6,474 ft) is the distractor.");
    u.out.innerHTML=o;
  }
  function render(){
    const r=(id,lab,min,max,step,unit)=>`<label>${lab}<input type="range" data-k="${id}" min="${min}" max="${max}" step="${step}" value="${st[id]}" aria-label="${lab}"><span class="rv"><output data-o="${id}"></output>${unit}</span></label>`;
    const sl=r("sub",L("Subescala del altímetro","Altimeter subscale"),950,1050,1," hPa")
      +r("qnh",L("QNH real en la zona","Actual QNH in the area"),950,1050,1," hPa")
      +r("elev",L("Elevación de la estación del QNH","Elevation of the QNH station"),0,8000,10," ft")
      +r("ind",L("Altitud indicada","Indicated altitude"),1000,20000,50," ft")
      +r("dev",L("Desviación ISA","ISA deviation"),-30,30,1," °C")
      +r("obs",L("Elevación de la montaña o del terreno","Elevation of the mountain or terrain"),0,18000,1," ft")
      +`<span class="gl">${L("Casos de clase","Class cases")}</span>`+B("data-p","fl100",L("FL100 sobre el pico de 8.327 ft","FL100 over the 8,327 ft peak"),st.pre==="fl100")+B("data-p","q141",L("Lectura para 15.000 ft con ISA +15","Reading for 15,000 ft at ISA +15"),st.pre==="q141")+B("data-p","q4824",L("De 1021 a 983 hPa: altura en B","From 1021 to 983 hPa: height at B"),st.pre==="q4824")
      +`<span class="gl">${L("Trampa","Trap")}</span>`+B("data-t","1",L("Ver el error de aplicar el 4 % sobre la altitud AMSL","Show the error of applying 4 % to the AMSL altitude"),st.trap);
    u=shell(el,L("2D · Altimetría: altitud verdadera y margen sobre el obstáculo","2D · Altimetry: true altitude and clearance over the obstacle"),
      `<svg viewBox="0 0 420 300" style="max-width:720px;margin:0 auto" role="img" aria-label="${L("Corte vertical con la estación del QNH, la montaña y el avión indicado y verdadero","Vertical cross-section with the QNH station, the mountain and the indicated and true aircraft")}"></svg>`,sl,
      L("Modelo de examen: 27 ft por hPa y 4 % por cada 10 °C de desviación ISA aplicado a la altura sobre la estación que da el QNH. Gris punteado: donde crees que estás (indicada). Azul: error barométrico. Naranja: error de temperatura. Blanco: donde estás de verdad. El margen sale verde con 1.000 ft o más, ámbar por debajo y rojo si estás por debajo del obstáculo.",
        "Exam model: 27 ft per hPa and 4 % per 10 °C of ISA deviation applied to the height above the station giving the QNH. Dotted grey: where you think you are (indicated). Blue: barometric error. Orange: temperature error. White: where you really are. Clearance shows green at 1,000 ft or more, amber below that and red if you are below the obstacle."));
    bind(el,o=>{ ["sub","qnh","elev","ind","dev","obs"].forEach(k=>{ if(o[k]!=null) st[k]=o[k]; });
      setO(el,"sub",st.sub); setO(el,"qnh",st.qnh); setO(el,"elev",N(st.elev)); setO(el,"ind",N(st.ind)); setO(el,"dev",(st.dev>0?"+":st.dev<0?"−":"")+Math.abs(st.dev)); setO(el,"obs",N(st.obs)); draw(); });
    el.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>{ st.pre=b.getAttribute("data-p"); Object.assign(st,PRE[st.pre]); render(); }));
    el.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("click",()=>{ st.trap=!st.trap; render(); }));
    el.querySelectorAll("input[type=range]").forEach(i=>i.addEventListener("input",()=>{ if(st.pre){ st.pre=""; el.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed","false")); } }));
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};
V.stabmtn={t:"2D · Estabilidad: la parcela que sube por la montaña",
init(el){
  el.setAttribute("data-noi18n","");
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es;
  const T=x=>{ const v=Math.round(x*10)/10; return (v>0?"+":v<0?"−":"")+String(Math.abs(v)).replace(".",EN()?".":",")+" °C"; };
  const D=x=>String(Math.round(x*10)/10).replace(".",EN()?".":",");
  const NF=x=>{ const a=Math.round(x); return a>=1000?String(a).replace(/\B(?=(\d{3})+(?!\d))/g,EN()?",":"."):String(a); };
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  const st={elr:2,ts:15,hk:10,par:"both",salr:1.5};
  const DALR=3;
  let u=null;
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  function cls(){ const e=st.elr, s=st.salr;
    if(e<s) return ["stable",L("ESTABILIDAD ABSOLUTA","ABSOLUTE STABILITY"),"#6ee7a0",L("ELR menor que SALR y DALR: seca y saturada bajan","ELR lower than SALR and DALR: dry and saturated both sink")];
    if(e===s) return ["nsat",L("NEUTRA PARA EL AIRE SATURADO","NEUTRAL FOR SATURATED AIR"),"#ffc94d",L("ELR = SALR: la saturada se queda donde la dejes; la seca baja","ELR = SALR: the saturated parcel stays where it is left; the dry one sinks")];
    if(e<DALR) return ["cond",L("INESTABILIDAD CONDICIONAL","CONDITIONAL INSTABILITY"),"#ffc94d",L("SALR menor que ELR menor que DALR: la seca baja, la saturada sube","SALR lower than ELR lower than DALR: dry sinks, saturated rises")];
    if(e===DALR) return ["ndry",L("NEUTRA PARA EL AIRE SECO","NEUTRAL FOR DRY AIR"),"#ffc94d",L("ELR = DALR: la seca se queda donde la dejes; la saturada sube","ELR = DALR: the dry parcel stays where it is left; the saturated one rises")];
    return ["unst",L("INESTABILIDAD ABSOLUTA","ABSOLUTE INSTABILITY"),"#ff8a80",L("ELR mayor que DALR y SALR: seca y saturada suben","ELR higher than DALR and SALR: dry and saturated both rise")]; }
  function draw(){ const svg=u.q("svg"), hk=st.hk, te=st.ts-st.elr*hk, td=st.ts-DALR*hk, tsat=st.ts-st.salr*hk, c=cls();
    const G=270, TOP=118, Xb=40, Xs=196;   // base y cima de la ladera de barlovento
    let h=`<rect width="420" height="330" fill="#12202f"/>`;
    // montaña
    h+=`<path d="M0 ${G} L${Xb} ${G} C110 ${G-10} 150 ${TOP+70} ${Xs} ${TOP} C240 ${TOP+70} 270 ${G-12} 300 ${G} L0 ${G} Z" fill="#2d3b2c" stroke="#6f8f5f" stroke-width="1.5"/>`;
    h+=`<path d="M${Xs-14} ${TOP+12} L${Xs} ${TOP} L${Xs+12} ${TOP+10}" stroke="#e9f0f7" stroke-width="2.5" fill="none" opacity=".75"/>`;
    h+=`<path d="M0 ${G}H300" stroke="#6f8f5f"/><text x="6" y="${G+16}" font-size="10" fill="#9fb3c8">${L("Superficie","Surface")} ${T(st.ts)}</text>`;
    h+=`<path d="M${Xs+30} ${G} V${TOP}" stroke="#9fb3c8" stroke-dasharray="3 3"/><text x="${Xs+34}" y="${(G+TOP)/2}" font-size="10" fill="#9fb3c8">${NF(hk*1000)} ft</text>`;
    // trayectoria por la ladera y partícula animada
    const path=`M${Xb+6} ${G-10} C110 ${G-18} 150 ${TOP+60} ${Xs-6} ${TOP-6}`;
    h+=`<path id="smp" d="${path}" stroke="#ffc94d" stroke-width="1.6" stroke-dasharray="4 4" fill="none" opacity=".8"/>`;
    h+=`<circle cx="${Xb+6}" cy="${G-14}" r="9" fill="#ffc94d" opacity=".9"/><text x="${Xb+6}" y="${G-30}" font-size="10" text-anchor="middle" fill="#ffc94d">${T(st.ts)}</text>`;
    if(!RM) h+=`<circle r="4" fill="#ffc94d"><animateMotion dur="3.6s" repeatCount="indefinite" path="${path}"/></circle>`;
    // entorno en la cima
    h+=`<rect x="${Xs+34}" y="${TOP-46}" width="70" height="30" rx="5" fill="#0f1b29" stroke="#dfe8f1"/><text x="${Xs+69}" y="${TOP-34}" font-size="9.5" text-anchor="middle" fill="#9fb3c8">${L("Entorno","Environment")}</text><text x="${Xs+69}" y="${TOP-21}" font-size="11.5" font-weight="700" text-anchor="middle" fill="#ffffff">${T(te)}</text>`;
    // parcelas en la cima con su destino
    const show=st.par==="both"?[["dry",td],["sat",tsat]]:st.par==="dry"?[["dry",td]]:[["sat",tsat]];
    show.forEach(([kind,tp],i)=>{ const x=Xs-(show.length===2?(i===0?50:-6):22), y=TOP-34, d=tp-te, up=d>0, eq=Math.abs(d)<.05, col=kind==="dry"?"#f6b73c":"#58c4f0";
      h+=`<circle cx="${x}" cy="${y}" r="17" fill="${col}" opacity=".22" stroke="${col}" stroke-width="2"/><text x="${x}" y="${y-2}" font-size="9" text-anchor="middle" fill="${col}">${kind==="dry"?L("Seca","Dry"):L("Saturada","Saturated")}</text><text x="${x}" y="${y+10}" font-size="10.5" font-weight="700" text-anchor="middle" fill="#ffffff">${T(tp)}</text>`;
      if(eq) h+=`<text x="${x}" y="${y-22}" font-size="10" text-anchor="middle" fill="#ffc94d">=</text>`;
      else if(up){ h+=`<path d="M${x} ${y-19} V${y-40} M${x-5} ${y-33} L${x} ${y-40} L${x+5} ${y-33}" stroke="${col}" stroke-width="2.4" fill="none"/>`;
        if(kind==="sat") h+=`<path d="M${x-26} ${y-44} q4 -14 16 -10 q6 -12 18 -6 q12 -4 14 8 q10 2 6 10 z" fill="#e9f0f7" opacity=".85"/>`; }
      else h+=`<path d="M${x-13} ${y+12} L${x-38} ${y+40} M${x-37} ${y+31} L${x-38} ${y+40} L${x-29} ${y+39}" stroke="${col}" stroke-width="2.4" fill="none"/>`; });
    // perfil vertical (derecha): ELR, DALR, SALR desde la misma temperatura de superficie
    const PX=312, PW=100, PY0=G, PY1=TOP-30, tmin=Math.min(td,te,tsat,st.ts)-3, tmax=Math.max(te,tsat,st.ts)+3, Xt=t=>PX+(t-tmin)/(tmax-tmin)*PW, Yh=f=>PY0-(f/hk)*(PY0-PY1);
    h+=`<rect x="${PX-6}" y="${PY1-14}" width="${PW+12}" height="${PY0-PY1+30}" rx="6" fill="#0f1b29"/>`;
    h+=`<text x="${PX+PW/2}" y="${PY1-3}" font-size="9.5" text-anchor="middle" fill="#9fb3c8">${L("T con la altura","T with height")}</text>`;
    const ln=(t1,col,dash,w)=>`<path d="M${Xt(st.ts)} ${Yh(0)} L${Xt(t1)} ${Yh(hk)}" stroke="${col}" stroke-width="${w||2}" ${dash?`stroke-dasharray="${dash}"`:""} fill="none"/>`;
    h+=ln(te,"#ffffff",0,2.6)+ln(td,"#f6b73c","5 3")+ln(tsat,"#58c4f0","5 3");
    h+=`<text x="${Xt(te)+4}" y="${Yh(hk)+16}" font-size="9" fill="#ffffff">ELR</text>`;
    h+=`<text x="${PX+2}" y="${PY0+12}" font-size="9" fill="#f6b73c">DALR ${DALR}</text><text x="${PX+PW-2}" y="${PY0+12}" font-size="9" text-anchor="end" fill="#58c4f0">SALR ${D(st.salr)}</text>`;
    h+=`<text x="${PX+PW/2}" y="${PY0+24}" font-size="8.5" text-anchor="middle" fill="#9fb3c8">${L("→ más caliente","→ warmer")}</text>`;
    // clasificación
    h+=`<rect x="8" y="${G+28}" width="${Math.min(292,18+c[1].length*7.6)}" height="24" rx="5" fill="${c[2]}"/><text x="16" y="${G+45}" font-size="12.5" font-weight="800" fill="#12202f">${c[1]}</text>`;
    svg.innerHTML=h; HD3(svg,"stab",()=>({elr:st.elr,ts:st.ts,hk:st.hk,par:st.par,salr:st.salr}),{cls});
    const verb=(tp)=>{ const d=tp-te; return Math.abs(d)<.05?L("igual que el entorno: neutra","same as the environment: neutral"):d>0?`<span class="ok">${D(d)} °C ${L("más caliente","warmer")}</span> → ${L("menos densa, <b>sigue subiendo</b> y forma nube","less dense, <b>keeps rising</b> and forms cloud")}`:`<span class="bad">${D(-d)} °C ${L("más fría","colder")}</span> → ${L("más densa, <b>vuelve a bajar</b> y disipa la nube","denser, <b>sinks back</b> and dissipates cloud")}`; };
    let o=`${L("Entorno en la cima","Environment at the summit")}: ${D(st.ts)} − ${D(st.elr)} × ${hk} = <b>${T(te)}</b><br>`;
    if(st.par!=="sat") o+=`${L("Parcela seca (DALR 3)","Dry parcel (DALR 3)")}: ${D(st.ts)} − 3 × ${hk} = <b>${T(td)}</b> · ${verb(td)}<br>`;
    if(st.par!=="dry") o+=`${L("Parcela saturada (SALR","Saturated parcel (SALR")} ${D(st.salr)}): ${D(st.ts)} − ${D(st.salr)} × ${hk} = <b>${T(tsat)}</b> · ${verb(tsat)}<br>`;
    o+=`<b>${c[1]}</b>: ${c[3]}.`;
    u.out.innerHTML=o;
  }
  function render(){
    const r=(id,lab,min,max,step,unit)=>`<label>${lab}<input type="range" data-k="${id}" min="${min}" max="${max}" step="${step}" value="${st[id]}" aria-label="${lab}"><span class="rv"><output data-o="${id}"></output>${unit}</span></label>`;
    const sl=r("elr",L("Gradiente del entorno (ELR)","Environmental lapse rate (ELR)"),0,5,.5," °C/1000 ft")
      +r("ts",L("Temperatura en superficie","Surface temperature"),-10,30,1," °C")
      +r("hk",L("Altura de la cima","Summit height"),2,12,1," × 1000 ft")
      +`<span class="gl">${L("ELR de la pizarra","ELR from the board")}</span>`+B("data-e","1","ELR 1",st.elr===1)+B("data-e","2","ELR 2",st.elr===2)+B("data-e","4","ELR 4",st.elr===4)
      +`<span class="gl">${L("Parcela","Parcel")}</span>`+B("data-a","dry",L("Seca (RH menor del 100 %)","Dry (RH below 100 %)"),st.par==="dry")+B("data-a","sat",L("Saturada (con nube)","Saturated (with cloud)"),st.par==="sat")+B("data-a","both",L("Las dos","Both"),st.par==="both")
      +`<span class="gl">SALR</span>`+B("data-s","1.5",L("1,5 °C/1000 ft (clase)","1.5 °C/1000 ft (class)"),st.salr===1.5)+B("data-s","1.8",L("1,8 °C/1000 ft (muchos bancos)","1.8 °C/1000 ft (many banks)"),st.salr===1.8);
    u=shell(el,L("2D · Estabilidad: la parcela que sube por la montaña","2D · Stability: the parcel climbing the mountain"),
      `<svg viewBox="0 0 420 330" style="max-width:720px;margin:0 auto" role="img" aria-label="${L("Parcela de aire que sube por la ladera hasta la cima y su temperatura frente al entorno","Air parcel rising up the slope to the summit and its temperature against the environment")}"></svg>`,sl,
      L("La parcela se enfría a la DALR (3 °C/1.000 ft) si está seca y a la SALR si está saturada; el entorno, a su ELR. En la cima se comparan: si la parcela queda más caliente que el entorno, sube; si queda más fría, baja. A la derecha, las tres rectas desde la misma temperatura de superficie. Los valores por defecto son los de la pizarra de clase: +15 °C y 10.000 ft.",
        "The parcel cools at the DALR (3 °C/1,000 ft) when dry and at the SALR when saturated; the environment, at its ELR. At the summit they are compared: if the parcel ends up warmer than the environment, it rises; if colder, it sinks. On the right, the three lines from the same surface temperature. The defaults are those from the class board: +15 °C and 10,000 ft."));
    bind(el,o=>{ st.elr=o.elr; st.ts=o.ts; st.hk=o.hk; setO(el,"elr",D(st.elr)); setO(el,"ts",(st.ts>0?"+":st.ts<0?"−":"")+Math.abs(st.ts)); setO(el,"hk",st.hk);
      el.querySelectorAll("[data-e]").forEach(b=>b.setAttribute("aria-pressed",+b.getAttribute("data-e")===st.elr?"true":"false")); draw(); });
    const set=(a,fn)=>el.querySelectorAll(`[${a}]`).forEach(b=>b.addEventListener("click",()=>{ fn(b.getAttribute(a)); render(); }));
    set("data-e",v=>{ st.elr=+v; }); set("data-a",v=>{ st.par=v; }); set("data-s",v=>{ st.salr=+v; });
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};

V.trig={t:"2D · Los 5 triggers: qué empuja al aire a subir",
init(el){
  el.setAttribute("data-noi18n","");
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es;
  const D=x=>String(Math.round(x*10)/10).replace(".",EN()?".":",");
  const T=x=>{ const v=Math.round(x*10)/10; return (v>0?"+":v<0?"−":"")+String(Math.abs(v)).replace(".",EN()?".":",")+" °C"; };
  const NF=x=>{ const a=Math.round(x); return a>=1000?String(a).replace(/\B(?=(\d{3})+(?!\d))/g,EN()?",":"."):String(a); };
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  const st={k:"oro",h:8,hum:"wet",ter:2,fro:"cold",tur:"unst"};
  const TS=15, ELR=2, DALR=3, SALR=1.5;
  let u=null;
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const G=250;
  const cloud=(x,y,s,c)=>`<g fill="${c||"#e9f0f7"}" opacity=".92"><circle cx="${x}" cy="${y}" r="${12*s}"/><circle cx="${x+13*s}" cy="${y-7*s}" r="${14*s}"/><circle cx="${x+28*s}" cy="${y}" r="${12*s}"/><rect x="${x-2*s}" y="${y}" width="${32*s}" height="${10*s}" rx="${5*s}"/></g>`;
  const arr=(x1,y1,x2,y2,c,w)=>{ const a=Math.atan2(y2-y1,x2-x1), h=7; return `<g stroke="${c}" fill="${c}" stroke-width="${w||2.2}" stroke-linecap="round"><path d="M${x1} ${y1}L${x2} ${y2}" fill="none"/><path d="M${x2} ${y2}L${(x2-h*Math.cos(a-.45)).toFixed(1)} ${(y2-h*Math.sin(a-.45)).toFixed(1)}L${(x2-h*Math.cos(a+.45)).toFixed(1)} ${(y2-h*Math.sin(a+.45)).toFixed(1)}Z" stroke-width="1"/></g>`; };
  const mov=(path,dur,c,r)=>RM?"":`<circle r="${r||4}" fill="${c}"><animateMotion dur="${dur}s" repeatCount="indefinite" path="${path}"/></circle>`;
  const chip=(txt,col)=>`<rect x="10" y="${G+14}" width="${Math.min(400,txt.length*7.6+24)}" height="24" rx="5" fill="${col}"/><text x="22" y="${G+31}" font-size="12.5" font-weight="800" fill="#12202f">${txt}</text>`;
  function oro(){ const hk=st.h, td=st.hum==="wet"?12:0, base=(TS-td)*400/1000, Y=k=>G-k*15.5;
    const pt=k=>k<=base?TS-DALR*k:TS-DALR*base-SALR*(k-base), te=TS-ELR*hk, tp=pt(hk), un=tp>te+.05;
    const top=Y(hk), Xp=210;
    let h=`<path d="M0 ${G} L50 ${G} C110 ${G-6} 150 ${top+40} ${Xp} ${top} C260 ${top+40} 300 ${G-6} 360 ${G} L420 ${G}" fill="#2d3b2c" stroke="#6f8f5f" stroke-width="1.5"/>`;
    if(base<hk){ const yb=Y(base); h+=`<path d="M0 ${yb}H420" stroke="#9fb3c8" stroke-dasharray="5 4" opacity=".7"/><text x="414" y="${yb-4}" font-size="11" text-anchor="end" fill="#9fb3c8">${L("Base de nube","Cloud base")} ≈ ${NF(base*1000)} ft</text>`;
      const xs=50+(Xp-50)*Math.min(1,(base)/hk)*.85; h+=cloud(xs+20,yb-6,.9); }
    const path=`M58 ${G-8} C110 ${G-16} 150 ${top+30} ${Xp-6} ${top-8}`;
    h+=`<path d="${path}" stroke="#ffc94d" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>`+mov(path,3.4,"#ffc94d");
    if(un){ h+=cloud(Xp-22,top-40,1.1)+cloud(Xp-14,top-70,1)+arr(Xp,top-12,Xp,top-95,"#ff8a80"); }
    else { const p2=`M${Xp+4} ${top-6} C260 ${top+30} 300 ${G-30} 350 ${G-10}`; h+=`<path d="${p2}" stroke="#7fc8ff" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>`+arr(330,G-24,352,G-12,"#7fc8ff"); }
    h+=`<text x="${Xp+16}" y="${top+4}" font-size="12" font-weight="700" fill="#e9f0f7">${NF(hk*1000)} ft</text>`;
    h+=`<text x="10" y="${G+52}" font-size="12" fill="#9fb3c8">${T(TS)} · ${L("rocío","dew pt")} ${T(td)} · ELR 2 · DALR 3 · SALR ${D(1.5)}</text>`;
    h+=chip(un?L("INESTABLE: sigue subiendo → Cu / Cb","UNSTABLE: keeps rising → Cu / Cb"):L("ESTABLE: vuelve a bajar (subside)","STABLE: sinks back (subsides)"),un?"#ff8a80":"#6ee7a0");
    let o=`${L("Cima","Summit")} ${NF(hk*1000)} ft: ${L("entorno","environment")} ${D(TS)} − 2 × ${D(hk)} = <b>${T(te)}</b>. `;
    o+=base<hk?`${L("Parcela: DALR hasta la base","Parcel: DALR up to the base")} (${NF(base*1000)} ft, ${T(pt(base))}) ${L("y SALR por encima","and SALR above")} → <b>${T(tp)}</b>. `:`${L("Parcela seca todo el ascenso (DALR)","Parcel dry all the way up (DALR)")} → <b>${T(tp)}</b>. `;
    o+=un?`<span class="ok">${D(tp-te)} °C ${L("más cálida","warmer")}</span>: ${L("menos densa, <b>inestable</b>","less dense, <b>unstable</b>")}.`:`<span class="bad">${D(te-tp)} °C ${L("más fría","colder")}</span>: ${L("más densa, <b>estable</b>","denser, <b>stable</b>")}.`;
    if(st.hum==="wet") o+=` ${L("Con aire húmedo, a partir de ≈ 3.600 ft la parcela ya queda más cálida que el entorno.","With moist air, above ≈ 3,600 ft the parcel is already warmer than the environment.")}`;
    return [h,o]; }
  function ter(){ let h=`<circle cx="60" cy="55" r="22" fill="#ffc94d"/>`;
    for(let i=0;i<8;i++){ const a=i*Math.PI/4; h+=`<path d="M${60+28*Math.cos(a)} ${55+28*Math.sin(a)}L${60+38*Math.cos(a)} ${55+38*Math.sin(a)}" stroke="#ffc94d" stroke-width="2.5"/>`; }
    h+=arr(80,75,190,G-6,"#ffc94d",1.6)+`<path d="M0 ${G}H420" stroke="#6f8f5f" stroke-width="2"/><rect x="170" y="${G-4}" width="80" height="6" rx="3" fill="#ff8a80"/><text x="210" y="${G+12}" font-size="11" text-anchor="middle" fill="#ff8a80">${L("suelo caliente","hot ground")}</text>`;
    const p=`M210 ${G-10} C200 ${G-60} 222 ${G-110} 210 ${st.ter===2?95:G-70}`;
    h+=`<path d="${p}" stroke="#ff8a80" stroke-width="1.4" stroke-dasharray="3 4" fill="none"/>`+mov(p,2.8,"#ff8a80",6);
    if(st.ter===1){ for(let i=0;i<4;i++){ const x=120+i*55, y=G-34-(i%2)*14; h+=`<path d="M${x} ${y} a10 10 0 1 1 -2 -6" stroke="#9fb3c8" stroke-width="1.6" fill="none"/>`; } h+=`<text x="210" y="${G-96}" font-size="12" text-anchor="middle" fill="#9fb3c8">${L("turbulencia a baja cota","low-level turbulence")}</text>`; }
    else { h+=cloud(185,85,1.2)+cloud(200,60,1)+`<text x="300" y="80" font-size="12" fill="#e9f0f7">Cu → TCU → Cb</text>`; }
    h+=`<text x="330" y="150" font-size="12" fill="#7fc8ff">${L("aire frío alrededor","cold air around")}</text>`;
    h+=chip(st.ter===1?L("1º efecto: TURBULENCIA BAJA","1st effect: LOW-LEVEL TURBULENCE"):L("2º efecto: NUBE CONVECTIVA","2nd effect: CONVECTIVE CLOUD"),"#ffc94d");
    return [h,L("El sol calienta el <b>suelo</b>, no el aire; el suelo calienta la capa de aire pegada a él, que se vuelve más cálida y menos densa que el entorno y sube en burbujas. Primero da <b>turbulencia a baja cota</b>; si sigue el calentamiento y hay humedad, <b>nube convectiva</b>. También ocurre sobre fábricas y centrales.","The sun heats the <b>ground</b>, not the air; the ground heats the layer of air in contact with it, which becomes warmer and less dense than its surroundings and rises in bubbles. First it gives <b>low-level turbulence</b>; if heating continues and there is moisture, <b>convective cloud</b>. It also happens over factories and power stations.")]; }
  function fro(){ const c=st.fro==="cold"; let h=`<path d="M0 ${G}H420" stroke="#6f8f5f" stroke-width="2"/>`;
    if(c){ h+=`<path d="M0 ${G} L0 70 C60 90 120 170 170 ${G} Z" fill="#2b5a86" opacity=".75"/><path d="M170 ${G} C120 170 60 90 0 70 L0 0 L420 0 L420 ${G} Z" fill="#7a3434" opacity=".45"/>`;
      h+=arr(180,G-20,150,120,"#ff8a80")+arr(220,G-15,190,110,"#ff8a80")+cloud(130,90,1.3)+cloud(150,55,1.1)+`<text x="40" y="${G-20}" font-size="12" fill="#cfe6ff">${L("aire frío","cold air")}</text><text x="290" y="${G-40}" font-size="12" fill="#ffd0c9">${L("aire cálido","warm air")}</text>`;
      h+=chip(L("FRENTE FRÍO: subida brusca → Cb, chubascos","COLD FRONT: abrupt lift → Cb, showers"),"#7fc8ff"); }
    else { h+=`<path d="M420 ${G} L0 ${G} L420 120 Z" fill="#2b5a86" opacity=".75"/><path d="M0 ${G} L420 120 L420 0 L0 0 Z" fill="#7a3434" opacity=".45"/>`;
      h+=arr(60,G-14,200,G-62,"#ff8a80")+arr(200,G-70,340,G-118,"#ff8a80");
      h+=`<text x="380" y="108" font-size="11" fill="#e9f0f7" text-anchor="end">CS</text><path d="M300 112H380" stroke="#e9f0f7" stroke-width="3" opacity=".6"/><text x="270" y="150" font-size="11" fill="#e9f0f7">AS</text><path d="M200 154H290" stroke="#e9f0f7" stroke-width="6" opacity=".6"/><text x="90" y="196" font-size="11" fill="#e9f0f7">NS</text><path d="M60 200H170" stroke="#cfd8e3" stroke-width="12" opacity=".7"/>`;
      h+=`<text x="300" y="${G-14}" font-size="12" fill="#cfe6ff">${L("aire frío","cold air")}</text><text x="40" y="70" font-size="12" fill="#ffd0c9">${L("aire cálido","warm air")}</text>`;
      h+=chip(L("FRENTE CÁLIDO: subida lenta → nubes en capa","WARM FRONT: slow lift → layer cloud"),"#ffc94d"); }
    return [h,L("Cualquier frente obliga al aire <b>cálido</b> a subir sobre el frío: es un trigger. En el frente frío la cuña fría empuja de golpe (pendiente fuerte, convección, Cb); en el cálido el aire cálido trepa despacio por una pendiente suave (CS, AS, NS y lluvia continua).","Any front forces the <b>warm</b> air to rise over the cold air: it is a trigger. At a cold front the cold wedge pushes abruptly (steep slope, convection, Cb); at a warm front the warm air climbs slowly up a gentle slope (CS, AS, NS and continuous rain).")]; }
  function con(){ let h=`<path d="M0 ${G}H420" stroke="#6f8f5f" stroke-width="2"/>`;
    h+=arr(20,G-20,180,G-20,"#7fc8ff")+arr(400,G-20,240,G-20,"#7fc8ff")+arr(200,G-30,200,120,"#ff8a80")+arr(225,G-30,232,125,"#ff8a80")+arr(178,G-30,170,125,"#ff8a80");
    if(!RM) h+=mov(`M30 ${G-20} L200 ${G-20} L205 110`,3,"#ffc94d")+mov(`M390 ${G-20} L220 ${G-20} L215 110`,3,"#ffc94d");
    h+=cloud(175,90,1.3)+cloud(190,62,1.1)+`<text x="210" y="${G+12}" font-size="11.5" text-anchor="middle" fill="#ffc94d">${L("punto de convergencia","convergence point")}</text>`;
    h+=`<text x="10" y="30" font-size="12" fill="#9fb3c8">${L("Borrasca (L) o ITCZ","Low (L) or ITCZ")}</text>`;
    h+=chip(L("CONVERGENCIA → el aire solo puede subir","CONVERGENCE → the air can only go up"),"#ff8a80");
    return [h,L("Cuando el aire de superficie converge, la única salida es <b>hacia arriba</b>. Pasa en las <b>bajas</b> (escala regional) y en la <b>ITCZ</b>, el ecuador térmico donde chocan los alisios de los dos hemisferios: sigue al sol, más al norte en el verano boreal y más al sur en el invierno.","When surface air converges, the only way out is <b>upwards</b>. It happens in <b>lows</b> (regional scale) and at the <b>ITCZ</b>, the thermal equator where the trade winds of both hemispheres meet: it follows the sun, further north in the northern summer and further south in winter.")]; }
  function tur(){ const un=st.tur==="unst"; let h=`<path d="M0 ${G} L40 ${G} C80 ${G-10} 100 120 140 110 C170 140 190 ${G-6} 230 ${G} L420 ${G}" fill="#2d3b2c" stroke="#6f8f5f" stroke-width="1.5"/>`;
    h+=arr(10,95,120,95,"#9fb3c8")+arr(10,75,120,75,"#9fb3c8");
    for(let i=0;i<4;i++){ const x=200+i*50, y=G-30-(i%2)*18; h+=`<path d="M${x} ${y} a12 12 0 1 1 -3 -7" stroke="#9fb3c8" stroke-width="1.8" fill="none"/>`; }
    h+=un?arr(300,G-60,300,110,"#ff8a80")+cloud(280,95,1.1):arr(330,G-80,330,G-58,"#7fc8ff")+arr(300,150,300,G-70,"#7fc8ff");
    h+=`<text x="300" y="${un?72:140}" font-size="12" text-anchor="middle" fill="${un?"#ff8a80":"#7fc8ff"}">${un?L("inestable: sigue subiendo","unstable: keeps rising"):L("estable: vuelve a bajar","stable: sinks back")}</text>`;
    h+=chip(L("TURBULENCIA: el trigger más local","TURBULENCE: the most local trigger"),"#9fb3c8");
    return [h,L("El viento fuerte sobre terreno rugoso o a sotavento de una montaña forma remolinos que levantan el aire de las capas bajas. Es el trigger más <b>local</b>. Si ese aire es <b>inestable</b>, sigue subiendo; si es <b>estable</b>, vuelve a bajar.","Strong wind over rough ground or in the lee of a mountain forms eddies that lift the low-level air. It is the most <b>local</b> trigger. If that air is <b>unstable</b>, it keeps rising; if it is <b>stable</b>, it sinks back.")]; }
  function draw(){ const svg=u.q("svg"); const r=({oro,ter,fro,con,tur})[st.k]();
    svg.innerHTML=`<rect width="420" height="310" fill="#12202f"/>`+r[0]; u.out.innerHTML=r[1]; HD3(svg,"trig",()=>({k:st.k,h:st.h,hum:st.hum,ter:st.ter,fro:st.fro,tur:st.tur}),{}); }
  function render(){
    const tabs=B("data-t","oro",L("1 · Orográfico","1 · Orographic"),st.k==="oro")+B("data-t","ter",L("2 · Térmico","2 · Thermal"),st.k==="ter")+B("data-t","fro",L("3 · Frontal","3 · Frontal"),st.k==="fro")+B("data-t","con",L("4 · Convergencia","4 · Convergence"),st.k==="con")+B("data-t","tur",L("5 · Turbulencia","5 · Turbulence"),st.k==="tur");
    let ex="";
    if(st.k==="oro") ex=`<label>${L("Altura de la montaña","Mountain height")}<input type="range" data-k="h" min="1" max="10" step=".5" value="${st.h}" aria-label="${L("Altura de la montaña","Mountain height")}"><span class="rv"><output data-o="h"></output> × 1000 ft</span></label>`
      +B("data-m","wet",L("Aire húmedo (rocío 12 °C)","Moist air (dew point 12 °C)"),st.hum==="wet")+B("data-m","dry",L("Aire seco (rocío 0 °C)","Dry air (dew point 0 °C)"),st.hum==="dry")+B("data-p","2",L("Colina 2.000 ft","2,000 ft hill"),st.h===2)+B("data-p","8",L("Montaña 8.000 ft","8,000 ft mountain"),st.h===8);
    if(st.k==="ter") ex=B("data-s","1",L("1º efecto","1st effect"),st.ter===1)+B("data-s","2",L("2º efecto","2nd effect"),st.ter===2);
    if(st.k==="fro") ex=B("data-f","cold",L("Frente frío","Cold front"),st.fro==="cold")+B("data-f","warm",L("Frente cálido","Warm front"),st.fro==="warm");
    if(st.k==="tur") ex=B("data-u","unst",L("Aire inestable","Unstable air"),st.tur==="unst")+B("data-u","stab",L("Aire estable","Stable air"),st.tur==="stab");
    u=shell(el,L("2D · Los 5 triggers: qué empuja al aire a subir","2D · The 5 triggers: what makes the air rise"),
      `<svg viewBox="0 0 420 310" style="max-width:720px;margin:0 auto" role="img" aria-label="${L("Esquema del trigger elegido","Diagram of the selected trigger")}"></svg>`,tabs+ex,
      L("Elige un trigger. En el orográfico, mueve la altura de la montaña y cambia entre aire húmedo y seco: la parcela sube a la DALR (3 °C/1.000 ft) hasta saturarse y a la SALR (1,5) por encima, y en la cima se compara con el entorno (ELR 2).","Choose a trigger. In the orographic one, move the mountain height and switch between moist and dry air: the parcel rises at the DALR (3 °C/1,000 ft) until saturated and at the SALR (1.5) above, and at the summit it is compared with the environment (ELR 2)."));
    if(st.k==="oro") bind(el,o=>{ st.h=o.h; setO(el,"h",D(st.h)); el.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",+b.getAttribute("data-p")===st.h?"true":"false")); draw(); });
    else draw();
    const set=(a,fn)=>el.querySelectorAll(`[${a}]`).forEach(b=>b.addEventListener("click",()=>{ fn(b.getAttribute(a)); render(); }));
    set("data-t",v=>{ st.k=v; }); set("data-m",v=>{ st.hum=v; }); set("data-p",v=>{ st.h=+v; }); set("data-s",v=>{ st.ter=+v; }); set("data-f",v=>{ st.fro=v; }); set("data-u",v=>{ st.tur=v; });
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};
V.inver={t:"2D · Inversiones térmicas: los 5 orígenes y su perfil de temperatura",
init(el){
  el.setAttribute("data-noi18n","");
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es;
  const D=x=>String(Math.round(x*100)/100).replace(".",EN()?".":",");
  const NF=x=>{ const a=Math.round(x); return a>=1000?String(a).replace(/\B(?=(\d{3})+(?!\d))/g,EN()?",":"."):String(a); };
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  const st={k:"tur",mix:100};
  let u=null;
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const Y=h=>262-h/6000*222, X=t=>262+(t+10)/35*150;      // gráfico: 0–6.000 ft, −10…+25 °C
  const SY=Y;                                              // la escena usa la misma escala de alturas
  const arr=(x1,y1,x2,y2,c,w)=>{ const a=Math.atan2(y2-y1,x2-x1), h=6; return `<g stroke="${c}" fill="${c}" stroke-width="${w||2}" stroke-linecap="round"><path d="M${x1} ${y1}L${x2} ${y2}" fill="none"/><path d="M${x2} ${y2}L${(x2-h*Math.cos(a-.45)).toFixed(1)} ${(y2-h*Math.sin(a-.45)).toFixed(1)}L${(x2-h*Math.cos(a+.45)).toFixed(1)} ${(y2-h*Math.sin(a+.45)).toFixed(1)}Z" stroke-width="1"/></g>`; };
  const cloud=(x,y,s)=>`<g fill="#e9f0f7" opacity=".9"><circle cx="${x}" cy="${y}" r="${10*s}"/><circle cx="${x+11*s}" cy="${y-6*s}" r="${12*s}"/><circle cx="${x+23*s}" cy="${y}" r="${10*s}"/><rect x="${x-2*s}" y="${y}" width="${27*s}" height="${8*s}" rx="${4*s}"/></g>`;
  function prof(){   // [puntos [T,h]], [h1,h2] de la inversión
    if(st.k==="fro") return [[[8,0],[3,2500],[7,3200],[1.4,6000]],[2500,3200]];
    if(st.k==="sfc") return [[[-2,0],[5,800],[-5.4,6000]],[0,800]];
    if(st.k==="anti") return [[[15,0],[7,4000],[11,4800],[8.6,6000]],[4000,4800]];
    if(st.k==="val") return [[[2,0],[8,1500],[-1,6000]],[0,1500]];
    const m=st.mix/100, b0=15*(1-m)+17.25*m, b3=10.5*(1-m)+8.25*m;
    return [[[b0,0],[b3,3000],[10.05,3300],[6,6000]],m>.05?[3000,3300]:null]; }
  function scene(){ let h=""; const g=Y(0);
    h+=`<path d="M8 ${g}H240" stroke="#6f8f5f" stroke-width="2"/>`;
    if(st.k==="fro"){ h+=`<path d="M8 ${g} L8 ${Y(2200)} C80 ${Y(2700)} 160 ${Y(3600)} 240 ${Y(4300)} L240 ${g} Z" fill="#2b5a86" opacity=".7"/>`;
      h+=cloud(110,Y(4200),1)+cloud(170,Y(4900),.9)+arr(60,Y(2900),130,Y(3800),"#ff8a80")+`<text x="20" y="${Y(600)}" font-size="11.5" fill="#cfe6ff">${L("aire frío","cold air")}</text><text x="20" y="${Y(5400)}" font-size="11.5" fill="#ffd0c9">${L("aire cálido","warm air")}</text>`; }
    if(st.k==="sfc"){ h+=`<path d="M40 52 a16 16 0 1 0 14 22 a12 12 0 1 1 -14 -22Z" fill="#cfd8e3"/>`+[70,120,170,215].map((x,i)=>`<circle cx="${x}" cy="${44+(i%2)*14}" r="1.6" fill="#e9f0f7"/>`).join("");
      h+=`<rect x="8" y="${Y(300)}" width="232" height="${g-Y(300)}" fill="#cfd8e3" opacity=".35"/><text x="124" y="${Y(150)}" font-size="11.5" text-anchor="middle" fill="#e9f0f7">${L("niebla de radiación","radiation fog")}</text>`;
      h+=arr(80,g-8,80,Y(2200),"#ffc94d",1.4)+arr(170,g-8,170,Y(2400),"#ffc94d",1.4)+`<text x="124" y="${Y(2700)}" font-size="11" text-anchor="middle" fill="#ffc94d">${L("onda larga se escapa","long wave escapes")}</text>`; }
    if(st.k==="anti"){ h+=`<text x="124" y="40" font-size="26" font-weight="800" text-anchor="middle" fill="#7fc8ff">H</text>`;
      h+=arr(80,60,80,Y(4300),"#ff8a80")+arr(124,62,124,Y(4400),"#ff8a80")+arr(168,60,168,Y(4300),"#ff8a80")+`<text x="230" y="${Y(5300)}" font-size="11" text-anchor="end" fill="#ffd0c9">${L("baja y se comprime → se calienta","sinks and compresses → warms")}</text>`;
      h+=`<rect x="8" y="${Y(3800)}" width="232" height="${g-Y(3800)}" fill="#b5a27a" opacity=".22"/><text x="124" y="${Y(1500)}" font-size="11.5" text-anchor="middle" fill="#e9d9b0">${L("calima / neblina debajo","haze / mist below")}</text>`; }
    if(st.k==="tur"){ for(let i=0;i<4;i++) h+=arr(14,Y(400+i*700),70,Y(400+i*700),"#9fb3c8",1.6);
      for(let i=0;i<5;i++){ const x=95+i*30, y=Y(800+(i%3)*700); h+=`<path d="M${x} ${y} a12 12 0 1 1 -3 -7" stroke="#9fb3c8" stroke-width="1.6" fill="none" opacity="${.3+.7*st.mix/100}"/>`; }
      h+=`<text x="124" y="${Y(3700)}" font-size="11.5" text-anchor="middle" fill="#e9f0f7">${L("capa mezclada por el viento","layer mixed by the wind")}</text>`; if(st.mix>50) h+=`<path d="M60 ${Y(2950)}H230" stroke="#cfd8e3" stroke-width="8" opacity=".5"/><text x="232" y="${Y(2700)}" font-size="10.5" text-anchor="end" fill="#e9f0f7">Sc</text>`; }
    if(st.k==="val"){ h+=`<path d="M8 ${Y(4200)} C60 ${Y(4000)} 90 ${g} 124 ${g} C158 ${g} 188 ${Y(4000)} 240 ${Y(4200)} L240 ${g} L8 ${g} Z" fill="#2d3b2c" stroke="#6f8f5f"/>`;
      h+=`<path d="M70 ${Y(1400)} C95 ${Y(500)} 153 ${Y(500)} 178 ${Y(1400)} Z" fill="#2b5a86" opacity=".75"/><rect x="88" y="${Y(250)}" width="72" height="${g-Y(250)}" fill="#cfd8e3" opacity=".4"/>`;
      h+=arr(36,Y(3700),78,Y(1700),"#7fc8ff")+arr(212,Y(3700),170,Y(1700),"#7fc8ff")+`<text x="124" y="${Y(900)}" font-size="11" text-anchor="middle" fill="#cfe6ff">${L("aire frío","cold air")}</text><text x="124" y="${Y(2600)}" font-size="11" text-anchor="middle" fill="#ffd0c9">${L("más templado","milder")}</text><text x="124" y="40" font-size="12" text-anchor="middle" fill="#9fb3c8">${L("noche · brisa de montaña","night · mountain breeze")}</text>`; }
    return h; }
  function draw(){ const svg=u.q("svg"), [pt,inv]=prof();
    let h=`<rect width="420" height="300" fill="#12202f"/>`;
    if(inv) h+=`<rect x="8" y="${Y(inv[1])}" width="404" height="${Math.max(4,Y(inv[0])-Y(inv[1]))}" fill="#ffc94d" opacity=".2"/><path d="M8 ${Y(inv[1])}H412M8 ${Y(inv[0])}H412" stroke="#ffc94d" stroke-dasharray="4 4" opacity=".55"/>`;
    h+=scene();
    // gráfico
    h+=`<path d="M262 ${Y(0)}H412M262 ${Y(0)}V${Y(6000)}" stroke="#9fb3c8"/>`;
    for(const t of [-10,0,10,20]) h+=`<text x="${X(t)}" y="${Y(0)+12}" font-size="10" text-anchor="middle" fill="#9fb3c8">${t}</text><path d="M${X(t)} ${Y(0)}V${Y(6000)}" stroke="#9fb3c8" opacity=".12"/>`;
    for(const k of [0,2000,4000,6000]) h+=`<text x="258" y="${Y(k)+3}" font-size="10" text-anchor="end" fill="#9fb3c8">${k/1000}k</text>`;
    h+=`<text x="337" y="${Y(0)+24}" font-size="10.5" text-anchor="middle" fill="#9fb3c8">°C · ${L("altura","height")} (ft)</text>`;
    if(st.k==="tur") h+=`<path d="M${X(15)} ${Y(0)}L${X(10.5)} ${Y(3000)}L${X(6)} ${Y(6000)}" stroke="#9fb3c8" stroke-dasharray="3 3" fill="none"/>`;
    h+=`<path d="${pt.map((p,i)=>(i?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("")}" stroke="#ff8a80" stroke-width="2.6" fill="none" stroke-linejoin="round"/>`;
    if(inv){ h+=`<text x="410" y="${Y(inv[1])-4}" font-size="11" font-weight="700" text-anchor="end" fill="#ffc94d">${L("INVERSIÓN","INVERSION")}</text>`; }
    svg.innerHTML=h; HD3(svg,"inver",()=>({k:st.k,mix:st.mix}),{prof});
    const TX={
      fro:L("<b>Frontal</b>: el aire cálido queda <b>encima</b> de la cuña fría. En el perfil, la temperatura salta hacia arriba al cruzar la superficie frontal. Las <b>nubes están por encima</b> de la inversión, en el aire cálido que sube por el frente.","<b>Frontal</b>: the warm air lies <b>above</b> the cold wedge. In the profile, the temperature jumps upwards when crossing the frontal surface. The <b>clouds are above</b> the inversion, in the warm air rising up the front."),
      sfc:L("<b>De superficie (radiación)</b>: noche despejada y viento flojo. El suelo pierde onda larga, enfría el aire pegado a él y la temperatura sube en los primeros cientos de pies. En invierno da <b>niebla de radiación</b>; se rompe cuando el sol calienta el suelo.","<b>Surface (radiation)</b>: clear night and light wind. The ground loses long-wave radiation, cools the air in contact with it and the temperature rises over the first few hundred feet. In winter it gives <b>radiation fog</b>; it breaks when the sun warms the ground."),
      anti:L("<b>Anticiclónica (subsidencia)</b>: el aire baja bajo el anticiclón y se calienta por <b>compresión adiabática</b>; se frena antes del suelo y deja una capa cálida <b>en altura</b>. Debajo: niebla de radiación de noche y calima o neblina de día y en verano.","<b>Anticyclonic (subsidence)</b>: air sinks under the anticyclone and warms by <b>adiabatic compression</b>; it slows down before the ground and leaves a warm layer <b>aloft</b>. Below it: radiation fog at night and haze or mist by day and in summer."),
      val:L("<b>De valle</b>: de noche el aire frío y denso baja por las laderas (brisa de montaña, catabática) y se acumula en el fondo. El fondo queda más frío que las laderas: inversión y, con humedad, niebla. De día la brisa de valle la rompe.","<b>Valley</b>: at night cold dense air drains down the slopes (mountain breeze, katabatic) and pools at the bottom. The bottom ends up colder than the slopes: an inversion and, with moisture, fog. By day the valley breeze breaks it.")};
    if(st.k==="tur"){ const m=st.mix/100, b0=15*(1-m)+17.25*m, b3=10.5*(1-m)+8.25*m;
      u.out.innerHTML=L(`<b>Turbulenta</b> · mezcla ${st.mix} %: abajo <b>${D(b0)} °C</b>, a 3.000 ft <b>${D(b3)} °C</b>; encima el aire sin mezclar sigue a 10,5 °C. `,`<b>Turbulence</b> · mixing ${st.mix} %: at the bottom <b>${D(b0)} °C</b>, at 3,000 ft <b>${D(b3)} °C</b>; above, the unmixed air is still at 10.5 °C. `)
        +(m>.05?L(`Inversión de <b>${D(10.5-b3)} °C</b> en el tope de la capa mezclada. Con mezcla completa la capa sigue la DALR (3 °C/1.000 ft): el aire que baja de 3.000 ft llega a 19,5 °C y el que sube del suelo a 6 °C, y se quedan en la media.`,`An inversion of <b>${D(10.5-b3)} °C</b> at the top of the mixed layer. With full mixing the layer follows the DALR (3 °C/1,000 ft): air brought down from 3,000 ft arrives at 19.5 °C and air lifted from the ground at 6 °C, and they settle at the mean.`):L("Sin mezcla el perfil es el ELR de 1,5 °C/1.000 ft: no hay inversión.","Without mixing the profile is the ELR of 1.5 °C/1,000 ft: there is no inversion."));
    } else u.out.innerHTML=TX[st.k];
  }
  function render(){
    const tabs=B("data-t","fro",L("1 · Frontal","1 · Frontal"),st.k==="fro")+B("data-t","sfc",L("2 · Superficie","2 · Surface"),st.k==="sfc")+B("data-t","anti",L("3 · Anticiclónica","3 · Anticyclonic"),st.k==="anti")+B("data-t","tur",L("4 · Turbulenta","4 · Turbulence"),st.k==="tur")+B("data-t","val",L("5 · Valle","5 · Valley"),st.k==="val");
    const ex=st.k==="tur"?`<label>${L("Mezcla por el viento","Mixing by the wind")}<input type="range" data-k="mix" min="0" max="100" step="5" value="${st.mix}" aria-label="${L("Mezcla por el viento","Mixing by the wind")}"><span class="rv"><output data-o="mix"></output> %</span></label>`:"";
    u=shell(el,L("2D · Inversiones térmicas: los 5 orígenes y su perfil de temperatura","2D · Temperature inversions: the 5 origins and their temperature profile"),
      `<svg viewBox="0 0 420 300" style="max-width:720px;margin:0 auto" role="img" aria-label="${L("Escena de la inversión y perfil de temperatura con la altura","Inversion scene and temperature profile with height")}"></svg>`,tabs+ex,
      L("A la izquierda, cómo se forma; a la derecha, el perfil de temperatura (rojo) con la capa de inversión en amarillo, donde la temperatura sube con la altura. En la turbulenta, mueve la mezcla: el ejemplo de clase es 15 °C en superficie, ELR 1,5 °C/1.000 ft y una capa de 3.000 ft.","On the left, how it forms; on the right, the temperature profile (red) with the inversion layer in yellow, where temperature rises with height. In the turbulence case, move the mixing: the class example is 15 °C at the surface, ELR 1.5 °C/1,000 ft and a 3,000 ft layer."));
    if(st.k==="tur") bind(el,o=>{ st.mix=o.mix; setO(el,"mix",st.mix); draw(); }); else draw();
    el.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("click",()=>{ st.k=b.getAttribute("data-t"); render(); }));
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};
V.geowind={t:"2D · Viento geostrófico y del gradiente: fuerzas en HN y HS",
init(el){
  el.setAttribute("data-noi18n","");
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es;
  const D=(x,n)=>{ const p=Math.pow(10,n==null?1:n); return String(Math.round(x*p)/p).replace(".",EN()?".":","); };
  const NF=x=>{ const a=Math.round(x); return a>=1000?String(a).replace(/\B(?=(\d{3})+(?!\d))/g,EN()?",":"."):String(a); };
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  const st={m:"geo",hs:0,lat:50,alt:0};
  let u=null;
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const C={pgf:"#c792ea",cor:"#ff8a80",cf:"#ffc94d",w:"#6ee7a0"};
  const arr=(x1,y1,x2,y2,c,w)=>{ const a=Math.atan2(y2-y1,x2-x1), h=8; return `<g stroke="${c}" fill="${c}" stroke-width="${w||3}" stroke-linecap="round"><path d="M${x1} ${y1}L${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none"/><path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${(x2-h*Math.cos(a-.45)).toFixed(1)} ${(y2-h*Math.sin(a-.45)).toFixed(1)}L${(x2-h*Math.cos(a+.45)).toFixed(1)} ${(y2-h*Math.sin(a+.45)).toFixed(1)}Z" stroke-width="1"/></g>`; };
  const sig=ft=>ft<=36089?Math.pow(1-6.8756e-6*ft,4.2559):.2971*Math.exp(-(ft-36089)/20806);   // densidad relativa ISA
  const lbl=(x,y,t,c,a)=>`<text x="${x}" y="${y}" font-size="12" font-weight="700" text-anchor="${a||"middle"}" fill="${c}">${t}</text>`;
  function calc(){ const s=Math.sin(st.lat*Math.PI/180), sg=sig(st.alt*1000), vg=25*Math.sin(50*Math.PI/180)/s/sg; return {s,sg,vg,low:st.lat<15}; }
  function draw(){ const svg=u.q("svg"), c=calc(), hs=!!st.hs;
    let h=`<rect width="420" height="300" fill="#12202f"/>`;
    const fk=c.low?.35:1;   // con Coriolis casi nulo el equilibrio no existe: se atenúa
    if(st.m==="geo"){
      h+=[[60,"996 hPa"],[150,"1000 hPa"],[240,"1004 hPa"]].map(([y,t])=>`<path d="M20 ${y}H400" stroke="#9fb3c8" stroke-width="1.4"/><text x="398" y="${y-5}" font-size="11" text-anchor="end" fill="#9fb3c8">${t}</text>`).join("");
      h+=`<text x="40" y="45" font-size="22" font-weight="800" fill="#ff8a80">L</text><text x="40" y="275" font-size="22" font-weight="800" fill="#7fc8ff">H</text>`;
      const x=180, y=150, len=Math.min(150,30+c.vg*2.2), dir=hs?-1:1;
      h+=arr(x,y,x,y-70,C.pgf)+lbl(x+8,y-74,"PGF",C.pgf,"start");
      h+=`<g opacity="${fk}">`+arr(x,y,x,y+70,C.cor)+lbl(x+8,y+82,"Coriolis",C.cor,"start")+`</g>`;
      h+=arr(x,y,x+dir*len,y,C.w,4)+lbl(x+dir*len/2,y-10,"Vg",C.w);
      const p=hs?"M400 150 L20 150":"M20 150 L400 150"; if(!RM) h+=`<circle r="5" fill="${C.w}"><animateMotion dur="${Math.max(1.2,6-c.vg/12).toFixed(1)}s" repeatCount="indefinite" path="${p}"/></circle>`;
      h+=lbl(210,292,hs?L("HS: la baja queda a la DERECHA del viento","SH: the low is on the RIGHT of the wind"):L("HN: la baja queda a la IZQUIERDA del viento","NH: the low is on the LEFT of the wind"),"#e9f0f7");
    } else {
      const lo=st.m==="L", cx=140, cy=150, r=95, px=cx+r, py=cy;
      for(const rr of [45,r,128]) h+=`<circle cx="${cx}" cy="${cy}" r="${rr}" stroke="#9fb3c8" stroke-width="1.3" fill="none"/>`;
      h+=`<text x="${cx}" y="${cy+9}" font-size="26" font-weight="800" text-anchor="middle" fill="${lo?"#ff8a80":"#7fc8ff"}">${lo?"L":"H"}</text>`;
      const ccw=(lo&&!hs)||(!lo&&hs);   // antihorario en pantalla
      const sw=ccw?0:1, path=`M${cx+r} ${cy} A${r} ${r} 0 1 ${sw} ${cx-r} ${cy} A${r} ${r} 0 1 ${sw} ${cx+r} ${cy}`;
      h+=`<path d="${path}" stroke="${C.w}" stroke-width="1.2" stroke-dasharray="4 5" fill="none" opacity=".7"/>`;
      if(!RM) h+=`<circle r="5" fill="${C.w}"><animateMotion dur="7s" repeatCount="indefinite" path="${path}"/></circle>`;
      const v=lo?.85:1.15, wy=ccw?-1:1;
      h+=arr(px,py,px,py+wy*Math.min(95,30+c.vg*v*2),C.w,4)+lbl(px-16,py+wy*58,"V",C.w,"end");
      if(lo){ h+=arr(px,py,px-62,py,C.pgf)+lbl(px-34,py+22,"PGF",C.pgf); h+=`<g opacity="${fk}">`+arr(px+2,py-8,px+46,py-8,C.cor)+lbl(px+50,py-12,"Coriolis",C.cor,"start")+`</g>`+arr(px+2,py+8,px+30,py+8,C.cf)+lbl(px+34,py+20,L("Centrífuga","Centrifugal"),C.cf,"start"); }
      else { h+=arr(px,py-8,px+40,py-8,C.pgf)+lbl(px+44,py-12,"PGF",C.pgf,"start")+arr(px,py+8,px+26,py+8,C.cf)+lbl(px+30,py+20,L("Centrífuga","Centrifugal"),C.cf,"start"); h+=`<g opacity="${fk}">`+arr(px,py,px-66,py,C.cor)+lbl(px-36,py+22,"Coriolis",C.cor)+`</g>`; }
      h+=lbl(210,292,(hs?L("HS: ","SH: "):L("HN: ","NH: "))+(ccw?L("gira en sentido ANTIHORARIO","turns ANTICLOCKWISE"):L("gira en sentido HORARIO","turns CLOCKWISE")),"#e9f0f7");
    }
    h+=`<rect x="300" y="8" width="112" height="${c.low?40:26}" rx="5" fill="${c.low?"#ffc94d":"#1d3247"}"/><text x="356" y="25" font-size="11.5" font-weight="800" text-anchor="middle" fill="${c.low?"#12202f":C.w}">${c.low?L("Coriolis ≈ 0","Coriolis ≈ 0"):"Vg ≈ "+Math.round(c.vg)+" kt"}</text>`+(c.low?`<text x="356" y="40" font-size="11" text-anchor="middle" fill="#12202f">${L("sin geostrófico","no geostrophic")}</text>`:"");
    svg.innerHTML=h; HD3(svg,"geow",()=>({m:st.m,hs:st.hs?1:0,lat:st.lat,alt:st.alt}),{calc});
    let o=`${L("Latitud","Latitude")} ${st.lat}° (${L("sen","sin")} = ${D(c.s,2)}) · ${st.alt?("FL"+String(st.alt*10).padStart(3,"0")):L("nivel del mar","sea level")} (ρ/ρ₀ = ${D(c.sg,2)}). `;
    if(c.low) o+=L("<b>Por debajo de ≈ 15°</b> Coriolis es demasiado débil para equilibrar la PGF: no hay viento geostrófico. El aire no se ajusta a las isobaras (en la práctica, alisios del este); en remolinos pequeños el equilibrio es PGF = centrífuga: <b>ciclostrófico</b>.","<b>Below ≈ 15°</b> Coriolis is too weak to balance the PGF: there is no geostrophic wind. The air does not follow the isobars (in practice, easterly trade winds); in small vortices the balance is PGF = centrifugal: <b>cyclostrophic</b>.");
    else { o+=L(`Con el mismo gradiente que da 25 kt a 50° y nivel del mar: <b>Vg ≈ ${Math.round(c.vg)} kt</b> (Vg = PGF / 2Ωρ sen φ). `,`With the same gradient that gives 25 kt at 50° and sea level: <b>Vg ≈ ${Math.round(c.vg)} kt</b> (Vg = PGF / 2Ωρ sin φ). `);
      if(st.m==="L") o+=L("Alrededor de la <b>baja</b>: PGF = Coriolis + centrífuga → Coriolis menor → viento <b>subgeostrófico</b> (≈ "+Math.round(c.vg*.85)+" kt).","Around the <b>low</b>: PGF = Coriolis + centrifugal → smaller Coriolis → <b>subgeostrophic</b> wind (≈ "+Math.round(c.vg*.85)+" kt).");
      else if(st.m==="H") o+=L("Alrededor de la <b>alta</b>: Coriolis = PGF + centrífuga → Coriolis mayor → viento <b>supergeostrófico</b> (≈ "+Math.round(c.vg*1.15)+" kt).","Around the <b>high</b>: Coriolis = PGF + centrifugal → larger Coriolis → <b>supergeostrophic</b> wind (≈ "+Math.round(c.vg*1.15)+" kt).");
      else o+=L("PGF de la H a la L, Coriolis al revés y el viento, paralelo a las isobaras.","PGF from H to L, Coriolis the other way and the wind parallel to the isobars."); }
    u.out.innerHTML=o;
  }
  function render(){
    const ctl=`<label>${L("Latitud","Latitude")}<input type="range" data-k="lat" min="5" max="85" step="5" value="${st.lat}" aria-label="${L("Latitud","Latitude")}"><span class="rv"><output data-o="lat"></output>°</span></label>`
      +`<label>${L("Altitud","Altitude")}<input type="range" data-k="alt" min="0" max="35" step="1" value="${st.alt}" aria-label="${L("Altitud","Altitude")}"><span class="rv"><output data-o="alt"></output> × 1000 ft</span></label>`
      +B("data-m","geo",L("Geostrófico (isobaras rectas)","Geostrophic (straight isobars)"),st.m==="geo")+B("data-m","L",L("Gradiente en la baja","Gradient wind around the low"),st.m==="L")+B("data-m","H",L("Gradiente en la alta","Gradient wind around the high"),st.m==="H")
      +B("data-h","0",L("Hemisferio norte","Northern hemisphere"),!st.hs)+B("data-h","1",L("Hemisferio sur","Southern hemisphere"),!!st.hs);
    u=shell(el,L("2D · Viento geostrófico y del gradiente: fuerzas en HN y HS","2D · Geostrophic and gradient wind: forces in NH and SH"),
      `<svg viewBox="0 0 420 300" style="max-width:720px;margin:0 auto" role="img" aria-label="${L("Fuerzas sobre el aire: gradiente de presión, Coriolis y centrífuga","Forces on the air: pressure gradient, Coriolis and centrifugal")}"></svg>`,ctl,
      L("Morado, PGF; rojo, Coriolis; amarillo, centrífuga; verde, el viento resultante. Mueve la latitud y la altitud con el mismo gradiente de presión: el geostrófico crece al bajar de latitud y al subir (menos densidad). Por debajo de 15° Coriolis casi desaparece.","Purple, PGF; red, Coriolis; yellow, centrifugal; green, the resulting wind. Move latitude and altitude with the same pressure gradient: the geostrophic wind grows as latitude decreases and as you climb (less density). Below 15° Coriolis almost vanishes."));
    bind(el,o=>{ st.lat=o.lat; st.alt=o.alt; setO(el,"lat",st.lat); setO(el,"alt",st.alt); draw(); });
    const set=(a,fn)=>el.querySelectorAll(`[${a}]`).forEach(b=>b.addEventListener("click",()=>{ fn(b.getAttribute(a)); render(); }));
    set("data-m",v=>{ st.m=v; }); set("data-h",v=>{ st.hs=+v; });
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};

V.bbdrift={t:"2D · Buys Ballot en vuelo: deriva, altímetro y viento de superficie",
init(el){
  el.setAttribute("data-noi18n","");
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es;
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  const st={c:"toL",hs:0,lv:"alt"};
  const LV={alt:[1,0],day:[.5,30],night:[.35,40],sea:[.7,10]};
  const TAS=100, W0=50, K=.8, CX=210, CY=150;
  let u=null;
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const rad=d=>d*Math.PI/180, n360=d=>((Math.round(d)%360)+360)%360, d3=d=>String(n360(d)||360).padStart(3,"0");
  const vec=(deg,m)=>[Math.sin(rad(deg))*m,-Math.cos(rad(deg))*m];
  const arr=(x1,y1,x2,y2,c,w,da)=>{ const a=Math.atan2(y2-y1,x2-x1), h=8; return `<g stroke="${c}" fill="${c}" stroke-width="${w||3}" stroke-linecap="round"><path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" ${da?`stroke-dasharray="${da}"`:""}/><path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${(x2-h*Math.cos(a-.45)).toFixed(1)} ${(y2-h*Math.sin(a-.45)).toFixed(1)}L${(x2-h*Math.cos(a+.45)).toFixed(1)} ${(y2-h*Math.sin(a+.45)).toFixed(1)}Z" stroke-width="1"/></g>`; };
  const HDG={toL:270,toH:90,lLeft:0,lRight:180};
  function draw(){
    const svg=u.q("svg"), hs=!!st.hs, [fr,beta]=LV[st.lv];
    const wFrom=hs?n360(0+beta):n360(180-beta), ws=W0*fr, wTo=wFrom+180;
    const hdg=HDG[st.c], hv=vec(hdg,TAS), wv=vec(wTo,ws), gv=[hv[0]+wv[0],hv[1]+wv[1]];
    const trk=Math.atan2(gv[0],-gv[1])*180/Math.PI; let dr=((trk-hdg+540)%360)-180;
    const along=(hv[0]*wv[0]+hv[1]*wv[1])/TAS;   // + cola, − cara
    let h=`<rect width="420" height="300" fill="#12202f"/>`;
    // isobaras: anillos alrededor de L y H y líneas entre ambas
    for(const r of [34,62]) h+=`<circle cx="62" cy="${CY}" r="${r}" stroke="#9fb3c8" stroke-width="1.2" fill="none" opacity=".55"/><circle cx="358" cy="${CY}" r="${r}" stroke="#9fb3c8" stroke-width="1.2" fill="none" opacity=".55"/>`;
    [[150,"1004"],[210,"1008"],[270,"1012"]].forEach(([x,t])=>{ h+=`<path d="M${x} 28V272" stroke="#9fb3c8" stroke-width="1.2" opacity=".55"/><text x="${x+3}" y="292" font-size="11" fill="#9fb3c8">${t}</text>`; });
    h+=`<text x="62" y="${CY+10}" font-size="28" font-weight="800" text-anchor="middle" fill="#ff8a80">L</text><text x="358" y="${CY+10}" font-size="28" font-weight="800" text-anchor="middle" fill="#7fc8ff">H</text>`;
    // flujo de fondo (en altura, paralelo; en superficie, cruzando hacia L)
    for(const y of [55,245]) for(const x of [150,270]){ const v=vec(wTo,26); h+=arr(x-v[0]/2,y-v[1]/2,x+v[0]/2,y+v[1]/2,"#7fc8ff",1.6); }
    if(!RM){ const v=vec(wTo,230); h+=`<circle r="3.5" fill="#7fc8ff" opacity=".8"><animateMotion dur="5s" repeatCount="indefinite" path="M${(CX+70-v[0]/2).toFixed(1)} ${(CY-v[1]/2).toFixed(1)} l${v[0].toFixed(1)} ${v[1].toFixed(1)}"/></circle>`; }
    // triángulo de velocidades
    const hx=CX+hv[0]*K, hy=CY+hv[1]*K, gx=CX+gv[0]*K, gy=CY+gv[1]*K;
    h+=arr(CX,CY,hx,hy,"#e9f0f7",2.4,"6 5")+arr(hx,hy,gx,gy,"#7fc8ff",3)+arr(CX,CY,gx,gy,"#6ee7a0",3.4);
    h+=`<g transform="translate(${CX} ${CY}) rotate(${hdg})"><path d="M0 -15 L3 -5 L15 2 L15 5 L3 2 L2 11 L6 14 L6 16 L0 14 L-6 16 L-6 14 L-2 11 L-3 2 L-15 5 L-15 2 L-3 -5Z" fill="#ffc94d" stroke="#12202f" stroke-width="1"/></g>`;
    const lab=(x,y,t,c)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="12" font-weight="700" fill="${c}" text-anchor="middle" paint-order="stroke" stroke="#12202f" stroke-width="3">${t}</text>`;
    const hu=[hv[0]/TAS,hv[1]/TAS], nn=[-hu[1],hu[0]], sd=dr>0?-1:1, gl=Math.hypot(gv[0],gv[1])||1;
    h+=lab((CX+hx)/2+nn[0]*sd*16,(CY+hy)/2+nn[1]*sd*16+4,L("rumbo","heading"),"#e9f0f7")+lab(gx+gv[0]/gl*18-nn[0]*sd*20,gy+gv[1]/gl*18-nn[1]*sd*20+4,L("trayectoria","track"),"#6ee7a0")+lab(hx+hu[0]*34+nn[0]*sd*8,hy+hu[1]*34+nn[1]*sd*8+4,L("viento","wind"),"#7fc8ff");
    const side=Math.abs(dr)<.5?L("sin deriva","no drift"):(dr>0?L("deriva DERECHA","RIGHT drift"):L("deriva IZQUIERDA","LEFT drift"));
    h+=`<rect x="8" y="8" width="160" height="40" rx="5" fill="#1d3247"/><text x="16" y="25" font-size="12" font-weight="800" fill="#ffc94d">${side}${Math.abs(dr)>=.5?" "+Math.round(Math.abs(dr))+"°":""}</text><text x="16" y="41" font-size="11" fill="#9fb3c8">${L("viento","wind")} ${d3(wFrom)}/${Math.round(ws)} kt</text>`;
    h+=`<text x="410" y="22" font-size="12" font-weight="700" text-anchor="end" fill="#e9f0f7">${hs?L("Hemisferio sur","Southern hemisphere"):L("Hemisferio norte","Northern hemisphere")}</text>`;
    svg.innerHTML=h; HD3(svg,"bbd",()=>({c:st.c,hs:st.hs?1:0,lv:st.lv}),{});
    const comp=Math.abs(along)<1?"":along>0?L(` y <b>${Math.round(along)} kt de cola</b>`,` and <b>${Math.round(along)} kt tailwind</b>`):L(` y <b>${Math.round(-along)} kt de cara</b>`,` and <b>${Math.round(-along)} kt headwind</b>`);
    const rel=Math.abs(dr)<.5?L("de cola o de cara","from behind or ahead"):(dr>0?L("por la izquierda","from the left"):L("por la derecha","from the right"));
    const CASE={toL:L("Volando <b>hacia la baja</b>","Flying <b>towards the low</b>"),toH:L("Volando <b>de la baja hacia la alta</b>","Flying <b>from the low towards the high</b>"),lLeft:L("Volando <b>con la baja a la izquierda</b>","Flying <b>with the low on the left</b>"),lRight:L("Volando <b>con la baja a la derecha</b>","Flying <b>with the low on the right</b>")}[st.c];
    const ALT={toL:L("La presión baja por delante: el altímetro <b>marca de más</b> y la altitud verdadera baja («High to Low, look out below»).","Pressure falls ahead: the altimeter <b>over-reads</b> and true altitude decreases («High to Low, look out below»)."),toH:L("La presión sube: el altímetro <b>marca de menos</b> y la altitud verdadera sube.","Pressure rises: the altimeter <b>under-reads</b> and true altitude increases."),lLeft:L("Vas a lo largo de la isobara: el altímetro no cambia.","You fly along the isobar: the altimeter does not change."),lRight:L("Vas a lo largo de la isobara: el altímetro no cambia.","You fly along the isobar: the altimeter does not change.")}[st.c];
    const LVT={alt:L("En altura el viento va paralelo a las isobaras.","Aloft the wind is parallel to the isobars."),day:L(`Bajando a superficie sobre tierra de día el viento ${hs?"vira":"backs"} 30° y queda al 50 %: cruza las isobaras hacia la baja.`,`Descending to the surface over land by day the wind ${hs?"veers":"backs"} 30° and keeps 50 %: it crosses the isobars towards the low.`),night:L(`De noche sobre tierra ${hs?"vira":"backs"} unos 40° y queda al 30–40 %.`,`At night over land it ${hs?"veers":"backs"} about 40° and keeps 30–40 %.`),sea:L(`Sobre el mar solo ${hs?"vira":"backs"} unos 10° y queda al 70 %.`,`Over the sea it only ${hs?"veers":"backs"} about 10° and keeps 70 %.`)}[st.lv];
    u.out.innerHTML=`${CASE} (${L("rumbo","heading")} ${d3(hdg)}°, TAS ${TAS} kt): ${L("el viento entra","the wind comes")} <b>${rel}</b>${comp}; <b>${side}</b>${Math.abs(dr)>=.5?" "+Math.round(Math.abs(dr))+"°":""}. ${ALT} ${LVT}`;
  }
  function render(){
    const ctl=B("data-c","toL",L("Hacia la baja","Towards the low"),st.c==="toL")+B("data-c","toH",L("Hacia la alta","Towards the high"),st.c==="toH")+B("data-c","lLeft",L("Baja a la izquierda","Low on the left"),st.c==="lLeft")+B("data-c","lRight",L("Baja a la derecha","Low on the right"),st.c==="lRight")
      +B("data-l","alt",L("En altura","Aloft"),st.lv==="alt")+B("data-l","day",L("Superficie · día","Surface · day"),st.lv==="day")+B("data-l","night",L("Superficie · noche","Surface · night"),st.lv==="night")+B("data-l","sea",L("Superficie · mar","Surface · sea"),st.lv==="sea")
      +B("data-h","0",L("Hemisferio norte","Northern hemisphere"),!st.hs)+B("data-h","1",L("Hemisferio sur","Southern hemisphere"),!!st.hs);
    u=shell(el,L("2D · Buys Ballot en vuelo: deriva, altímetro y viento de superficie","2D · Buys Ballot in flight: drift, altimeter and surface wind"),
      `<svg viewBox="0 0 420 300" style="max-width:720px;margin:0 auto" role="img" aria-label="${L("Vista aérea con una baja, una alta y el triángulo de velocidades del avión","Plan view with a low, a high and the aircraft's velocity triangle")}"></svg>`,ctl,
      L("Vista desde arriba, con el norte hacia arriba. Blanco: rumbo del avión (100 kt). Azul: viento (50 kt en altura). Verde: trayectoria real. Elige el rumbo, el nivel y el hemisferio: al bajar a superficie el viento gira y afloja, y cruza las isobaras hacia la baja.","Plan view, north up. White: aircraft heading (100 kt). Blue: wind (50 kt aloft). Green: actual track. Choose the heading, the level and the hemisphere: descending to the surface the wind turns and weakens, and crosses the isobars towards the low."));
    draw();
    const set=(a,fn)=>el.querySelectorAll(`[${a}]`).forEach(b=>b.addEventListener("click",()=>{ fn(b.getAttribute(a)); render(); }));
    set("data-c",v=>{ st.c=v; }); set("data-l",v=>{ st.lv=v; }); set("data-h",v=>{ st.hs=+v; });
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};
V.jetfx={t:"2D · Corte del jet stream, Föhn y efecto Venturi",
init(el){
  el.setAttribute("data-noi18n","");
  const EN=()=>{ try{ return !!(window.F0i18n&&window.F0i18n.get()==="en"); }catch(e){ return false; } };
  const L=(es,en)=>EN()?en:es;
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  const T0=el.getAttribute("data-tab");
  const st={k:["jet","foehn","venturi"].includes(T0)?T0:"jet"};
  let u=null;
  const B=(a,v,l,on)=>`<button type="button" ${a}="${v}" aria-pressed="${on?"true":"false"}">${l}</button>`;
  const tx=(x,y,t,c,o)=>{ o=o||{}; return `<text x="${x}" y="${y}" font-size="${o.s||12}" font-weight="${o.b?800:600}" text-anchor="${o.a||"middle"}" fill="${c}" paint-order="stroke" stroke="#12202f" stroke-width="3">${t}</text>`; };
  const arr=(x1,y1,x2,y2,c,w)=>{ const a=Math.atan2(y2-y1,x2-x1), h=7; return `<g stroke="${c}" fill="${c}" stroke-width="${w||2}" stroke-linecap="round"><path d="M${x1} ${y1}L${x2} ${y2}" fill="none"/><path d="M${x2} ${y2}L${(x2-h*Math.cos(a-.45)).toFixed(1)} ${(y2-h*Math.sin(a-.45)).toFixed(1)}L${(x2-h*Math.cos(a+.45)).toFixed(1)} ${(y2-h*Math.sin(a+.45)).toFixed(1)}Z" stroke-width="1"/></g>`; };
  const cloud=(x,y,s)=>`<g fill="#e9f0f7" opacity=".9"><circle cx="${x}" cy="${y}" r="${10*s}"/><circle cx="${x+11*s}" cy="${y-6*s}" r="${12*s}"/><circle cx="${x+23*s}" cy="${y}" r="${10*s}"/><rect x="${x-2*s}" y="${y}" width="${27*s}" height="${8*s}" rx="${4*s}"/></g>`;
  function jet(){ const Y=fl=>270-(fl-150)/350*230; let h="";
    h+=`<rect x="0" y="0" width="210" height="300" fill="#2b5a86" opacity=".18"/><rect x="210" y="0" width="210" height="300" fill="#7a3434" opacity=".16"/>`;
    for(const fl of [200,300,400,500]) h+=`<path d="M62 ${Y(fl)}H412" stroke="#9fb3c8" opacity=".15"/><text x="6" y="${Y(fl)+4}" font-size="10" text-anchor="start" fill="#9fb3c8">FL${fl}</text>`;
    // tropopausas y rotura
    h+=`<path d="M40 ${Y(268)} L196 ${Y(306)}" stroke="#ffc94d" stroke-width="3"/><path d="M226 ${Y(440)} L412 ${Y(455)}" stroke="#ffc94d" stroke-width="3"/>`;
    h+=tx(44,Y(268)+16,L("tropopausa polar","polar tropopause"),"#ffc94d",{s:11,a:"start"})+tx(330,Y(455)-8,L("tropopausa tropical","tropical tropopause"),"#ffc94d",{s:11})+tx(212,Y(418),L("rotura de la tropopausa","tropopause break"),"#ffc94d",{s:11,b:1})+`<path d="M212 ${Y(412)} L212 ${Y(345)}" stroke="#ffc94d" stroke-dasharray="3 3"/>`;
    // frente polar en superficie hacia el jet
    h+=`<path d="M318 ${Y(150)} C285 ${Y(190)} 245 ${Y(250)} 205 ${Y(292)}" stroke="#7fc8ff" stroke-width="2" stroke-dasharray="6 4" fill="none"/>`+tx(318,Y(165),L("frente polar","polar front"),"#7fc8ff",{s:11,a:"end"});
    // núcleo e isotacas
    const cx=212, cy=Y(300);
    [[92,38,"60"],[58,24,"100"],[30,13,"150"]].forEach(([rx,ry,t],i)=>{ h+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#ff8a80" stroke-width="${1.2+i*.5}" opacity="${.45+i*.2}"/><text x="${cx+rx*.72}" y="${cy+ry*.92}" font-size="10" fill="#ffb3ab">${t}</text>`; });
    h+=`<circle cx="${cx}" cy="${cy}" r="7" fill="#ff8a80"/><circle cx="${cx}" cy="${cy}" r="2.4" fill="#12202f"/>`+tx(cx+16,cy-16,L("núcleo PFJ ≈ FL300","PFJ core ≈ FL300"),"#ffb3ab",{s:11,b:1,a:"start"});
    if(!RM) h+=`<circle r="3" fill="#ffc94d"><animateMotion dur="2.4s" repeatCount="indefinite" path="M${cx+16} ${cy} a16 8 0 1 0 -32 0 a16 8 0 1 0 32 0"/></circle>`;
    // CAT en el lado frío, cirros en el cálido
    h+=`<defs><pattern id="jfxh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#ffc94d" stroke-width="2.2"/></pattern></defs>`;
    h+=`<path d="M130 ${Y(296)} C150 ${Y(306)} 182 ${Y(306)} 198 ${Y(298)} C192 ${Y(272)} 160 ${Y(262)} 130 ${Y(272)} Z" fill="url(#jfxh)" opacity=".85" stroke="#ffc94d"/>`+tx(40,Y(198),L("CAT máxima · lado FRÍO","Worst CAT · COLD side"),"#ffc94d",{s:11,b:1,a:"start"})+`<path d="M112 ${Y(208)} L142 ${Y(264)}" stroke="#ffc94d"/>`;
    for(let i=0;i<3;i++){ const y=Y(372)+i*9; h+=`<path d="M${312+i*8} ${y} q12 -6 24 0 t24 0 t24 0" stroke="#e9f0f7" stroke-width="1.8" fill="none" opacity=".85"/>`; }
    h+=tx(350,Y(372)-14,L("cirros · lado CÁLIDO","cirrus · WARM side"),"#e9f0f7",{s:11,b:1});
    h+=tx(70,288,L("aire frío · polar (N)","cold air · polar (N)"),"#cfe6ff",{s:11})+tx(350,288,L("aire cálido · tropical (S)","warm air · tropical (S)"),"#ffd0c9",{s:11});
    return [h,L("Corte norte–sur en el hemisferio norte, mirando hacia donde sopla el jet (del oeste). La tropopausa polar (≈ FL300) y la tropical (≈ FL450) no se unen: en la <b>rotura</b>, sobre el frente polar, está el <b>núcleo del PFJ</b>, rodeado de isotacas (60, 100, 150 kt). La <b>peor CAT</b> está en el <b>lado frío</b>, justo bajo la tropopausa, donde las isotacas están más juntas (más cizalladura). Los <b>cirros</b>, la única señal visible, quedan en el <b>lado cálido</b>. El aire avanza en sacacorchos.","North–south cross-section in the northern hemisphere, looking downstream (the jet is westerly). The polar tropopause (≈ FL300) and the tropical one (≈ FL450) do not join: at the <b>break</b>, above the polar front, lies the <b>PFJ core</b>, surrounded by isotachs (60, 100, 150 kt). The <b>worst CAT</b> is on the <b>cold side</b>, just below the tropopause, where the isotachs are closest (more shear). The <b>cirrus</b>, the only visible sign, lies on the <b>warm side</b>. The air moves in a corkscrew.")]; }
  function foehn(){ const G=262, Y=ft=>G-ft/10000*190; let h="";
    h+=`<path d="M0 ${G} L40 ${G} C110 ${G-10} 150 ${Y(8000)} 210 ${Y(10000)} C270 ${Y(8000)} 310 ${G-10} 380 ${G} L420 ${G}" fill="#2d3b2c" stroke="#6f8f5f" stroke-width="1.5"/>`;
    const yb=Y(3200);
    h+=`<path d="M0 ${yb}H205" stroke="#9fb3c8" stroke-dasharray="5 4" opacity=".7"/>`+tx(8,yb-6,L("base de nube 3.200 ft","cloud base 3,200 ft"),"#9fb3c8",{s:11,a:"start"});
    h+=cloud(118,yb-26,1.2)+cloud(150,Y(6200),1.15)+cloud(178,Y(8600),1);
    for(let i=0;i<6;i++){ const x=104+i*10; h+=`<path d="M${x} ${yb+6} l-4 14" stroke="#7fc8ff" stroke-width="1.5"/>`; }
    const p=`M40 ${G-6} C90 ${G-14} 110 ${yb+10} 130 ${yb} C160 ${Y(6500)} 190 ${Y(9600)} 210 ${Y(10000)-8} C250 ${Y(8500)} 300 ${G-30} 378 ${G-8}`;
    h+=`<path d="${p}" stroke="#ffc94d" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>`+(RM?"":`<circle r="5" fill="#ffc94d"><animateMotion dur="6s" repeatCount="indefinite" path="${p}"/></circle>`);
    h+=arr(8,64,46,64,"#9fb3c8")+tx(8,56,L("viento","wind"),"#9fb3c8",{s:11,a:"start"});
    h+=tx(44,G+24,"20 °C",'#7fc8ff',{s:13,b:1,a:"start"})+tx(98,yb+30,"10,4 °C".replace(",",EN()?".":","),"#e9f0f7",{s:12,b:1,a:"end"})+tx(210,Y(10000)-16,"0,2 °C · 10.000 ft".replace(",",EN()?".":",").replace("10.000",EN()?"10,000":"10.000"),"#e9f0f7",{s:12,b:1})+tx(376,G+24,"≈ 30 °C","#ff8a80",{s:14,b:1,a:"end"});
    h+=tx(8,G-22,"DALR 3",'#9fb3c8',{s:11,a:"start"})+tx(100,Y(5600),L("SALR 1,5 + lluvia","SALR 1.5 + rain"),"#7fc8ff",{s:11,a:"end"})+tx(300,Y(5200),L("DALR 3 · baja seco","DALR 3 · descends dry"),"#ff8a80",{s:11,a:"start"});
    h+=tx(110,24,L("BARLOVENTO · húmedo y estable","WINDWARD · moist and stable"),"#cfe6ff",{s:11,b:1})+tx(320,24,L("SOTAVENTO · cálido y seco","LEE · warm and dry"),"#ffd0c9",{s:11,b:1});
    return [h,L("Aire húmedo y estable forzado a subir: a la DALR hasta la base (20 → 10,4 °C), a la SALR con lluvia hasta la cima (≈ 0,2 °C) y, ya seco, baja entero a la DALR: llega a sotavento a <b>≈ 30 °C</b>, 10 °C más caliente y mucho más seco. En las Rocosas se llama <b>Chinook</b>.","Moist, stable air forced to rise: at the DALR up to the base (20 → 10.4 °C), at the SALR with rain up to the summit (≈ 0.2 °C) and, now dry, it descends entirely at the DALR: it reaches the lee side at <b>≈ 30 °C</b>, 10 °C warmer and much drier. In the Rockies it is called the <b>Chinook</b>.")]; }
  function venturi(){ const G=262; let h="";
    h+=`<path d="M0 ${G} L60 ${G} C130 ${G-20} 170 170 210 160 C250 170 290 ${G-20} 360 ${G} L420 ${G}" fill="#2d3b2c" stroke="#6f8f5f" stroke-width="1.5"/>`;
    [[0,58],[1,86],[2,112]].forEach(([i,y0])=>{ const dip=[20,32,40][i]; h+=`<path d="M0 ${y0+60} C120 ${y0+60} 150 ${y0+dip+28} 210 ${y0+dip+30-(2-i)*6} C270 ${y0+dip+28} 300 ${y0+60} 420 ${y0+60}" stroke="#7fc8ff" stroke-width="1.6" fill="none" opacity=".8"/>`; });
    if(!RM) h+=`<circle r="3.5" fill="#7fc8ff"><animateMotion dur="3s" repeatCount="indefinite" path="M0 172 C120 172 150 178 210 176 C270 178 300 172 420 172"/></circle>`;
    h+=tx(210,40,L("líneas de corriente juntas = más velocidad = MENOS presión estática","streamlines close together = more speed = LESS static pressure"),"#7fc8ff",{s:11,b:1});
    h+=`<path d="M150 112H270" stroke="#e9f0f7" stroke-width="1.6" stroke-dasharray="6 4"/>`+tx(274,108,L("altitud indicada","indicated altitude"),"#e9f0f7",{s:11,a:"start"});
    h+=`<path d="M150 136H270" stroke="#ff8a80" stroke-width="2.2"/>`+tx(274,134,L("altitud verdadera","true altitude"),"#ff8a80",{s:11,b:1,a:"start"});
    h+=`<g transform="translate(205 136)"><path d="M-16 0 L10 -3 L16 0 L10 3Z M-4 -1 L-10 -11 L-6 -11 L4 -1Z M-4 1 L-10 11 L-6 11 L4 1Z" fill="#ffc94d"/></g>`;
    h+=arr(110,140,110,113,"#ffc94d")+tx(104,128,L("marca de más","over-reads"),"#ffc94d",{s:11,b:1,a:"end"});
    h+=`<path d="M215 140V158" stroke="#ff8a80" stroke-width="2"/>`+tx(222,164,L("margen real","real clearance"),"#ff8a80",{s:11,a:"start"});
    h+=arr(8,G-24,46,G-24,"#9fb3c8")+tx(8,G-32,L("viento fuerte","strong wind"),"#9fb3c8",{s:11,a:"start"});
    return [h,L("Sobre la cresta el aire se estrecha y acelera (Venturi): su <b>presión estática baja</b>. El altímetro interpreta menos presión como más altura y <b>marca de más</b>: vas más bajo de lo que indica, justo sobre el terreno más alto. Añade margen y vigila la onda y el rotor a sotavento.","Over the crest the air is squeezed and accelerates (Venturi): its <b>static pressure falls</b>. The altimeter takes less pressure as more height and <b>over-reads</b>: you are lower than indicated, right over the highest terrain. Add margin and watch for the wave and rotor on the lee side.")]; }
  function draw(){ const r=({jet,foehn,venturi})[st.k](); u.q("svg").innerHTML=`<rect width="420" height="300" fill="#12202f"/>`+r[0]; u.out.innerHTML=r[1]; HD3(u.q("svg"),"jetfx",()=>({k:st.k}),{}); }
  function render(){
    const ctl=B("data-t","jet",L("Corte del jet","Jet cross-section"),st.k==="jet")+B("data-t","foehn",L("Föhn / Chinook","Föhn / Chinook"),st.k==="foehn")+B("data-t","venturi",L("Venturi en la cresta","Venturi over the crest"),st.k==="venturi");
    u=shell(el,L("2D · Corte del jet stream, Föhn y efecto Venturi","2D · Jet stream cross-section, Föhn and Venturi effect"),
      `<svg viewBox="0 0 420 300" style="max-width:720px;margin:0 auto" role="img" aria-label="${L("Esquema del jet stream, del Föhn o del efecto Venturi","Diagram of the jet stream, the Föhn or the Venturi effect")}"></svg>`,ctl,
      L("Tres láminas: el corte vertical de un jet del frente polar con la rotura de la tropopausa, la CAT y los cirros; el Föhn con sus temperaturas; y el efecto Venturi sobre una cresta con el error del altímetro.","Three sheets: the vertical cross-section of a polar front jet with the tropopause break, the CAT and the cirrus; the Föhn with its temperatures; and the Venturi effect over a crest with the altimeter error."));
    draw();
    el.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("click",()=>{ st.k=b.getAttribute("data-t"); render(); }));
  }
  render();
  window.addEventListener("f0-lang",()=>{ if(el.isConnected) render(); });
}};

function mount(el){ const k=el.dataset.viz, v=V[k]; if(!v||el._v) return; el._v=1;
  const go=()=>{ try{ v.init(el); }catch(e){ try{ console.error("F0Viz",k,e); }catch(_){} el.innerHTML=`<p class="lt">${v.t}</p><p class="out">No se ha podido cargar esta lámina.</p>`; } };
  if(!("IntersectionObserver" in window)){ go(); return; }
  el.innerHTML=`<p class="lt">${v.t}</p>`; const o=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ o.disconnect(); go(); } },{rootMargin:"400px"}); o.observe(el); }
function init(){ if(!document.getElementById("f0vizCss")){ const s=document.createElement("style"); s.id="f0vizCss"; s.textContent=CSS; document.head.appendChild(s); } document.querySelectorAll(".f0viz[data-viz]").forEach(mount); }
window.F0Viz={init,V}; if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();
