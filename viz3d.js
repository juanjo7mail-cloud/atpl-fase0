/* Láminas 3D (serie 3) y esquemas interactivos: globo, ILS/VOR, meteorología 3D, derecho de paso, CG, túnel, motor, estela, espacios aéreos A–G, METAR/TAF, en 010 señales, alturas mínimas con circuito e interceptación, proyecciones (061), oído interno (040), giróscopo y brújula (022), segmentos de despegue Clase A (032), hélice completa (081/021), vuelo transónico (081), drift-down (032), radar/TCAS (062), chorros y CAT (050), piloto automático y autoland (022) y LMT/UTC (061).
   Motor 3D propio en canvas 2D (sin WebGL ni librerías): ligero y funciona en cualquier móvil.
   Se registran en F0Viz (viz16.js) y se montan en <div class="f0viz" data-viz="…">. Solo dibujan mientras están en pantalla. */
(function(){
"use strict";
const F=window.F0Viz; if(!F||!F.V) return;
const V=F.V, R=Math.PI/180, cl=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{ const t=cl((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const f0=x=>Math.round(x).toLocaleString("es-ES"), f1=x=>(Math.round(x*10)/10).toString().replace(".",","), d3=x=>String(Math.round(((x%360)+360)%360)).padStart(3,"0");
const RAF=(window.requestAnimationFrame||(f=>setTimeout(()=>f(performance.now()),33))).bind(window);
const CSS=`
.f0viz .v3r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0}
.f0viz .v3r[hidden]{display:none}
.f0viz .v3l{font:700 11px/1 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8fa3b8;min-width:4.6em}
.f0viz .v3r select{font:600 13px system-ui,sans-serif;min-height:38px;padding:6px 10px;border-radius:6px;border:1px solid #3a516b;background:#1a2b3f;color:#e9f0f7;max-width:100%}
.f0viz .v3r label.v3k{display:flex;gap:6px;align-items:center;font-weight:600;flex:0 1 auto}
.f0viz .v3r label.v3s{flex:1 1 220px;display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;min-width:0}
.f0viz .v3r label.v3s input{grid-column:1/-1;width:100%;margin:0;accent-color:#ffc94d}
.f0viz .v3r label.v3s output{font:600 13px ui-monospace,"SF Mono",Menlo,Consolas,monospace;color:#ffc94d}
.f0viz .v3cv{cursor:grab;touch-action:pan-y}
.f0viz .v3cv:active{cursor:grabbing}
.f0viz .v3q button{flex:1 1 200px;text-align:left;white-space:normal;line-height:1.25}
.f0viz .v3q button.qok{background:#1f5f3a!important;border-color:#6ee7a0!important;color:#fff!important}
.f0viz .v3q button.qbad{background:#6a2420!important;border-color:#ff8a80!important;color:#fff!important}
.f0viz .out button[data-qn]{margin-left:8px;font:700 13px system-ui,sans-serif;padding:6px 10px;border-radius:6px;border:1px solid #ffc94d;background:#ffc94d;color:#12202f;cursor:pointer}
.f0viz .out .v3sc{color:#8fa3b8;font-size:13px}
`;
if(!document.getElementById("v3css")){ const s=document.createElement("style"); s.id="v3css"; s.textContent=CSS; document.head.appendChild(s); }

/* ---------- utilidades comunes ---------- */
const shell=(el,t,aria,ctl,cap)=>{ el.innerHTML=`<p class="lt">${t}</p><figure><canvas class="v3cv" role="img" aria-label="${aria}"></canvas></figure><div class="ctl">${ctl}</div><p class="out" aria-live="polite"></p><p class="cap">${cap}</p>`;
  return {c:el.querySelector("canvas"),out:el.querySelector(".out"),q:s=>el.querySelector(s),qa:s=>el.querySelectorAll(s)}; };
const row=(lab,inner,attr)=>`<div class="v3r"${attr?" "+attr:""}>${lab?`<span class="v3l">${lab}</span>`:""}${inner}</div>`;
const bt=(attr,v,txt,on)=>`<button type="button" ${attr}="${v}" aria-pressed="${on?"true":"false"}">${txt}</button>`;
const sl=(k,lab,min,max,val,step)=>`<label class="v3s">${lab}<output data-o="${k}"></output><input type="range" data-k="${k}" min="${min}" max="${max}" value="${val}" step="${step||1}" aria-label="${lab}"></label>`;
const press=(u,attr,v)=>u.qa(`[${attr}]`).forEach(b=>b.setAttribute("aria-pressed",b.getAttribute(attr)===String(v)?"true":"false"));
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], vmul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k], vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], vnorm=a=>{ const n=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/n,a[1]/n,a[2]/n]; };
/* letra legible y dentro del lienzo: mínimo 11,5 px (12-13 en lienzos grandes) y ningún rótulo cortado por el borde. Se aplica solo a los lienzos de orbit() */
const light=c=>{ const m=/^#(..)(..)(..)$/.exec(c); return !!m&&.3*parseInt(m[1],16)+.59*parseInt(m[2],16)+.11*parseInt(m[3],16)>125; };   // contorno oscuro solo si la letra es clara
const LO=(S,g)=>S.W/S.dp>=560?(g?13:12):11.5;
/* los rótulos con fondo se pintan al final: ninguna línea los tacha */
const x_=S=>{ const x=S.x; x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; x.setLineDash([]); x.shadowBlur=0; x.textAlign="left"; };
function crisp(S){ const x=S.x, P=Object.getPrototypeOf(x), F=Object.getOwnPropertyDescriptor(P,"font"), rx=/(\d+(?:\.\d+)?)px/; Object.defineProperty(x,"font",{configurable:true,get(){ return F.get.call(x); },set(v){ F.set.call(x,String(v).replace(rx,(m,n)=>{ const q=x.getTransform(), k=Math.hypot(q.a,q.b)||1, lo=LO(S)*S.dp/k; return n<lo&&n>5*S.dp/k?lo.toFixed(1)+"px":m; })); }});
  x.fillText=function(s,a,b,...z){ if(!x._tg){ const q=x.getTransform(); if(q.b===0&&q.a===1&&q.e===0&&q.f===0){ const w=x.measureText(s).width, W=x.canvas.width, m=4*S.dp, al=x.textAlign, l=al==="center"?a-w/2:al==="right"||al==="end"?a-w:a; if(w<W-2*m&&l<W&&l+w>0){ if(l<m) a+=m-l; else if(l+w>W-m) a-=l+w-W+m; } if(light(x.fillStyle)&&x.globalAlpha>.5){ const o=[x.strokeStyle,x.lineWidth,x.lineJoin,x.getLineDash()]; x.setLineDash([]); x.strokeStyle="rgba(8,16,26,.8)"; x.lineWidth=3*S.dp; x.lineJoin="round"; P.strokeText.call(x,s,a,b,...z); [x.strokeStyle,x.lineWidth,x.lineJoin]=o; x.setLineDash(o[3]); } } } return P.fillText.call(x,s,a,b,...z); }; x._S=S; }
/* etiqueta con fondo: x,y en píxeles del canvas. Si pisa a otra ya pintada en el mismo fotograma, se aparta en vertical */
function tag(x,px,py,t,o){ o=o||{}; const Q=x._S; if(Q&&Q.q){ Q.q.push([x,px,py,t,Object.assign({},o)]); return; } const d=o.dp||1, fs=Math.max(o.fs||12,Q?LO(Q,1):0)*d; x.font=`${o.w||600} ${fs}px system-ui,-apple-system,"Segoe UI",sans-serif`; const tw=x.measureText(t).width, pad=3*d;
  let lx=o.al==="r"?px-tw-pad*2:o.al==="c"?px-tw/2-pad:px, ly=py-fs*.5-pad; lx=cl(lx,2,Math.max(2,x.canvas.width-tw-pad*2-2)); if(ly>-fs*2&&ly<x.canvas.height+fs*2){ const q=cl(ly,2,Math.max(2,x.canvas.height-fs-pad*2-2)); py+=q-ly; ly=q; } { const S=x._S, w=tw+pad*2, h=fs+pad*2; if(S&&o.a!==0){ const U=S.tg||(S.tg=[]), free=q=>q>=2&&q+h<=x.canvas.height-2&&!U.some(r=>lx<r[0]+r[2]&&lx+w>r[0]&&q<r[1]+r[3]&&q+h>r[1]); if(!free(ly)) for(const k of [1,-1,2,-2,3,-3]){ const q=ly+k*(h*.55); if(free(q)){ py+=q-ly; ly=q; break; } } U.push([lx,ly,w,h]); } } x.globalAlpha=o.a==null?1:o.a; x.fillStyle=o.bg||"rgba(10,18,28,.78)"; x.fillRect(lx,ly,tw+pad*2,fs+pad*2); x.fillStyle=o.c||"#e9f0f7"; x.textBaseline="middle"; x._tg=1; x.fillText(t,lx+pad,py); x._tg=0; x.globalAlpha=1; }
/* vista orbital: arrastrar gira (en el móvil solo en horizontal, para no bloquear el scroll); dibuja solo si está visible */
function orbit(c,o){
  const S={yaw:o.yaw||0,pit:o.pit||0,tY:o.yaw||0,tP:o.pit||0,dp:1,W:0,H:0,vis:true,raf:0,anim:false,last:0,pmin:o.pmin==null?-15:o.pmin,pmax:o.pmax==null?89:o.pmax,x:c.getContext("2d")};
  const size=()=>{ S.dp=Math.min(2,window.devicePixelRatio||1); const cw=c.clientWidth||320, ar=typeof o.ar==='function'?o.ar(cw):(o.ar||.62), fg=c.closest('.sd,.pt'), vh=fg?parseInt(fg.style.getPropertyValue('--vh')):0, ch=vh?vh:Math.round(cl(cw*ar,o.hmin||260,o.hmax||460)); if(c.width!==Math.round(cw*S.dp)||c.height!==Math.round(ch*S.dp)){ c.width=Math.round(cw*S.dp); c.height=Math.round(ch*S.dp); c.style.height=ch+"px"; } S.W=c.width; S.H=c.height; };
  crisp(S); const frame=now=>{ S.raf=0; if(!c.isConnected||S.off) return; size(); S.tg=[]; S.q=[]; const dt=Math.min(.05,((now||0)-S.last)/1000||.016); S.last=now||0; let mv=false;
    let dy=((S.tY-S.yaw+540)%360)-180; if(Math.abs(dy)>.05){ S.yaw+=dy*Math.min(1,dt*6); mv=true; } else S.yaw=S.tY;
    const dpi=S.tP-S.pit; if(Math.abs(dpi)>.05){ S.pit+=dpi*Math.min(1,dt*6); mv=true; } else S.pit=S.tP;
    try{ if(o.draw(S,dt,(now||0)/1000)) mv=true; const q=S.q; S.q=null; x_(S); q.forEach(a=>tag(...a)); }catch(e){ S.q=null; try{ console.error("F0Viz3D",e); }catch(_){} return; }
    if((mv||S.anim)&&S.vis&&!document.hidden) S.raf=RAF(frame); };
  S.kick=()=>{ if(!S.raf&&c.isConnected) S.raf=RAF(frame); };
  S.cam=(k,ox,oy,T,D)=>{ const cy=Math.cos(S.yaw*R), sy=Math.sin(S.yaw*R), cp=Math.cos(S.pit*R), sp=Math.sin(S.pit*R); D=D||1e6;
    S.P=p=>{ const x=p[0]-T[0], y=p[1]-T[1], z=p[2]-T[2], x1=x*cy-z*sy, z1=x*sy+z*cy, y2=y*cp-z1*sp, z2=y*sp+z1*cp, f=D/(D-z2); return [ox+x1*k*f,oy-y2*k*f,z2]; };
    S.eye=vnorm([sy*cp,sp,cy*cp]); };   // dirección hacia la cámara
  let dn=null;
  c.addEventListener("pointerdown",e=>{ dn={x:e.clientX,y:e.clientY,y0:S.tY,p0:S.tP,m:false,t:e.pointerType}; if(e.pointerType==="mouse") try{ c.setPointerCapture(e.pointerId); }catch(_){} });
  c.addEventListener("pointermove",e=>{ if(!dn) return; const dx=e.clientX-dn.x, dy=e.clientY-dn.y; if(Math.hypot(dx,dy)>5) dn.m=true; if(!dn.m) return;
    S.tY=S.yaw=dn.y0-dx*(o.ky||.45); if(dn.t==="mouse") S.tP=S.pit=cl(dn.p0+dy*.35,S.pmin,S.pmax); S.kick(); });
  const up=e=>{ if(!dn) return; const w=dn; dn=null; if(w.m||!o.tap) return; const r=c.getBoundingClientRect(); o.tap((e.clientX-r.left)*S.dp,(e.clientY-r.top)*S.dp); };
  c.addEventListener("pointerup",up); c.addEventListener("pointercancel",()=>{ dn=null; });
  if("IntersectionObserver" in window) new IntersectionObserver(es=>{ S.vis=es.some(e=>e.isIntersecting); if(S.vis) S.kick(); },{rootMargin:"60px"}).observe(c);
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden) S.kick(); });
  window.addEventListener("resize",()=>S.kick());
  S.go=(y,p)=>{ S.tY=y; S.tP=cl(p,S.pmin,S.pmax); S.kick(); };
  if(o.hd&&document.documentElement.classList.contains("p13")&&!c.closest('[data-ph="init"]')) (window.F0HDQ=window.F0HDQ||[]).push({c,o,S});   // escena WebGL (r3d5.js)
  return S;
}
/* modo «Ponme a prueba»: preguntas con 3–4 opciones, explicación y marcador */
function quiz(u,bank,hook){
  const row=u.q("[data-qz]"); let cur=null, sc=[0,0], last=[];
  const next=()=>{ const pool=bank.filter(b=>!last.includes(b)); cur=pool[Math.floor(Math.random()*pool.length)]||bank[0]; last.push(cur); if(last.length>Math.min(5,bank.length-1)) last.shift(); cur.done=0;
    if(hook) hook(cur); const ord=cur.o.map((t,i)=>i).sort(()=>Math.random()-.5);
    row.innerHTML=ord.map(i=>`<button type="button" data-qi="${i}">${cur.o[i]}</button>`).join(""); row.hidden=false;
    u.out.innerHTML=`<b data-i>Pregunta:</b> <span data-i>${cur.q}</span> <span class="v3sc" data-i>· aciertos ${sc[0]}/${sc[1]}</span>`; };
  row.addEventListener("click",e=>{ const b=e.target.closest("[data-qi]"); if(!b||!cur||cur.done) return; cur.done=1; const i=+b.dataset.qi, ok=i===cur.a; sc[1]++; if(ok) sc[0]++;
    row.querySelectorAll("[data-qi]").forEach(x=>{ const j=+x.dataset.qi; x.disabled=true; if(j===cur.a) x.classList.add("qok"); else if(j===i) x.classList.add("qbad"); });
    u.out.innerHTML=`<b class="${ok?"ok":"bad"}" data-i>${ok?"Correcto":"No"}</b> · <span data-i>${cur.e}</span> <span class="v3sc" data-i>· aciertos ${sc[0]}/${sc[1]}</span> <button type="button" data-qn>Siguiente →</button>`;
    if(cur.after) cur.after(ok); });
  u.out.addEventListener("click",e=>{ if(e.target.closest("[data-qn]")) next(); });
  return {start(){ sc=[0,0]; last=[]; next(); },stop(){ row.hidden=true; row.innerHTML=""; cur=null; }};
}

/* =====================================================================
   1 · GLOBO TERRESTRE (061): ortodrómica frente a loxodrómica, variación, ecuador magnético y husos horarios
   ===================================================================== */
V.globe=(()=>{
/* costas muy simplificadas [lon, lat]: solo para orientarse (no es una carta) */
const LAND=[
[[-168,65.6],[-164,63],[-165,60.5],[-158,58],[-152,59.5],[-150,61],[-146,60.5],[-140,59.8],[-136,58],[-132,54.5],[-128,51],[-124,48.5],[-124.5,42],[-122.5,37.5],[-120,34.5],[-117,32.5],[-114.5,30.5],[-112,29],[-110,23],[-105.5,20],[-100,17],[-94,16],[-88,13.5],[-85.5,11],[-83,8.5],[-79.5,8.8],[-77.5,8],[-79,9.5],[-83,10],[-83.5,14],[-87,15.8],[-88,18],[-87,21.4],[-90.5,21],[-91.5,18.6],[-94,18.3],[-97.5,21.5],[-97.5,26],[-94,29.5],[-89.5,29.2],[-85,29.8],[-82.8,27.8],[-81,25.2],[-80,27],[-81.3,30.5],[-76,35],[-75.5,38],[-74,40.5],[-70,41.6],[-70.5,43.5],[-66.5,45],[-61,45.5],[-64,47.5],[-59,48],[-55.5,51.5],[-60,55],[-62,58],[-65,60],[-69.5,58.8],[-77,62.5],[-78,59],[-76.5,56],[-79,52],[-82.5,52.5],[-87,55.8],[-93,58.7],[-94.5,61],[-88,64],[-86,66.5],[-82,69],[-90,68.5],[-96,68],[-100,68.2],[-108,68],[-116,69],[-125,69.5],[-135,69],[-141,69.6],[-150,70.4],[-156.5,71.3],[-162,70],[-166,68.8],[-163.5,67]],
[[-73,78],[-66,81],[-45,83],[-25,82],[-18,79],[-20,75],[-22,71],[-26,68.5],[-33,66],[-40,65],[-43,60],[-47,61],[-50,64],[-52,67],[-54,70.5],[-56,74],[-62,76]],
[[-120,74],[-110,78],[-95,80.5],[-80,83],[-62,82.5],[-70,79],[-80,76.5],[-90,74.5],[-105,73]],
[[-77.5,8.5],[-75,11],[-72,12],[-68,10.5],[-62,10.7],[-60,8.5],[-55,6],[-52,4.5],[-50,1.5],[-48.5,-1],[-44,-2.5],[-38.5,-3.8],[-35,-7],[-35,-9],[-38.5,-13],[-39,-17.5],[-40.5,-21],[-43,-23],[-48,-25.5],[-48.5,-28.5],[-50.5,-31],[-53,-34],[-57,-35],[-57,-38.5],[-62,-39],[-65,-42],[-64,-45],[-67.5,-46.5],[-66,-48.5],[-69,-51.5],[-68.5,-52.5],[-71,-54],[-74.5,-52],[-75.5,-48],[-73.5,-43],[-73.5,-37],[-71.5,-32],[-70.5,-25],[-70,-18.5],[-75.5,-15],[-78,-10],[-81,-6],[-80,-2],[-80.5,1],[-78.5,3],[-77.5,6.5]],
[[-85,21.8],[-82,23.2],[-77,22],[-74.2,20.2],[-77.7,19.9],[-80,21.6]],[[-74.4,18.4],[-72.8,19.9],[-69,19.7],[-68.4,18.6],[-71.4,17.6]],
[[-24,65.5],[-22,66.4],[-16,66.5],[-14,65.3],[-15,64.3],[-18.7,63.4],[-22.5,63.8]],
[[-5.7,50],[-3,50.6],[1.4,51.2],[1.7,52.7],[0.2,53.5],[-0.5,54.5],[-1.6,55.6],[-2.1,57.3],[-1.8,57.6],[-3.1,58.6],[-5,58.6],[-6.2,57.5],[-5.6,56],[-4.9,55.1],[-3.2,54.9],[-3.4,54.2],[-3.1,53.4],[-4.6,53.2],[-4.1,52.3],[-5.1,51.8],[-3.3,51.4]],
[[-10,51.6],[-6,52.2],[-6.2,53.9],[-5.6,54.6],[-7.3,55.3],[-8.5,54.6],[-10,54.2],[-10.3,52.2]],
[[-9.5,43],[-9,39],[-9,37],[-6,36.2],[-2,36.7],[0,38.7],[0.5,40.5],[3.2,42],[3,43.3],[6.5,43.1],[8.5,44.3],[10.5,43.5],[12.5,41.5],[16,38],[15.6,40],[18.5,40.2],[16,41.5],[13.5,44],[12.3,45.5],[13.8,45.6],[15,44.5],[19,42],[20,39.5],[22.5,36.5],[24,38],[23,40.5],[26,40.8],[29,41],[27,38],[28,36.7],[33,36.2],[36,36.5],[35.5,33.5],[34.5,31.5],[34.9,29.5],[35,28],[37,25],[39,21.5],[43,13],[45,12.8],[52,16],[55.5,17.5],[57.5,18.8],[59.8,22.5],[56.3,26.2],[54,24],[51.5,24.5],[50,26.5],[48,29.5],[50,30],[54,26.8],[57,25.7],[62,25.2],[66.5,25.4],[67.5,24],[70,21],[72.8,19],[74,15],[76.5,8.5],[78,8.2],[80,10],[80.3,13.5],[80.3,15.8],[82.5,17],[86.5,20],[88,22],[91.5,22.5],[92.3,20.7],[94,18],[94.5,16],[97.5,16.5],[98.3,13],[98.5,10],[98.2,8],[100.5,3.5],[103.5,1.3],[104.2,1.4],[103,5.5],[101,12.7],[103,11],[104.8,8.7],[106.7,10.4],[109.2,12],[108.8,15.5],[106,18.5],[106.6,20.5],[108.5,21.7],[111,21.5],[114,22.3],[117,23.5],[119.5,26],[121.5,28.5],[122,31],[120.5,33.5],[119.2,35],[122.5,37],[121,37.8],[118,38.2],[118,39.2],[121.5,40.8],[121.3,39],[124.3,40],[126.5,37.5],[129.4,35.5],[129.5,37],[128,38.5],[130,42.5],[133,42.8],[135.5,43.8],[138,46.5],[140.5,48.5],[141,52],[137.7,54],[135.2,54.7],[140.5,57.6],[143.5,59.3],[148.5,59.3],[152,59],[155,59.3],[156.7,61.5],[160,61.8],[163.5,62.7],[156.5,57.5],[156,51],[158.5,52.8],[162,56.2],[163,57.8],[162,58.3],[164.5,59.8],[170,60],[174,61.8],[177.5,62.5],[179.9,64.5],[179.9,69],[170,70],[160,69.6],[150,71],[140,72.5],[130,71],[128,73],[113,73.6],[110,76.5],[104,77.7],[98,76],[89,75.5],[80,73.5],[72,72.8],[69,73],[67,71],[70,66.5],[62,69.5],[55,68.5],[45,68.2],[44,66],[40,66.5],[35,69],[28,71],[20,70],[15,68.5],[12.5,65.5],[9,63.5],[5,62],[5.5,59],[8,58],[10.5,59.5],[12,56],[10.8,56.3],[8.5,57.5],[8,55],[8.6,53.7],[5,53.4],[3.5,51.5],[1.6,50.9],[-1.5,49.7],[-4.7,48.4],[-1.2,46],[-1.5,43.5]],
[[-17,21],[-16,24.5],[-13.5,27.8],[-9.8,30],[-9.5,32.5],[-6.5,34.5],[-5.9,35.8],[-2,35.1],[3,36.8],[10,37.3],[11,35],[10.2,33.5],[15.3,32.2],[19.8,30.5],[20,32],[23,32.7],[25,31.6],[29,30.9],[32.3,31.3],[34.2,31.3],[34.3,28],[33.5,27],[35.5,24],[37.3,21],[38.6,17.8],[39.6,15.5],[42.5,12.8],[43.4,11.6],[45,10.5],[51.2,11.8],[51,10],[48.5,5],[46,2],[41.5,-1.8],[40,-3.5],[39.3,-6.5],[39.7,-10],[40.5,-14],[40.5,-15.5],[37,-17.5],[35.3,-22],[35.5,-24],[32.8,-26],[32.4,-28.8],[31,-29.9],[28,-33],[25,-34],[22,-34.2],[20,-34.8],[18.4,-34],[18,-32],[16.5,-28.6],[15.2,-27],[14.4,-22.5],[12,-18],[11.8,-15.5],[13.5,-12],[13.1,-8.5],[12.2,-5.8],[11,-3.8],[9.3,-0.5],[9.5,2.5],[9.7,4],[8.5,4.5],[6,4.3],[4.5,6.3],[1.3,6.1],[-2,4.8],[-4,5.2],[-7.5,4.4],[-9.5,5.5],[-12.5,7.5],[-13.3,9.3],[-15,11],[-16.7,12.5],[-17.2,14.7],[-16.5,16.3],[-16.2,19.5]],
[[44,-25],[47.1,-25],[50.3,-15.5],[49.5,-12],[47,-15.5],[44,-17],[43.5,-22]],
[[130,31.3],[131.5,31.5],[132,33.8],[135,33.5],[136.9,34.3],[139,34.9],[140.9,35.7],[141,38.5],[141.9,40],[141.5,41.4],[140,40.8],[139.8,39],[138.5,37.5],[136.8,37.2],[136,35.6],[133,35.5],[131,34.2],[130,33.5]],
[[140,41.5],[141.2,41.8],[143.2,42],[145.5,43.3],[144.5,44],[141.7,45.4],[141.6,43.2],[140,42.4]],
[[120,18.5],[122.3,18.5],[122,16],[124,13],[126,9],[125.5,6],[122,7],[123,10],[121.5,13.8],[120,16]],
[[95.3,5.6],[97.5,5.2],[100.5,2],[104.5,-1.5],[106,-3.2],[106,-5.9],[104.5,-5.8],[102.3,-4],[100.5,-1],[98.8,1.7]],
[[109,1.5],[110.2,-2.9],[114.5,-4],[116.5,-3],[118,1],[119,5],[117,7],[116,6],[113.5,4],[111,2.2]],
[[105.3,-6.8],[108,-7.8],[111,-8.2],[114.5,-8.7],[114.4,-7.7],[111,-6.4],[108.5,-6.6],[106,-5.9]],
[[131,-1],[134,-0.8],[138,-1.7],[141,-2.6],[145.5,-4.3],[147.5,-6.3],[147.8,-8],[150.3,-10.5],[146,-8.5],[143.5,-9],[141,-9.2],[138,-8.3],[137.5,-5],[135,-4.4],[132.5,-3]],
[[113.5,-22],[114,-26.5],[115,-30],[115,-34],[118,-35],[123.5,-34],[126,-32.3],[131,-31.5],[134,-32.5],[136,-35],[138,-35.5],[139.6,-37.5],[141,-38.3],[144,-38.3],[146.4,-39],[150,-37.5],[151.2,-33.8],[153,-31],[153.5,-28],[153,-25],[150.8,-22.6],[149,-20.5],[146,-18.5],[145.4,-15],[143.5,-14],[142.5,-10.8],[141.6,-13],[141.6,-16.5],[140.8,-17.4],[139.3,-17.4],[137,-15.5],[135.8,-15],[136.7,-12.2],[132.7,-11.5],[131,-12.2],[129.5,-14.9],[127.5,-14],[125,-15.3],[122.2,-17.5],[121.5,-19.2],[118.7,-20.3],[116.7,-20.6]],
[[172.7,-34.4],[174.5,-36],[176,-37.6],[178.5,-37.7],[177,-39.3],[176.2,-41.2],[174.7,-41.3],[175,-39.8],[173.8,-39.3],[174.4,-37]],
[[172.7,-40.5],[174.3,-41.6],[173,-43.8],[171.2,-44.5],[170.7,-45.9],[168.4,-46.6],[166.5,-46],[167,-45],[168.3,-44],[170.8,-42.8],[172.2,-41]],
[[-180,-78],[-150,-77],[-120,-73.5],[-90,-72.5],[-60,-64],[-57,-63.3],[-65,-68],[-60,-73],[-30,-77],[0,-70],[30,-69.5],[60,-67],[90,-66.3],[120,-66.5],[150,-68.5],[170,-71.5],[180,-78],[180,-90],[-180,-90]]];
/* ecuador magnético (de inclinación) aproximado [lon, lat] */
const MEQ=[[-180,0],[-140,3],[-100,2],[-75,-10],[-50,-14],[-30,-8],[-10,4],[10,9],[40,10],[80,9],[110,8],[140,4],[180,0]];
const MNP=[86,-140], MSP=[-64,135];   // polos magnéticos (aprox. 2025)
const C={MAD:["Madrid",40.42,-3.70],NYC:["Nueva York",40.64,-73.78],LAX:["Los Ángeles",33.94,-118.41],TYO:["Tokio",35.77,140.39],SYD:["Sídney",-33.95,151.18],EZE:["Buenos Aires",-34.82,-58.54],ANC:["Anchorage",61.17,-150.0],CPT:["Ciudad del Cabo",-33.97,18.60]};
const ROUTES={ny:["MAD","NYC"],la:["MAD","LAX"],ty:["MAD","TYO"],ba:["MAD","EZE"],sy:["MAD","SYD"]};
const VAR={MAD:1,NYC:-13,LAX:11,ANC:14,TYO:-8,SYD:13,CPT:-25};   // variación aproximada 2025: + Este, − Oeste
const P3=(lat,lon,r)=>{ r=r||1; const a=lat*R, b=lon*R; return [r*Math.cos(a)*Math.sin(b),r*Math.sin(a),r*Math.cos(a)*Math.cos(b)]; };
const toLL=p=>[Math.asin(cl(p[1],-1,1))/R,Math.atan2(p[0],p[2])/R];
const gcPts=(A,B,n)=>{ const a=P3(A[0],A[1]), b=P3(B[0],B[1]), om=Math.acos(cl(vdot(a,b),-1,1)), s=Math.sin(om)||1e-9; return Array.from({length:n+1},(_,i)=>{ const t=i/n; return vadd(vmul(a,Math.sin((1-t)*om)/s),vmul(b,Math.sin(t*om)/s)); }); };
const merc=f=>Math.log(Math.tan(Math.PI/4+f*R/2));
const rlPts=(A,B,n)=>{ let dl=B[1]-A[1]; if(dl>180) dl-=360; if(dl<-180) dl+=360; const y0=merc(A[0]), y1=merc(B[0]); return Array.from({length:n+1},(_,i)=>{ const t=i/n, y=lerp(y0,y1,t), f=(2*Math.atan(Math.exp(y))-Math.PI/2)/R; return P3(f,A[1]+dl*t); }); };
const NM=3440.065;
function legs(A,B){ const f1r=A[0]*R, f2r=B[0]*R; let dl=(B[1]-A[1]); if(dl>180) dl-=360; if(dl<-180) dl+=360; const dlr=dl*R;
  const a=P3(A[0],A[1]), b=P3(B[0],B[1]), om=Math.acos(cl(vdot(a,b),-1,1)), gc=om*NM;
  const brg=(p,q)=>{ const fa=p[0]*R, fb=q[0]*R; let d=(q[1]-p[1]); if(d>180) d-=360; if(d<-180) d+=360; d*=R; return (Math.atan2(Math.sin(d)*Math.cos(fb),Math.cos(fa)*Math.sin(fb)-Math.sin(fa)*Math.cos(fb)*Math.cos(d))/R+360)%360; };
  const c0=brg(A,B), c1=(brg(B,A)+180)%360, dpsi=merc(B[0])-merc(A[0]), df=f2r-f1r, q=Math.abs(dpsi)>1e-12?df/dpsi:Math.cos(f1r), rl=Math.hypot(df,q*dlr)*NM, rc=(Math.atan2(dlr,dpsi)/R+360)%360;
  return {gc,c0,c1,rl,rc}; }
const QZ=[
 {q:"¿Cuál de las dos líneas amarillas o azules es la <b>ortodrómica</b> (great circle) entre Madrid y Tokio?",o:["La amarilla: la que se curva hacia el polo","La azul: la que corta todos los meridianos con el mismo ángulo","Las dos miden lo mismo"],a:0,e:"La ortodrómica es el arco de círculo máximo: la distancia más corta. En el hemisferio norte siempre queda del lado del <b>polo</b> respecto a la loxodrómica.",s:{m:"rt",r:"ty"}},
 {q:"Entre Madrid y Nueva York, ¿qué ruta es más <b>corta</b>?",o:["La ortodrómica (great circle)","La loxodrómica (rhumb line)","Miden lo mismo porque están a la misma latitud"],a:0,e:"Siempre la ortodrómica, salvo sobre el ecuador o un meridiano, donde coinciden. Aunque las dos ciudades estén a unos 40° N, el paralelo <b>no</b> es un círculo máximo.",s:{m:"rt",r:"ny"}},
 {q:"¿Qué línea corta <b>todos los meridianos con el mismo ángulo</b> (rumbo verdadero constante)?",o:["La loxodrómica","La ortodrómica","Ninguna: los meridianos convergen"],a:0,e:"Loxodrómica = rumbo constante. La ortodrómica cambia de rumbo verdadero al cruzar cada meridiano (convergencia de meridianos), salvo en el ecuador o siguiendo un meridiano.",s:{m:"rt",r:"la"}},
 {q:"Rumbo verdadero 270°, variación <b>13° W</b> (Nueva York). ¿Rumbo magnético?",o:["283°","257°","270°"],a:0,e:"True → Variation → Magnetic: con variación Oeste se <b>suma</b> («West is best»): 270 + 13 = 283°.",s:{m:"var",c:"NYC"}},
 {q:"Rumbo verdadero 090°, variación <b>13° E</b> (Sídney). ¿Rumbo magnético?",o:["077°","103°","090°"],a:0,e:"Con variación Este se <b>resta</b> («East is least»): 090 − 13 = 077°.",s:{m:"var",c:"SYD"}},
 {q:"¿Cuántos grados de longitud equivalen a <b>1 hora</b> de hora media local (LMT)?",o:["15°","1°","24°"],a:0,e:"360° en 24 h → 15° por hora, es decir <b>4 minutos por grado</b>. Longitud Este: la hora local va <b>por delante</b> de UTC.",s:{m:"tz"}},
 {q:"Estás en longitud <b>60° E</b> y son las 12:00 UTC. ¿Qué hora media local (LMT) es?",o:["16:00","08:00","12:00"],a:0,e:"60° × 4 min = 240 min = 4 h. Longitud Este → se suma: 12:00 + 4 h = <b>16:00 LMT</b>.",s:{m:"tz"}},
 {q:"Cruzas el <b>antimeridiano (180°)</b> volando hacia el Este. ¿Qué pasa con la fecha?",o:["Restas un día","Sumas un día","No cambia"],a:0,e:"Hacia el Este cruzando la línea de cambio de fecha se <b>resta</b> un día (vuelves a vivir la fecha); hacia el Oeste se suma.",s:{m:"tz"}},
 {q:"¿Por qué la brújula no apunta al Norte verdadero?",o:["Porque el polo magnético no coincide con el geográfico (variación) y el campo es irregular","Porque la Tierra gira","Por el desvío del avión, solo por eso"],a:0,e:"El polo norte magnético está hoy cerca de 86° N y se desplaza hacia Siberia. El ángulo entre el Norte verdadero y el magnético es la <b>variación (declinación)</b>; el desvío es otro error, el del propio avión.",s:{m:"var",c:"ANC"}}];
return {t:"3D · La Tierra: ortodrómica, loxodrómica, variación y husos horarios",
cap:"Globo esquemático: las costas están muy simplificadas y los polos y el ecuador magnético son aproximados (2025). Arrastra para girarlo (con ratón también lo inclinas). Distancias en NM sobre una Tierra esférica de radio medio 6.371 km; los rumbos son verdaderos.",
init(el){
  const ctl=row("Modo",bt("data-m","rt","Rutas",1)+bt("data-m","var","Variación")+bt("data-m","tz","Husos horarios")+bt("data-m","quiz","Ponme a prueba"))
   +row("Ruta",`<select data-rt aria-label="Ruta">${Object.keys(ROUTES).map(k=>`<option value="${k}">${C[ROUTES[k][0]][0]} → ${C[ROUTES[k][1]][0]}</option>`).join("")}</select><button type="button" data-fly aria-pressed="false">▶ Volar las dos</button>`,"data-prt")
   +row("Lugar",`<select data-vc aria-label="Lugar">${Object.keys(VAR).map(k=>`<option value="${k}">${C[k][0]} · ${Math.abs(VAR[k])}° ${VAR[k]>=0?"E":"W"}</option>`).join("")}</select>`+sl("th","Rumbo verdadero",0,359,270),"data-pvar hidden")
   +row("Vista",bt("data-v","eu","Europa")+bt("data-v","at","Atlántico")+bt("data-v","np","Polo Norte")+bt("data-v","pa","Pacífico")+`<label class="v3k"><input type="checkbox" data-mag checked> Magnetismo</label><label class="v3k"><input type="checkbox" data-lab checked> Nombres</label>`)
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Globo terrestre en 3D: arrastra para girarlo",ctl,this.cap);
  let mode="rt", rk="ny", vc="NYC", th=270, mag=true, labs=true, fly=0, flying=false;
  const S=orbit(u.c,{yaw:-30,pit:32,ar:.66,hmin:300,hmax:520,pmin:-80,pmax:89,ky:.4,draw});
  const LANDP=LAND.map(poly=>poly.map(q=>P3(q[1],q[0])));
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp, k=Math.min(W,H)*.40, ox=W*.5, oy=H*.52, D=7; S.cam(k,ox,oy,[0,0,0],D);
    x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; const bg=x.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#050b18"); bg.addColorStop(1,"#0b1626"); x.fillStyle=bg; x.fillRect(0,0,W,H);
    for(let i=0;i<70;i++){ x.globalAlpha=.2+.6*((i*37)%11)/11; x.fillStyle="#cfe0ff"; x.fillRect(((i*97.3)%W+i*13)%W,((i*53.7)%H),d,d); } x.globalAlpha=1;
    const rl=k*D/Math.sqrt(D*D-1), P=S.P, vis=p=>P(p)[2]>.02;
    // océano con luz lateral y halo atmosférico
    const ha=x.createRadialGradient(ox,oy,rl*.96,ox,oy,rl*1.12); ha.addColorStop(0,"rgba(120,180,255,.35)"); ha.addColorStop(1,"rgba(120,180,255,0)"); x.fillStyle=ha; x.beginPath(); x.arc(ox,oy,rl*1.12,0,7); x.fill();
    const og=x.createRadialGradient(ox-rl*.35,oy-rl*.4,rl*.1,ox,oy,rl); og.addColorStop(0,"#2f6fae"); og.addColorStop(.7,"#173f6d"); og.addColorStop(1,"#0b2442"); x.fillStyle=og; x.beginPath(); x.arc(ox,oy,rl,0,7); x.fill();
    // husos horarios (bandas de 15°)
    if(mode==="tz"){ for(let z=-12;z<12;z++){ const l0=z*15-7.5, l1=z*15+7.5, pts=[]; for(let f=-80;f<=80;f+=8) pts.push(P3(f,l0)); for(let f=80;f>=-80;f-=8) pts.push(P3(f,l1));
        poly(pts,z%2?"rgba(255,201,77,.10)":"rgba(140,200,255,.07)",null); } }
    // tierras
    for(const L of LANDP){ const q=L.map(P); if(q.every(p=>p[2]<.02)) continue; x.beginPath(); q.forEach((p,i)=>{ let X=p[0], Y=p[1]; if(p[2]<.02){ const a=Math.atan2(Y-oy,X-ox); X=ox+rl*Math.cos(a); Y=oy+rl*Math.sin(a); } i?x.lineTo(X,Y):x.moveTo(X,Y); }); x.closePath();
      x.fillStyle="rgba(122,150,96,.92)"; x.fill(); x.strokeStyle="rgba(210,230,190,.45)"; x.lineWidth=.7*d; x.beginPath(); q.forEach((p,i)=>{ const o=q[(i+q.length-1)%q.length]; if(p[2]>.02&&o[2]>.02){ x.moveTo(o[0],o[1]); x.lineTo(p[0],p[1]); } }); x.stroke(); }
    // sombreado de esfera por encima de todo lo pintado
    const sg=x.createRadialGradient(ox-rl*.4,oy-rl*.45,rl*.2,ox,oy,rl*1.02); sg.addColorStop(0,"rgba(255,255,255,.10)"); sg.addColorStop(.6,"rgba(0,0,0,0)"); sg.addColorStop(1,"rgba(0,8,20,.55)"); x.fillStyle=sg; x.beginPath(); x.arc(ox,oy,rl,0,7); x.fill();
    // retícula: meridianos cada 15° (= 1 h) y paralelos cada 15°
    x.lineWidth=d; for(let l=-180;l<180;l+=15){ const pts=[]; for(let f=-90;f<=90;f+=3) pts.push(P3(f,l)); line(pts,l===0?"rgba(255,255,255,.75)":"rgba(220,235,255,.22)",l===0?1.6:1); }
    for(let f=-75;f<=75;f+=15){ const pts=[]; for(let l=-180;l<=180;l+=3) pts.push(P3(f,l)); line(pts,f===0?"rgba(255,255,255,.85)":"rgba(220,235,255,.22)",f===0?1.8:1); }
    { const pts=[]; for(let f=-90;f<=90;f+=3) pts.push(P3(f,180)); line(pts,"rgba(255,140,120,.8)",1.4,[5,4]); }
    if(mag){ const pts=[]; for(let i=0;i<MEQ.length-1;i++) for(let s=0;s<6;s++){ const a=MEQ[i], b=MEQ[i+1], tt=s/6; pts.push(P3(lerp(a[1],b[1],tt),lerp(a[0],b[0],tt))); } line(pts,"rgba(230,120,255,.9)",1.6,[3,3]); }
    // polos
    dot(P3(90,0),"#ffffff",3.2,labs?"Polo Norte verdadero · True North":null,1); dot(P3(-90,0),"#ffffff",3.2,labs?"Polo Sur · South Pole":null);
    if(mag){ dot(P3(MNP[0],MNP[1]),"#e678ff",3.6,labs?"Polo N magnético · Magnetic North":null); dot(P3(MSP[0],MSP[1]),"#e678ff",3.2,labs?"Polo S magnético":null); }
    if(labs){ lab(P3(0,-25),"Ecuador · Equator","#fff"); lab(P3(51.5,0),"Greenwich 0°","#fff"); if(mag) lab(P3(-12,-48),"Ecuador magnético","#e678ff"); lab(P3(30,180),"180° · cambio de fecha","#ff9c88"); }
    // husos: rótulos UTC
    if(mode==="tz"){ const nar=W/d<600; for(let z=-12;z<=12;z++){ if(nar&&z%2) continue; const p=P3(-3,z*15), q=P(p); if(q[2]<.45) continue; tag(x,q[0],q[1],"UTC"+(z>0?"+":z<0?"−":"±")+Math.abs(z),{dp:d,fs:11,al:"c",c:z?"#ffe7a8":"#fff",bg:"rgba(8,16,28,.7)"}); } }
    // rutas
    let moving=false;
    if(mode==="rt"||(mode==="quiz"&&qs&&qs.m==="rt")){ const A=C[ROUTES[rk][0]], B=C[ROUTES[rk][1]], a=[A[1],A[2]], b=[B[1],B[2]], gp=gcPts(a,b,90), rp=rlPts(a,b,90);
      line(rp,"#55d0ff",3.2); line(gp,"#ffd24d",3.4);
      dot(P3(a[0],a[1]),"#ffffff",3.6,A[0]); dot(P3(b[0],b[1]),"#ffffff",3.6,B[0]);
      if(flying){ fly=Math.min(1,fly+dt*.16); moving=fly<1; for(const [pts,c] of [[gp,"#ffd24d"],[rp,"#55d0ff"]]){ const i=fly*(pts.length-1), j=Math.floor(i), p=vadd(vmul(pts[j],1-(i-j)),vmul(pts[Math.min(pts.length-1,j+1)],i-j)); if(vis(p)){ const q=P(p); x.fillStyle=c; x.beginPath(); x.arc(q[0],q[1],5*d,0,7); x.fill(); x.strokeStyle="#0a1420"; x.lineWidth=1.5*d; x.stroke(); } }
        if(fly>=1) flying=false; }
      legend([["#ffd24d","Ortodrómica · Great circle"],["#55d0ff","Loxodrómica · Rhumb line"]]); }
    // variación en el lugar elegido
    if(mode==="var"||(mode==="quiz"&&qs&&qs.m==="var")){ const c=C[vc], p=P3(c[1],c[2]), la=c[1]*R, lo=c[2]*R, N=[-Math.sin(la)*Math.sin(lo),Math.cos(la),-Math.sin(la)*Math.cos(lo)], E=[Math.cos(lo),0,-Math.sin(lo)], v=VAR[vc]*R;
      const M=vadd(vmul(N,Math.cos(v)),vmul(E,Math.sin(v))), L=.32, q0=P(p);
      arrow(p,vadd(p,vmul(N,L)),"#ffffff","Nv",v<0?1:0); arrow(p,vadd(p,vmul(M,L)),"#e678ff","Nm",v<0?0:1);
      const hd=vadd(vmul(N,Math.cos(th*R)),vmul(E,Math.sin(th*R))); arrow(p,vadd(p,vmul(hd,L*.8)),"#ffd24d","");
      dot(p,"#ffffff",3.4,c[0]);
      legend([["#ffffff","Norte verdadero · True North"],["#e678ff","Norte magnético · Magnetic North"],["#ffd24d","Rumbo del avión"]]); }
    if(mode==="tz") legend([["#ffe7a8","Husos de 15° = 1 hora"],["#ff9c88","180°: línea de cambio de fecha"]]);
    return moving;
    function line(pts,col,w,dash){ x.strokeStyle=col; x.lineWidth=(w||1)*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); let on=false; for(const p of pts){ const q=P(p); if(q[2]>.02){ on?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); on=true; } else on=false; } x.stroke(); x.setLineDash([]); }
    function poly(pts,fill){ const q=pts.map(P); if(q.every(p=>p[2]<.02)) return; x.beginPath(); q.forEach((p,i)=>{ let X=p[0], Y=p[1]; if(p[2]<.02){ const a=Math.atan2(Y-oy,X-ox); X=ox+rl*Math.cos(a); Y=oy+rl*Math.sin(a); } i?x.lineTo(X,Y):x.moveTo(X,Y); }); x.closePath(); x.fillStyle=fill; x.fill(); }
    function dot(p,col,r,t,up){ if(!vis(p)) return; const q=P(p); x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],r*d,0,7); x.fill(); x.strokeStyle="#0a1420"; x.lineWidth=d; x.stroke(); if(t){ const mg=col!=="#ffffff"; tag(x,mg?q[0]-7*d:q[0]+7*d,q[1]+(up?-13:mg?11:-9)*d,t,{dp:d,fs:11.5,al:mg?"r":null,c:mg?"#f2c8ff":"#e9f0f7"}); } }
    function lab(p,t,c){ if(!vis(p)) return; const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:10.5,al:"c",c,bg:"rgba(8,16,28,.55)"}); }
    function arrow(a,b,col,t,rt){ if(!vis(a)) return; const p=P(a), q=P(b), ang=Math.atan2(q[1]-p[1],q[0]-p[0]); x.strokeStyle=col; x.fillStyle=col; x.lineWidth=2.6*d; x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke();
      x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(q[0]-9*d*Math.cos(ang-.45),q[1]-9*d*Math.sin(ang-.45)); x.lineTo(q[0]-9*d*Math.cos(ang+.45),q[1]-9*d*Math.sin(ang+.45)); x.closePath(); x.fill(); if(t) tag(x,rt?q[0]+5*d:q[0]-5*d,q[1]-6*d,t,{dp:d,fs:11,c:col,al:rt?null:"r"}); }
    function legend(it){ const fs=11.5*d; x.font=`600 ${fs}px system-ui,sans-serif`; let y=H-10*d-(it.length-1)*fs*1.5; for(const [c,t] of it){ x.fillStyle="rgba(8,16,28,.72)"; x.fillRect(8*d,y-fs*.85,x.measureText(t).width+30*d,fs*1.3); x.fillStyle=c; x.fillRect(12*d,y-fs*.25,14*d,3*d); x.fillStyle="#e9f0f7"; x.textBaseline="middle"; x.fillText(t,30*d,y); y+=fs*1.5; } }
  }
  let qs=null;
  const say=()=>{ if(mode==="rt"){ const A=C[ROUTES[rk][0]], B=C[ROUTES[rk][1]], g=legs([A[1],A[2]],[B[1],B[2]]);
      u.out.innerHTML=`<b>${A[0]} → ${B[0]}</b> · Ortodrómica <b>${f0(g.gc)} NM</b>: sale con rumbo verdadero <b>${d3(g.c0)}°</b> y llega con <b>${d3(g.c1)}°</b> (cambia ${f0(Math.abs(((g.c1-g.c0+540)%360)-180))}°). Loxodrómica <b>${f0(g.rl)} NM</b> con rumbo constante <b>${d3(g.rc)}°</b>: ${f0(g.rl-g.gc)} NM más (${f1((g.rl/g.gc-1)*100)} %).`; }
    else if(mode==="var"){ const v=VAR[vc], mh=((th-v)%360+360)%360;
      u.out.innerHTML=`<b>${C[vc][0]}</b>: variación ≈ <b>${Math.abs(v)}° ${v>=0?"E":"W"}</b>. Rumbo verdadero <b>${d3(th)}°</b> ${v>=0?"−":"+"} ${Math.abs(v)}° = rumbo magnético <b>${d3(mh)}°</b>. ${v>=0?"«East is least»: con variación Este se resta.":"«West is best»: con variación Oeste se suma."} Orden: <b>T</b>rue → <b>V</b>ariation → <b>M</b>agnetic → <b>D</b>eviation → <b>C</b>ompass.`; }
    else if(mode==="tz"){ const n=new Date(), hh=n.getUTCHours()+n.getUTCMinutes()/60, lmt=l=>{ const h=((hh+l/15)%24+24)%24; return String(Math.floor(h)).padStart(2,"0")+":"+String(Math.floor((h%1)*60)).padStart(2,"0"); };
      u.out.innerHTML=`Cada <b>15° de longitud = 1 hora</b> (4 min por grado). Ahora son las <b>${lmt(0)} UTC</b>: hora media local en Madrid (3,7° W) <b>${lmt(-3.7)}</b>, en Tokio (140,4° E) <b>${lmt(140.4)}</b>, en Nueva York (73,8° W) <b>${lmt(-73.8)}</b>. Longitud <b>Este</b> → la hora local va por delante de UTC (se suma). La hora oficial de cada país puede no coincidir con su huso.`; } };
  const setMode=m=>{ mode=m; press(u,"data-m",m); u.q("[data-prt]").hidden=m!=="rt"; u.q("[data-pvar]").hidden=m!=="var"; if(m==="quiz"){ Q.start(); } else { Q.stop(); qs=null; say(); }
    if(m==="var") goTo(C[vc][1],C[vc][2]); if(m==="tz") S.go(-20,8); S.kick(); };
  const goTo=(lat,lon)=>S.go(lon,cl(lat,-60,70));
  const Q=quiz(u,QZ,c=>{ qs=c.s; if(qs.r) rk=qs.r; if(qs.c) vc=qs.c; if(qs.m==="rt"){ const A=C[ROUTES[rk][0]], B=C[ROUTES[rk][1]]; const m=toLL(vnorm(vadd(P3(A[1],A[2]),P3(B[1],B[2])))); goTo(m[0]+10,m[1]); }
    else if(qs.m==="var") goTo(C[vc][1],C[vc][2]); else S.go(-20,8); mode="quiz"; S.kick(); });
  u.qa("[data-m]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.m)));
  u.q("[data-rt]").addEventListener("change",e=>{ rk=e.target.value; fly=0; flying=false; const A=C[ROUTES[rk][0]], B=C[ROUTES[rk][1]], m=toLL(vnorm(vadd(P3(A[1],A[2]),P3(B[1],B[2])))); goTo(m[0]+10,m[1]); say(); });
  u.q("[data-fly]").addEventListener("click",()=>{ fly=0; flying=true; S.kick(); });
  u.q("[data-vc]").addEventListener("change",e=>{ vc=e.target.value; goTo(C[vc][1],C[vc][2]); say(); }); u.q("[data-vc]").value=vc;
  const thI=u.q('[data-k="th"]'), thO=u.q('[data-o="th"]'); const th0=()=>{ th=+thI.value; thO.textContent=d3(th)+"°"; say(); S.kick(); }; thI.addEventListener("input",th0); thO.textContent=d3(th)+"°";
  const VW={eu:[0,40],at:[-40,25],np:[-20,89],pa:[-160,10]};
  u.qa("[data-v]").forEach(b=>b.addEventListener("click",()=>{ const v=VW[b.dataset.v]; S.go(v[0],v[1]); }));
  u.q("[data-mag]").addEventListener("change",e=>{ mag=e.target.checked; S.kick(); });
  u.q("[data-lab]").addEventListener("change",e=>{ labs=e.target.checked; S.kick(); });
  setMode("rt"); { const A=C.MAD, B=C.NYC, m=toLL(vnorm(vadd(P3(A[1],A[2]),P3(B[1],B[2])))); S.yaw=S.tY=m[1]; S.pit=S.tP=m[0]+10; } S.kick();
}};
})();

/* =====================================================================
   2 · APROXIMACIÓN ILS / VOR EN 3D (062)
   Ejes: +x hacia el Este (pista 09, se aproxima hacia +x), y arriba, +z hacia el Sur (la derecha del piloto). Unidades: km; vertical exagerada ×4.
   ===================================================================== */
V.ils3d=(()=>{
const EX=4, KM=1.852, FT=.0003048, LOCX=3.3, GSX=.3, GSZ=-.15, VORX=-6*KM, CONE=50;
const QZ=[
 {q:"El avión está a la <b>derecha</b> del localizador. ¿Qué modulación predomina?",o:["150 Hz","90 Hz","Las dos por igual"],a:0,e:"Mirando hacia la pista, el lóbulo de <b>90 Hz</b> está a la <b>izquierda</b> y el de <b>150 Hz</b> a la <b>derecha</b>. Sobre el eje se reciben igual (DDM = 0).",s:{d:7,l:.45,h:0}},
 {q:"El avión está <b>por encima</b> de la senda de planeo. ¿Qué predomina?",o:["90 Hz","150 Hz","Ninguna: la senda no usa modulaciones"],a:0,e:"Senda: <b>90 Hz arriba</b> y <b>150 Hz abajo</b>. Truco: «el 90 manda arriba y a la izquierda».",s:{d:5,l:0,h:450}},
 {q:"La aguja del localizador está a la <b>izquierda</b> del centro. ¿Hacia dónde corriges?",o:["Hacia la izquierda","Hacia la derecha","Mantienes rumbo: es un error del instrumento"],a:0,e:"«Vuela hacia la aguja»: la aguja te enseña dónde está el eje. Si está a la izquierda, el eje (y la pista) está a tu izquierda.",s:{d:8,l:.6,h:0}},
 {q:"Senda de 3°: ¿a qué altura sobre el umbral deberías estar a <b>3 NM</b>?",o:["Unos 950 ft","Unos 600 ft","Unos 1.500 ft"],a:0,e:"Regla de los 300 ft por NM (exacto: 318 ft/NM para 3°): 3 × 318 ≈ <b>955 ft</b>.",s:{d:3,l:0,h:0}},
 {q:"Velocidad sobre el suelo 120 kt en una senda de 3°. ¿Régimen de descenso?",o:["≈ 600 ft/min","≈ 360 ft/min","≈ 1.200 ft/min"],a:0,e:"Regla rápida: <b>GS × 5</b> = 120 × 5 = 600 ft/min (exacto: GS × 5,3).",s:{d:6,l:0,h:0}},
 {q:"Pasas justo por encima del VOR. ¿Qué es fiable dentro del <b>cono de confusión</b>?",o:["Nada: la aguja oscila y TO/FROM puede cambiar","La aguja, pero no la bandera TO/FROM","Todo, si el VOR es Doppler"],a:0,e:"Encima de la estación las indicaciones no son fiables: la aguja oscila y la bandera cambia. Mantén rumbo hasta salir del cono.",s:{d:6,l:0,h:2500,ov:1}},
 {q:"Con el OBS en 090° vuelas hacia el Este y cruzas el VOR. ¿Qué pasa con la bandera?",o:["Pasa de TO a FROM","Pasa de FROM a TO","No cambia: depende del rumbo"],a:0,e:"TO/FROM depende de tu <b>posición</b> respecto a la estación y del OBS, no del rumbo. Al cruzar la estación pasa de TO a FROM.",s:{d:4,l:0,h:0}},
 {q:"¿Qué escala completa tiene la <b>senda de planeo</b> frente al localizador?",o:["±0,7° frente a ±2,5°","±2,5° frente a ±0,7°","±10° las dos"],a:0,e:"La senda es mucho más sensible: <b>±0,7°</b> a fondo de escala; el localizador, ±2,5° (en el VOR, ±10°).",s:{d:4,l:.2,h:150}}];
/* avión de línea esquemático (x morro, y arriba, z ala derecha), en km, escalado para que se vea */
const AC=(()=>{ const f=[], L=.5, w=.06, K=1.6; const box=(a,b,c)=>f.push({p:[a,b,c]});
  const nose=[L*.5,0,0], tail=[-L*.5,.01,0], q=[[0,w,0],[0,0,w],[0,-w,0],[0,0,-w]];
  for(let i=0;i<4;i++){ const a=q[i], b=q[(i+1)%4]; f.push({p:[nose,vadd(a,[L*.3,0,0]),vadd(b,[L*.3,0,0])],c:[230,234,240]}); f.push({p:[vadd(a,[L*.3,0,0]),vadd(a,[-L*.3,0,0]),vadd(b,[-L*.3,0,0]),vadd(b,[L*.3,0,0])],c:[228,232,238]}); f.push({p:[vadd(a,[-L*.3,0,0]),tail,vadd(b,[-L*.3,0,0])],c:[220,224,232]}); }
  f.push({p:[[.06,-.02,0],[-.08,-.02,.42],[-.14,-.02,.42],[-.08,-.02,0]],c:[200,208,220]}); f.push({p:[[.06,-.02,0],[-.08,-.02,-.42],[-.14,-.02,-.42],[-.08,-.02,0]],c:[200,208,220]});
  f.push({p:[[-.18,.01,0],[-.25,.01,.15],[-.27,.01,.15],[-.26,.01,0]],c:[200,208,220]}); f.push({p:[[-.18,.01,0],[-.25,.01,-.15],[-.27,.01,-.15],[-.26,.01,0]],c:[200,208,220]});
  f.push({p:[[-.17,.05,0],[-.26,.17,0],[-.28,.17,0],[-.26,.05,0]],c:[40,90,170]}); f.forEach(o=>{ o.p=o.p.map(p=>vmul(p,K)); if(!o.c) o.c=[220,224,232]; }); return f; })();
return {t:"3D · Aproximación ILS con VOR: lóbulos de 90 y 150 Hz, senda de 3° y cono de confusión",
cap:"Escena esquemática: la vertical está exagerada ×4 y el avión dibujado a mayor escala para que se vea. Pista 09 de 3 km; localizador más allá del final de pista; antena de senda a 300 m del umbral; VOR en el eje a 6 NM. Escalas como en la lámina 2D: localizador ±2,5° y senda ±0,7° a fondo de escala (2 puntos); VOR ±10°. El ángulo del cono de confusión es orientativo.",
init(el){
  const ctl=row("Modo",bt("data-m","fly","Explorar",1)+bt("data-m","quiz","Ponme a prueba")+`<button type="button" data-ap aria-pressed="false">▶ Interceptar y volar</button>`)
   +row("",sl("d","Distancia al umbral",.5,12,7,.1)+sl("l","Desvío lateral (− izq · + dcha)",-1,1,.35,.01)+sl("h","Altura sobre la senda",-600,1500,300,10))
   +row("Vista",bt("data-v","be","Detrás del avión")+bt("data-v","si","Lateral")+bt("data-v","to","Planta")+bt("data-v","34","3/4")+`<label class="v3k"><input type="checkbox" data-lb checked> Lóbulos</label><label class="v3k"><input type="checkbox" data-vo checked> VOR</label>`)
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Aproximación ILS en 3D con los lóbulos del localizador y de la senda, el VOR y su cono de confusión",ctl,this.cap);
  const st={d:7,l:.35,h:300}; let lobes=true, vor=true, ap=false, mode="fly", jit=0, view="34";
  const I={}; ["d","l","h"].forEach(k=>{ I[k]=u.q(`[data-k="${k}"]`); I[k+"o"]=u.q(`[data-o="${k}"]`); I[k].addEventListener("input",()=>{ st[k]=+I[k].value; ap=false; press(u,"data-ap","x"); out(); S.kick(); }); });
  const syncI=()=>{ for(const k of ["d","l","h"]){ I[k].value=st[k]; } I.do.textContent=f1(st.d)+" NM"; I.lo.textContent=(st.l>0?"+":"")+(Math.round(st.l*100)/100).toString().replace(".",",")+" NM"; I.ho.textContent=(st.h>0?"+":"")+f0(st.h)+" ft"; };
  const geo=()=>{ const x=-st.d*KM, glide=Math.tan(3*R)*(st.d*KM+GSX)/FT, hft=Math.max(0,glide+st.h), y=hft*FT, z=st.l*KM;
    const loc=Math.atan2(z,LOCX-x)/R, gs=Math.atan2(y,GSX-x)/R-3, hv=Math.hypot(x-VORX,z), inCone=y>.02&&hv<y*Math.tan(CONE*R);
    const brg=(Math.atan2(x-VORX,-z)/R+360)%360, wr=a=>((a+540)%360)-180, toD=wr(brg-270), to=Math.abs(toD)<90, vd=to?toD:wr(brg-90);
    return {x,y,z,hft,glide,loc,gs,inCone,brg,to,vd}; };
  const S=orbit(u.c,{yaw:-62,pit:16,ar:.6,hmin:300,hmax:480,pmin:2,pmax:89,draw});
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp;
    let mv=false; if(ap){ st.d=Math.max(.5,st.d-dt*.09); st.l*=Math.exp(-dt*.35); st.h*=Math.exp(-dt*.45); syncI(); out(); mv=st.d>.5; if(!mv){ ap=false; press(u,"data-ap","x"); } }
    const g=geo(), span=st.d*KM+4.2, near=view==="be";
    const T=near?[g.x+span*.2,g.y*EX*.85,g.z*.7]:[(g.x+LOCX)/2,.8,0], k=Math.min(W,H*1.7)/(span*1.05)*(near?2.4:1), few=near||W/d<600;
    S.cam(k,W*.5,H*(near?.5:.56),T,span*6); const P=S.P;
    x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; const sk=x.createLinearGradient(0,0,0,H); sk.addColorStop(0,"#5d8fc4"); sk.addColorStop(.55,"#a9c6e0"); sk.addColorStop(1,"#d7e3ea"); x.fillStyle=sk; x.fillRect(0,0,W,H);
    const fillP=(pts,col)=>{ const q=pts.map(P); x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle=col; x.fill(); };
    const ln=(pts,col,w,dash)=>{ const q=pts.map(P); x.strokeStyle=col; x.lineWidth=(w||1)*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); x.setLineDash([]); };
    const lb=(p,t,c,bg,must)=>{ if(few&&!must) return; const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:11,al:"c",c:c||"#fff",bg:bg||"rgba(10,20,32,.72)"}); };
    // terreno
    const G0=g.x-span*.35, G1=LOCX+2.5, GZ=span*.55; fillP([[G0,0,-GZ],[G1,0,-GZ],[G1,0,GZ],[G0,0,GZ]],"#7d9a5b");
    x.globalAlpha=.22; for(let i=-6;i<=6;i++) ln([[G0,0,i*GZ/6],[G1,0,i*GZ/6]],"#4d6b35",1); for(let m=Math.ceil(G0/2)*2;m<G1;m+=2) ln([[m,0,-GZ],[m,0,GZ]],"#4d6b35",1); x.globalAlpha=1;
    // pista 09: 3 km × 45 m (ancho exagerado), eje y umbral
    fillP([[0,0,-.04],[3,0,-.04],[3,0,.04],[0,0,.04]],"#3c4046"); ln([[.08,0,0],[2.92,0,0]],"#f4f4f0",1,[4,4]); for(let i=-3;i<=3;i++) ln([[.01,0,i*.011],[.07,0,i*.011]],"#f4f4f0",1.2);
    lb([.05,0,.09],"09","#fff","rgba(0,0,0,.4)");
    // lóbulos
    if(lobes){ const fan=(a0,a1,col)=>{ const pts=[[LOCX,.005,0]]; for(let a=a0;a<=a1+1e-6;a+=(a1-a0)/16){ pts.push([LOCX-span*.98*Math.cos(a*R),.005,span*.98*Math.sin(a*R)]); } fillP(pts,col); };
      fan(-14,0,"rgba(255,170,40,.30)"); fan(0,14,"rgba(60,140,255,.30)"); fan(-2.5,2.5,"rgba(255,255,255,.16)");
      ln([[LOCX,.01,0],[LOCX-span*.98,.01,0]],"rgba(255,255,255,.9)",1.4,[6,4]);
      lb([LOCX-span*.55,.01,-span*.55*Math.tan(8*R)],"LOC 90 Hz","#ffd08a"); lb([LOCX-span*.55,.01,span*.55*Math.tan(8*R)],"LOC 150 Hz","#a9cbff");
      const gl=span*.95, gp=a=>[GSX-gl,Math.tan(a*R)*gl*EX,0], gm=(a,t)=>[GSX-gl*t,Math.tan(a*R)*gl*t*EX,0];
      fillP([[GSX,0,0],gp(3),gp(5)],"rgba(255,170,40,.20)"); fillP([[GSX,0,0],gp(1),gp(3)],"rgba(60,140,255,.20)");
      ln([[GSX,0,0],gp(3)],"#ffffff",1.6); lb(gm(4.2,.82),"GS 90 Hz","#ffd08a"); lb(gm(1.8,.82),"GS 150 Hz","#a9cbff"); lb(gm(3,.4),"Senda 3°","#fff",null,1);
      ln([[LOCX,0,0],[LOCX,.12*EX,0]],"#ffe08a",3); lb([LOCX,.18*EX,0],"Localizador","#ffe08a"); ln([[GSX,0,GSZ],[GSX,.06*EX,GSZ]],"#ffe08a",3); }
    // VOR y cono de confusión
    if(vor){ const hc=1.25, rc=hc*Math.tan(CONE*R); for(let i=0;i<24;i++){ const a=i/24*2*Math.PI, b=(i+1)/24*2*Math.PI; fillP([[VORX,0,0],[VORX+rc*Math.cos(a),hc*EX,rc*Math.sin(a)],[VORX+rc*Math.cos(b),hc*EX,rc*Math.sin(b)]],g.inCone?"rgba(230,120,255,.16)":"rgba(230,120,255,.08)"); }
      const ring=[]; for(let i=0;i<=40;i++){ const a=i/40*2*Math.PI; ring.push([VORX+rc*Math.cos(a),hc*EX,rc*Math.sin(a)]); } ln(ring,"rgba(230,120,255,.7)",1.2);
      fillP([[VORX-.12,0,-.12],[VORX+.12,0,-.12],[VORX+.12,0,.12],[VORX-.12,0,.12]],"#e7e2d6"); lb([VORX,.02,0],"VOR","#f2c8ff",null,1); lb([VORX,hc*EX+.2,0],"cono de confusión","#f2c8ff"); }
    // avión, sombra y línea vertical
    const A=[g.x,g.y*EX,g.z]; ln([A,[g.x,0,g.z]],"rgba(20,30,40,.45)",1,[3,3]);
    const pr=-3*R, cp=Math.cos(pr), sp=Math.sin(pr), tr=p=>[A[0]+p[0]*cp-p[1]*sp,A[1]+p[0]*sp+p[1]*cp,A[2]+p[2]];
    x.globalAlpha=.25; for(const f of AC) fillP(f.p.map(p=>[g.x+p[0],0,g.z+p[2]]),"#1e2a1a"); x.globalAlpha=1;
    const FS=AC.map(f=>{ const w=f.p.map(tr), q=w.map(P); return {q,z:q.reduce((s,p)=>s+p[2],0)/q.length,c:f.c,w}; }).sort((a,b)=>a.z-b.z);
    for(const f of FS){ const n=vnorm(vcross(vsub(f.w[1],f.w[0]),vsub(f.w[2],f.w[0]))), sh=.55+.45*Math.abs(vdot(n,vnorm([-.3,.8,.5]))); x.beginPath(); f.q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle=`rgb(${f.c.map(v=>v*sh|0)})`; x.fill(); }
    // instrumentos: ILS (LOC + GS) y VOR
    const r=cl(Math.min(W,H)*(W/d<600?.11:.13),30*d,64*d), cy=H-r-8*d; inst(W-r-10*d,cy,r,"ILS",-g.loc/1.25,g.gs/.35,null); if(vor){ if(g.inCone) jit+=dt*9; inst(W-3*r-20*d,cy,r,"VOR 090",g.inCone?Math.sin(jit*1.7)*2.2:(g.to?g.vd:-g.vd)/5,null,g.inCone?(Math.sin(jit)>0?"TO":"OFF"):(g.to?"TO":"FROM")); }
    return mv||g.inCone&&vor;
    function inst(cx,cy,r,tt,dx,dy,flag){ x.fillStyle="#0d1724"; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); x.strokeStyle="#5d6f84"; x.lineWidth=2*d; x.stroke();
      const s=r*.32; x.fillStyle="#cfd8e3"; for(let i=-2;i<=2;i++){ if(!i) continue; x.beginPath(); x.arc(cx+i*s,cy,2*d,0,7); x.fill(); if(dy!=null){ x.beginPath(); x.arc(cx,cy+i*s,2*d,0,7); x.fill(); } }
      x.strokeStyle="#cfd8e3"; x.lineWidth=d; x.beginPath(); x.arc(cx,cy,3.5*d,0,7); x.stroke();
      const nx=cl(dx,-2.3,2.3)*s; x.strokeStyle="#ffd24d"; x.lineWidth=3*d; x.beginPath(); x.moveTo(cx+nx,cy-r*.78); x.lineTo(cx+nx,cy+r*.78); x.stroke();
      if(dy!=null){ const ny=cl(dy,-2.3,2.3)*s; x.strokeStyle="#6ee7a0"; x.beginPath(); x.moveTo(cx-r*.78,cy+ny); x.lineTo(cx+r*.78,cy+ny); x.stroke(); }
      x.font=`700 ${10*d}px system-ui,sans-serif`; x.fillStyle="#8fa3b8"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(tt,cx,cy-r*.84); if(flag){ x.fillStyle=flag==="OFF"?"#ff8a80":"#fff"; x.fillText(flag,cx+r*.5,cy+r*.5); } x.textAlign="left"; }
  }
  function out(){ if(mode==="quiz") return; const g=geo(), a=Math.abs(g.loc), b=Math.abs(g.gs);
    const L=a<.05?"sobre el eje (DDM 0)":`${f1(a)}° a la <b>${g.loc>0?"derecha":"izquierda"}</b>: predomina <b>${g.loc>0?"150":"90"} Hz</b> → aguja a la <b>${g.loc>0?"izquierda":"derecha"}</b>, corriges a la ${g.loc>0?"izquierda":"derecha"}${a>2.5?" (fondo de escala)":""}`;
    const Gs=b<.03?"en la senda":`${f1(b)}° por <b>${g.gs>0?"encima":"debajo"}</b>: predomina <b>${g.gs>0?"90":"150"} Hz</b> → aguja <b>${g.gs>0?"abajo":"arriba"}</b>${b>.7?" (fondo de escala)":""}`;
    u.out.innerHTML=`A <b>${f1(st.d)} NM</b> del umbral, <b>${f0(g.hft)} ft</b> (la senda pide ${f0(g.glide)} ft). <b>LOC:</b> ${L}. <b>GS:</b> ${Gs}.${vor?` <b>VOR:</b> ${g.inCone?"<b class=\"bad\">dentro del cono de confusión</b>: aguja y bandera no fiables":`radial ${d3(g.brg)}, bandera <b>${g.to?"TO":"FROM"}</b>`}.`:""}`; }
  const VW={be:[-90,10],si:[0,8],to:[-90,89],"34":[-62,16]};
  u.qa("[data-v]").forEach(b=>b.addEventListener("click",()=>{ view=b.dataset.v; const v=VW[view]; S.go(v[0],v[1]); press(u,"data-v",view); }));
  u.q("[data-lb]").addEventListener("change",e=>{ lobes=e.target.checked; S.kick(); }); u.q("[data-vo]").addEventListener("change",e=>{ vor=e.target.checked; out(); S.kick(); });
  u.q("[data-ap]").addEventListener("click",e=>{ ap=!ap; e.currentTarget.setAttribute("aria-pressed",ap); S.kick(); });
  const Q=quiz(u,QZ,c=>{ const s=c.s; st.d=s.d; st.l=s.l; st.h=s.h; if(s.ov){ st.d=6; } ap=false; syncI(); S.kick(); });
  u.qa("[data-m]").forEach(b=>b.addEventListener("click",()=>{ mode=b.dataset.m; press(u,"data-m",mode); if(mode==="quiz") Q.start(); else { Q.stop(); out(); } }));
  syncI(); out(); S.kick();
}};
})();

/* =====================================================================
   3 · METEOROLOGÍA 3D (050): frentes, cumulonimbo en sus tres fases y ley de Buys Ballot
   Maqueta: x Oeste→Este, y altura (exagerada), z Norte(−)/Sur(+). Unidades arbitrarias.
   ===================================================================== */
V.wx3d=(()=>{
let sd=11; const rnd=()=>{ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; };
const cloud=(cx,cz,w,h,top,n,col)=>{ const o=[]; for(let i=0;i<n;i++){ const t=rnd(), y=lerp(.05,1,Math.pow(t,.8)), sp=w*(1-.45*y); o.push({p:[cx+(rnd()-.5)*sp,lerp(top.b,top.t,y),cz+(rnd()-.5)*sp*.8],r:lerp(h*1.1,h*.75,y)*(.75+.5*rnd()),c:col}); } return o; };
const layer=(x0,x1,y0,y1,z0,z1,r,n,col)=>Array.from({length:n},()=>{ const t=rnd(); return {p:[lerp(x0,x1,t),lerp(y0,y1,t)+(rnd()-.5)*r*.4,lerp(z0,z1,rnd())],r:r*(.7+.6*rnd()),c:col}; });
const QZ=[
 {q:"¿En qué fase de la tormenta solo hay <b>corrientes ascendentes</b>?",o:["Cúmulo (desarrollo)","Madurez","Disipación"],a:0,e:"En la fase de <b>cúmulo</b> todo sube. La madurez empieza cuando la precipitación arrastra aire hacia abajo y llega al suelo.",s:{t:"cb",g:0}},
 {q:"¿Qué fase tiene a la vez ascendentes y descendentes, rayos, granizo y la precipitación más fuerte?",o:["Madurez","Cúmulo","Disipación"],a:0,e:"La <b>madurez</b> es la fase más peligrosa (unos 20–30 min): ascendentes y descendentes juntas, frente de racha, cizalladura, granizo y engelamiento.",s:{t:"cb",g:1}},
 {q:"¿Qué domina en la fase de <b>disipación</b>?",o:["Las descendentes","Las ascendentes","No hay movimiento vertical"],a:0,e:"Las descendentes ocupan toda la célula, cortan el aporte de aire húmedo y la nube se deshace dejando el yunque.",s:{t:"cb",g:2}},
 {q:"¿Dónde es más probable el <b>engelamiento severo</b> dentro de un CB?",o:["Entre 0 °C y −20 °C, con agua subfundida","Por debajo del nivel de congelación","Solo en el yunque"],a:0,e:"Entre <b>0 y −20 °C</b> abundan las gotas subfundidas grandes que suben con la ascendente: hielo claro (clear ice) rápido.",s:{t:"cb",g:1}},
 {q:"Hemisferio <b>Norte</b>, de espaldas al viento: ¿dónde están las bajas presiones?",o:["A la izquierda","A la derecha","Delante"],a:0,e:"Ley de <b>Buys Ballot</b>: en el hemisferio Norte, de espaldas al viento, las bajas a la <b>izquierda</b>. En el Sur, a la derecha.",s:{t:"bb",hs:"N"}},
 {q:"Hemisferio <b>Sur</b>, de espaldas al viento: ¿dónde están las bajas?",o:["A la derecha","A la izquierda","Detrás"],a:0,e:"En el hemisferio Sur la fuerza de Coriolis desvía a la izquierda: el viento gira en sentido horario alrededor de la baja y, de espaldas al viento, la baja queda a la <b>derecha</b>.",s:{t:"bb",hs:"S"}},
 {q:"Hemisferio Norte: el viento en superficie, comparado con el de 2.000 ft…",o:["Está rolado a la izquierda (backed) y es más flojo","Está rolado a la derecha (veered) y es más fuerte","Es igual"],a:0,e:"El rozamiento frena el viento, Coriolis lo desvía menos y cruza las isobaras hacia la baja: en superficie está <b>backed</b> y es más flojo. Subiendo, <b>vira (veers)</b>.",s:{t:"bb",hs:"N"}},
 {q:"¿Qué frente tiene la pendiente más <b>pronunciada</b>?",o:["El frío","El cálido","Igual"],a:0,e:"Frente <b>frío</b>: pendiente de 1:50 a 1:100 y tiempo violento en una franja estrecha (CB, chubascos). Frente <b>cálido</b>: ≈ 1:150, nubes estratiformes en cientos de km por delante.",s:{t:"fr",f:"c"}},
 {q:"Te acercas a un frente <b>cálido</b>. ¿En qué orden ves las nubes?",o:["Ci → Cs → As → Ns","Ns → As → Cs → Ci","CB → Cu → Ns"],a:0,e:"Primero los cirros, muy por delante, y la capa baja y gruesa al final: <b>Ci, Cs, As, Ns</b>, con lluvia continua y visibilidad cada vez peor.",s:{t:"fr",f:"w"}},
 {q:"Paso de un frente <b>frío</b> en el hemisferio Norte: ¿qué hace el viento?",o:["Vira (veers) y suele racheado","Rola a la izquierda (backs)","No cambia"],a:0,e:"Con el paso de cualquier frente el viento <b>vira</b> en el hemisferio Norte. Tras el frío baja la temperatura y la presión sube.",s:{t:"fr",f:"c"}}];
return {t:"3D · Meteorología: frentes, tormenta (CB) y ley de Buys Ballot",
cap:"Maqueta esquemática con la vertical muy exagerada. Pendientes típicas: frente frío 1:50–1:100, cálido ≈ 1:150. Una célula de tormenta dura alrededor de una hora: cúmulo, madurez (20–30 min) y disipación. En superficie el viento cruza las isobaras hacia la baja unos 30° sobre tierra y unos 10° sobre el mar.",
init(el){
  const t0=el.dataset.tab||"fr";
  const ctl=row("Tema",bt("data-t","fr","Frentes",t0==="fr")+bt("data-t","cb","Tormenta (CB)",t0==="cb")+bt("data-t","bb","Buys Ballot",t0==="bb")+bt("data-t","quiz","Ponme a prueba"))
   +row("Frente",bt("data-f","c","Frente frío",1)+bt("data-f","w","Frente cálido"),"data-pfr")
   +row("Fase",bt("data-g","0","1 · Cúmulo")+bt("data-g","1","2 · Madurez",1)+bt("data-g","2","3 · Disipación"),"data-pcb")
   +row("Hemisferio",bt("data-h","N","Norte",1)+bt("data-h","S","Sur")+`<span class="v3l">Viento</span>`+bt("data-z","0","En superficie",1)+bt("data-z","1","A 2.000 ft"),"data-pbb")
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Maqueta meteorológica en 3D: arrástrala para girarla",ctl,this.cap);
  let tab=t0, fr="c", stg=1, hs="N", hz=0, mode="x", flash=0;
  /* nubes precalculadas */
  sd=11; const CB=[ [...cloud(0,0,.55,.13,{b:.12,t:.38},26,[235,238,242])],
    [...cloud(0,0,.62,.13,{b:.12,t:.86},60,[226,230,236]),...layer(-.28,.62,.86,.9,-.32,.32,.12,26,[236,238,242])],
    [...cloud(-.05,0,.6,.11,{b:.2,t:.6},26,[200,206,214]),...layer(-.4,.75,.84,.9,-.4,.4,.13,30,[226,229,234])] ];
  sd=5; const FRC=[...cloud(.05,-.25,.28,.1,{b:.1,t:.72},26,[226,230,236]),...cloud(.08,.1,.28,.1,{b:.1,t:.66},22,[226,230,236]),...cloud(.02,.4,.22,.09,{b:.1,t:.55},14,[226,230,236]),...cloud(-.55,.1,.12,.05,{b:.1,t:.2},6,[240,242,246]),...cloud(-.75,-.25,.1,.05,{b:.1,t:.18},5,[240,242,246])];
  sd=9; const FRW=[...layer(-.1,.25,.05,.17,-.45,.45,.09,36,[150,158,170]),...layer(.25,.55,.2,.32,-.45,.45,.08,26,[196,202,212]),...layer(.55,.8,.38,.45,-.45,.45,.06,20,[226,230,238]),...layer(.8,1.02,.52,.58,-.45,.45,.05,16,[246,248,252])];
  const S=orbit(u.c,{yaw:-28,pit:22,ar:.6,hmin:300,hmax:480,pmin:-5,pmax:89,draw});
  const parts=Array.from({length:70},(_,i)=>({u:rnd(),v:rnd(),w:rnd(),k:i%3}));
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp, k=Math.min(W*.42,H*.62), P=(S.cam(k,W*.5,H*.62,[0,.32,0],7),S.P);
    x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; const sk=x.createLinearGradient(0,0,0,H); sk.addColorStop(0,"#2c4f7c"); sk.addColorStop(1,"#9fbad3"); x.fillStyle=sk; x.fillRect(0,0,W,H);
    const fillP=(pts,col)=>{ const q=pts.map(P); x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle=col; x.fill(); };
    const ln=(pts,col,w,dash)=>{ const q=pts.map(P); x.strokeStyle=col; x.lineWidth=(w||1)*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); x.setLineDash([]); };
    const arr=(a,b,col,w)=>{ const p=P(a), q=P(b), an=Math.atan2(q[1]-p[1],q[0]-p[0]), L=7*d+(w||2)*d; x.strokeStyle=col; x.fillStyle=col; x.lineWidth=(w||2)*d; x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(q[0]-L*Math.cos(an-.45),q[1]-L*Math.sin(an-.45)); x.lineTo(q[0]-L*Math.cos(an+.45),q[1]-L*Math.sin(an+.45)); x.closePath(); x.fill(); };
    const lb=(p,tt,c,al)=>{ const q=P(p); tag(x,q[0],q[1],tt,{dp:d,fs:11,al:al||"c",c:c||"#fff"}); };
    const puffs=L=>{ const q=L.map(o=>{ const s=P(o.p); return {s,o}; }).sort((a,b)=>a.s[2]-b.s[2]); for(const {s,o} of q){ const r=o.r*k, g=x.createRadialGradient(s[0]-r*.3,s[1]-r*.35,r*.1,s[0],s[1],r), f=.62+.38*cl(o.p[1]/.45,0,1), c=o.c.map(v=>v*f); g.addColorStop(0,`rgba(${Math.min(255,c[0]+22)},${Math.min(255,c[1]+22)},${Math.min(255,c[2]+22)},.97)`); g.addColorStop(.7,`rgba(${c[0]},${c[1]},${c[2]},.92)`); g.addColorStop(1,`rgba(${c[0]*.78|0},${c[1]*.8|0},${c[2]*.86|0},0)`); x.fillStyle=g; x.beginPath(); x.arc(s[0],s[1],r,0,7); x.fill(); } };
    // suelo de la maqueta
    const B=[-1.05,1.05,-.55,.55]; fillP([[B[0],0,B[3]],[B[1],0,B[3]],[B[1],-.06,B[3]],[B[0],-.06,B[3]]],"#3e5230"); fillP([[B[1],0,B[2]],[B[1],0,B[3]],[B[1],-.06,B[3]],[B[1],-.06,B[2]]],"#33452a");
    fillP([[B[0],0,B[2]],[B[1],0,B[2]],[B[1],0,B[3]],[B[0],0,B[3]]],tab==="bb"?"#6f8d52":"#7a965a");
    let mv=false; const tb=mode==="quiz"&&qc?qc.s.t:tab;
    if(tb==="fr"){ const cold=(mode==="quiz"&&qc?qc.s.f:fr)==="c";
      if(cold){ const fx=.12, top=.62, back=-.12; fillP([[B[0],0,B[2]],[fx,0,B[2]],[back,top,B[2]],[B[0],top,B[2]]],"rgba(70,140,255,.30)"); fillP([[B[0],0,B[3]],[fx,0,B[3]],[back,top,B[3]],[B[0],top,B[3]]],"rgba(70,140,255,.36)"); fillP([[fx,0,B[2]],[fx,0,B[3]],[back,top,B[3]],[back,top,B[2]]],"rgba(70,140,255,.30)");
        fillP([[fx,0,B[3]],[B[1],0,B[3]],[B[1],top,B[3]],[back,top,B[3]]],"rgba(255,120,80,.16)");
        for(let zz=B[2]+.05;zz<B[3];zz+=.13){ fillP([[fx-.02,.003,zz],[fx+.05,.003,zz+.04],[fx-.02,.003,zz+.08]],"#2f6fff"); } ln([[fx,.003,B[2]],[fx,.003,B[3]]],"#2f6fff",3);
        puffs(FRC); for(let i=0;i<26;i++){ const z=-.4+i*.032, xx=.02+(i%5)*.03; ln([[xx,.1,z],[xx-.02,0,z]],"rgba(120,160,230,.75)",1.2); }
        arr([-.8,.05,.45],[-.35,.05,.45],"#7fb2ff",3); arr([.45,.08,.45],[.18,.45,.45],"#ff9c7a",2.5); lb([-.65,.28,.45],"Aire frío · Cold air","#cfe2ff"); lb([.65,.35,.45],"Aire cálido · Warm air","#ffd2c2"); lb([.05,.8,.1],"CB · cumulonimbos","#fff"); lb([fx,.0,.62],"Frente frío · Cold front","#9fc0ff"); }
      else{ const fx=-.25, top=.5; fillP([[fx,0,B[2]],[B[1],0,B[2]],[B[1],top,B[2]]],"rgba(70,140,255,.30)"); fillP([[fx,0,B[3]],[B[1],0,B[3]],[B[1],top,B[3]]],"rgba(70,140,255,.36)"); fillP([[fx,0,B[2]],[fx,0,B[3]],[B[1],top,B[3]],[B[1],top,B[2]]],"rgba(70,140,255,.24)");
        fillP([[B[0],0,B[3]],[fx,0,B[3]],[B[1],top,B[3]],[B[1],.66,B[3]],[B[0],.66,B[3]]],"rgba(255,120,80,.16)");
        for(let zz=B[2]+.05;zz<B[3];zz+=.13){ const c=P([fx,.003,zz+.04]); x.fillStyle="#ff3d3d"; x.beginPath(); x.arc(c[0],c[1],5*d,Math.PI,0); x.fill(); } ln([[fx,.003,B[2]],[fx,.003,B[3]]],"#ff3d3d",3);
        puffs(FRW); for(let i=0;i<30;i++){ const z=-.42+i*.029, xx=-.15+(i%6)*.06; ln([[xx,.06,z],[xx,0,z]],"rgba(120,150,200,.7)",1); }
        arr([-.8,.08,.45],[-.3,.12,.45],"#ff9c7a",3); arr([.0,.1,.45],[.6,.38,.45],"#ff9c7a",2.5); arr([.85,.05,.45],[.55,.05,.45],"#7fb2ff",2.5); lb([.7,.12,.45],"Aire frío · Cold air","#cfe2ff"); lb([-.6,.4,.45],"Aire cálido · Warm air","#ffd2c2");
        lb([-.02,.24,-.5],"Ns",null); lb([.4,.37,-.5],"As"); lb([.68,.5,-.5],"Cs"); lb([.92,.64,-.5],"Ci"); lb([fx,0,.62],"Frente cálido · Warm front","#ffb0a0"); } }
    if(tb==="cb"){ const g=mode==="quiz"&&qc?qc.s.g:stg, top=g===1?.86:g===2?.88:.4;
      // niveles de temperatura
      const lvl=(y,col,tt)=>{ fillP([[B[0],y,B[2]],[B[1],y,B[2]],[B[1],y,B[3]],[B[0],y,B[3]]],col); lb([B[1]-.1,y,B[3]],tt,"#fff","r"); };
      fillP([[-.5,.3,B[2]],[.5,.3,B[2]],[.5,.3,B[3]],[-.5,.3,B[3]]],"rgba(120,200,255,.07)"); lvl(.3,"rgba(150,210,255,.10)","0 °C"); lvl(.55,"rgba(150,210,255,.10)","−20 °C"); if(g) lvl(.9,"rgba(255,255,255,.05)","tropopausa");
      puffs(CB[g]);
      // corrientes animadas
      mv=true; for(const q of parts){ q.v=(q.v+dt*(.25+.25*q.w))%1; const up=g===0||(g===1&&q.k!==0), xs=g===1?(up?-.1:.18):g===2?.05:0, xx=xs+(q.u-.5)*(g===1?.22:.34), zz=(q.w-.5)*.5, yy=up?lerp(.02,top-.05,q.v):lerp(top-.15,0,q.v);
        if(g===2&&up) continue; const p=P([xx,yy,zz]); x.fillStyle=up?"rgba(255,140,90,.9)":"rgba(110,170,255,.9)"; x.beginPath(); x.arc(p[0],p[1],2.1*d,0,7); x.fill(); const p2=P([xx,yy+(up?-.035:.035),zz]); x.strokeStyle=x.fillStyle; x.lineWidth=1.2*d; x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(p2[0],p2[1]); x.stroke(); }
      if(g===1){ for(const s of [-1,1]) arr([.18,.03,0],[.18+s*.55,.03,0],"#9fc0ff",3); lb([.62,.05,.05],"frente de racha · gust front","#cfe2ff"); lb([-.6,.12,.3],"cizalladura · windshear","#ffd08a");
        for(let i=0;i<24;i++){ const xx=.08+(i%6)*.04, z=-.2+Math.floor(i/6)*.12; ln([[xx,.12,z],[xx-.01,0,z]],"rgba(140,180,240,.8)",1.2); }
        flash-=dt; if(flash<0&&Math.random()<.012) flash=.12; if(flash>0){ const a=P([.0,.6,0]), b=P([.1,.02,.05]); x.strokeStyle="rgba(255,255,220,.95)"; x.lineWidth=2.2*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(lerp(a[0],b[0],.35)+8*d,lerp(a[1],b[1],.35)); x.lineTo(lerp(a[0],b[0],.6)-6*d,lerp(a[1],b[1],.6)); x.lineTo(b[0],b[1]); x.stroke(); } }
      if(g===2) for(let i=0;i<14;i++){ const xx=-.1+(i%5)*.06, z=-.2+Math.floor(i/5)*.15; ln([[xx,.18,z],[xx,0,z]],"rgba(140,180,240,.55)",1); }
      lb([.45,.42,.4],"engelamiento: 0 a −20 °C","#bfe6ff"); lb([-.55,top*.6,-.3],["solo ascendentes","ascendentes + descendentes","solo descendentes"][g],g===2?"#a9cbff":"#ffb08a"); }
    if(tb==="bb"){ const h=(mode==="quiz"&&qc?qc.s.hs:hs)==="N"?1:-1, L=[-.42,.0], Hh=[.55,.05], ang=hz?0:30;
      for(let i=1;i<=5;i++){ const pts=[], pts2=[]; for(let a=0;a<=64;a++){ const th=a/64*2*Math.PI; pts.push([L[0]+i*.1*Math.cos(th),.004,L[1]+i*.075*Math.sin(th)]); if(i<=3) pts2.push([Hh[0]+i*.11*Math.cos(th),.004,Hh[1]+i*.08*Math.sin(th)]); } ln(pts,"rgba(255,255,255,.75)",1.3); if(i<=3) ln(pts2,"rgba(255,255,255,.75)",1.3);
        lb([L[0],.004,L[1]-i*.075],String(1012-4*(6-i)),"#e9f0f7"); }
      const Lp=P([L[0],.01,L[1]]), Hp=P([Hh[0],.01,Hh[1]]); x.font=`800 ${20*d}px system-ui,sans-serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillStyle="#ff6b6b"; x.fillText("B",Lp[0],Lp[1]); x.fillStyle="#6ba8ff"; x.fillText("A",Hp[0],Hp[1]); x.textAlign="left"; lb([L[0],.01,L[1]+.06],"Baja · Low","#ffb0b0"); lb([Hh[0],.01,Hh[1]+.06],"Alta · High","#b0d0ff");
      const wind=(px,pz,c,sgn)=>{ const rx=px-c[0], rz=(pz-c[1])*1.33, n=Math.hypot(rx,rz)||1; const tx=rz/n*h*sgn, tz=-rx/n*h*sgn, ix=-rx/n*sgn, iz=-rz/n*sgn, ca=Math.cos(ang*R), sa=Math.sin(ang*R); return [tx*ca+ix*sa,tz*ca+iz*sa]; };
      for(let gx=-.95;gx<=.98;gx+=.19) for(let gz=-.45;gz<=.46;gz+=.15){ const dL=Math.hypot(gx-L[0],(gz-L[1])*1.33), dH=Math.hypot(gx-Hh[0],(gz-Hh[1])*1.33); if(dL<.07||dH<.07) continue; const v=dL<dH*1.1?wind(gx,gz,L,1):wind(gx,gz,Hh,-1), s=hz?.085:.06;
        arr([gx-v[0]*s/2,.01,gz-v[1]*s/2],[gx+v[0]*s/2,.01,gz+v[1]*s/2],hz?"#ffd24d":"#9fe0ff",hz?2.2:1.8); }
      // observador de espaldas al viento, al sur de la baja
      const ox=L[0], oz=L[1]+.36, v=wind(ox,oz,L,1), fpos=[ox,0,oz]; ln([fpos,[ox,.12,oz]],"#ffffff",3); const hd=P([ox,.14,oz]); x.fillStyle="#ffd24d"; x.beginPath(); x.arc(hd[0],hd[1],5*d,0,7); x.fill();
      arr([ox+v[0]*.12,.05,oz+v[1]*.12],[ox,.05,oz],"#9fe0ff",3); { const dx=L[0]-ox, dz=L[1]-oz, n=Math.hypot(dx,dz); arr([ox,.13,oz],[ox+dx/n*.2,.13,oz+dz/n*.2],"#ff6b6b",2.5); }   // el viento le da en la espalda; flecha roja: hacia la baja
      lb([ox,.2,oz],h>0?"de espaldas al viento: baja a la IZQUIERDA":"de espaldas al viento: baja a la DERECHA","#ffd24d");
      lb([.75,.01,-.45],hz?"2.000 ft: paralelo a las isobaras":"superficie: cruza ≈ 30° hacia la baja",hz?"#ffd24d":"#9fe0ff"); }
    return mv;
  }
  let qc=null;
  const say=()=>{ if(mode==="quiz") return;
    u.out.innerHTML=tab==="fr"?(fr==="c"?"<b>Frente frío</b>: el aire frío entra como una cuña y levanta de golpe el aire cálido. Pendiente 1:50–1:100, franja estrecha de <b>CB</b>, chubascos, rachas y posible granizo. Al pasar: el viento <b>vira</b> (HN), la temperatura baja, la presión sube y mejora la visibilidad.":"<b>Frente cálido</b>: el aire cálido sube despacio por encima del frío. Pendiente ≈ 1:150: nubes estratiformes hasta cientos de km por delante, en orden <b>Ci → Cs → As → Ns</b>, lluvia continua y techos y visibilidad cada vez peores. Al pasar: el viento <b>vira</b> (HN) y la temperatura sube.")
     :tab==="cb"?["<b>1 · Cúmulo</b>: solo ascendentes, la nube crece deprisa. Aún no hay precipitación en el suelo.","<b>2 · Madurez</b> (20–30 min): ascendentes y descendentes juntas, rayos, granizo, <b>frente de racha</b> y cizalladura en superficie. Es la fase más peligrosa; evítala por 10–20 NM.","<b>3 · Disipación</b>: las descendentes ocupan toda la célula, se corta el aire húmedo y la nube se deshace; queda el yunque."][stg]
     :`<b>Buys Ballot</b>: en el hemisferio <b>${hs==="N"?"Norte":"Sur"}</b>, de espaldas al viento, la baja queda a la <b>${hs==="N"?"izquierda":"derecha"}</b>. Alrededor de la baja el viento gira en sentido <b>${hs==="N"?"antihorario":"horario"}</b>. ${hz?"A 2.000 ft (sin rozamiento) sopla paralelo a las isobaras y más fuerte.":`En superficie el rozamiento lo frena y cruza las isobaras hacia la baja: está <b>${hs==="N"?"backed":"veered"}</b> respecto al de 2.000 ft.`}`; };
  const setTab=t=>{ if(t==="quiz"){ mode="quiz"; press(u,"data-t","quiz"); u.q("[data-pfr]").hidden=u.q("[data-pcb]").hidden=u.q("[data-pbb]").hidden=true; Q.start(); S.kick(); return; }
    mode="x"; qc=null; Q.stop(); tab=t; press(u,"data-t",t); u.q("[data-pfr]").hidden=t!=="fr"; u.q("[data-pcb]").hidden=t!=="cb"; u.q("[data-pbb]").hidden=t!=="bb"; if(t==="bb") S.go(-12,58); else S.go(-28,22); say(); S.kick(); };
  const Q=quiz(u,QZ,c=>{ qc=c; if(c.s.t==="bb") S.go(-12,58); else S.go(-28,22); S.kick(); });
  u.qa("[data-t]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.t)));
  u.qa("[data-f]").forEach(b=>b.addEventListener("click",()=>{ fr=b.dataset.f; press(u,"data-f",fr); say(); S.kick(); }));
  u.qa("[data-g]").forEach(b=>b.addEventListener("click",()=>{ stg=+b.dataset.g; press(u,"data-g",stg); say(); S.kick(); }));
  u.qa("[data-h]").forEach(b=>b.addEventListener("click",()=>{ hs=b.dataset.h; press(u,"data-h",hs); say(); S.kick(); }));
  u.qa("[data-z]").forEach(b=>b.addEventListener("click",()=>{ hz=+b.dataset.z; press(u,"data-z",hz); say(); S.kick(); }));
  setTab(t0);
}};
})();

/* =====================================================================
   4 · DERECHO DE PASO (010, SERA.3210): lo que ves desde la cabina, de día o de noche, y qué maniobra manda
   Usa el avión y el planeador 3D de la cabecera (real.js).
   ===================================================================== */
V.row3d=(()=>{
const OP=["Mantengo rumbo y velocidad: tengo preferencia","Cedo el paso: me aparto (normalmente a la derecha) y no le cruzo por delante","Los dos alteramos el rumbo a la derecha","Lo alcanzo yo: me aparto a la derecha y lo adelanto por su derecha"];
const E={front:"<b>De frente</b> (ves roja y verde a la vez): <b>los dos</b> alteráis el rumbo a la <b>derecha</b> (SERA.3210).",
 right:"<b>Convergente por tu derecha</b>: ves su luz <b>roja</b> (te enseña su costado izquierdo). Cede quien tiene al otro a su derecha: <b>cedes tú</b>. Truco: «si ves rojo, frenas (cedes)», como en un semáforo.",
 left:"<b>Convergente por tu izquierda</b>: ves su luz <b>verde</b>. Él te tiene a su derecha, así que cede él: tú <b>mantienes rumbo y velocidad</b>, pero sin dejar de vigilarlo por si no te ha visto.",
 over:"Ves solo su luz <b>blanca de cola</b> (dentro de sus 140° traseros): <b>lo estás alcanzando</b>. El que alcanza cede: se aparta virando a la <b>derecha</b>, también si asciende o desciende.",
 gl:"Aunque venga por tu izquierda, un <b>avión de motor cede el paso a planeadores</b>, globos y dirigibles (y a quien remolca). Manda la categoría antes que el lado.",
 ai:"Un <b>dirigible</b> tiene preferencia sobre los aviones de motor: <b>cedes tú</b>, venga por el lado que venga. El dirigible, a su vez, cede a planeadores y globos.",
 ba:"Un <b>globo</b> casi no puede maniobrar: todos le ceden el paso. El avión de motor cede a dirigibles, planeadores y globos."};
/* br = marcación relativa en la que lo ves (− izquierda); az = desde qué lado de su morro le miras (+ su derecha) */
const SC0=[{k:"front",br:2,az:0,m:"a",a:2,n:1},{k:"front",br:-3,az:2,m:"a",a:2,n:0},{k:"right",br:55,az:-75,m:"a",a:1,n:1},{k:"right",br:40,az:-60,m:"a",a:1,n:0},{k:"left",br:-55,az:75,m:"a",a:0,n:1},{k:"left",br:-45,az:62,m:"a",a:0,n:0},
  {k:"over",br:6,az:178,m:"a",a:3,n:1},{k:"over",br:-5,az:182,m:"a",a:3,n:0},{k:"gl",br:-50,az:70,m:"g",a:1,n:0},{k:"gl",br:-35,az:55,m:"g",a:1,n:0},{k:"ba",br:-40,az:60,m:"b",a:1,n:0}];
return {t:"3D · Derecho de paso (SERA.3210): lo que ves desde la cabina y qué haces",
cap:"Tú vuelas un avión de motor y el otro va a tu misma altura y acercándose. De noche solo ves sus luces: roja a la izquierda y verde a la derecha (110° cada una desde el morro) y blanca de cola (140°). Quien tiene preferencia mantiene rumbo y velocidad; quien cede no pasa por encima, por debajo ni por delante salvo con buena separación.",
init(el){
  const ctl=row("",`<button type="button" data-nx>Otro escenario →</button><label class="v3k"><input type="checkbox" data-nt> Solo de noche</label>`)+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Vista desde la cabina con otra aeronave en conflicto",ctl,this.cap), SC=SC0.concat(document.documentElement.classList.contains("p13")&&!el.closest('[data-ph="init"]')?[{k:"ai",br:-42,az:62,m:"d",a:1,n:0},{k:"ai",br:34,az:-58,m:"d",a:1,n:0}]:[]);
  u.c.style.cursor="default";
  let cnt=0, sc=SC[0], night=0, ph=0, envD=null, envN=null, onlyN=false;
  const need=()=>window.F0Real&&window.F0Real.plane3D?Promise.resolve():new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src=(window.F0VIZ_BASE||"../")+"real.js"; s.onload=()=>window.F0Real&&window.F0Real.plane3D?ok():ko(new Error("real.js")); s.onerror=ko; document.head.appendChild(s); });
  const bank=SC.map(c=>({c,q:"",o:OP,a:c.a,e:E[c.k]}));
  const S=orbit(u.c,{yaw:0,pit:0,ar:.5,hmin:260,hmax:400,ky:0,draw,hd:"row",st:()=>({br:sc.br,az:sc.az,m:sc.m,n:night?1:0,c:cnt})});
  S.anim=true;
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp; if(!envD) return false; const env=night?envN:envD;
    ph=(ph+dt/7)%1; const near=sst(0,1,ph);
    x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; x.globalCompositeOperation="source-over"; const hz=H*.56;
    const g=x.createLinearGradient(0,0,0,hz); if(night){ g.addColorStop(0,"#03060f"); g.addColorStop(1,"#0f1a2c"); } else { g.addColorStop(0,"#4f86c6"); g.addColorStop(1,"#bcd5ea"); } x.fillStyle=g; x.fillRect(0,0,W,hz);
    if(night){ x.fillStyle="#fff"; for(let i=0;i<60;i++){ x.globalAlpha=.2+.6*((i*37)%10)/10; x.fillRect(((i*73.7)%1+i*.618)%1*W,((i*31)%17)/17*hz*.9,d,d); } x.globalAlpha=1; }
    const gg=x.createLinearGradient(0,hz,0,H); if(night){ gg.addColorStop(0,"#0b1118"); gg.addColorStop(1,"#05080c"); } else { gg.addColorStop(0,"#8fa37a"); gg.addColorStop(1,"#5c7046"); } x.fillStyle=gg; x.fillRect(0,hz,W,H-hz);
    if(night){ for(let i=0;i<40;i++){ x.fillStyle=`rgba(255,${190+(i%3)*20},120,${.3+.4*((i*13)%7)/7})`; x.fillRect(((i*91.3)%W),hz+((i*17)%9)*d*2+2*d,1.4*d,1.4*d); } }
    // el otro: marcación en pantalla y tamaño según distancia
    const sx=W/2+cl(sc.br/70,-1,1)*W*.36, sy=hz-H*.06, pm=lerp(Math.min(W,H)/70,Math.min(W,H)/17,near);
    const PD=window.F0Real.PD, cw=[-PD[0],-PD[1],-PD[2]], th=Math.atan2(cw[2],cw[0]), psi=th-sc.az*R;
    if(sc.m==="b"){ const r=pm*3.2, by=sy-r*1.2; const bg=x.createRadialGradient(sx-r*.35,by-r*.4,r*.1,sx,by,r); bg.addColorStop(0,"#ffd27a"); bg.addColorStop(.5,"#e0533d"); bg.addColorStop(1,"#7a2a22"); x.fillStyle=bg; x.beginPath(); x.ellipse(sx,by,r*.85,r,0,0,7); x.fill();
      x.strokeStyle="rgba(60,30,20,.7)"; x.lineWidth=d; x.beginPath(); x.moveTo(sx-r*.4,by+r*.9); x.lineTo(sx-r*.18,by+r*1.55); x.moveTo(sx+r*.4,by+r*.9); x.lineTo(sx+r*.18,by+r*1.55); x.stroke(); x.fillStyle="#6b4a2a"; x.fillRect(sx-r*.2,by+r*1.5,r*.4,r*.32); }
    else window.F0Real.plane3D(x,sx,sy,pm,{psi,pitch:0,roll:0,ll:1,st:sc.m==="g"?1:0},env,t,0,sc.m==="g"?window.F0Real.GL:undefined);
    x.globalAlpha=1; x.globalCompositeOperation="source-over";
    // tu cabina: guardabarros, montantes y un par de relojes
    x.fillStyle=night?"#06090d":"#1b2129"; x.beginPath(); x.moveTo(0,H); x.lineTo(0,H*.82); x.quadraticCurveTo(W*.5,H*.72,W,H*.82); x.lineTo(W,H); x.closePath(); x.fill();
    x.fillStyle=night?"#0b1016":"#252c36"; x.beginPath(); x.moveTo(0,0); x.lineTo(W*.05,0); x.lineTo(W*.02,H*.82); x.lineTo(0,H*.83); x.closePath(); x.fill(); x.beginPath(); x.moveTo(W,0); x.lineTo(W*.95,0); x.lineTo(W*.98,H*.82); x.lineTo(W,H*.83); x.closePath(); x.fill();
    for(const [cx,r] of [[W*.32,H*.07],[W*.44,H*.07],[W*.56,H*.07],[W*.68,H*.07]]){ x.fillStyle="#0a0e13"; x.beginPath(); x.arc(cx,H*.92,r,0,7); x.fill(); x.strokeStyle=night?"rgba(255,120,60,.35)":"#4a5563"; x.lineWidth=1.5*d; x.stroke(); }
    tag(x,W/2,H*.05,night?"DE NOCHE · misma altura · acercándose":"DE DÍA · misma altura · acercándose",{dp:d,fs:11,al:"c",c:"#ffd24d"});
    return true; }
  const Q=quiz(u,bank,c=>{ cnt++; sc=c.c; night=c.c.n?(onlyN?1:Math.random()<.5?1:0):0; if(onlyN&&!c.c.n) night=0; ph=0; c.q=`${night?"De noche":"De día"} ves esto ${Math.abs(sc.br)<10?"delante de ti":sc.br>0?"a tu derecha":"a tu izquierda"}. ¿Qué manda el reglamento?`; S.kick(); });
  u.q("[data-nx]").addEventListener("click",()=>Q.start());
  u.q("[data-nt]").addEventListener("change",e=>{ onlyN=e.target.checked; bank.length=0; SC.filter(c=>!onlyN||c.n).forEach(c=>bank.push({c,q:"",o:OP,a:c.a,e:E[c.k]})); Q.start(); });
  u.out.textContent="Cargando el modelo 3D…";
  need().then(()=>{ envD=window.F0Real.envAt(new Date(Date.UTC(2026,5,21,10,0)),.15); envN=window.F0Real.envAt(new Date(Date.UTC(2026,5,21,23,30)),.05); Q.start(); S.kick(); })
   .catch(()=>{ u.out.textContent="No se ha podido cargar el modelo 3D. Recarga la página con conexión."; });
}};
})();

/* =====================================================================
   5 · CENTRO DE GRAVEDAD ADELANTADO O RETRASADO (031/032): causa → efecto
   Modelo de equilibrio longitudinal de un monomotor de ejemplo: 1.000 kg, MAC 1,5 m, centro aerodinámico al 25 %, brazo de cola 4,5 m,
   momento de picado del ala Cm0 = −0,05 y punto neutro al 38 % MAC. Límites de CG de ejemplo: 12–30 % MAC.
   ===================================================================== */
V.cgfx=(()=>{
const W0=1000, MAC=1.5, AC=.25, LT=4.5, M0=-.05*W0*MAC, NP=38, FWD=12, AFT=30;
const tail=c=>(M0-W0*(AC-c/100)*MAC)/LT;   // fuerza en la cola, kgf (− hacia abajo)
const st=c=>{ const T=tail(c), L=W0-T, r=tail(25), Lr=W0-r; return {T,L,vs:50*Math.sqrt(L/Lr),fuel:100*(.7+.3*(L/Lr)**2+.0006*((T-r)/10)**2),to:100*(L/Lr)*(1+.6*Math.max(0,(FWD+2-c)/100)),sm:NP-c}; };
const QZ=[
 {q:"Con el CG <b>adelantado</b>, la velocidad de pérdida…",o:["Aumenta","Disminuye","No cambia"],a:0,e:"La cola tiene que empujar más hacia abajo para equilibrar, así que el ala carga con el peso <b>más</b> esa fuerza: más sustentación necesaria y <b>Vs mayor</b>.",c:8},
 {q:"Con el CG <b>retrasado</b>, la estabilidad longitudinal…",o:["Disminuye","Aumenta","No depende del CG"],a:0,e:"El margen estático es la distancia del CG al punto neutro: cuanto más atrás el CG, menor margen, <b>menos estable</b> y mandos más ligeros. Si pasa el punto neutro, es inestable.",c:33},
 {q:"¿Con qué CG gastas <b>más combustible</b> en crucero?",o:["Adelantado","Retrasado","Igual"],a:0,e:"Más fuerza de cola hacia abajo = más sustentación del ala = más resistencia inducida y de compensación: <b>más consumo</b> y algo menos de velocidad.",c:10},
 {q:"CG <b>por delante</b> del límite delantero: ¿qué riesgo hay?",o:["No poder rotar o redondear (falta de autoridad del timón de profundidad)","Entrar en barrena con facilidad","Ninguno: es lo más seguro"],a:0,e:"Con el CG demasiado adelantado el timón de profundidad puede quedarse corto para levantar el morro en la rotación o en la recogida: <b>carrera más larga</b> y aterrizaje de morro.",c:6},
 {q:"CG <b>por detrás</b> del límite trasero: ¿qué riesgo hay?",o:["Inestabilidad y difícil recuperación de pérdida o barrena","Más velocidad de pérdida","Más consumo"],a:0,e:"Poco o ningún margen de estabilidad, mandos muy ligeros (riesgo de sobrecarga) y la pérdida o la barrena pueden ser <b>irrecuperables</b>.",c:36}];
return {t:"Centro de gravedad: adelantado o retrasado, qué cambia",
cap:"Avión de ejemplo, cifras redondeadas para ver la tendencia. Vs y carrera de despegue relativas al CG al 25 % MAC (ala lisa, MTOM). La fuerza de la cola se dibuja exagerada ×5. Límites de ejemplo 12–30 % MAC; punto neutro al 38 %.",
init(el){
  const ctl=row("",sl("cg","Posición del CG",4,40,22,1))+row("",bt("data-p","8","Adelantado")+bt("data-p","22","Centrado")+bt("data-p","29","Retrasado")+bt("data-p","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Perfil del avión con el centro de gravedad, las fuerzas y sus efectos",ctl,this.cap); u.c.style.cursor="default";
  const I=u.q('[data-k="cg"]'), O=u.q('[data-o="cg"]'); let cg=22, qm=false;
  const S=orbit(u.c,{ar:w=>w<620?1.12:.52,hmin:300,hmax:470,ky:0,draw});
  function draw(S){ const x=S.x, W=S.W, H=S.H, d=S.dp, r=st(cg), r0=st(25);
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#16283d"); g.addColorStop(1,"#0c1726"); x.fillStyle=g; x.fillRect(0,0,W,H);
    const narrow=W/d<620, pw=narrow?W:W*.6, sc=pw/9.2, ox=pw*.06, oy=H*(narrow?.24:.5), X=m=>ox+m*sc, Y=m=>oy-m*sc;
    // avión de perfil (morro a la izquierda): cortafuegos en x=1,2 m; borde de ataque del ala MAC en x=2,0 m
    const LE=2.0; x.fillStyle="#d9dee6"; x.beginPath(); x.moveTo(X(.2),Y(.05)); x.quadraticCurveTo(X(.3),Y(.45),X(1.2),Y(.5)); x.lineTo(X(2.2),Y(.95)); x.quadraticCurveTo(X(3.2),Y(1.05),X(3.6),Y(.6)); x.lineTo(X(7.6),Y(.35)); x.lineTo(X(7.9),Y(.2)); x.lineTo(X(7.6),Y(-.05)); x.lineTo(X(3.2),Y(-.35)); x.quadraticCurveTo(X(1.2),Y(-.45),X(.35),Y(-.25)); x.closePath(); x.fill();
    x.fillStyle="#9fb7d4"; x.beginPath(); x.moveTo(X(1.55),Y(.55)); x.lineTo(X(2.2),Y(.92)); x.lineTo(X(3.1),Y(.95)); x.lineTo(X(3.1),Y(.55)); x.closePath(); x.fill();
    x.fillStyle="#c5ccd6"; x.beginPath(); x.moveTo(X(6.6),Y(.35)); x.lineTo(X(7.5),Y(1.45)); x.lineTo(X(7.95),Y(1.45)); x.lineTo(X(7.85),Y(.25)); x.closePath(); x.fill();
    x.fillStyle="#aab3bf"; x.fillRect(X(LE),Y(-.08),MAC*sc,.16*sc); x.fillRect(X(6.7),Y(.36),1.2*sc,.08*sc);
    x.fillStyle="#555f6c"; x.fillRect(X(.05),Y(.7),.1*sc,1.4*sc); x.strokeStyle="#2b3442"; x.lineWidth=2*d; x.beginPath(); x.moveTo(X(1.0),Y(-.4)); x.lineTo(X(.9),Y(-.9)); x.moveTo(X(2.9),Y(-.35)); x.lineTo(X(3.1),Y(-.9)); x.stroke();
    for(const [cx,rr] of [[.9,.17],[3.1,.2]]){ x.fillStyle="#1b222c"; x.beginPath(); x.arc(X(cx),Y(-.95),rr*sc,0,7); x.fill(); }
    // escala de la MAC con límites y punto neutro
    const my=Y(-1.55), mx=p=>X(LE+p/100*MAC*2.6-.95);
    const pc=p=>X(LE)+p/100*MAC*sc; const sx0=X(.6), sx1=X(5.4), SX=p=>lerp(sx0,sx1,(p-0)/45);
    x.fillStyle="rgba(255,90,80,.35)"; x.fillRect(SX(0),my-5*d,SX(FWD)-SX(0),10*d); x.fillRect(SX(AFT),my-5*d,SX(45)-SX(AFT),10*d); x.fillStyle="rgba(110,231,160,.45)"; x.fillRect(SX(FWD),my-5*d,SX(AFT)-SX(FWD),10*d);
    x.fillStyle="#cfd8e3"; x.font=`600 ${10.5*d}px system-ui,sans-serif`; x.textAlign="center"; for(const p of [0,10,20,30,40]){ x.fillRect(SX(p)-.5*d,my+5*d,d,4*d); x.fillText(p+" %",SX(p),my+16*d); }
    x.fillStyle="#ff8a80"; x.fillRect(SX(NP)-d,my-9*d,2*d,18*d); x.fillText("punto neutro",SX(NP),my-14*d); x.fillStyle="#8fa3b8"; x.fillText("% MAC · límites de ejemplo 12–30 %",(sx0+sx1)/2,my+30*d); x.textAlign="left";
    const cx=SX(cg); x.fillStyle="#ffd24d"; x.beginPath(); x.moveTo(cx,my-6*d); x.lineTo(cx-6*d,my-16*d); x.lineTo(cx+6*d,my-16*d); x.closePath(); x.fill();
    // fuerzas: CG en el avión (sobre la cuerda MAC real)
    const gx=pc(cg), ax=pc(25), tx=X(7.3), cgY=Y(.1);
    const ar=(x0,y0,y1,col,tt,al)=>{ x.strokeStyle=col; x.fillStyle=col; x.lineWidth=3*d; x.beginPath(); x.moveTo(x0,y0); x.lineTo(x0,y1); x.stroke(); const s=Math.sign(y1-y0)||1; x.beginPath(); x.moveTo(x0,y1); x.lineTo(x0-6*d,y1-s*10*d); x.lineTo(x0+6*d,y1-s*10*d); x.closePath(); x.fill(); if(tt) tag(x,x0+(al==="r"?-8*d:8*d),(y0+y1)/2,tt,{dp:d,fs:11,c:col,al}); };
    const kL=sc*1.15/1000; ar(ax,Y(.05),Y(.05)-r.L*kL,"#6ee7a0",`Sustentación ${f0(r.L)} kgf`,"r"); ar(gx,cgY,cgY+W0*kL,"#ffd24d",`Peso 1.000 kg`); if(Math.abs(r.T)>2) ar(tx,Y(.4),Y(.4)-r.T*kL*5,r.T<0?"#ff8a80":"#6ee7a0",`Cola ${r.T<0?"↓":"↑"} ${f0(Math.abs(r.T))} kgf`,"r");
    x.fillStyle="#0c1622"; x.beginPath(); x.arc(gx,cgY,7*d,0,7); x.fill(); x.fillStyle="#ffd24d"; x.beginPath(); x.moveTo(gx,cgY); x.arc(gx,cgY,7*d,0,Math.PI/2); x.closePath(); x.fill(); x.beginPath(); x.moveTo(gx,cgY); x.arc(gx,cgY,7*d,Math.PI,Math.PI*1.5); x.closePath(); x.fill(); x.strokeStyle="#ffd24d"; x.lineWidth=1.5*d; x.beginPath(); x.arc(gx,cgY,7*d,0,7); x.stroke();
    // indicadores
    const IT=[["Estabilidad (margen estático)",cl(r.sm/30,0,1),`${f1(r.sm)} % MAC`,r.sm<4?"#ff8a80":r.sm<10?"#ffd24d":"#6ee7a0"],["Velocidad de pérdida Vs",cl((r.vs-47)/7,0,1),`${f1(r.vs)} kt`,"#ffd24d"],["Consumo en crucero",cl((r.fuel-98)/8,0,1),`${r.fuel>=r0.fuel?"+":""}${f1(r.fuel-r0.fuel)} %`,"#ffd24d"],["Carrera de despegue",cl((r.to-96)/14,0,1),`${r.to>=r0.to?"+":""}${f1(r.to-r0.to)} %`,"#ffd24d"],["Fuerza en los mandos",cl(r.sm/30,0,1),r.sm>22?"muy pesada":r.sm>12?"normal":r.sm>4?"ligera":"casi nula","#9fc0ff"]];
    const bx=narrow?W*.06:W*.64, bw=narrow?W*.88:W*.32, by0=narrow?H*.5:H*.1, step=narrow?(H*.48)/IT.length:H*.15;
    x.font=`600 ${11.5*d}px system-ui,sans-serif`; IT.forEach((it,i)=>{ const y=by0+i*step; x.fillStyle="#cfd8e3"; x.textBaseline="alphabetic"; x.fillText(it[0],bx,y+12*d); x.textAlign="right"; x.fillStyle=it[3]; x.fillText(it[2],bx+bw,y+12*d); x.textAlign="left";
      x.fillStyle="#24364b"; x.fillRect(bx,y+17*d,bw,7*d); x.fillStyle=it[3]; x.fillRect(bx,y+17*d,bw*it[1],7*d); });
    return false; }
  const say=()=>{ if(qm) return; const r=st(cg), out=cg<FWD?"<b class=\"bad\">Fuera de límites por delante</b>: puede faltar timón de profundidad para rotar o redondear.":cg>AFT?(cg>=NP?"<b class=\"bad\">Detrás del punto neutro: avión inestable</b>.":"<b class=\"bad\">Fuera de límites por detrás</b>: poco margen de estabilidad, mandos muy ligeros y recuperación de pérdida o barrena difícil."):"Dentro de límites.";
    u.out.innerHTML=`CG al <b>${cg} % MAC</b>. ${out} La cola empuja <b>${r.T<0?"hacia abajo":"hacia arriba"} ${f0(Math.abs(r.T))} kgf</b>, así que el ala sostiene <b>${f0(r.L)} kgf</b>. ${cg<22?"<b>Adelantado</b>: más estable, más Vs, más consumo y más carrera de despegue; mandos más pesados.":cg>26?"<b>Retrasado</b>: menos Vs, menos consumo y algo más de velocidad, pero menos estable y mandos más ligeros.":"Zona media: compromiso entre estabilidad y rendimiento."}`; };
  const set=v=>{ cg=+v; I.value=cg; O.textContent=cg+" %"; say(); S.kick(); };
  I.addEventListener("input",()=>{ if(qm){ qm=false; Q.stop(); } set(I.value); });
  const Q=quiz(u,QZ,c=>{ set(c.c); });
  u.qa("[data-p]").forEach(b=>b.addEventListener("click",()=>{ const v=b.dataset.p; press(u,"data-p",v); if(v==="quiz"){ qm=true; Q.start(); } else { qm=false; Q.stop(); set(v); } }));
  set(22);
}};
})();

/* =====================================================================
   6 · TÚNEL DE VIENTO 3D (081): ala con flaps y slats, líneas de corriente, centro de presiones, vórtices de punta y pérdida
   Ejes: x en la dirección del viento, y arriba, z envergadura. Cuerda 1 (unidades arbitrarias).
   ===================================================================== */
V.tun3d=(()=>{
const AF=(()=>{ const P=[]; const yt=x=>.6*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1015*x**4), yc=x=>x<.4?.02/.16*(.8*x-x*x):.02/.36*(.2+.8*x-x*x);   // NACA 2412
  const xs=Array.from({length:15},(_,i)=>(1-Math.cos(i/14*Math.PI))/2); for(const x of xs.slice().reverse()) P.push([x,yc(x)+yt(x)]); for(const x of xs.slice(1)) P.push([x,yc(x)-yt(x)]); return P; })();
const FL={0:[0,0],10:[.3,-.5],25:[.6,-1.5],40:[.8,-3]};   // flaps: [ΔCL0, Δα crítico]
const model=(a,f,sl)=>{ const d=FL[f], ac=16+d[1]+(sl?6:0), cl0=.22+d[0], k=.1, clmax=cl0+k*ac; let c=a<=ac?cl0+k*a:clmax-(a-ac)*.09; c=Math.max(c,-.3); const st=a>ac, cm=-.05-.12*d[0];
  let cp=.25-cm/Math.max(.15,c); cp=Math.min(.62,cp); if(st) cp=Math.min(.55,.32+(a-ac)*.03); return {cl:c,ac,clmax,st,sep:st?1:sst(ac-5,ac,a)*.35,cp}; };
const f2=x=>(Math.round(x*100)/100).toString().replace(".",",");
const QZ=[
 {q:"Al aumentar el ángulo de ataque (antes de la pérdida), el <b>centro de presiones</b>…",o:["Avanza hacia el borde de ataque","Retrocede hacia el borde de salida","No se mueve"],a:0,e:"En un perfil con curvatura el CP <b>avanza</b> al subir el ángulo de ataque, hasta la pérdida; al entrar en pérdida retrocede bruscamente.",s:{a:12}},
 {q:"¿De qué depende que el ala entre en pérdida?",o:["Del ángulo de ataque crítico","De la velocidad","Del peso"],a:0,e:"La pérdida es de <b>ángulo</b>: con la misma configuración siempre ocurre al mismo ángulo crítico, a cualquier velocidad, peso o actitud.",s:{a:18}},
 {q:"Al sacar flaps, ¿qué pasa con el C<sub>L</sub> máximo y el ángulo crítico?",o:["Sube el CLmax y el ángulo crítico baja un poco","Baja el CLmax y sube el ángulo crítico","No cambian"],a:0,e:"Los flaps añaden curvatura: más C<sub>L</sub> a cada ángulo y más C<sub>L</sub>max, pero el ala entra en pérdida con un ángulo algo <b>menor</b>.",s:{a:10,f:25}},
 {q:"¿Qué hacen los <b>slats</b>?",o:["Retrasan la separación y aumentan el ángulo crítico","Aumentan la curvatura y bajan el ángulo crítico","Reducen la resistencia en crucero"],a:0,e:"El slat abre una ranura que energiza la capa límite del extradós: la separación llega más tarde y el ángulo crítico <b>sube</b> (y con él el CLmax).",s:{a:20,sl:1}},
 {q:"¿Por qué aparecen los <b>torbellinos de punta de plano</b>?",o:["El aire pasa de la alta presión del intradós a la baja del extradós por la punta","Por la hélice","Por la fricción del aire con la piel"],a:0,e:"La diferencia de presión empuja el aire alrededor de la punta: torbellinos, <b>downwash</b> y <b>resistencia inducida</b>. Son más fuertes con C<sub>L</sub> alto: lento, pesado y limpio.",s:{a:14}},
 {q:"En la pérdida, el flujo sobre el extradós…",o:["Se separa y se vuelve turbulento","Se acelera aún más","Se hace laminar"],a:0,e:"Pasado el ángulo crítico la capa límite no puede vencer el gradiente de presión adverso y <b>se desprende</b>: cae la sustentación y aparece el bataneo (buffet).",s:{a:19}}];
return {t:"3D · Túnel de viento: ángulo de ataque, flaps y slats, centro de presiones y pérdida",
cap:"Ala rectangular con perfil NACA 2412 y modelo simplificado: pendiente 0,1 por grado, ángulo crítico 16° en limpio. Flaps 10/25/40° suben el CL y bajan el ángulo crítico 0,5/1,5/3°; los slats lo suben 6°. El CP se calcula con un momento de picado constante del perfil. Las partículas de arriba corren más que las de abajo: menor presión.",
init(el){
  const ctl=row("",sl("a","Ángulo de ataque α",-4,20,6,.5))+row("Flaps",bt("data-f","0","0°",1)+bt("data-f","10","10°")+bt("data-f","25","25°")+bt("data-f","40","40°")+`<label class="v3k"><input type="checkbox" data-sl> Slats</label><label class="v3k"><input type="checkbox" data-vx checked> Vórtices</label>`)
   +row("Vista",bt("data-v","34","3/4",1)+bt("data-v","si","Perfil")+bt("data-v","re","Desde atrás")+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Ala en 3D dentro de un túnel de viento con líneas de corriente y vórtices de punta",ctl,this.cap);
  let a=6, fl=0, sls=false, vx=true, qm=false;
  const S=orbit(u.c,{yaw:-35,pit:18,ar:.6,hmin:300,hmax:480,pmin:-20,pmax:89,draw}); S.anim=true;
  const SP=1.5, PART=[]; for(let i=0;i<260;i++) PART.push({x:Math.random()*4-1.6,y:(Math.random()-.5)*1.1,z:(Math.random()*2-1)*SP*.95,ph:Math.random()});
  const VXP=Array.from({length:90},(_,i)=>({s:Math.random(),r:Math.random(),side:i%2?1:-1}));
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp, M=model(a,fl,sls), k=Math.min(W*.24,H*.42); S.cam(k,W*.47,H*.5,[.5,0,0],9); const P=S.P;
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#13263b"); g.addColorStop(1,"#0a1522"); x.fillStyle=g; x.fillRect(0,0,W,H);
    // suelo del túnel
    x.strokeStyle="rgba(140,170,200,.12)"; x.lineWidth=d; for(let i=-4;i<=6;i++){ const p=P([i*.5,-.75,-2.2]), q=P([i*.5,-.75,2.2]); x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); } for(let j=-4;j<=4;j++){ const p=P([-2,-.75,j*.5]), q=P([3,-.75,j*.5]); x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); }
    // ala: perfil girado α alrededor del 25 %, flap (25 % trasero) y slat (12 % delantero)
    const ar=-a*R, ca=Math.cos(ar), sa=Math.sin(ar), rot=(px,py)=>{ const X=px-.25, Y=py; return [.25+X*ca-Y*sa,X*sa+Y*ca]; };
    const fr=-fl*R, fc=Math.cos(fr), fs=Math.sin(fr), slx=sls?-.06:0, sly=sls?-.035:0;
    const prof=AF.map(([px,py])=>{ let X=px, Y=py; if(px>.75){ const dx=px-.75; X=.75+dx*fc-Y*fs*0; Y=Y+dx*fs; X=.75+dx*fc; } if(px<.12&&sls){ X+=slx*(1-px/.12)*1.4; Y+=sly*(1-px/.12)*1.4; } return rot(X,Y); });
    const items=[];
    const NZ=6; for(let j=0;j<NZ;j++){ const z0=-SP+2*SP*j/NZ, z1=-SP+2*SP*(j+1)/NZ; for(let i=0;i<prof.length-1;i++){ const a0=prof[i], a1=prof[i+1], quad=[[a0[0],a0[1],z0],[a1[0],a1[1],z0],[a1[0],a1[1],z1],[a0[0],a0[1],z1]], q=quad.map(P), n=vnorm(vcross(vsub(quad[1],quad[0]),vsub(quad[3],quad[0]))), lit=.5+.5*Math.abs(vdot(n,vnorm([-.3,.9,.4])));
        const isF=AF[i][0]>.75&&AF[i+1][0]>.75&&fl>0, isS=AF[i][0]<.12&&AF[i+1][0]<.12&&sls; items.push({z:(q[0][2]+q[2][2])/2,f:()=>{ x.beginPath(); q.forEach((p,m)=>m?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); const c=isF?[255,201,77]:isS?[110,231,160]:[214,222,232]; x.fillStyle=`rgb(${c.map(v=>v*lit|0)})`; x.fill(); x.strokeStyle="rgba(30,40,50,.25)"; x.lineWidth=.6*d; x.stroke(); }}); } }
    for(const z of [-SP,SP]){ const q=prof.map(p=>P([p[0],p[1],z])); items.push({z:q.reduce((s,p)=>s+p[2],0)/q.length,f:()=>{ x.beginPath(); q.forEach((p,m)=>m?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle="#9fb0c2"; x.fill(); }}); }
    // líneas de corriente que rodean el perfil (girado α): upwash delante, downwash detrás; el aire de arriba corre más. Tras la pérdida, extradós desprendido
    const CL=M.cl, UP=prof.slice(0,15).reverse(), LO=prof.slice(14);
    const itp=(pts,X)=>{ if(X<=pts[0][0]) return pts[0][1]; for(let i=0;i<pts.length-1;i++){ const a0=pts[i], a1=pts[i+1]; if(X<=a1[0]) return lerp(a0[1],a1[1],(X-a0[0])/((a1[0]-a0[0])||1e-6)); } return pts[pts.length-1][1]; };
    const lx0=Math.min(UP[0][0],LO[0][0]), lx1=Math.max(UP[UP.length-1][0],LO[LO.length-1][0]);
    const yAt=(X,y0,z,tt)=>{ const upr=y0>0, inf=Math.exp(-Math.max(0,Math.abs(y0)-.06)*3)*(Math.abs(z)<SP?1:Math.exp(-(Math.abs(z)-SP)*4)), w=sst(lx0-.35,lx0,X)*(1-sst(lx1,lx1+.7,X)), ys=itp(upr?UP:LO,cl1(X))*w;
      const wash=CL*(.05*sst(-1.4,lx0,X)*(1-sst(lx0,lx0+.4,X))-.11*sst(lx1-.2,lx1+1.2,X))*Math.exp(-Math.abs(y0)*1.2);
      let y=y0+(ys+wash)*inf+wash*(1-inf)*.5; const tu=upr&&X>lx0+.12+.6*(1-M.sep)&&inf>.35?(M.st?1:M.sep*.6):0; if(tu) y+=tu*(.04+.05*Math.abs(Math.sin(X*9+tt*7+z*3)));
      return [y,tu]; };
    const cl1=X=>cl(X,lx0,lx1);
    for(const z of [-1.1,-.4,.4,1.1,(SP+.25)]) for(const y0 of [-.42,-.26,-.14,-.07,.07,.14,.26,.42]){ const up=y0>0, spd=up?1.15+.35*CL*Math.exp(-Math.abs(y0)*4):.9;
      let prev=null; for(let X=-1.5;X<=2.6;X+=.12){ const r=yAt(X,y0,z,t), q=P([X,r[0],z]); if(prev){ const a0=prev, col=r[1]>.2?`rgba(255,${150-50*r[1]|0},90,.55)`:up?"rgba(120,200,255,.28)":"rgba(170,220,255,.2)"; items.push({z:(a0[2]+q[2])/2,f:()=>{ x.strokeStyle=col; x.lineWidth=1.1*d; x.beginPath(); x.moveTo(a0[0],a0[1]); x.lineTo(q[0],q[1]); x.stroke(); }}); } prev=q; }
      for(let kq=0;kq<5;kq++){ const ph=((t*.22*spd+kq/5+(y0+z)*.37)%1+1)%1, X=-1.5+ph*4.1, r=yAt(X,y0,z,t), r2=yAt(X+.09,y0,z,t), a0=P([X,r[0],z]), a1=P([X+.09,r2[0],z]), col=r[1]>.2?"rgba(255,120,80,.95)":up?"rgba(140,215,255,.95)":"rgba(190,230,255,.8)";
        items.push({z:a0[2]+.005,f:()=>{ x.strokeStyle=col; x.lineWidth=2.4*d; x.lineCap="round"; x.beginPath(); x.moveTo(a0[0],a0[1]); x.lineTo(a1[0],a1[1]); x.stroke(); }}); } }
    // vórtices de punta: hélices detrás de cada punta, más fuertes con CL alto
    if(vx&&CL>.05){ for(const v of VXP){ v.s=(v.s+dt*.35)%1; const xr=.9+v.s*1.9, ang=v.side*(t*5+v.s*18)+v.r*6, rr=.04+.12*v.s*CL/1.2, zz=v.side*(SP-.04-.12*v.s), yy=-.08*CL*v.s-.03+Math.sin(ang)*rr; const q=P([xr,yy,zz+Math.cos(ang)*rr]);
        items.push({z:q[2],f:()=>{ x.fillStyle=`rgba(230,140,255,${.75*(1-v.s)})`; x.beginPath(); x.arc(q[0],q[1],1.8*d,0,7); x.fill(); }}); } }
    items.sort((p,q)=>p.z-q.z).forEach(o=>o.f());
    // centro de presiones y sustentación
    const cpp=rot(M.cp,.03), c0=P([cpp[0],cpp[1],0]), lift=Math.max(.05,M.cl*.55), c1=P([cpp[0],cpp[1]+lift,0]);
    x.strokeStyle="#6ee7a0"; x.fillStyle="#6ee7a0"; x.lineWidth=3.5*d; x.beginPath(); x.moveTo(c0[0],c0[1]); x.lineTo(c1[0],c1[1]); x.stroke(); const an=Math.atan2(c1[1]-c0[1],c1[0]-c0[0]); x.beginPath(); x.moveTo(c1[0],c1[1]); x.lineTo(c1[0]-11*d*Math.cos(an-.45),c1[1]-11*d*Math.sin(an-.45)); x.lineTo(c1[0]-11*d*Math.cos(an+.45),c1[1]-11*d*Math.sin(an+.45)); x.closePath(); x.fill();
    x.fillStyle="#ffd24d"; x.beginPath(); x.arc(c0[0],c0[1],5*d,0,7); x.fill(); tag(x,c0[0]+8*d,c0[1]+12*d,`CP ${Math.round(M.cp*100)} %`,{dp:d,fs:11.5,c:"#ffd24d"}); tag(x,c1[0]+6*d,c1[1],"Sustentación · Lift",{dp:d,fs:11,c:"#6ee7a0"});
    if(vx&&M.cl>.4){ const q=P([2.2,-.1,SP]); tag(x,q[0],q[1],"vórtice de punta",{dp:d,fs:10.5,c:"#e6a0ff",al:"c"}); }
    if(M.st){ tag(x,W/2,22*d,"PÉRDIDA · flujo desprendido · STALL",{dp:d,fs:13,al:"c",c:"#fff",bg:"rgba(190,40,30,.85)",w:800}); }
    // curva CL-α
    const bw=Math.min(W*.3,190*d), bh=bw*.62, bx=W-bw-10*d, by=10*d; x.fillStyle="rgba(8,16,28,.82)"; x.fillRect(bx,by,bw,bh); const X=v=>bx+10*d+(v+4)/28*(bw-20*d), Y=v=>by+bh-12*d-(v+.3)/2.6*(bh-24*d);
    x.strokeStyle="rgba(200,215,230,.25)"; x.lineWidth=d; x.beginPath(); x.moveTo(X(-4),Y(0)); x.lineTo(X(24),Y(0)); x.stroke();
    x.strokeStyle="#55d0ff"; x.lineWidth=2*d; x.beginPath(); for(let v=-4;v<=24;v+=.5){ const m=model(v,fl,sls); v===-4?x.moveTo(X(v),Y(m.cl)):x.lineTo(X(v),Y(m.cl)); } x.stroke();
    x.setLineDash([3*d,3*d]); x.strokeStyle="#ff8a80"; x.beginPath(); x.moveTo(X(M.ac),by+6*d); x.lineTo(X(M.ac),by+bh-10*d); x.stroke(); x.setLineDash([]);
    x.fillStyle=M.st?"#ff8a80":"#ffd24d"; x.beginPath(); x.arc(X(a),Y(M.cl),4*d,0,7); x.fill(); x.font=`600 ${10*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.fillText("CL",bx+4*d,by+12*d); x.fillText("α",bx+bw-12*d,by+bh-3*d); x.fillStyle="#ff8a80"; x.fillText(`crítico ${f1(M.ac)}°`,Math.min(X(M.ac)+3*d,bx+bw-64*d),by+12*d);
    return true; }
  const say=()=>{ if(qm) return; const M=model(a,fl,sls), L0=model(a,0,false);
    u.out.innerHTML=`α <b>${f1(a)}°</b> · C<sub>L</sub> <b>${f2(M.cl)}</b> (máximo ${f2(M.clmax)} a ${f1(M.ac)}°) · CP al <b>${Math.round(M.cp*100)} %</b> de la cuerda. ${M.st?"<b class=\"bad\">Ala en pérdida</b>: el flujo se ha desprendido del extradós, cae la sustentación y el CP retrocede. Para salir: <b>bajar el ángulo de ataque</b>.":M.sep>.05?"<b>Cerca del ángulo crítico</b>: la separación empieza en el borde de salida y avanza; aviso de bataneo (buffet).":"Flujo adherido."} ${fl||sls?`Con ${fl?`flaps ${fl}°`:""}${fl&&sls?" y ":""}${sls?"slats":""} el C<sub>L</sub> a este ángulo es ${f2(M.cl)} frente a ${f2(L0.cl)} en limpio.`:""}`; };
  const I=u.q('[data-k="a"]'), O=u.q('[data-o="a"]'); const setA=v=>{ a=+v; I.value=a; O.textContent=f1(a)+"°"; say(); };
  I.addEventListener("input",()=>setA(I.value)); setA(6);
  u.qa("[data-f]").forEach(b=>b.addEventListener("click",()=>{ fl=+b.dataset.f; press(u,"data-f",fl); say(); }));
  u.q("[data-sl]").addEventListener("change",e=>{ sls=e.target.checked; say(); }); u.q("[data-vx]").addEventListener("change",e=>{ vx=e.target.checked; });
  const VW={"34":[-35,18],si:[0,0],re:[-90,8]}; u.qa("[data-v]").forEach(b=>b.addEventListener("click",()=>{ const v=VW[b.dataset.v]; S.go(v[0],v[1]); press(u,"data-v",b.dataset.v); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; fl=s.f||0; sls=!!s.sl; press(u,"data-f",fl); u.q("[data-sl]").checked=sls; I.value=s.a; a=s.a; O.textContent=f1(a)+"°"; });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  S.kick();
}};
})();

/* =====================================================================
   7 · CARRERA DE DESPEGUE (032): masa, altitud de presión, temperatura, viento y superficie → punto de VR y margen hasta el final de pista
   Mismo avión de ejemplo que la lámina de TORA/TODA: MTOM 1.000 kg, ISA, nivel del mar, asfalto seco y sin viento: carrera 260 m, hasta 50 ft 480 m.
   ===================================================================== */
V.vrrun=(()=>{
const fx=v=>(Math.round(v*100)/100).toString().replace(".",","), MT=1000, ROLL=260, TOD=480, VR=55, VLOF=60, TORA=800, ASDA=850, TODA=900;
const SF=[["Asfalto seco",1],["Asfalto mojado",1],["Hierba seca",1.2],["Hierba mojada",1.3]];
const calc=o=>{ const h=o.pa, T=15-1.98*h/1000+o.dt, sig=Math.pow(1-6.8756e-6*h,5.2559)/((273.15+T)/288.15), vt=VLOF/Math.sqrt(sig), we=o.w>=0?o.w*.5:o.w*1.5;
  const fM=Math.pow(o.m/MT,2), fA=1+.1*h/1000, fT=Math.max(.7,1+.01*o.dt), fW=Math.pow(Math.max(.2,(vt-we)/vt),2), fS=SF[o.s][1], f=fM*fA*fT*fW*fS;
  const roll=ROLL*f, vr=VR*Math.sqrt(o.m/MT), dvr=roll*Math.pow(vr/(VLOF*Math.sqrt(o.m/MT)),2), tod=TOD*f, req=tod*1.25;
  return {roll,dvr,tod,req,vr,vrT:vr/Math.sqrt(sig),da:h+118.8*(o.dt),f,fM,fA,fT,fW,fS,ok:req<=TORA}; };
const QZ=[
 {q:"La masa sube un 10 %. ¿Cuánto crece, más o menos, la distancia de despegue?",o:["≈ 20 %","≈ 10 %","≈ 5 %"],a:0,e:"La distancia va con el cuadrado de la masa: más masa pide más velocidad (VR sube con √masa) y acelera peor. Regla práctica: <b>+10 % de masa → +20 %</b> de distancia.",s:{m:1000}},
 {q:"Despegas en un aeródromo alto y con calor. ¿Qué pasa con la VR <b>indicada</b>?",o:["Es la misma IAS, pero la TAS y la carrera aumentan","Hay que rotar a más IAS","Hay que rotar a menos IAS"],a:0,e:"El ala vuela con la presión dinámica: la VR en <b>IAS</b> no cambia, pero con menos densidad corresponde a más <b>TAS</b> (y más velocidad sobre el suelo): carrera más larga.",s:{pa:5000,dt:20}},
 {q:"¿Cómo se cuenta el viento en los cálculos de clase B?",o:["50 % del de cara y 150 % del de cola","100 % de los dos","150 % del de cara y 50 % del de cola"],a:0,e:"Por seguridad: como mucho el <b>50 % del viento de cara</b> y al menos el <b>150 % del de cola</b>. Un viento de cola corto penaliza mucho.",s:{w:-5}},
 {q:"Hierba seca frente a asfalto seco:",o:["Unos 20 % más de distancia","Igual","Menos distancia"],a:0,e:"Más rozamiento de rodadura: hierba seca <b>×1,20</b> y mojada <b>×1,30</b> (factores orientativos de la CAA).",s:{s:2}},
 {q:"Altitud de presión de 0 a 4.000 ft (misma temperatura relativa a ISA):",o:["La distancia sube ≈ 40 %","No cambia","Baja"],a:0,e:"Regla práctica: <b>+10 % por cada 1.000 ft</b> de altitud del aeródromo. Y otro +10 % por cada 10 °C por encima de la temperatura de referencia.",s:{pa:4000}}];
return {t:"Despegue: dónde rotas (VR) y cuánta pista te sobra",
cap:"Factores orientativos (CAA Safety Sense 7): masa al cuadrado; +10 % por cada 1.000 ft de altitud de presión; +10 % por cada 10 °C sobre ISA; hierba seca ×1,20 y mojada ×1,30 (en despegue el asfalto mojado no suele penalizar en estos aviones, en aterrizaje sí); viento al 50 % de cara y 150 % de cola. VR 55 KIAS a MTOM y despegue a 60 KIAS. Clase B: la distancia hasta 50 ft × 1,25 debe caber en la TORA. Siempre manda el manual del avión.",
init(el){
  const ctl=row("",sl("m","Masa",700,1000,950,10)+sl("pa","Altitud de presión",0,8000,0,250)+sl("dt","Temperatura (desviación ISA)",-20,30,0,1)+sl("w","Viento (− cola · + cara)",-10,20,0,1))
   +row("Pista",SF.map((f,i)=>bt("data-s",i,f[0],!i)).join("")+`<button type="button" data-go>▶ Despegar</button>`+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Pista vista desde arriba y de perfil con el punto de rotación, el despegue y el margen hasta el final",ctl,this.cap); u.c.style.cursor="default";
  const o={m:950,pa:0,dt:0,w:0,s:0}; let run=-1, qm=false;
  const U={m:" kg",pa:" ft",dt:" °C",w:" kt"};
  const S=orbit(u.c,{ar:w=>w<620?.95:.42,hmin:260,hmax:420,ky:0,draw});
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, r=calc(o); let mv=false;
    x.setTransform(1,0,0,1,0,0); x.fillStyle="#0f1b29"; x.fillRect(0,0,W,H);
    const L=Math.max(TODA,r.req,r.tod)+60, X0=16*d, sc=(W-32*d)/L, X=m=>X0+m*sc, yR=H*.62, rh=Math.max(16*d,H*.09);
    // perfil: altura exagerada
    const yG=H*.34; x.strokeStyle="#3a4e66"; x.lineWidth=d; x.beginPath(); x.moveTo(X(0),yG); x.lineTo(X(L),yG); x.stroke();
    x.strokeStyle="#ffd24d"; x.lineWidth=3*d; x.beginPath(); x.moveTo(X(0),yG); x.lineTo(X(r.roll),yG); x.quadraticCurveTo(X((r.roll+r.tod)/2),yG,X(r.tod),yG-H*.16); x.stroke(); x.fillStyle="#ffd24d"; x.beginPath(); x.arc(X(r.tod),yG-H*.16,4*d,0,7); x.fill(); tag(x,X(r.tod)+6*d,yG-H*.16,"50 ft",{dp:d,fs:11});
    // pista: TORA, ASDA (zona de parada), TODA (zona libre de obstáculos)
    x.fillStyle="rgba(85,208,255,.12)"; x.fillRect(X(0),yR-rh*.9,X(TODA)-X(0),rh*1.8); x.fillStyle="#6b5a2e"; x.fillRect(X(TORA),yR-rh/2,X(ASDA)-X(TORA),rh); x.fillStyle="#3c4046"; x.fillRect(X(0),yR-rh/2,X(TORA)-X(0),rh);
    x.strokeStyle="#f4f4f0"; x.setLineDash([8*d,8*d]); x.lineWidth=1.2*d; x.beginPath(); x.moveTo(X(10),yR); x.lineTo(X(TORA-10),yR); x.stroke(); x.setLineDash([]);
    const mk=(m,col,t1,up)=>{ x.strokeStyle=col; x.lineWidth=2*d; x.beginPath(); x.moveTo(X(m),yR-rh*.8); x.lineTo(X(m),yR+rh*.8); x.stroke(); tag(x,X(m),up?yR-rh*1.35:yR+rh*1.35,t1,{dp:d,fs:11,al:"c",c:col}); };
    mk(r.dvr,"#ffd24d",`VR ${Math.round(r.vr)} kt · ${Math.round(r.dvr)} m`,1); mk(r.roll,"#6ee7a0",`despega ${Math.round(r.roll)} m`,0);
    const fin=Math.min(r.req,L); x.strokeStyle=r.ok?"#6ee7a0":"#ff8a80"; x.lineWidth=2*d; x.setLineDash([4*d,3*d]); x.beginPath(); x.moveTo(X(fin),yG+6*d); x.lineTo(X(fin),yR+rh*2.2); x.stroke(); x.setLineDash([]); tag(x,X(fin),yR+rh*2.6,`TOD × 1,25 = ${Math.round(r.req)} m`,{dp:d,fs:11,al:"c",c:r.ok?"#6ee7a0":"#ff8a80"});
    tag(x,X(TORA),yR-rh*2.1,"fin de TORA 800",{dp:d,fs:10.5,al:"c",c:"#cfd8e3"}); tag(x,X(TODA),yR+rh*1.35,"TODA 900",{dp:d,fs:10,al:"c",c:"#9fd8ff"});
    // margen hasta el final de la pista desde el punto de despegue
    const mg=TORA-r.roll; x.fillStyle=mg>0?"rgba(110,231,160,.25)":"rgba(255,138,128,.35)"; x.fillRect(Math.min(X(r.roll),X(TORA)),yR-rh/2,Math.abs(X(TORA)-X(r.roll)),rh);
    // avión rodando
    if(run>=0){ run+=dt; const tt=run, a=2*r.roll/Math.pow(4.2*Math.sqrt(r.f),2), pos=Math.min(r.tod,.5*a*tt*tt); mv=pos<r.tod; const lift=pos>r.roll?(pos-r.roll)/(r.tod-r.roll):0, rot=pos>r.dvr?Math.min(1,(pos-r.dvr)/(r.roll-r.dvr+1)):0;
      const px=X(pos), py=yR; x.save(); x.translate(px,py); x.fillStyle="#fff"; x.beginPath(); x.moveTo(8*d,0); x.lineTo(-8*d,-3*d); x.lineTo(-8*d,3*d); x.closePath(); x.fill(); x.fillRect(-2*d,-9*d,3*d,18*d); x.restore();
      const gy=yG-H*.16*lift*lift; x.save(); x.translate(px,gy-4*d); x.rotate(-rot*8*R-lift*4*R); x.fillStyle="#fff"; x.fillRect(-9*d,-2*d,18*d,4*d); x.fillRect(-9*d,-7*d,3*d,6*d); x.restore();
      if(!mv) run=-1; }
    return mv; }
  const say=()=>{ if(qm) return; const r=calc(o), mg=Math.round(TORA-r.roll);
    u.out.innerHTML=`Rotas a <b>${Math.round(r.vr)} KIAS</b> (${Math.round(r.vrT)} kt TAS) tras <b>${Math.round(r.dvr)} m</b>, despegas a los <b>${Math.round(r.roll)} m</b> y llegas a 50 ft a los <b>${Math.round(r.tod)} m</b>. Te sobran <b>${mg} m</b> de pista desde el despegue. ${r.ok?`<span class="ok">Cumple</span>: TOD × 1,25 = ${Math.round(r.req)} m ≤ TORA 800 m.`:`<b class="bad">No cumple</b>: TOD × 1,25 = ${Math.round(r.req)} m > TORA 800 m. Reduce masa o espera mejores condiciones.`} Factores: masa ×${fx(r.fM)} · altitud ×${fx(r.fA)} · temperatura ×${fx(r.fT)} · viento ×${fx(r.fW)} · superficie ×${fx(r.fS)}.`; };
  const IN={}; for(const k of ["m","pa","dt","w"]){ IN[k]=u.q(`[data-k="${k}"]`); IN[k+"o"]=u.q(`[data-o="${k}"]`); IN[k].addEventListener("input",()=>{ o[k]=+IN[k].value; sync(); }); }
  const sync=()=>{ for(const k of ["m","pa","dt","w"]){ IN[k].value=o[k]; IN[k+"o"].textContent=(k==="dt"&&o[k]>0?"+":"")+f0(o[k])+U[k]; } press(u,"data-s",o.s); say(); S.kick(); };
  u.qa("[data-s]").forEach(b=>b.addEventListener("click",()=>{ o.s=+b.dataset.s; sync(); }));
  u.q("[data-go]").addEventListener("click",()=>{ run=0; S.kick(); });
  const Q=quiz(u,QZ,c=>{ Object.assign(o,{m:950,pa:0,dt:0,w:0,s:0},c.s); sync(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  sync();
}};
})();

/* ---------- utilidades para las láminas SVG (eléctrico y radio) ---------- */
const shellS=(el,t,svg,ctl,cap)=>{ el.innerHTML=`<p class="lt">${t}</p><figure>${svg}</figure><div class="ctl">${ctl}</div><p class="out" aria-live="polite"></p><p class="cap">${cap}</p>`;
  const f=el.querySelector("figure"); if("IntersectionObserver" in window) new IntersectionObserver(es=>{ f.classList.toggle("v3pause",!es.some(e=>e.isIntersecting)); }).observe(f);
  return {svg:el.querySelector("svg"),out:el.querySelector(".out"),q:s=>el.querySelector(s),qa:s=>el.querySelectorAll(s)}; };
if(!document.getElementById("v3css2")){ const s=document.createElement("style"); s.id="v3css2"; s.textContent=`
@keyframes v3flow{to{stroke-dashoffset:-24}}
.f0viz .v3w{fill:none;stroke:#3d4b5c;stroke-width:4;stroke-linecap:round}
.f0viz .v3w.on{stroke:#ffc94d;stroke-dasharray:8 4;animation:v3flow .6s linear infinite}
.f0viz .v3w.on.rev{animation-direction:reverse}
.f0viz .v3w.on.bat{stroke:#ff9f43}
.f0viz .v3pause .v3w.on{animation-play-state:paused}
.f0viz .v3bus{rx:3}
.f0viz .v3pt{cursor:pointer}
.f0viz .v3pt:focus{outline:none}
.f0viz .v3pt:focus circle,.f0viz .v3pt:hover circle{stroke:#fff;stroke-width:3}
.f0viz .v3ph{display:grid;gap:6px;margin-top:6px}
.f0viz .v3ph div{background:#0f1b29;border-radius:6px;padding:7px 10px;border-left:3px solid #3a516b}
.f0viz .v3ph .p{border-color:#ffc94d}.f0viz .v3ph .a{border-color:#55d0ff}.f0viz .v3ph .r{border-color:#6ee7a0}
.f0viz .v3ph small{display:block;color:#8fa3b8;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:2px}
.f0viz .v3ph i{color:#b9c8d8}`; document.head.appendChild(s); }

/* =====================================================================
   8 · BARRAS ELÉCTRICAS (021): fallo de un alternador y de los dos, con el flujo de corriente y qué equipos quedan
   Bimotor ligero genérico de 28 V (cada avión es distinto: manda su manual).
   ===================================================================== */
V.elec=(()=>{
const LD={main:[["Luces de aterrizaje y estrobos",9],["Calefacción del pitot",6],["Bomba de combustible eléctrica",4],["Flaps eléctricos",6]],ess:[["COM 1 / NAV 1",3],["Transpondedor",1.5],["PFD · horizonte",3],["Indicadores de motor",1]],avi:[["COM 2 / NAV 2",3],["GPS · MFD",4],["Piloto automático",3]]};
const CAP=15;   // Ah útiles de la batería de ejemplo
const QZ=[
 {q:"Falla <b>un</b> alternador. ¿Qué pasa con los equipos?",o:["Siguen todos: el otro alternador alimenta la barra principal (vigila la carga)","Se pierde la barra esencial","Todo pasa a la batería"],a:0,e:"El alternador que queda alimenta todas las barras y sigue cargando la batería. Vigila el amperímetro: si la carga supera lo que da un alternador, desconecta lo no esencial.",s:{st:1}},
 {q:"Fallan los <b>dos</b> alternadores. ¿Qué alimenta ahora los equipos?",o:["Solo la batería, durante un tiempo limitado","Los magnetos","Nada: se apaga todo al instante"],a:0,e:"La batería toma toda la carga y se descarga (amperímetro negativo). Hay que <b>desconectar cargas no esenciales</b> para ganar autonomía y aterrizar cuanto antes. Los magnetos solo alimentan el encendido del motor.",s:{st:2}},
 {q:"Fallo doble de alternadores: ¿qué <b>desconectas primero</b>?",o:["El interruptor de aviónica y las cargas no esenciales","La barra esencial","El master de la batería"],a:0,e:"Quitas lo que no necesitas (aviónica secundaria, luces, calefacción si no hay hielo) y mantienes la <b>barra esencial</b>: COM 1/NAV 1, transpondedor e instrumentos básicos.",s:{st:2}},
 {q:"El amperímetro marca <b>negativo</b>. ¿Qué significa?",o:["La batería se está descargando","La batería se está cargando","Hay un cortocircuito en la barra esencial"],a:0,e:"En un amperímetro de batería, negativo = <b>descarga</b>: la batería entrega más de lo que recibe. Positivo = se está cargando.",s:{st:2}},
 {q:"¿Por qué se apaga la aviónica (avionics master) para arrancar los motores?",o:["Para protegerla de los picos de tensión del arranque","Para ahorrar combustible","Porque lo exige el transpondedor"],a:0,e:"El motor de arranque provoca caídas y picos de tensión que pueden dañar la aviónica: se conecta después del arranque y se desconecta antes de parar.",s:{st:0}}];
return {t:"Barras eléctricas: fallo de alternador y fallo doble, con el flujo de corriente",
cap:"Esquema genérico de un bimotor ligero de 28 V con barra principal, esencial y de aviónica. Consumos de ejemplo y batería de 15 Ah útiles; el tiempo es orientativo (en la práctica la batería rinde menos, sobre todo en frío). Cada avión es distinto: manda su manual.",
init(el){
  const svg=`<svg viewBox="0 0 400 320" role="img" aria-label="Esquema eléctrico con alternadores, batería y barras"><rect width="400" height="320" fill="#12202f"/>
   <g font-family="system-ui,sans-serif" font-size="10.5" fill="#dfe8f1">
   <path class="v3w" data-w="a1" d="M52 62 H110"/><path class="v3w" data-w="a2" d="M52 124 H110"/><path class="v3w" data-w="bm" d="M54 258 H82 V148 H110"/>
   <path class="v3w" data-w="be" d="M54 272 H196 V246 H230"/><path class="v3w" data-w="me" d="M120 162 V222 H230"/><path class="v3w" data-w="ma" d="M130 46 H230"/>
   <circle cx="34" cy="62" r="17" fill="#1a2b3f" stroke="#5d6f84" stroke-width="2" data-s="a1"/><text x="34" y="66" text-anchor="middle" font-weight="700">ALT 1</text>
   <circle cx="34" cy="124" r="17" fill="#1a2b3f" stroke="#5d6f84" stroke-width="2" data-s="a2"/><text x="34" y="128" text-anchor="middle" font-weight="700">ALT 2</text>
   <rect x="14" y="250" width="40" height="30" rx="4" fill="#1a2b3f" stroke="#5d6f84" stroke-width="2" data-s="bt"/><text x="34" y="269" text-anchor="middle" font-weight="700">BAT</text>
   <rect class="v3bus" x="110" y="36" width="20" height="126" fill="#3d4b5c" data-b="main"/><text x="120" y="30" text-anchor="middle" font-weight="700" font-size="10">MAIN</text>
   <rect class="v3bus" x="230" y="30" width="20" height="44" fill="#3d4b5c" data-b="avi"/><text x="240" y="24" text-anchor="middle" font-size="9.5" font-weight="700">AVIONICS</text>
   <rect class="v3bus" x="230" y="206" width="20" height="50" fill="#3d4b5c" data-b="ess"/><text x="240" y="200" text-anchor="middle" font-size="9.5" font-weight="700">ESSENTIAL</text>
   <text x="62" y="56" font-size="9" fill="#8fa3b8">contactor</text><text x="140" y="40" font-size="9" fill="#8fa3b8">interruptor de aviónica</text><text x="60" y="292" font-size="9" fill="#8fa3b8">master BAT</text>
   <text x="140" y="92" font-size="9" fill="#8fa3b8">no esenciales</text>
   <g data-l="avi" transform="translate(258 40)"></g><g data-l="ess" transform="translate(258 216)"></g><g data-l="main" transform="translate(140 106)"></g>
   <g transform="translate(150 290)"><text data-am x="0" y="0" font-size="12" font-weight="700">Amperímetro +0 A</text><text data-v x="0" y="16" font-size="10.5" fill="#8fa3b8">Barra 28 V</text></g>
   <g transform="translate(14 8)"><rect data-wa1 width="40" height="15" rx="3" fill="#2a2a2a"/><text x="20" y="11" text-anchor="middle" font-size="9" font-weight="700">ALT 1</text><rect data-wa2 x="44" width="40" height="15" rx="3" fill="#2a2a2a"/><text x="64" y="11" text-anchor="middle" font-size="9" font-weight="700">ALT 2</text></g>
   </g></svg>`;
  const ctl=row("Situación",bt("data-st","0","Normal",1)+bt("data-st","1","Fallo de alternador 1")+bt("data-st","2","Fallo de los dos alternadores"))
   +row("Mandos",`<label class="v3k"><input type="checkbox" data-av checked> Interruptor de aviónica</label><label class="v3k"><input type="checkbox" data-sh> Desconectar cargas no esenciales</label>`+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shellS(el,this.t,svg,ctl,this.cap); let st=0, av=true, sh=false, qm=false;
  const W=k=>u.q(`[data-w="${k}"]`), B=k=>u.q(`[data-b="${k}"]`);
  const draw=()=>{ const a1=st===0, a2=st!==2, alt=a1||a2, mainOn=true, aviOn=av&&mainOn, sum=(k,on)=>on?LD[k].reduce((s,l)=>s+l[1],0):0;
    const loadMain=sh?0:sum("main",true), load=loadMain+sum("ess",true)+sum("avi",aviOn), cap1=60, bat=alt?(load>(a1&&a2?2*cap1:cap1)?-(load-cap1):+4):-load;
    const set=(k,on,cls)=>{ const w=W(k); w.classList.toggle("on",!!on); w.classList.toggle("bat",cls==="bat"); w.classList.toggle("rev",cls==="rev"); };
    set("a1",a1); set("a2",a2); set("bm",true,alt?"rev":"bat"); set("be",!alt,"bat"); set("me",alt||true,alt?"":"bat"); set("ma",aviOn,alt?"":"bat");
    u.q('[data-s="a1"]').setAttribute("stroke",a1?"#ffc94d":"#ff5a4f"); u.q('[data-s="a2"]').setAttribute("stroke",a2?"#ffc94d":"#ff5a4f"); u.q('[data-s="bt"]').setAttribute("stroke",alt?"#6ee7a0":"#ff9f43");
    u.q("[data-wa1]").setAttribute("fill",a1?"#2a2a2a":"#d9302a"); u.q("[data-wa2]").setAttribute("fill",a2?"#2a2a2a":"#d9302a");
    B("main").setAttribute("fill","#ffc94d"); B("ess").setAttribute("fill","#ffc94d"); B("avi").setAttribute("fill",aviOn?"#ffc94d":"#3d4b5c");
    for(const k of ["main","ess","avi"]){ const g=u.q(`[data-l="${k}"]`), on=k==="avi"?aviOn:k==="main"?!sh:true;
      g.innerHTML=LD[k].map((l,i)=>`<g transform="translate(0 ${i*14})"><circle cx="4" cy="-3.5" r="3.6" fill="${on?"#6ee7a0":"#4a5563"}"/><text x="12" y="0" fill="${on?"#dfe8f1":"#6b7b8c"}" font-size="9.8">${l[0]}</text></g>`).join(""); }
    u.q("[data-am]").textContent=`Amperímetro ${bat>=0?"+":"−"}${Math.abs(Math.round(bat))} A`; u.q("[data-am]").setAttribute("fill",bat>=0?"#6ee7a0":"#ff8a80");
    const mins=!alt?Math.round(CAP/load*60*.8):0; u.q("[data-v]").textContent=alt?"Barra 28 V · cargando la batería":`Barra ≈ 24 V · batería: ≈ ${mins} min con ${f1(load)} A`;
    if(qm) return;
    u.out.innerHTML=st===0?`<b>Normal</b>: los dos alternadores alimentan la barra principal y cargan la batería (amperímetro positivo). Consumo ${f1(load)} A.`
     :st===1?`<b>Fallo del alternador 1</b>: se enciende su aviso y el <b>alternador 2</b> lo alimenta todo (${f1(load)} A de unos 60 A disponibles). No se pierde ningún equipo; reduce consumo si el amperímetro se acerca al límite.`
     :`<b>Fallo de los dos alternadores</b>: la <b>batería</b> alimenta todas las barras y se descarga (${f1(load)} A → unos <b>${mins} min</b>). ${sh&&!av?"Con la aviónica y lo no esencial desconectados solo queda la <b>barra esencial</b>: COM 1/NAV 1, transpondedor e instrumentos básicos. Aterriza en el aeródromo adecuado más cercano.":"Procedimiento típico: <b>apaga la aviónica y lo no esencial</b> para quedarte con la barra esencial y ganar tiempo."}`; };
  u.qa("[data-st]").forEach(b=>b.addEventListener("click",()=>{ st=+b.dataset.st; press(u,"data-st",st); draw(); }));
  u.q("[data-av]").addEventListener("change",e=>{ av=e.target.checked; draw(); }); u.q("[data-sh]").addEventListener("change",e=>{ sh=e.target.checked; draw(); });
  const Q=quiz(u,QZ,c=>{ st=c.s.st; press(u,"data-st",st); draw(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); draw(); } });
  draw();
}};
})();

/* =====================================================================
   9 · CIRCUITO VFR Y FRASEOLOGÍA (090): pulsa cada punto y practica la llamada en inglés y en español
   Aeródromo y matrícula de ejemplo: Torre «Example / Ejemplo», pista 27, circuito derecha, EC-XYZ (abreviado E-YZ).
   ===================================================================== */
V.rtcirc=(()=>{
const PT=[
 {k:"in",n:"1 · Entrada por N",xy:[64,60],p:["Example Tower, EC-XYZ, over November, 2 000 feet, information Bravo, for landing.","Ejemplo Torre, EC-XYZ, sobre November, 2.000 pies, información Bravo, para aterrizar."],a:["EC-XYZ, join right-hand downwind runway 27, QNH 1015.","EC-XYZ, incorpórese a viento en cola derecha pista 27, QNH 1015."],r:["Join right-hand downwind runway 27, QNH 1015, EC-XYZ.","Viento en cola derecha pista 27, QNH 1015, EC-XYZ."],n2:"Primera llamada: indicativo completo, posición, altitud, ATIS e intenciones. Colacionas pista, tramo y QNH."},
 {k:"dw",n:"2 · Viento en cola",xy:[200,62],p:["E-YZ, downwind.","E-YZ, viento en cola."],a:["E-YZ, number 2, follow the Cessna on base.","E-YZ, número 2, siga al Cessna en base."],r:["Number 2, traffic in sight, E-YZ.","Número 2, tráfico a la vista, E-YZ."],n2:"La torre ya te ha abreviado (E-YZ): desde ahora puedes abreviar tú. Si no ves el tráfico, dilo: «negative contact»."},
 {k:"bs",n:"3 · Base",xy:[340,140],p:["E-YZ, base.","E-YZ, base."],a:["E-YZ, report final.","E-YZ, notifique final."],r:["Wilco, E-YZ.","Cumpliré, E-YZ."],n2:"«Wilco» = entendido y cumpliré (ya incluye «roger»): no se dice «roger wilco»."},
 {k:"fn",n:"4 · Final",xy:[300,228],p:["E-YZ, final.","E-YZ, final."],a:["E-YZ, runway 27, wind 250 degrees 8 knots, cleared to land.","E-YZ, pista 27, viento 250 grados 8 nudos, autorizado a aterrizar."],r:["Runway 27, cleared to land, E-YZ.","Pista 27, autorizado a aterrizar, E-YZ."],n2:"Colacionas la pista y la autorización; el viento no es obligatorio. Si la torre dice «go around»: «Going around, E-YZ» (motor y al aire)."},
 {k:"vc",n:"5 · Pista libre",xy:[96,262],p:["E-YZ, runway vacated.","E-YZ, pista libre."],a:["E-YZ, taxi to the apron via Alpha.","E-YZ, ruede a plataforma por Alfa."],r:["Taxi to the apron via Alpha, E-YZ.","Ruedo a plataforma por Alfa, E-YZ."],n2:"Se notifica «runway vacated» cuando todo el avión ha pasado el punto de espera o las marcas de la calle de salida."}];
const QZ=[
 {q:"¿Qué <b>no puede faltar</b> en la primera llamada a la torre?",o:["Indicativo completo, posición, altitud, ATIS e intenciones","Solo el indicativo y «para aterrizar»","Indicativo abreviado y QNH"],a:0,e:"En el primer contacto el indicativo va <b>completo</b>, con posición, altitud, la letra del ATIS que tienes y lo que quieres hacer.",k:"in"},
 {q:"¿Cómo se abrevia EC-XYZ y <b>cuándo</b> puedes hacerlo?",o:["E-YZ, solo después de que lo abrevie la torre","XYZ, desde la primera llamada","EC-YZ, cuando quieras"],a:0,e:"Abreviatura OACI de una matrícula: el <b>primer carácter y al menos los dos últimos</b> (E-YZ). Solo la usas después de que la estación de tierra la haya usado.",k:"dw"},
 {q:"«Join right-hand downwind runway 27, QNH 1015». ¿Qué colacionas?",o:["Tramo, pista y QNH","Solo «roger»","Solo el QNH"],a:0,e:"Se colacionan siempre las instrucciones de pista y los reglajes del altímetro: «Join right-hand downwind runway 27, QNH 1015, EC-XYZ».",k:"in"},
 {q:"«Number 2, follow the Cessna on base». Lo tienes a la vista. ¿Respuesta?",o:["Number 2, traffic in sight, E-YZ","Roger, E-YZ","Cleared number 2, E-YZ"],a:0,e:"Colacionas tu número y confirmas que ves el tráfico. Si no lo ves: «negative contact».",k:"dw"},
 {q:"¿Qué significa «<b>wilco</b>»?",o:["He entendido y cumpliré","Repita","Afirmativo"],a:0,e:"<b>Wilco</b> (will comply): entendido y lo haré. Ya incluye «roger», así que «roger wilco» sobra.",k:"bs"},
 {q:"«Runway 27, wind 250 degrees 8 knots, cleared to land». ¿Colación correcta?",o:["Runway 27, cleared to land, E-YZ","Wind 250 degrees 8 knots, E-YZ","Cleared, E-YZ"],a:0,e:"Pista y autorización, siempre. El viento no hace falta colacionarlo.",k:"fn"},
 {q:"La torre te dice «E-YZ, go around». ¿Qué contestas?",o:["Going around, E-YZ","Roger, E-YZ","Wilco go around, E-YZ"],a:0,e:"Frase estándar: «<b>Going around</b>» (en español, «motor y al aire»), y lo haces de inmediato.",k:"fn"},
 {q:"Ya has salido de la pista. ¿Qué frase usas?",o:["Runway vacated","Runway free","Out of the runway"],a:0,e:"La fraseología OACI es «<b>runway vacated</b>» («pista libre» en español), cuando todo el avión ha pasado el punto de espera.",k:"vc"}];
return {t:"Circuito de tránsito: qué dices en cada punto (inglés y español)",
cap:"Aeródromo, ATIS y matrícula de ejemplo; circuito derecha a la pista 27. Fraseología OACI (Doc 9432) y su equivalente en español. Cada aeródromo publica sus puntos de notificación y procedimientos en el AIP: mandan siempre esos.",
init(el){
  const svg=`<svg viewBox="0 0 400 300" role="img" aria-label="Circuito de tránsito con los puntos de notificación"><rect width="400" height="300" fill="#2f4a2a"/>
   <g font-family="system-ui,sans-serif" font-size="11" fill="#e9f0f7">
   <rect x="80" y="246" width="230" height="16" fill="#3c4046"/><path d="M92 254 H298" stroke="#f4f4f0" stroke-dasharray="8 6"/><text x="288" y="258" font-size="9" font-weight="700" fill="#fff">27</text><text x="84" y="258" font-size="9" font-weight="700" fill="#fff">09</text>
   <path d="M120 262 L96 282 H40" stroke="#5a5f66" stroke-width="7" fill="none"/><text x="20" y="292" font-size="9.5" fill="#cfd8e3">plataforma</text>
   <path d="M310 230 H340 V70 H90 Q60 70 60 100 V230" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2" stroke-dasharray="4 4"/>
   <path d="M64 60 L200 62" fill="none" stroke="#9fe0ff" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#v3ar)"/>
   <path d="M200 62 H322 Q340 62 340 80 V210 Q340 228 322 228 H300" fill="none" stroke="#ffd24d" stroke-width="2.5" marker-end="url(#v3ar2)"/>
   <defs><marker id="v3ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#9fe0ff"/></marker><marker id="v3ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#ffd24d"/></marker></defs>
   <text x="18" y="40" font-size="10.5" fill="#9fe0ff">Punto VFR N</text><text x="188" y="43" font-size="10" fill="#ffd24d">viento en cola · downwind</text><text x="352" y="150" font-size="10" fill="#ffd24d" transform="rotate(90 352 150)">base</text><text x="250" y="222" font-size="10" fill="#ffd24d">final</text>
   <g transform="translate(372 24)"><circle r="14" fill="rgba(0,0,0,.3)"/><path d="M0 -11 L4 4 L0 1 L-4 4z" fill="#fff"/><text y="-16" text-anchor="middle" font-size="9" fill="#fff">N</text></g>
   ${PT.map((p,i)=>`<g class="v3pt" data-p="${i}" tabindex="0" role="button" aria-label="${p.n}" transform="translate(${p.xy[0]} ${p.xy[1]})"><circle r="11" fill="#12202f" stroke="#ffd24d" stroke-width="2"/><text y="4" text-anchor="middle" font-weight="800" font-size="11" fill="#ffd24d">${i+1}</text></g>`).join("")}
   </g></svg>`;
  const ctl=row("Idioma",bt("data-lg","0","English",1)+bt("data-lg","1","Español")+bt("data-lg","2","Los dos")+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shellS(el,this.t,svg,ctl,this.cap); let cur=0, lg=0, qm=false;
  const hi=i=>u.qa("[data-p]").forEach(g=>{ const on=+g.dataset.p===i; g.querySelector("circle").setAttribute("fill",on?"#ffd24d":"#12202f"); g.querySelector("text").setAttribute("fill",on?"#12202f":"#ffd24d"); });
  const show=i=>{ cur=i; hi(i); if(qm) return; const p=PT[i], L=v=>lg===2?`${v[0]}<br><i>${v[1]}</i>`:v[lg];
    u.out.innerHTML=`<b>${p.n}</b><div class="v3ph"><div class="p"><small>Tú</small>${L(p.p)}</div><div class="a"><small>Torre</small>${L(p.a)}</div><div class="r"><small>Tú · colación</small>${L(p.r)}</div></div><span style="display:block;margin-top:6px;color:#b9c8d8">${p.n2}</span>`; };
  u.qa("[data-p]").forEach(g=>{ g.addEventListener("click",()=>show(+g.dataset.p)); g.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); show(+g.dataset.p); } }); });
  u.qa("[data-lg]").forEach(b=>b.addEventListener("click",()=>{ lg=+b.dataset.lg; press(u,"data-lg",lg); show(cur); }));
  const Q=quiz(u,QZ,c=>{ hi(PT.findIndex(p=>p.k===c.k)); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); show(cur); } });
  show(0);
}};
})();

/* =====================================================================
   10 · TRIÁNGULO DE VIENTOS (problema directo) Y COMBUSTIBLE DEL TRAMO (033)
   Rumbo verdadero + TAS + viento → derrota, deriva y GS. Avión de ejemplo de pistón: 32 L/h. Reservas según la política de combustible.
   ===================================================================== */
V.wtfuel=(()=>{
const wr=a=>((a%360)+360)%360, sg=a=>((a+540)%360)-180;
const tri=o=>{ const th=o.th*R, w=(o.wd+180)*R, ax=o.tas*Math.sin(th), ay=o.tas*Math.cos(th), wx=o.ws*Math.sin(w), wy=o.ws*Math.cos(w), gx=ax+wx, gy=ay+wy;
  const tr=wr(Math.atan2(gx,gy)/R), gs=Math.hypot(gx,gy), dr=sg(tr-o.th), b=(o.wd-o.th)*R, xw=o.ws*Math.sin(b), wca=Math.asin(cl(xw/o.tas,-1,1))/R, gs2=o.tas*Math.cos(wca*R)-o.ws*Math.cos(b);
  return {ax,ay,wx,wy,gx,gy,tr,gs,dr,wca,hdg:wr(o.th+wca),gs2,xw,hw:o.ws*Math.cos(b)}; };
const QZ=[
 {q:"Rumbo 090°, viento <b>de 360°</b>. ¿Hacia dónde te deriva?",o:["Hacia la derecha (deriva a estribor): derrota mayor que el rumbo","Hacia la izquierda","No hay deriva"],a:0,e:"El viento del Norte te empuja hacia el Sur: con rumbo 090 la derrota queda por encima de 090, deriva a la <b>derecha</b>. Para corregir, apuntas el morro <b>hacia el viento</b> (a la izquierda).",s:{th:90,wd:360,ws:25}},
 {q:"Para mantener la derrota con viento de la <b>derecha</b>, el WCA lleva el morro…",o:["A la derecha, hacia el viento","A la izquierda","Recto: solo cambia la GS"],a:0,e:"Siempre se corrige <b>hacia el viento</b>: viento de la derecha → rumbo mayor que la derrota.",s:{th:360,wd:60,ws:20}},
 {q:"Viento de cara puro de 20 kt con TAS 120 kt. ¿GS?",o:["100 kt","120 kt","140 kt"],a:0,e:"Sin componente cruzada no hay deriva y la GS es TAS − viento de cara = <b>100 kt</b>.",s:{th:270,wd:270,ws:20}},
 {q:"¿De dónde viene el viento «270/20»?",o:["Del Oeste, hacia el Este","Del Este, hacia el Oeste","Del Norte"],a:0,e:"En meteorología y en el triángulo el viento se da <b>de dónde viene</b>: 270/20 sopla del Oeste a 20 kt.",s:{th:360,wd:270,ws:20}},
 {q:"Combustible de <b>contingencia</b> según la política estándar:",o:["5 % del combustible del viaje (con un mínimo)","10 % del bloque","30 min siempre"],a:0,e:"Contingencia: el mayor entre el <b>5 % del trip</b> y 5 min de espera a 1.500 ft (hay reducciones con alternativo en ruta).",s:{}},
 {q:"Reserva final (<i>final reserve</i>) de un avión de <b>pistón</b> en VFR diurno de transporte:",o:["45 min","30 min","10 min"],a:0,e:"Pistón: <b>45 min</b>. Reactor: <b>30 min</b> en espera a 1.500 ft sobre el aeródromo de destino o alternativo, en ISA.",s:{eng:"p"}}];
return {t:"Triángulo de vientos y combustible del tramo: del rumbo a la derrota",
cap:"Problema directo del computador (CR-3 / E6B): con el rumbo verdadero, la TAS y el viento sale la derrota y la GS. Para el inverso (de la derrota deseada al rumbo) tienes la lámina de 061.01.06. Combustible de ejemplo: pistón 32 L/h; contingencia 5 % del trip (mínimo 5 min); alternativo a 120 kt; reserva final 45 min (pistón) o 30 min (reactor) al consumo de espera, aquí el mismo de crucero para simplificar; rodaje 5 L.",
init(el){
  const svg=`<svg viewBox="0 0 400 330" style="max-height:440px" role="img" aria-label="Triángulo de velocidades con rumbo, viento y derrota, y desglose del combustible"><rect width="400" height="330" fill="#12202f"/><g data-g font-family="system-ui,sans-serif" font-size="11"></g></svg>`;
  const ctl=row("",sl("th","Rumbo verdadero (TH)",0,359,60,1)+sl("tas","TAS",80,200,120,1)+sl("wd","Viento: de dónde viene",0,359,330,5)+sl("ws","Viento: intensidad",0,60,25,1))
   +row("Tramo",sl("d","Distancia",20,400,150,5)+sl("alt","Distancia al alternativo",0,150,40,5)+bt("data-e","p","Pistón · 45 min",1)+bt("data-e","j","Reactor · 30 min")+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shellS(el,this.t,svg,ctl,this.cap), G=u.q("[data-g]"); const o={th:60,tas:120,wd:330,ws:25,d:150,alt:40,eng:"p"}; let qm=false; const FF=32;
  const U={th:"°",tas:" kt",wd:"°",ws:" kt",d:" NM",alt:" NM"};
  const draw=()=>{ const r=tri(o), cx=122, cy=140, k=104/Math.max(o.tas,r.gs,1), P=(x,y)=>[cx+x*k,cy-y*k];
    const ar=(x0,y0,x1,y1,c,w,dash)=>{ const a=P(x0,y0), b=P(x1,y1), an=Math.atan2(b[1]-a[1],b[0]-a[0]); return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${c}" stroke-width="${w}" fill="none"${dash?` stroke-dasharray="${dash}"`:""}/><path d="M${b[0]} ${b[1]} L${b[0]-9*Math.cos(an-.4)} ${b[1]-9*Math.sin(an-.4)} L${b[0]-9*Math.cos(an+.4)} ${b[1]-9*Math.sin(an+.4)}z" fill="${c}"/>`; };
    const lab=(x0,y0,x1,y1,t,c,side)=>{ const a=P(x0,y0), b=P(x1,y1), mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2, L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, nx=-(b[1]-a[1])/L*side, ny=(b[0]-a[0])/L*side, X=cl(mx+nx*16,40,205), Y=cl(my+ny*16,14,318);
      return `<text x="${X}" y="${Y+4}" fill="${c}" font-weight="700" font-size="10.5" text-anchor="middle" paint-order="stroke" stroke="#12202f" stroke-width="3">${t}</text>`; };
    let h=`<circle cx="${cx}" cy="${cy}" r="110" fill="none" stroke="rgba(160,190,220,.15)"/><text x="${cx}" y="${cy-114}" text-anchor="middle" fill="#8fa3b8" font-size="10">N</text><circle cx="${cx}" cy="${cy}" r="3" fill="#cfd8e3"/>`;
    const sd=r.dr>=0?1:-1;
    h+=ar(0,0,r.ax,r.ay,"#55d0ff",3.5)+ar(r.ax,r.ay,r.gx,r.gy,"#9fe0ff",2.5,"5 3")+ar(0,0,r.gx,r.gy,"#ffd24d",3.5);
    [["#55d0ff",`Rumbo y TAS · TH ${d3(o.th)}° · ${o.tas} kt`,""],["#9fe0ff",`Viento · W/V ${d3(o.wd)}°/${o.ws} kt`,"5 3"],["#ffd24d",`Derrota y GS · TR ${d3(r.tr)}° · ${Math.round(r.gs)} kt`,""]].forEach(([c,t,da],i)=>{ const yy=270+i*18; h+=`<path d="M8 ${yy-4} H30" stroke="${c}" stroke-width="3"${da?` stroke-dasharray="${da}"`:""}/><text x="36" y="${yy}" fill="${c}" font-weight="700" font-size="11">${t}</text>`; });
    // combustible
    const tt=o.d/r.gs*60, trip=FF*tt/60, cont=Math.max(trip*.05,FF*5/60), alt=FF*(o.alt/120), fr=FF*(o.eng==="p"?45:30)/60, taxi=5, tot=taxi+trip+cont+alt+fr;
    const parts=[["Rodaje",taxi,"#8fa3b8"],["Trip",trip,"#ffd24d"],["Conting.",cont,"#ff9f43"],["Altern.",alt,"#b78cf0"],[`Reserva ${o.eng==="p"?45:30}'`,fr,"#ff6b6b"]];
    const bx=262, by=30, bh=240, sc=bh/Math.max(tot,1); let y=by+bh; h+=`<text x="${bx+18}" y="${by-12}" text-anchor="middle" fill="#cfd8e3" font-weight="700" font-size="10.5">Combustible</text>`;
    let ly=1e9; for(const [n,v,c] of parts){ const hh=v*sc; y-=hh; h+=`<rect x="${bx}" y="${y}" width="36" height="${Math.max(0,hh-1)}" fill="${c}"/>`; const ty=Math.min(y+hh/2+4,ly-12); ly=ty; h+=`<text x="${bx+42}" y="${ty}" fill="#dfe8f1" font-size="10">${n} ${f1(v)} L</text>`; }
    h+=`<text x="${bx+18}" y="${by+bh+18}" text-anchor="middle" fill="#ffd24d" font-weight="800" font-size="12">${f1(tot)} L</text><text x="${bx+18}" y="${by+bh+32}" text-anchor="middle" fill="#8fa3b8" font-size="10">${Math.floor(tt/60)} h ${String(Math.round(tt%60)).padStart(2,"0")} min de vuelo</text>`;
    G.innerHTML=h;
    if(qm) return;
    const dr=r.dr; u.out.innerHTML=`Rumbo <b>${d3(o.th)}°</b> con viento ${d3(o.wd)}/${o.ws}: derrota <b>${d3(r.tr)}°</b>, deriva <b>${f1(Math.abs(dr))}° ${dr>.05?"a la derecha":dr<-.05?"a la izquierda":""}</b>, GS <b>${Math.round(r.gs)} kt</b>. Para volar ${d3(o.th)}° como <b>derrota</b> harías falta un WCA de <b>${f1(Math.abs(r.wca))}° ${r.wca>0?"a la derecha":r.wca<0?"a la izquierda":""}</b> (rumbo ${d3(r.hdg)}°, GS ${Math.round(r.gs2)} kt). Componentes: ${f0(Math.abs(r.xw))} kt cruzado ${r.xw>0?"de la derecha":"de la izquierda"}${Math.abs(r.hw)<.5?" y nada de cara ni de cola":` y ${f0(Math.abs(r.hw))} kt ${r.hw>0?"de cara":"de cola"}`}. Tramo de ${o.d} NM: <b>${Math.round(o.d/r.gs*60)} min</b>, trip ${f1(trip)} L, en total <b>${f1(tot)} L</b>.`; };
  const IN={}; for(const k of ["th","tas","wd","ws","d","alt"]){ IN[k]=u.q(`[data-k="${k}"]`); IN[k+"o"]=u.q(`[data-o="${k}"]`); IN[k].addEventListener("input",()=>{ o[k]=+IN[k].value; sync(); }); }
  const sync=()=>{ for(const k of ["th","tas","wd","ws","d","alt"]){ IN[k].value=o[k]; IN[k+"o"].textContent=(k==="th"||k==="wd"?d3(o[k]):o[k])+U[k]; } press(u,"data-e",o.eng); draw(); };
  u.qa("[data-e]").forEach(b=>b.addEventListener("click",()=>{ o.eng=b.dataset.e; sync(); }));
  const Q=quiz(u,QZ,c=>{ Object.assign(o,{tas:120},c.s); sync(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); draw(); } });
  sync();
}};
})();

/* =====================================================================
   11 · MOTOR DE PISTÓN Y HÉLICE DE PASO VARIABLE EN 3D (021)
   A: ciclo Otto con doble encendido (magnetos L y R), mezcla, detonación y preignición. B: pala con su triángulo de velocidades al 75 % del radio.
   ===================================================================== */
V.eng3d=(()=>{
const MIX={rich:["Rica",[120,170,255],"EGT baja y motor frío; algo menos de potencia y riesgo de bujías sucias."],best:["Máxima potencia",[110,220,170],"≈ 100 °F en el lado rico del pico de EGT: la mejor potencia."],lean:["Pobre",[255,210,90],"EGT cerca del pico; más eficiente, pero si te pasas el motor va áspero y pierde potencia."],det:["Detonación",[255,120,90],"Mezcla demasiado pobre, temperatura alta o combustible de octanaje bajo: el gas sin quemar explota de golpe."],pre:["Preignición",[255,90,160],"Un punto caliente (carbonilla, electrodo) enciende la mezcla ANTES de la chispa."]};
const QZ=[
 {q:"Prueba de magnetos: al pasar de BOTH a L las RPM caen un poco. ¿Por qué?",o:["Solo salta una bujía por cilindro y la combustión es más lenta","Porque se apaga un cilindro","Porque se empobrece la mezcla"],a:0,e:"Cada magneto alimenta una de las dos bujías de cada cilindro. Con una sola, el frente de llama tarda más: <b>pequeña caída de RPM</b> (en un C172, hasta 150 rpm y 50 de diferencia entre L y R).",t:"a",s:{mag:"L"}},
 {q:"Al seleccionar un solo magneto las RPM <b>no caen nada</b>. ¿Qué indica?",o:["Posible magneto sin masa (P-lead suelto): el motor puede arrancar solo","Que el motor está perfecto","Que la mezcla es rica"],a:0,e:"Ninguna caída es sospechosa: el magneto «apagado» puede no estar puesto a masa. Es peligroso: la hélice puede arrancar al moverla a mano.",t:"a",s:{mag:"R"}},
 {q:"¿Qué es la <b>detonación</b>?",o:["La combustión explosiva del gas que queda sin quemar, después de la chispa","El encendido antes de la chispa por un punto caliente","El petardeo en el escape"],a:0,e:"Detonación: tras la chispa, la mezcla del fondo explota de golpe. Causas: mezcla pobre, temperatura alta, mucha presión de admisión con pocas RPM, octanaje bajo. Remedio: <b>enriquecer</b>, reducir potencia, abrir cowl flaps.",t:"a",s:{mix:"det"}},
 {q:"¿Y la <b>preignición</b>?",o:["La mezcla se enciende antes de la chispa por un punto caliente","Una explosión después de la chispa","El fallo de un magneto"],a:0,e:"Preignición: un punto caliente (carbonilla incandescente, electrodo de bujía) enciende la mezcla <b>antes</b> de que salte la chispa. Puede acompañar a la detonación y dañar pistones.",t:"a",s:{mix:"pre"}},
 {q:"Hélice de velocidad constante: al aumentar la TAS, el gobernador…",o:["Aumenta el ángulo de pala (paso largo) para mantener RPM y ángulo de ataque","Reduce el ángulo de pala","No toca la pala: cambian las RPM"],a:0,e:"Más velocidad = más ángulo de avance. Para mantener las RPM y un ángulo de ataque eficaz, el gobernador <b>aumenta el paso</b>. Despegue: paso corto (fine) y altas RPM; crucero: paso largo (coarse).",t:"b",s:{tas:150}},
 {q:"¿Para qué sirve poner la hélice en <b>bandera</b>?",o:["Para que la pala quede de filo al viento y el motor parado frene lo mínimo","Para aumentar la tracción en el despegue","Para frenar en el aterrizaje"],a:0,e:"En bandera la pala queda a unos 85–90°, casi paralela a la corriente: la hélice deja de girar (no hace molinete) y la resistencia del motor parado es <b>mínima</b>. Clave en un bimotor con un motor parado.",t:"b",s:{pm:"f"}}];
return {t:"3D · Motor de pistón (ciclo Otto) y hélice de paso variable",
cap:"Motor en cámara lenta. Encendido adelantado unos 25° antes del punto muerto superior y válvulas que abren justo en los puntos muertos (simplificado). Hélice de ejemplo de 2 m de diámetro a 2.400 rpm; el gobernador busca unos 4° de ángulo de ataque al 75 % del radio, con tope de paso corto en 12°. Datos de la prueba de magnetos como los de un C172: cada avión tiene los suyos.",
init(el){
  const ctl=row("Vista",bt("data-t","a","A · Motor (4 tiempos)",1)+bt("data-t","b","B · Hélice")+bt("data-m","quiz","Ponme a prueba"))
   +row("Mezcla",Object.keys(MIX).map((k,i)=>bt("data-x",k,MIX[k][0],k==="best")).join(""),"data-pa")
   +row("Magnetos",bt("data-g","B","BOTH",1)+bt("data-g","L","L")+bt("data-g","R","R")+sl("rpm","RPM",1000,2700,2100,50),"data-pa2")
   +row("Hélice",bt("data-p","c","Velocidad constante",1)+bt("data-p","x","Paso fijo 22°")+bt("data-p","f","Bandera")+sl("tas","TAS",0,180,60,1),"data-pb hidden")+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Motor de pistón y hélice en 3D",ctl,this.cap);
  let tab="a", mix="best", mag="B", rpm=2100, pm="c", tas=60, ph=0, rot=0, qm=false, shake=0;
  const S=orbit(u.c,{yaw:-30,pit:14,ar:.6,hmin:300,hmax:470,pmin:-30,pmax:80,draw}); S.anim=true;
  const prop=()=>{ const om=(pm==="f"?0:2400)*2*Math.PI/60, V=tas*.5144, phi=pm==="f"?90:Math.atan2(V,om*.75)/R, beta=pm==="f"?88:pm==="x"?22:Math.max(12,Math.min(40,phi+4)); return {phi,beta,alpha:beta-phi,V}; };
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp, k=Math.min(W,H)*.32;
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#16283d"); g.addColorStop(1,"#0b1522"); x.fillStyle=g; x.fillRect(0,0,W,H);
    const L=(pts,c,w,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=c; x.lineWidth=(w||1)*d; x.beginPath(); pts.forEach((p,i)=>{ const q=S.P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.globalAlpha=1; };
    const ring=(y,r,n,z0)=>Array.from({length:(n||32)+1},(_,i)=>{ const a=i/(n||32)*2*Math.PI; return [r*Math.cos(a),y,r*Math.sin(a)+(z0||0)]; });
    const fillQ=(pts,c,a)=>{ const q=pts.map(S.P); x.globalAlpha=a==null?1:a; x.fillStyle=c; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.globalAlpha=1; };
    if(tab==="a"){ const sh=shake>0?(Math.random()-.5)*6*d*shake:0; shake=Math.max(0,shake-dt*2);
      S.cam(k,W*.42+sh,H*.55,[0,.45,0],8);
      ph=(ph+dt*360*(.25+rpm/4200))%720; const th=ph%360*R, rc=.35, Lr=1.0, cy0=-.6, pin=[rc*Math.sin(th),cy0+rc*Math.cos(th),0], py=cy0+rc*Math.cos(th)+Math.sqrt(Lr*Lr-(rc*Math.sin(th))**2), top=py+.2, HEAD=1.3;
      const st=ph<180?0:ph<360?1:ph<540?2:3, sp=ph>=335&&ph<375, fire=ph>=355&&ph<470, det=mix==="det"&&ph>=380&&ph<420, pre=mix==="pre"&&ph>=290&&ph<360;
      if(det&&ph<386) shake=1;
      // gas en la cámara
      const mc=MIX[mix][1]; let gc=[mc[0]*.8,mc[1]*.85,mc[2]],ga=.28;
      if(st===1) { gc=[mc[0]*.9+60*(ph-180)/180,mc[1]*.8,mc[2]*.8]; ga=.32; } if(st===2){ const f=Math.max(0,1-(ph-360)/180); gc=[255,150+60*f,60]; ga=.25+.45*f; } if(st===3){ gc=[150,150,160]; ga=.22; } if(pre){ gc=[255,90,160]; ga=.5; }
      const ex=S.eye[0], ez=S.eye[2], en=Math.hypot(ex,ez)||1, sx=-ez/en, sz=ex/en;   // silueta del cilindro vista desde la cámara
      const side=(y0,y1,r)=>{ r=r||.5; const a=S.P([-sx*r,y0,-sz*r]), b=S.P([sx*r,y0,sz*r]), c=S.P([sx*r,y1,sz*r]), e=S.P([-sx*r,y1,-sz*r]); return [a,b,c,e]; };
      { const q=side(top,HEAD); x.globalAlpha=ga; x.fillStyle=`rgb(${gc.map(v=>Math.min(255,v)|0)})`; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.globalAlpha=1; }
      // cilindro transparente
      for(const y of [.2,.6,1.0,HEAD]) L(ring(y,.52),"#9fb7d4",1,.45); for(let i=0;i<8;i++){ const a=i/8*2*Math.PI; L([[.52*Math.cos(a),.2,.52*Math.sin(a)],[.52*Math.cos(a),HEAD,.52*Math.sin(a)]],"#9fb7d4",1,.3); }
      fillQ(ring(HEAD+.12,.6,24),"#3a4a5c",.85);
      // válvulas: admisión (izq.) abierta en el tiempo 1, escape (dcha.) en el 4
      const lift=(on,f)=>on?Math.sin(Math.PI*f)*.13:0, li=lift(st===0,ph/180), le=lift(st===3,(ph-540)/180);
      for(const [vx,lf,c,lb] of [[-.24,li,"#55d0ff","admisión"],[.24,le,"#c0c6cf","escape"]]){ L([[vx,HEAD+.35,0],[vx,HEAD-lf,0]],"#cfd8e3",3); fillQ(ring(HEAD-lf,.11,16,0).map(p=>[p[0]+vx,p[1],p[2]]),c,.95); const q=S.P([vx,HEAD+.42,0]); tag(x,q[0],q[1],lb+(lf>.01?" · abierta":""),{dp:d,fs:10.5,al:"c",c}); }
      // bujías (doble encendido)
      for(const [pz,m] of [[-.3,"L"],[.3,"R"]]){ L([[0,HEAD+.25,pz],[0,HEAD-.02,pz]],"#e9e3d3",4); const on=sp&&(mag==="B"||mag===m); if(on){ const q=S.P([0,HEAD-.04,pz]); const gr=x.createRadialGradient(q[0],q[1],0,q[0],q[1],22*d); gr.addColorStop(0,"rgba(190,230,255,1)"); gr.addColorStop(1,"rgba(120,180,255,0)"); x.fillStyle=gr; x.beginPath(); x.arc(q[0],q[1],22*d,0,7); x.fill(); } const q=S.P([0,HEAD+.3,pz]); tag(x,q[0],q[1],"bujía "+m,{dp:d,fs:10,al:"c",c:"#e9e3d3"}); }
      if(pre){ const q=S.P([-.35,HEAD-.1,.2]); x.fillStyle="#ff4fa0"; x.beginPath(); x.arc(q[0],q[1],5*d,0,7); x.fill(); tag(x,q[0]-8*d,q[1]-12*d,"punto caliente",{dp:d,fs:10.5,al:"r",c:"#ff9fd0"}); }
      if(det){ const q=S.P([.35,top+.15,-.2]); x.strokeStyle="#fff3c0"; x.lineWidth=2*d; for(let i=0;i<7;i++){ x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(q[0]+(Math.random()-.5)*60*d,q[1]+(Math.random()-.5)*40*d); x.stroke(); } tag(x,q[0]+10*d,q[1]-16*d,"¡DETONACIÓN!",{dp:d,fs:12,c:"#fff",bg:"rgba(200,40,30,.9)",w:800}); }
      // pistón, biela y cigüeñal
      fillQ(ring(top,.48,24),"#b9c2cc"); { const q=side(top,top-.3,.48); x.fillStyle="#8d97a3"; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); fillQ(ring(top-.3,.48,24),"#8d97a3"); fillQ(ring(top,.48,24),"#c3ccd6"); } L(ring(top,.48,24),"#6b7684",1.2);
      L([[0,py,0],pin],"#cfd8e3",7); L([[0,cy0,-.25],[0,cy0,.25]],"#55606d",9); fillQ(ring(0,.42,24).map(p=>[p[0],cy0+p[2]*0+p[0]*0+(p[2]),.2]).map((p,i,a)=>p),"#3d4855",.0);
      const cw=Array.from({length:25},(_,i)=>{ const a=i/24*2*Math.PI; return [.42*Math.sin(a),cy0+.42*Math.cos(a),.12]; }); fillQ(cw,"#55606d",.9); L([[0,cy0,.13],[pin[0],pin[1],.13]],"#cfd8e3",5); { const q=S.P(pin); x.fillStyle="#ffd24d"; x.beginPath(); x.arc(q[0],q[1],5*d,0,7); x.fill(); }
      // rótulo del tiempo
      const NM=["1 · Admisión · Intake","2 · Compresión · Compression","3 · Explosión · Power","4 · Escape · Exhaust"]; tag(x,W/2,18*d,NM[st],{dp:d,fs:13,al:"c",c:"#ffd24d",w:800});
      // panel: RPM, EGT y CHT
      const drop=mag==="B"?0:mag==="L"?100:115, rp=rpm-drop, egt={rich:.45,best:.75,lean:.9,det:.85,pre:.8}[mix], cht={rich:.45,best:.6,lean:.7,det:.95,pre:.95}[mix], bx=W-150*d, by=40*d;
      x.fillStyle="rgba(8,16,28,.8)"; x.fillRect(bx,by,140*d,92*d); x.font=`700 ${12*d}px system-ui,sans-serif`; x.fillStyle="#e9f0f7"; x.textBaseline="alphabetic"; x.fillText(`${rp} rpm${drop?` (−${drop})`:""}`,bx+8*d,by+18*d);
      [["EGT",egt,"#ffb08a"],["CHT",cht,cht>.9?"#ff6b6b":"#ffd24d"]].forEach(([n,v,c],i)=>{ const y=by+36*d+i*26*d; x.font=`600 ${10.5*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.fillText(n,bx+8*d,y); x.fillStyle="#24364b"; x.fillRect(bx+40*d,y-9*d,90*d,9*d); x.fillStyle=c; x.fillRect(bx+40*d,y-9*d,90*d*v,9*d); });
    } else {
      S.cam(k*.95,W*.4,H*.52,[0,0,0],8); const P=prop(); rot=(rot+dt*(pm==="f"?0:4))%(2*Math.PI);
      // buje y cono
      fillQ(Array.from({length:25},(_,i)=>{ const a=i/24*2*Math.PI; return [0,.16*Math.cos(a),.16*Math.sin(a)]; }),"#cfd8e3");
      L([[0,0,0],[.5,0,0]],"#6b7684",3); { const q=S.P([.55,0,0]); tag(x,q[0],q[1],"avance · TAS →",{dp:d,fs:10.5,c:"#9fe0ff"}); }
      // palas torsionadas (más ángulo en la raíz)
      const items=[]; for(const sg of [0,Math.PI]){ const ra=rot+sg; for(let i=0;i<10;i++){ const r0=.18+i*.1, r1=r0+.1, bl=r=>{ const tw=P.beta+(pm==="f"?0:Math.atan2(P.V||1,(2400*2*Math.PI/60)*Math.max(r,.05)*1)/R-P.phi); return (pm==="f"?88:Math.max(P.beta,Math.min(80,tw)))*R; };
          const sec=(r)=>{ const b=bl(r), c=.11*(1.1-.4*r), ca=Math.cos(ra), sa=Math.sin(ra); const pts=[[-c*Math.sin(b),r,c*Math.cos(b)],[c*Math.sin(b),r,-c*Math.cos(b)]]; return pts.map(p=>[p[0],p[1]*ca-p[2]*sa,p[1]*sa+p[2]*ca]); };
          const A=sec(r0), B=sec(r1), q=[A[0],B[0],B[1],A[1]], pq=q.map(S.P); items.push({z:pq.reduce((s,p)=>s+p[2],0)/4,q:pq,c:i===5?"#ffd24d":"#2f3a46"}); } }
      items.sort((a,b)=>a.z-b.z).forEach(it=>{ x.fillStyle=it.c; x.beginPath(); it.q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.strokeStyle="rgba(200,210,220,.4)"; x.lineWidth=.6*d; x.stroke(); });
      // triángulo de velocidades al 75 % del radio
      const bw=Math.min(W*.36,230*d), bh=bw*.85, bx=W-bw-10*d, by=10*d; x.fillStyle="rgba(8,16,28,.85)"; x.fillRect(bx,by,bw,bh);
      const ox=bx+bw*.15, oy=by+bh*.82, sc=bw*.7/190, om=(pm==="f"?0:2400*2*Math.PI/60*.75);
      const vec=(dx,dy,c,lab)=>{ x.strokeStyle=c; x.fillStyle=c; x.lineWidth=2.4*d; x.beginPath(); x.moveTo(ox,oy); x.lineTo(ox+dx,oy-dy); x.stroke(); if(lab){ x.font=`600 ${10*d}px system-ui,sans-serif`; x.fillText(lab,ox+dx+4*d,oy-dy); } };
      vec(om*sc,0,"#cfd8e3","giro ωr"); vec(0,P.V*sc,"#9fe0ff","TAS"); vec(om*sc,P.V*sc,"#55d0ff","");
      const cb=P.beta*R, Lc=bw*.6; x.strokeStyle="#ffd24d"; x.lineWidth=4*d; x.beginPath(); x.moveTo(ox,oy); x.lineTo(ox+Lc*Math.cos(cb),oy-Lc*Math.sin(cb)); x.stroke();
      x.font=`700 ${10.5*d}px system-ui,sans-serif`; x.fillStyle="#ffd24d"; x.fillText(`β ${f1(P.beta)}° (cuerda)`,ox+Lc*Math.cos(cb)-60*d,oy-Lc*Math.sin(cb)-6*d);
      x.fillStyle="#e9f0f7"; x.fillText(`φ ${f1(P.phi)}° · α ${f1(P.alpha)}°`,bx+8*d,by+16*d);
      tag(x,W/2,18*d,pm==="f"?"BANDERA · feather":pm==="x"?"PASO FIJO":"VELOCIDAD CONSTANTE · gobernador",{dp:d,fs:13,al:"c",c:"#ffd24d",w:800}); }
    return true; }
  const say=()=>{ if(qm) return; if(tab==="a"){ const m=MIX[mix]; u.out.innerHTML=`<b>${mix==="det"||mix==="pre"?m[0]:"Mezcla "+m[0].toLowerCase()}</b>: ${m[2]} ${mix==="det"?"Remedio: <b>enriquecer</b>, reducir potencia y abrir cowl flaps.":mix==="pre"?"Puede llevar a detonación y dañar el pistón; reducir potencia y enriquecer.":""} Magnetos: <b>${mag==="B"?"BOTH":mag}</b>${mag==="B"?" (las dos bujías de cada cilindro)":` → solo salta la bujía ${mag}: caída de ${mag==="L"?100:115} rpm, dentro del límite de ejemplo (150 rpm y 50 de diferencia).`}`; }
    else { const P=prop(); u.out.innerHTML=pm==="f"?`<b>Bandera</b>: pala a ${f1(P.beta)}°, de filo al viento. La hélice se para y el motor muerto frena lo mínimo.`:`TAS <b>${tas} kt</b> → ángulo de avance φ = <b>${f1(P.phi)}°</b> al 75 % del radio. Ángulo de pala β = <b>${f1(P.beta)}°</b> y ángulo de ataque α = β − φ = <b>${f1(P.alpha)}°</b>. ${pm==="c"?(P.beta<=12.01?"En el tope de <b>paso corto (fine)</b>: despegue y ascenso, máximas RPM.":"El gobernador <b>aumenta el paso</b> con la velocidad para mantener las RPM y un α eficaz."):P.alpha>12?"Con paso fijo y poca velocidad el α es enorme: la pala trabaja casi en pérdida (poca tracción en el despegue).":P.alpha<1?"Con paso fijo y mucha velocidad el α se acerca a cero: la hélice apenas tracciona (y las RPM se disparan).":"Paso fijo: solo es eficaz en una velocidad, la de diseño."}`; } };
  const setTab=t=>{ tab=t; press(u,"data-t",t); u.q("[data-pa]").hidden=t!=="a"; u.q("[data-pa2]").hidden=t!=="a"; u.q("[data-pb]").hidden=t!=="b"; S.go(t==="a"?-30:-40,t==="a"?14:12); say(); };
  u.qa("[data-t]").forEach(b=>b.addEventListener("click",()=>{ if(qm){ qm=false; press(u,"data-m","x"); Q.stop(); } setTab(b.dataset.t); }));
  u.qa("[data-x]").forEach(b=>b.addEventListener("click",()=>{ mix=b.dataset.x; press(u,"data-x",mix); say(); }));
  u.qa("[data-g]").forEach(b=>b.addEventListener("click",()=>{ mag=b.dataset.g; press(u,"data-g",mag); say(); }));
  u.qa("[data-p]").forEach(b=>b.addEventListener("click",()=>{ pm=b.dataset.p; press(u,"data-p",pm); say(); }));
  for(const [kk,suf] of [["rpm"," rpm"],["tas"," kt"]]){ const I=u.q(`[data-k="${kk}"]`), O=u.q(`[data-o="${kk}"]`); O.textContent=I.value+suf; I.addEventListener("input",()=>{ if(kk==="rpm") rpm=+I.value; else tas=+I.value; O.textContent=I.value+suf; say(); }); }
  const Q=quiz(u,QZ,c=>{ setTab(c.t); const s0=c.s; if(s0.mag){ mag=s0.mag; press(u,"data-g",mag); } if(s0.mix){ mix=s0.mix; press(u,"data-x",mix); } if(s0.tas!=null){ tas=s0.tas; u.q('[data-k="tas"]').value=tas; u.q('[data-o="tas"]').textContent=tas+" kt"; } if(s0.pm){ pm=s0.pm; press(u,"data-p",pm); } });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  setTab("a");
}};
})();

/* =====================================================================
   12 · ESTELA TURBULENTA EN 3D (070): los dos torbellinos bajan, se separan junto al suelo y derivan con el viento cruzado
   Metros reales. Pista de 3.000 m y 45 m de ancho; se aproxima hacia +x; el viento cruzado positivo sopla de izquierda a derecha (z+).
   ===================================================================== */
V.wake3d=(()=>{
const CAT={H:{n:"Heavy (pesado)",b:62,w0:2.4,life:150},M:{n:"Medium (medio)",b:34,w0:1.6,life:100}};
const QZ=[
 {q:"¿Cuándo genera un avión la estela <b>más fuerte</b>?",o:["Pesado, limpio (sin flaps) y lento","Ligero, con flaps y rápido","Con viento fuerte"],a:0,e:"La intensidad crece con el peso y el C<sub>L</sub>: <b>heavy, clean, slow</b>. Por eso el despegue y la aproximación (lentos) son los momentos críticos.",s:{m:"l",cw:0}},
 {q:"Aterrizas detrás de un <b>heavy</b>. ¿Qué trayectoria evita su estela?",o:["Por encima de su senda y tomando más allá de su punto de toma","Por debajo de su senda y tomando antes","Igual que la suya"],a:0,e:"Los torbellinos bajan desde su trayectoria: quédate <b>por encima</b> y toma <b>más allá</b> de donde tomó él, porque al tocar deja de generarlos.",s:{m:"l",cw:0}},
 {q:"Despegas detrás de un <b>heavy</b> que acaba de despegar. ¿Qué haces?",o:["Rotar antes de su punto de rotación y subir por encima de su trayectoria","Rotar después de su punto de rotación","Despegar enseguida y quedarte bajo"],a:0,e:"Sus torbellinos empiezan donde rotó: <b>despega antes</b> de ese punto y sube <b>por encima</b> de su trayectoria (o espera la separación de tiempo).",s:{m:"t",cw:0}},
 {q:"¿Qué viento cruzado es el <b>más peligroso</b> en la pista?",o:["Uno flojo, de unos 3–5 kt","Uno fuerte, de más de 15 kt","La calma total"],a:0,e:"Junto al suelo cada torbellino se aparta del eje a unos 2–3 kt. Un cruzado flojo de 3–5 kt frena el de <b>barlovento</b> y lo deja <b>quieto sobre la pista</b>; uno fuerte los barre a los dos.",s:{m:"l",cw:3}},
 {q:"¿Cómo se mueven los torbellinos después de formarse?",o:["Bajan unos 300–500 ft/min y se estabilizan 500–900 ft por debajo","Suben por encima del avión","Se quedan a la misma altura"],a:0,e:"Bajan a unos <b>300–500 ft/min</b> hasta unos <b>500–900 ft</b> por debajo de la trayectoria; cerca del suelo se separan lateralmente y se disipan en uno a tres minutos.",s:{m:"l",cw:0}}];
const MESH=(()=>{ const f=[], L=60, w=3.2; const q=[[0,w,0],[0,0,w],[0,-w,0],[0,0,-w]];
  for(let i=0;i<4;i++){ const a=q[i], b=q[(i+1)%4]; f.push([[L*.5,0,0],vadd(a,[L*.32,0,0]),vadd(b,[L*.32,0,0])]); f.push([vadd(a,[L*.32,0,0]),vadd(a,[-L*.35,0,0]),vadd(b,[-L*.35,0,0]),vadd(b,[L*.32,0,0])]); f.push([vadd(a,[-L*.35,0,0]),[-L*.5,1,0],vadd(b,[-L*.35,0,0])]); }
  for(const s of [1,-1]){ f.push([[6,-1,0],[-8,-1,31*s],[-13,-1,31*s],[-9,-1,0]]); f.push([[-22,1,0],[-27,1,10*s],[-29,1,10*s],[-28,1,0]]); } f.push([[-21,2,0],[-28,13,0],[-30,13,0],[-28,2,0]]); return f; })();
return {t:"3D · Estela turbulenta: torbellinos de punta de plano al aterrizar y al despegar",
cap:"Modelo simplificado con tiempo acelerado; altura y distancias laterales exageradas ×4 para que se vean. Los torbellinos bajan unos 300–500 ft/min, frenan junto al suelo (efecto suelo) y allí se separan a unos 2–3 kt cada uno; el viento cruzado los arrastra a los dos. Separación entre torbellinos ≈ 3/4 de la envergadura. Los mínimos de separación por estela los fija el ATC (OACI Doc 4444).",
init(el){
  const ctl=row("Maniobra",bt("data-mv","l","Aterrizaje detrás",1)+bt("data-mv","t","Despegue detrás")+bt("data-c","H","Heavy",1)+bt("data-c","M","Medium")+bt("data-m","quiz","Ponme a prueba"))
   +row("",sl("cw","Viento cruzado (− desde la derecha · + desde la izquierda)",-10,10,3,1)+`<button type="button" data-rs>⟲ Repetir el paso</button>`)
   +row("Vista",bt("data-v","34","3/4",1)+bt("data-v","be","Desde atrás, en el eje")+bt("data-v","si","Lateral")+bt("data-v","to","Planta"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Escena 3D con un avión pesado y sus torbellinos de estela sobre la pista",ctl,this.cap);
  let mv="l", cat="H", cw=3, T=0, view="34", qm=false;
  const V0=70, GS=3*R, TD=350, ROT=1700, CL=7*R, X0=-1600, EV=4, EZ=4;
  const path=x=>mv==="l"?Math.max(0,(TD-x)*Math.tan(GS)):Math.max(0,(x-ROT)*Math.tan(CL));
  const S=orbit(u.c,{yaw:-58,pit:22,ar:.6,hmin:300,hmax:480,pmin:2,pmax:89,draw}); S.anim=true;
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp, C=CAT[cat];
    T+=dt*6; const xa=mv==="l"?X0+V0*T:(T<25?.5*(V0/25)*T*T:.5*V0*25+V0*(T-25)), Tend=mv==="l"?(TD-X0)/V0+C.life:25+(3000-ROT)/V0+C.life; if(T>Tend) T=0;
    const span=3600, tgt=view==="be"?[mv==="l"?-200:ROT+300,160,0]:[mv==="l"?200:ROT+300,200,0], k=Math.min(W,H*1.6)/span*(view==="be"?1.9:1.15);
    S.cam(k,W*.5,H*.6,tgt,span*6); const P0=S.P, P=p=>P0([p[0],p[1]*EV,p[2]*EZ]);
    x.setTransform(1,0,0,1,0,0); const sk=x.createLinearGradient(0,0,0,H); sk.addColorStop(0,"#5d8fc4"); sk.addColorStop(1,"#d7e3ea"); x.fillStyle=sk; x.fillRect(0,0,W,H);
    const fillP=(pts,c,a)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=c; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.globalAlpha=1; };
    const ln=(pts,c,w,dash,a)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.strokeStyle=c; x.lineWidth=(w||1)*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
    const lb=(p,tt,c)=>{ const q=P(p); tag(x,q[0],q[1],tt,{dp:d,fs:11,al:"c",c:c||"#fff"}); };
    fillP([[-1800,0,-320],[3200,0,-320],[3200,0,320],[-1800,0,320]],"#7d9a5b"); x.globalAlpha=.25; for(let gx=-1800;gx<=3200;gx+=500) ln([[gx,0,-320],[gx,0,320]],"#4d6b35",1); x.globalAlpha=1;
    fillP([[0,0,-22.5],[3000,0,-22.5],[3000,0,22.5],[0,0,22.5]],"#3c4046"); ln([[30,.2,0],[2970,.2,0]],"#f4f4f0",1,[6,6]);
    for(let i=-3;i<=3;i++) ln([[2,0,i*6],[40,0,i*6]],"#f4f4f0",1.5);
    // trayectorias: la del precedente (roja) y la tuya recomendada (verde)
    const pr=[], my=[]; for(let xx=X0;xx<=3000;xx+=50){ pr.push([xx,path(xx),0]); }
    if(mv==="l"){ for(let xx=X0;xx<=TD+500;xx+=50) my.push([xx,Math.max(0,(TD+450-xx)*Math.tan(3.4*R)),0]); } else { for(let xx=0;xx<=3000;xx+=50) my.push([xx,Math.max(0,(xx-1100)*Math.tan(9*R)),0]); }
    ln(pr,"#ff6b6b",2,[8,5]); ln(my,"#6ee7a0",3);
    if(mv==="l"){ ln([[TD,0,-30],[TD,0,30]],"#ff6b6b",3); lb([TD,0,-45],"su toma","#ffb0b0"); ln([[TD+450,0,-30],[TD+450,0,30]],"#6ee7a0",3); lb([TD+450,0,45],"tu toma: más allá","#b6f5cf"); lb([-1100,(TD+1550)*Math.tan(3.4*R)+25,0],"tú: por encima de su senda","#b6f5cf"); }
    else { ln([[ROT,0,-30],[ROT,0,30]],"#ff6b6b",3); lb([ROT,0,-45],"su rotación","#ffb0b0"); ln([[1100,0,-30],[1100,0,30]],"#6ee7a0",3); lb([1100,0,45],"tú: rota antes","#b6f5cf"); lb([2600,(2600-1100)*Math.tan(9*R)+25,0],"tú: por encima de su trayectoria","#b6f5cf"); }
    // torbellinos: nacen en su trayectoria cuando vuela, bajan, frenan en el suelo, se separan y derivan
    const cwm=cw*.5144, out=1.3, items=[];
    const gx0=mv==="l"?X0:ROT, gx1=Math.min(xa,mv==="l"?TD:3000);
    for(let gx=gx0;gx<=gx1;gx+=90){ const tg=mv==="l"?(gx-X0)/V0:25+(gx-ROT)/V0, age=T-tg; if(age<0||age>C.life) continue; const y0=path(gx), sink=C.w0, hmin=C.b*.5;
      const tfall=Math.max(0,(y0-hmin)/sink), yv=Math.max(hmin,y0-sink*Math.min(age,Math.min(tfall,130/sink*1.0)))-0, ground=yv<=hmin+1, tg2=Math.max(0,age-tfall);
      const st=1-age/C.life;
      for(const sd of [-1,1]){ const z=sd*C.b*.39+cwm*age+(ground?sd*out*tg2:0), cx=gx, cy=Math.max(hmin*.6,yv), r=C.b*.12, rot=sd*(t*6+gx*.03);
        for(let j=0;j<8;j++){ const a=rot+j/8*2*Math.PI; const p=[cx+j*6,cy+r*Math.sin(a)/EV*2.2,z+r*Math.cos(a)/EZ*2.2], q=P(p); items.push({z:q[2],f:()=>{ x.fillStyle=`rgba(200,110,255,${.85*st})`; x.beginPath(); x.arc(q[0],q[1],Math.max(1.4,2.2*d),0,7); x.fill(); }}); } } }
    items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
    // el avión precedente
    if(mv==="l"?xa<TD+600:true){ const ax=Math.min(xa,mv==="l"?TD+600:3500), ay=path(ax), pit=mv==="l"?-3*R:(ax>ROT?CL:0), c=Math.cos(pit), sn=Math.sin(pit);
      const K=2.6, fs=MESH.map(f=>{ const w=f.map(p=>[ax+(p[0]*c-p[1]*sn)*K,(ay+8)*EV+(p[0]*sn+p[1]*c)*K,p[2]*K]), q=w.map(P0); return {q,z:q.reduce((s,p)=>s+p[2],0)/q.length}; }).sort((a,b)=>a.z-b.z);
      for(const f of fs){ x.fillStyle="#e3e8ef"; x.strokeStyle="rgba(40,50,60,.35)"; x.lineWidth=.6*d; x.beginPath(); f.q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.stroke(); }
      lb([ax,ay+8+60/EV*2.6,0],C.n,"#ffffff"); }
    tag(x,10*d,18*d,`t = ${Math.round(Math.max(0,T-(mv==="l"?(TD-X0)/V0:25)))} s tras ${mv==="l"?"su toma":"su despegue"} · viento cruzado ${Math.abs(cw)} kt`,{dp:d,fs:11.5,c:"#ffd24d"});
    return true; }
  const say=()=>{ if(qm) return; const cwk=Math.abs(cw), upw=Math.abs(2.5-cwk);
    u.out.innerHTML=`${mv==="l"?"<b>Aterrizaje detrás de un "+CAT[cat].n.split(" ")[0]+"</b>: quédate <b>por encima</b> de su senda (verde) y toma <b>más allá</b> de su punto de toma, donde deja de generar torbellinos.":"<b>Despegue detrás de un "+CAT[cat].n.split(" ")[0]+"</b>: <b>rota antes</b> de su punto de rotación y sube <b>por encima</b> de su trayectoria; si no puedes, espera la separación."} `+
      (cwk===0?"Sin viento cruzado los dos torbellinos se separan del eje a unos 2–3 kt y salen de la pista.":cwk<=5?`<b class="bad">Trampa clásica</b>: con ${cwk} kt de cruzado el torbellino de <b>barlovento</b> casi no se mueve (deriva neta ≈ ${f1(upw)} kt) y se queda <b>sobre la pista</b>.`:`Con ${cwk} kt de cruzado el viento barre los dos torbellinos fuera de la pista, hacia sotavento.`); };
  const VW={"34":[-58,22],be:[-90,6],si:[0,4],to:[-90,89]};
  u.qa("[data-v]").forEach(b=>b.addEventListener("click",()=>{ view=b.dataset.v; const v=VW[view]; S.go(v[0],v[1]); press(u,"data-v",view); }));
  u.qa("[data-mv]").forEach(b=>b.addEventListener("click",()=>{ mv=b.dataset.mv; T=0; press(u,"data-mv",mv); say(); }));
  u.qa("[data-c]").forEach(b=>b.addEventListener("click",()=>{ cat=b.dataset.c; press(u,"data-c",cat); say(); }));
  const I=u.q('[data-k="cw"]'), O=u.q('[data-o="cw"]'); const setCw=v=>{ cw=+v; I.value=cw; O.textContent=(cw>0?"+":"")+cw+" kt"; say(); }; I.addEventListener("input",()=>setCw(I.value));
  u.q("[data-rs]").addEventListener("click",()=>{ T=0; });
  const Q=quiz(u,QZ,c=>{ mv=c.s.m; press(u,"data-mv",mv); setCw(c.s.cw); T=0; });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  setCw(3);
}};
})();

/* =====================================================================
   13 · ESPACIOS AÉREOS OACI A–G (010): corte vertical, servicios y mínimos VMC (SERA.5001, apéndice 4 de SERA)
   ===================================================================== */
V.airsp=(()=>{
const K="ABCDEFG", COL={A:"#7a2e2e",B:"#7a4a1e",C:"#2e4f7a",D:"#2e6a7a",E:"#3f6a3a",F:"#5e5a2a",G:"#4a4a4a"};
const SP="250 kt IAS por debajo de 10 000 ft AMSL";
const CL={
 A:{vfr:0,clr:"Sí (solo IFR)",rad:"Sí",sep:"Todos separados de todos: solo vuelan IFR",svc:"VFR no permitido",spd:"No aplicable"},
 B:{vfr:1,clr:"Sí, también VFR",rad:"Sí, también VFR",sep:"Todos separados de todos (IFR y VFR)",svc:"Control: separación de todo el tráfico",spd:"No aplicable"},
 C:{vfr:1,clr:"Sí, también VFR",rad:"Sí, también VFR",sep:"IFR separado de IFR y de VFR · VFR separado de IFR",svc:"Separación del IFR e información de tráfico sobre otros VFR (asesoramiento para evitarlos si lo pides)",spd:"VFR: "+SP+" · IFR: no aplicable"},
 D:{vfr:1,clr:"Sí, también VFR",rad:"Sí, también VFR",sep:"Solo IFR de IFR",svc:"Información de tráfico sobre IFR y VFR (asesoramiento para evitarlos si lo pides)",spd:"IFR y VFR: "+SP},
 E:{vfr:1,clr:"IFR sí · VFR no",rad:"IFR sí · VFR no",sep:"Solo IFR de IFR",svc:"Información de tráfico en la medida de lo posible",spd:"IFR y VFR: "+SP},
 F:{vfr:1,clr:"No",rad:"IFR que participa sí · VFR no",sep:"IFR que participa en el asesoramiento, separado en la medida de lo posible",svc:"Información de vuelo si la pides",spd:"IFR y VFR: "+SP},
 G:{vfr:1,clr:"No",rad:"IFR sí · VFR no",sep:"Ninguna",svc:"Información de vuelo si la pides",spd:"IFR y VFR: "+SP}};
const vmc=(c,alt,ter)=>{ const lim=Math.max(3000,ter+1000);
  if(alt>=10000) return {b:"a 10 000 ft AMSL o más",vis:"8 km",cld:"1 500 m en horizontal y 1 000 ft (300 m) en vertical",free:false};
  if(alt>lim||!"FG".includes(c)) return {b:alt>lim?"por debajo de 10 000 ft AMSL":"tramo bajo, pero en clase "+c+" no hay reducción",vis:"5 km",cld:"1 500 m en horizontal y 1 000 ft (300 m) en vertical",free:false};
  return {b:"tramo bajo de F y G: 3 000 ft AMSL o 1 000 ft AGL, lo más alto",vis:"5 km (1 500 m a 140 kt IAS o menos, si lo permite la autoridad)",cld:"libre de nubes y con la superficie a la vista",free:true}; };
// escala vertical por tramos: el tramo bajo se ve más grande
const H=300, Y=a=>{ const f=a<=5000?a/5000*.42:.42+(a-5000)/14500*.5; return H-14-f*(H-30); };
const QZ=[
 {q:"Clase <b>G</b>, 2 000 ft AMSL, terreno a 500 ft, 100 kt. ¿Mínimos VMC?",o:["1 500 m de visibilidad, libre de nubes y con la superficie a la vista","5 km, 1 500 m y 1 000 ft de las nubes","8 km, 1 500 m y 1 000 ft de las nubes"],a:0,e:"A 2 000 ft AMSL estás en el tramo bajo (3 000 ft AMSL o 1 000 ft AGL, lo más alto): en F y G basta <b>libre de nubes y superficie a la vista</b>, con 5 km… o 1 500 m si vas a 140 kt o menos y lo permite la autoridad.",s:{c:"G",alt:2000,ter:500}},
 {q:"Clase <b>G</b>, 3 500 ft AMSL sobre terreno a 3 000 ft. ¿Mínimos VMC?",o:["5 km · libre de nubes y con la superficie a la vista","5 km · 1 500 m y 1 000 ft de las nubes","8 km · 1 500 m y 1 000 ft de las nubes"],a:0,e:"El límite es <b>3 000 ft AMSL o 1 000 ft AGL, lo más alto</b>: aquí 3 000 + 1 000 = 4 000 ft. A 3 500 ft sigues en el tramo bajo.",s:{c:"G",alt:3500,ter:3000}},
 {q:"Clase <b>E</b>, FL 120. ¿Mínimos VMC?",o:["8 km · 1 500 m y 1 000 ft de las nubes","5 km · 1 500 m y 1 000 ft de las nubes","5 km · libre de nubes"],a:0,e:"A 10 000 ft AMSL o más: <b>8 km</b> de visibilidad y 1 500 m / 1 000 ft de las nubes, en cualquier clase.",s:{c:"E",alt:12000,ter:0}},
 {q:"Clase <b>D</b>, 2 500 ft AMSL. ¿Mínimos VMC?",o:["5 km · 1 500 m y 1 000 ft de las nubes","Libre de nubes y superficie a la vista","8 km · 1 500 m y 1 000 ft"],a:0,e:"«Libre de nubes» solo vale en <b>F y G</b>. En D, aunque vayas bajo, 5 km y 1 500 m / 1 000 ft.",s:{c:"D",alt:2500,ter:0}},
 {q:"Vuelas VFR en clase <b>E</b>. ¿Necesitas autorización ATC y radio?",o:["No: ni autorización ni radio obligatoria","Sí, las dos","Solo radio"],a:0,e:"En E el VFR no necesita autorización ni radio (salvo que sea una RMZ o TMZ). El IFR sí.",s:{c:"E",alt:5000,ter:0}},
 {q:"¿En qué clase el VFR recibe <b>separación</b> de otros VFR?",o:["Solo en B","En B y C","En B, C y D"],a:0,e:"Solo en <b>B</b> se separa a todos de todos. En C el VFR se separa del IFR, pero de otro VFR solo recibe información de tráfico.",s:{c:"B",alt:6000,ter:0}},
 {q:"En clase <b>C</b>, ¿de quién se separa a un VFR?",o:["De los IFR; de otros VFR solo información de tráfico","De todos","De nadie: solo información"],a:0,e:"Clase C: IFR separado de IFR y VFR; VFR separado de IFR y con <b>información</b> sobre otros VFR.",s:{c:"C",alt:6000,ter:0}},
 {q:"¿En qué clase <b>no</b> se puede volar VFR?",o:["A","B","F"],a:0,e:"Clase <b>A</b>: solo IFR.",s:{c:"A",alt:15000,ter:0}},
 {q:"Clase <b>D</b>, 8 000 ft AMSL. ¿Límite de velocidad?",o:["250 kt IAS","No hay límite en espacio controlado","200 kt IAS"],a:0,e:"Por debajo de 10 000 ft AMSL: <b>250 kt IAS</b> en C (solo VFR), D, E, F y G. En A y B no se aplica.",s:{c:"D",alt:8000,ter:0}},
 {q:"En un CTR, ¿cuándo no puedes despegar ni entrar VFR sin autorización especial?",o:["Con techo por debajo de 1 500 ft o visibilidad en tierra por debajo de 5 km","Con techo por debajo de 1 000 ft o visibilidad de menos de 8 km","Con cualquier nube por debajo de 3 000 ft"],a:0,e:"SERA.5005: en un CTR, con <b>techo &lt; 1 500 ft</b> o <b>visibilidad en tierra &lt; 5 km</b>, solo con autorización ATC (VFR especial).",s:{c:"D",alt:1500,ter:0}}];
return {t:"Espacios aéreos A–G: servicios y mínimos VMC según la altitud",
cap:"Mínimos VMC de SERA.5001 y servicios de su apéndice 4. AMSL = sobre el nivel del mar; AGL = sobre el terreno. El límite del tramo bajo es 3 000 ft AMSL o 1 000 ft AGL, lo que sea más alto. Por encima de FL 195 no se vuela VFR salvo autorización. Escala vertical deformada para que se vea el tramo bajo.",
init(el){
  const svg=`<svg viewBox="0 0 420 ${H}" role="img" aria-label="Corte vertical del espacio aéreo con la altitud del avión y la distancia a las nubes"><rect data-bg width="420" height="${H}" fill="${COL.D}"/>
   <rect width="420" height="${H}" fill="url(#asg)"/><defs><linearGradient id="asg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
   <g font-size="12.5" fill="#e9f0f7">${[[19500,"FL 195"],[10000,"10 000 ft AMSL"],[3000,"3 000 ft AMSL"]].map(([a,t])=>`<line x1="0" x2="420" y1="${Y(a)}" y2="${Y(a)}" stroke="#fff" stroke-opacity=".55" stroke-dasharray="${a===10000?"":"6 4"}"/><text x="6" y="${Y(a)-4}">${t}</text>`).join("")}
   <path data-ter fill="#6b5a3d" stroke="#3b2f1d"/><line data-agl x1="0" x2="420" stroke="#ffc94d" stroke-dasharray="3 4"/><text data-aglt x="6" font-size="12.5" fill="#ffc94d">1 000 ft AGL</text>
   <text data-cls x="410" y="34" text-anchor="end" font-size="30" font-weight="800" fill="#fff" opacity=".9">D</text>
   <g data-cloud><ellipse cx="0" cy="0" rx="38" ry="15" fill="#f1f4f8"/><ellipse cx="-20" cy="5" rx="24" ry="11" fill="#e3e8ef"/><ellipse cx="22" cy="5" rx="24" ry="11" fill="#e3e8ef"/></g>
   <g data-gap stroke="#ffc94d" stroke-width="1.6" fill="#ffc94d" font-size="12.5" font-weight="700"><line data-gh/><line data-gv/><text data-ght/><text data-gvt/></g>
   <g data-ac><path d="M-16 0 L10 -2 L16 0 L10 2 Z M-4 -1 L2 -12 L6 -12 L4 -1 Z M-4 1 L2 12 L6 12 L4 1 Z M-14 -1 L-12 -6 L-9 -6 L-10 -1 Z" fill="#ffc94d" stroke="#12202f" stroke-width=".8"/></g>
   <text data-alt x="6" font-size="14" font-weight="800" fill="#ffc94d"></text></g></svg>`;
  const ctl=row("Clase",[...K].map(c=>bt("data-c",c,c,c==="D")).join(""))+`<div class="sl">${sl("a","Altitud del avión (ft AMSL)",500,19500,2500,250)}${sl("t","Terreno (ft AMSL)",0,5000,0,250)}</div>`+row("",bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shellS(el,this.t,svg,ctl,this.cap); let c="D", qm=false;
  const ai=u.q('[data-k="a"]'), ti=u.q('[data-k="t"]');
  const draw=()=>{ const alt=+ai.value, ter=+ti.value; if(alt<ter+200){ ai.value=ter+250; return draw(); }
    u.q('[data-o="a"]').textContent=f0(alt)+" ft"; u.q('[data-o="t"]').textContent=f0(ter)+" ft";
    u.q("[data-bg]").setAttribute("fill",COL[c]); u.q("[data-cls]").textContent=c;
    const yt=Y(ter); u.q("[data-ter]").setAttribute("d",`M0 ${H} L0 ${yt+6} Q60 ${yt-4} 120 ${yt} T240 ${yt} T420 ${yt+3} L420 ${H} Z`);
    const ya=Y(ter+1000); u.q("[data-agl]").setAttribute("y1",ya); u.q("[data-agl]").setAttribute("y2",ya); u.q("[data-aglt]").setAttribute("y",ya-4); u.q("[data-aglt]").setAttribute("x",ter+1000>3000?6:250);
    const yac=Y(alt), m=vmc(c,alt,ter); u.q("[data-ac]").setAttribute("transform",`translate(150 ${yac})`); u.q("[data-alt]").setAttribute("y",yac-16); u.q("[data-alt]").setAttribute("x",108); u.q("[data-alt]").textContent=f0(alt)+" ft";
    // nube a la distancia mínima (esquema, sin escala horizontal)
    const cx=m.free?250:300, cy=m.free?yac-30:Math.max(28,yac-48); u.q("[data-cloud]").setAttribute("transform",`translate(${cx} ${cy})`);
    const g=u.q("[data-gap]"); g.style.display=m.free?"none":"";
    if(!m.free){ const L=(s,a)=>{ const e=u.q(s); for(const k in a) e.setAttribute(k,a[k]); }; L("[data-gh]",{x1:170,x2:cx-40,y1:yac,y2:yac}); L("[data-ght]",{x:178,y:yac+14}); u.q("[data-ght]").textContent="1 500 m";
      L("[data-gv]",{x1:cx,x2:cx,y1:cy+14,y2:yac}); L("[data-gvt]",{x:cx+6,y:(cy+14+yac)/2+4}); u.q("[data-gvt]").textContent="1 000 ft"; }
    if(qm) return;
    const k=CL[c];
    u.out.innerHTML=`<b>Clase ${c}</b>${k.vfr?"":" · <span class=\"bad\">VFR no permitido</span>"}<br>Autorización ATC: <b>${k.clr}</b> · Radio: <b>${k.rad}</b><br>Separación: ${k.sep}<br>Servicio al VFR: ${k.svc}<br>Velocidad: ${k.spd}<br><span class="ok">Mínimos VMC</span> · ${m.b}: visibilidad <b>${m.vis}</b> · nubes: <b>${m.cld}</b>${!k.vfr?" <i>(solo orientativo)</i>":""}${alt>19500?"":""}`; };
  u.qa("[data-c]").forEach(b=>b.addEventListener("click",()=>{ c=b.dataset.c; press(u,"data-c",c); draw(); }));
  [ai,ti].forEach(i=>i.addEventListener("input",draw));
  const Q=quiz(u,QZ,q=>{ c=q.s.c; press(u,"data-c",c); ti.value=q.s.ter; ai.value=q.s.alt; draw(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); draw(); } });
  draw();
}};
})();

/* =====================================================================
   14 · METAR Y TAF: DESCIFRADOR GRUPO A GRUPO, EJEMPLOS Y PARTES REALES (050)
   ===================================================================== */
V.metar=(()=>{
const EX=[
 ["CAVOK","METAR LEMD 251030Z 02008KT 340V060 CAVOK 12/M01 Q1027 NOSIG="],
 ["Chubascos y CB","METAR LEBL 251000Z 17012G25KT 9000 -SHRA FEW020CB SCT030 BKN080 16/11 Q1009 TEMPO 4000 TSRA="],
 ["Niebla engelante","METAR LEVS 250630Z 00000KT 0300 R13/0450N FZFG VV001 M02/M02 Q1031 BECMG 2000 BR="],
 ["Tormenta con granizo","METAR LEZG 251500Z 31025G38KT 6000 +TSRAGR BKN015CB OVC040 18/14 Q1004 RETS NOSIG="],
 ["SPECI","SPECI LECU 251145Z 25015G27KT 3000 RA BKN008 OVC015 10/09 Q1001="],
 ["TAF con TEMPO y PROB","TAF LEMD 250500Z 2506/2612 21010KT 9999 SCT040 BECMG 2512/2514 24018G30KT TEMPO 2515/2520 4000 SHRA BKN030CB PROB30 TEMPO 2602/2606 0800 FG="],
 ["TAF con TX/TN","TAF LEBB 251100Z 2512/2618 33012KT 6000 BKN012 TX18/2514Z TN09/2606Z BECMG 2516/2518 9999 NSW SCT025="]];
const WX={MI:"baja (shallow)",BC:"en bancos",PR:"parcial",DR:"levantado a poca altura",BL:"levantado (ventisca)",SH:"chubascos de",TS:"tormenta",FZ:"engelante (gotas subfundidas)",
 DZ:"llovizna",RA:"lluvia",SN:"nieve",SG:"cinarra",PL:"hielo granulado",GR:"granizo (5 mm o más)",GS:"granizo pequeño o nieve granulada",UP:"precipitación desconocida",IC:"cristales de hielo",
 BR:"neblina (1 000–5 000 m)",FG:"niebla (menos de 1 000 m)",FU:"humo",VA:"ceniza volcánica",DU:"polvo",SA:"arena",HZ:"calima",PO:"remolinos de polvo",SQ:"turbonada",FC:"nube de embudo (tornado)",SS:"tempestad de arena",DS:"tempestad de polvo"};
const COV={FEW:"pocas (1–2 octas)",SCT:"dispersas (3–4 octas)",BKN:"muy nubosas (5–7 octas)",OVC:"cubierto (8 octas)"};
const day=(d,h,m)=>`día ${+d} a las ${h}${m!=null?":"+m:":00"} UTC`;
function parse(raw){ const tk=raw.replace(/=+\s*$/,"").trim().split(/\s+/), out=[]; let kind="METAR", pos=0, rmk=false;
  const P=(t,c,m)=>out.push({t,c,m});
  for(const t of tk){ let m;
    if(rmk){ P(t,"x","Observación nacional (RMK): no se usa en el examen."); continue; }
    if(/^(METAR|SPECI|TAF)$/.test(t)){ kind=t; P(t,"id",t==="METAR"?"Informe <b>rutinario</b> de aeródromo (cada 30 o 60 min).":t==="SPECI"?"Informe <b>especial</b>: se emite cuando el tiempo cambia de forma significativa.":"<b>Pronóstico</b> de aeródromo (TAF)."); pos=1; continue; }
    if(pos===1&&/^[A-Z]{4}$/.test(t)&&!/^(AUTO|CAVOK|NSIG|NOSIG|TEMPO|BECMG)$/.test(t)){ P(t,"id",`Indicador OACI del aeródromo. <b>LE</b> = España.`); pos=2; continue; }
    if(/^(AMD|COR|AUTO|NIL|CNL)$/.test(t)){ P(t,"id",{AMD:"TAF <b>enmendado</b>.",COR:"Informe <b>corregido</b>.",AUTO:"Informe <b>automático</b>, sin observador.",NIL:"Informe <b>vacío</b> (no hay datos).",CNL:"TAF <b>cancelado</b>."}[t]); continue; }
    if((m=/^(\d{2})(\d{2})(\d{2})Z$/.exec(t))){ P(t,"tm",(kind==="TAF"?"Emitido el ":"Observado el ")+day(m[1],m[2],m[3])+"."); continue; }
    if((m=/^(\d{2})(\d{2})\/(\d{2})(\d{2})$/.exec(t))){ P(t,"tm",`Periodo: del ${day(m[1],m[2])} al ${day(m[3],m[4])}.`); continue; }
    if((m=/^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/.exec(t))){ const u=m[4]==="KT"?"kt":"m/s";
      P(t,"wd",t.startsWith("00000")?"Viento en <b>calma</b>.":`Viento ${m[1]==="VRB"?"de dirección <b>variable</b>":`de <b>${m[1]}°</b> (verdadero)`} a <b>${+m[2]} ${u}</b>${m[3]?` con <b>rachas de ${+m[3]} ${u}</b>`:""}.`); continue; }
    if((m=/^(\d{3})V(\d{3})$/.exec(t))){ P(t,"wd",`La dirección <b>varía entre ${m[1]}° y ${m[2]}°</b>.`); continue; }
    if(t==="CAVOK"){ P(t,"vs","<b>CAVOK</b>: visibilidad de 10 km o más, ninguna nube por debajo de 5 000 ft (o de la altitud mínima de sector, la mayor), <b>ningún CB ni TCU</b> y ningún fenómeno significativo."); continue; }
    if((m=/^(\d{4})(NDV)?$/.exec(t))){ const v=+m[1]; P(t,"vs",v===9999?"Visibilidad de <b>10 km o más</b>.":v===0?"Visibilidad de <b>menos de 50 m</b>.":`Visibilidad de <b>${f0(v)} m</b>.`); continue; }
    if((m=/^(\d{4})(N|NE|E|SE|S|SW|W|NW)$/.exec(t))){ P(t,"vs",`Visibilidad mínima de <b>${f0(+m[1])} m</b> hacia el ${m[2]}.`); continue; }
    if((m=/^R(\d{2}[LCR]?)\/([PM])?(\d{4})(?:V([PM])?(\d{4}))?(FT)?([UDN])?$/.exec(t))){ const pre=x=>x==="P"?"más de ":x==="M"?"menos de ":"";
      P(t,"rv",`<b>RVR</b> (alcance visual en pista) de la pista ${m[1]}: <b>${pre(m[2])}${f0(+m[3])}${m[6]?" ft":" m"}</b>${m[5]?` variando hasta ${pre(m[4])}${f0(+m[5])} m`:""}${m[7]?` · tendencia: <b>${{U:"aumentando",D:"disminuyendo",N:"sin cambios"}[m[7]]}</b>`:""}.`); continue; }
    if((m=/^(RE)?(\+|-|VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?((?:DZ|RA|SN|SG|PL|GR|GS|UP|IC|BR|FG|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS)*)$/.exec(t))&&(m[3]||m[4])){
      const ph=(m[4].match(/../g)||[]).map(x=>WX[x]), it=m[2]==="+"?"fuerte":m[2]==="-"?"débil":"", vc=m[2]==="VC";
      let s=m[3]==="TS"?"tormenta"+(ph.length?" con "+ph.join(" y "):""):m[3]==="SH"?(ph.length?"chubascos de "+ph.join(" y "):"chubascos"):m[3]?ph.join(" y ")+" "+WX[m[3]]:ph.join(" y ");
      P(t,"wx",`${m[1]?"<b>Tiempo reciente</b> (en la última hora, ya no ahora): ":"Tiempo presente: "}<b>${s}${it?" "+it:""}</b>${vc?" <b>en las proximidades</b> (8–16 km)":""}.`); continue; }
    if(t==="NSW"){ P(t,"wx","<b>NSW</b>: se acaba el tiempo significativo."); continue; }
    if((m=/^(FEW|SCT|BKN|OVC)(\d{3}|\/\/\/)(CB|TCU|\/\/\/)?$/.exec(t))){ P(t,"cl",`Nubes <b>${COV[m[1]]}</b> con base a <b>${m[2]==="///"?"?":f0(+m[2]*100)} ft</b> sobre el aeródromo${m[3]==="CB"?" · <b>cumulonimbos</b>":m[3]==="TCU"?" · <b>cúmulos en torre</b>":""}.${/BKN|OVC/.test(m[1])?" Cuenta como <b>techo</b>.":""}`); continue; }
    if((m=/^VV(\d{3}|\/\/\/)$/.exec(t))){ P(t,"cl",`Cielo oculto · <b>visibilidad vertical de ${m[1]==="///"?"?":f0(+m[1]*100)} ft</b> (cuenta como techo).`); continue; }
    if(/^(NSC|NCD|SKC|CLR)$/.test(t)){ P(t,"cl",{NSC:"<b>NSC</b>: sin nubes significativas (ninguna por debajo de 5 000 ft o de la MSA y sin CB ni TCU).",NCD:"<b>NCD</b>: la estación automática no detecta nubes.",SKC:"<b>SKC</b>: cielo despejado.",CLR:"<b>CLR</b>: sin nubes por debajo de 12 000 ft (estación automática)."}[t]); continue; }
    if((m=/^(M?\d{2})\/(M?\d{2})$/.exec(t))){ const T=x=>(x[0]==="M"?-1:1)*+x.replace("M",""); P(t,"tp",`Temperatura <b>${T(m[1])} °C</b> y punto de rocío <b>${T(m[2])} °C</b>${T(m[1])-T(m[2])<=2?" · muy juntos: riesgo de niebla o nubes bajas":""}.`); continue; }
    if((m=/^Q(\d{4})$/.exec(t))){ P(t,"pr",`<b>QNH ${+m[1]} hPa</b>.`); continue; }
    if((m=/^A(\d{4})$/.exec(t))){ P(t,"pr",`QNH <b>${m[1].slice(0,2)},${m[1].slice(2)} inHg</b>.`); continue; }
    if((m=/^T([XN])(M?\d{2})\/(\d{2})(\d{2})Z$/.exec(t))){ P(t,"tp",`Temperatura <b>${m[1]==="X"?"máxima":"mínima"} de ${(m[2][0]==="M"?"-":"")+(+m[2].replace("M",""))} °C</b> prevista el ${day(m[3],m[4])}.`); continue; }
    if(t==="NOSIG"){ P(t,"tr","<b>NOSIG</b>: sin cambios significativos previstos en las <b>próximas 2 horas</b>."); continue; }
    if(t==="BECMG"){ P(t,"tr","<b>BECMG</b>: cambio <b>gradual y duradero</b>; lo que sigue se queda al final del periodo."); continue; }
    if(t==="TEMPO"){ P(t,"tr","<b>TEMPO</b>: cambios <b>temporales</b>; cada uno dura menos de 1 hora y, en total, menos de la mitad del periodo."); continue; }
    if((m=/^PROB(30|40)$/.exec(t))){ P(t,"tr",`<b>Probabilidad del ${m[1]} %</b> de lo que sigue.`); continue; }
    if((m=/^FM(\d{2})(\d{2})(\d{2})$/.exec(t))){ P(t,"tr",`<b>Desde</b> el ${day(m[1],m[2],m[3])}: cambio rápido a lo que sigue.`); continue; }
    if((m=/^(TL|AT)(\d{2})(\d{2})$/.exec(t))){ P(t,"tr",`${m[1]==="TL"?"Hasta":"A"} las ${m[2]}:${m[3]} UTC.`); continue; }
    if(t==="WS"){ P(t,"wx","<b>Cizalladura</b> (windshear) en la pista o la senda."); continue; }
    if(t==="RMK"){ rmk=true; P(t,"x","Empiezan las observaciones nacionales (RMK)."); continue; }
    if(/^R\d{2}[LCR]?\/[\d\/]{6}$|^\d{8}$/.test(t)){ P(t,"rv","Estado de la pista (depósitos, espesor y frenado)."); continue; }
    P(t,"x","Grupo que este descifrador no reconoce.");
  }
  return out; }
const CC={id:"#8fa3b8",tm:"#9fe0ff",wd:"#6ee7a0",vs:"#ffc94d",rv:"#ffb07a",wx:"#ff8a80",cl:"#c9a6ff",tp:"#7dd3fc",pr:"#f9a8d4",tr:"#fde68a",x:"#64748b"};
const QZ=[
 {q:"¿Qué garantiza <b>CAVOK</b>?",o:["10 km o más, sin nubes bajo 5 000 ft (o MSA), sin CB ni TCU y sin fenómenos significativos","Cielo completamente despejado","8 km o más y techo de 1 500 ft o más"],a:0,e:"CAVOK no es cielo despejado: puede haber nubes por encima de 5 000 ft (o de la MSA). Lo que nunca puede haber es CB o TCU.",x:0},
 {q:"¿Qué significa <b>340V060</b>?",o:["La dirección del viento varía entre 340° y 060°","Viento de 340° a 60 kt","Visibilidad variable entre 340 y 600 m"],a:0,e:"El grupo dddVddd da los extremos de la dirección cuando varía 60° o más.",x:0},
 {q:"En LEBL, ¿qué indica <b>FEW020CB</b>?",o:["1–2 octas de cumulonimbos con base a 2 000 ft sobre el aeródromo","Pocas nubes a 20 000 ft","Techo de cumulonimbos a 200 ft"],a:0,e:"Altura en centenares de pies sobre el aeródromo: 020 = 2 000 ft. FEW = 1–2 octas.",x:1},
 {q:"En LEBL, ¿qué significa <b>TEMPO 4000 TSRA</b>?",o:["Ratos de menos de 1 h con 4 000 m de visibilidad, tormenta y lluvia","El tiempo cambia de forma definitiva a 4 000 m con tormenta","Tormenta durante 4 horas"],a:0,e:"TEMPO = fluctuaciones temporales: cada una menos de 1 h y, sumadas, menos de la mitad del periodo.",x:1},
 {q:"En LEVS, ¿cuál es el <b>techo</b>?",o:["100 ft: VV001 (cielo oculto, visibilidad vertical)","No hay techo: no hay nubes cifradas","1 000 ft"],a:0,e:"VV001 = visibilidad vertical de 100 ft. Cuenta como techo.",x:2},
 {q:"En LEVS, ¿qué es <b>R13/0450N</b>?",o:["RVR de la pista 13: 450 m, sin cambios","Pista 13 cerrada durante 450 minutos","Viento de 130° a 45 kt"],a:0,e:"R + pista / valor en metros + tendencia (U aumenta, D disminuye, N sin cambios).",x:2},
 {q:"En LEVS, ¿qué es <b>FZFG</b>?",o:["Niebla engelante: gotas subfundidas, visibilidad bajo 1 000 m y temperatura bajo 0 °C","Llovizna engelante","Neblina helada por encima de 1 000 m"],a:0,e:"FZ + FG. Las gotas siguen líquidas bajo 0 °C y se congelan al tocar el avión.",x:2},
 {q:"En LEZG, ¿qué significa <b>RETS</b>?",o:["Hubo tormenta en la última hora, pero ya no ahora","Tormenta prevista","Tormenta en las proximidades"],a:0,e:"RE = tiempo reciente: ocurrió en la última hora (o desde el último informe) y ya no está.",x:3},
 {q:"SPECI de LECU. ¿Se puede entrar VFR en el CTR sin autorización especial?",o:["No: techo de 800 ft (BKN008) y visibilidad de 3 km, por debajo de 1 500 ft y 5 km","Sí: la visibilidad es de 3 km","Sí: BKN no cuenta como techo"],a:0,e:"SERA.5005: en un CTR hacen falta techo de 1 500 ft y 5 km de visibilidad en tierra; si no, solo VFR especial con autorización.",x:4},
 {q:"TAF de LEMD: ¿qué dice <b>BECMG 2512/2514 24018G30KT</b>?",o:["Entre las 12 y las 14 UTC del día 25 el viento pasa a 240/18 con rachas de 30 y se queda así","El viento sopla así solo entre las 12 y las 14","Rachas de 30 kt a las 25:12"],a:0,e:"BECMG: cambio gradual dentro del periodo indicado; a partir del final, manda lo nuevo.",x:5},
 {q:"TAF de LEMD: ¿qué significa <b>PROB30 TEMPO 2602/2606 0800 FG</b>?",o:["30 % de probabilidad de ratos de niebla con 800 m entre las 02 y las 06 UTC del día 26","Niebla segura de 02 a 06 UTC","Visibilidad de 30 m con niebla"],a:0,e:"PROB30 o PROB40 + TEMPO: probabilidad de fluctuaciones temporales.",x:5},
 {q:"TAF de LEBB: ¿qué es <b>TX18/2514Z</b>?",o:["Máxima de 18 °C el día 25 a las 14 UTC","Visibilidad de 18 km","Viento máximo de 18 kt"],a:0,e:"TX máxima, TN mínima, con el día y la hora en que se esperan.",x:6}];
return {t:"METAR y TAF: toca cada grupo y se ilumina su significado",
cap:"Ejemplos con el formato OACI (Anexo 3) que usa AEMET; los aeródromos y valores son de ejemplo. «En vivo» trae el último METAR y TAF publicados (aviationweather.gov) a través de esta web. Alturas de nubes sobre el aeródromo; vientos en grados verdaderos.",
init(el){
  const fig=`<div class="mtr" style="background:#12202f;padding:12px 14px;min-height:150px"><div data-raw style="font:600 16px/2 ui-monospace,'SF Mono',Menlo,Consolas,monospace;display:flex;flex-wrap:wrap;gap:4px 6px"></div><div data-lg style="display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:8px;font:12px system-ui,sans-serif;color:#8fa3b8"></div></div>`;
  const ctl=row("Ejemplo",EX.map((e,i)=>bt("data-e",i,e[0],!i)).join(""))+row("En vivo",["LEMD","LEBL","LEVS","LECU","LEPA","LEBB"].map(c=>bt("data-live",c,c)).join(""))+row("",bt("data-all","1","Leer todo")+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shellS(el,this.t,fig,ctl,this.cap); let toks=[], qm=false, all=false, sel=-1;
  const LG=[["wd","viento"],["vs","visibilidad"],["rv","RVR"],["wx","tiempo"],["cl","nubes"],["tp","temperatura"],["pr","presión"],["tr","tendencia"],["tm","fecha y hora"]];
  u.q("[data-lg]").innerHTML=LG.map(([k,n])=>`<span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${CC[k]};margin-right:4px"></i>${n}</span>`).join("");
  const say=i=>{ sel=i; u.qa("[data-t]").forEach(b=>{ const on=+b.dataset.t===i; b.style.background=on?CC[toks[+b.dataset.t].c]:"transparent"; b.style.color=on?"#12202f":CC[toks[+b.dataset.t].c]; });
    if(qm) return; if(all){ u.out.innerHTML=toks.map(t=>`<span style="color:${CC[t.c]};font-family:ui-monospace,Menlo,monospace">${esc3(t.t)}</span> · ${t.m}`).join("<br>"); return; }
    u.out.innerHTML=i<0?"Toca o pasa el ratón por cada grupo.":`<span style="font-family:ui-monospace,Menlo,monospace;color:${CC[toks[i].c]}">${esc3(toks[i].t)}</span> · ${toks[i].m}`; };
  const esc3=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  const load=(raws,head)=>{ toks=[]; const parts=raws.map(r=>parse(r)); u.q("[data-raw]").innerHTML=(head?`<div style="flex-basis:100%;font:12px system-ui,sans-serif;color:#8fa3b8">${head}</div>`:"")+parts.map((p,k)=>{ const s=p.map(t=>{ toks.push(t); const i=toks.length-1; return `<button type="button" data-t="${i}" style="font:inherit;background:transparent;color:${CC[t.c]};border:1px solid ${CC[t.c]}55;border-radius:4px;padding:0 5px;cursor:pointer;line-height:1.7">${esc3(t.t)}</button>`; }).join(""); return (k?'<div style="flex-basis:100%;height:6px"></div>':"")+s; }).join("");
    u.qa("[data-t]").forEach(b=>{ const i=+b.dataset.t; b.addEventListener("click",()=>say(i)); b.addEventListener("pointerenter",e=>{ if(e.pointerType==="mouse") say(i); }); b.addEventListener("focus",()=>say(i)); }); say(-1); };
  u.qa("[data-e]").forEach(b=>b.addEventListener("click",()=>{ press(u,"data-e",b.dataset.e); press(u,"data-live",""); load([EX[+b.dataset.e][1]]); }));
  u.qa("[data-live]").forEach(b=>b.addEventListener("click",async()=>{ const ic=b.dataset.live; press(u,"data-live",ic); press(u,"data-e",""); u.out.textContent="Buscando el último METAR y TAF de "+ic+"…";
    try{ const r=await fetch("/api/wx?icao="+ic,{cache:"no-store"}); if(!r.ok) throw new Error(r.status); const d=await r.json(); const L=[];
      if(d.metar&&d.metar.raw) L.push(/^(METAR|SPECI) /.test(d.metar.raw)?d.metar.raw:"METAR "+d.metar.raw); if(d.taf&&d.taf.raw) L.push(/^TAF /.test(d.taf.raw)?d.taf.raw:"TAF "+d.taf.raw);
      if(!L.length) throw new Error("sin datos"); const st=(d.metar&&d.metar.station)||ic; load(L,`Real · ${st}${st!==ic?` (estación más cercana a ${ic})`:""} · ${new Date(d.at||Date.now()).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}`); }
    catch(e){ u.out.innerHTML=`No se ha podido traer el parte de ${ic} ahora mismo (sin conexión o sin datos). Usa los ejemplos.`; } }));
  u.q("[data-all]").addEventListener("click",e=>{ all=!all; e.currentTarget.setAttribute("aria-pressed",all); say(sel); });
  const Q=quiz(u,QZ,q=>{ press(u,"data-e",q.x); press(u,"data-live",""); load([EX[q.x][1]]); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(sel); } });
  load([EX[0][1]]);
}};
})();

/* ---------- utilidades para las escenas de 010 ---------- */
const PLANE=(()=>{ const f=[]; const L=8.5, w=.75;   // avioneta de ala alta esquemática (m), morro en +x
  const q=[[0,w,0],[0,0,w],[0,-w,0],[0,0,-w]]; for(let i=0;i<4;i++){ const a=q[i], b=q[(i+1)%4]; f.push([[L*.5,0,0],vadd(a,[L*.3,0,0]),vadd(b,[L*.3,0,0])]); f.push([vadd(a,[L*.3,0,0]),vadd(a,[-L*.25,0,0]),vadd(b,[-L*.25,0,0]),vadd(b,[L*.3,0,0])]); f.push([vadd(a,[-L*.25,0,0]),[-L*.5,.2,0],vadd(b,[-L*.25,0,0])]); }
  f.push([[1.2,.8,0],[-.2,.8,5.5],[-1.2,.8,5.5],[-.4,.8,0]]); f.push([[1.2,.8,0],[-.2,.8,-5.5],[-1.2,.8,-5.5],[-.4,.8,0]]);
  f.push([[-3.4,.2,0],[-3.9,.2,1.8],[-4.3,.2,1.8],[-4.2,.2,0]]); f.push([[-3.4,.2,0],[-3.9,.2,-1.8],[-4.3,.2,-1.8],[-4.2,.2,0]]); f.push([[-3.3,.3,0],[-4.1,1.9,0],[-4.4,1.9,0],[-4.2,.3,0]]); return f; })();
const JET=(()=>{ const f=[], L=16;   // caza esquemático de ala en delta (m), morro en +x
  const q=[[0,.9,0],[0,0,.9],[0,-.9,0],[0,0,-.9]]; for(let i=0;i<4;i++){ const a=q[i], b=q[(i+1)%4]; f.push([[L*.5,0,0],vadd(a,[L*.22,0,0]),vadd(b,[L*.22,0,0])]); f.push([vadd(a,[L*.22,0,0]),vadd(a,[-L*.5,0,0]),vadd(b,[-L*.5,0,0]),vadd(b,[L*.22,0,0])]); }
  f.push([[2,0,0],[-6,0,5],[-7.5,0,5],[-7.5,0,0]]); f.push([[2,0,0],[-6,0,-5],[-7.5,0,-5],[-7.5,0,0]]); f.push([[-4,.6,0],[-7.6,3.4,0],[-8.2,3.4,0],[-8,.6,0]]); f.push([[-5,0,0],[-7.5,0,2.4],[-8,0,2.4],[-8,0,0]]); f.push([[-5,0,0],[-7.5,0,-2.4],[-8,0,-2.4],[-8,0,0]]); return f; })();
/* constructor de mallas con color por cara (para las escenas detalladas) */
function mkM(fn){ const F=[]; const add=(pts,c,o)=>{ const f=pts.slice(); f.c=c; if(o) Object.assign(f,o); F.push(f); return f; };
  const ring=(s,NK,a0)=>Array.from({length:NK},(_,k)=>{ const a=(a0||0)+k*2*Math.PI/NK; return [s[0],s[1]+s[2]*Math.sin(a),s[3]*Math.cos(a)]; });
  const loft=(S,NK,col,a0)=>{ const RG=S.map(s=>ring(s,NK,a0)); for(let i=0;i<RG.length-1;i++) for(let k=0;k<NK;k++){ const k2=(k+1)%NK, m=(a0||0)+(k+.5)/NK*2*Math.PI; add([RG[i][k],RG[i][k2],RG[i+1][k2],RG[i+1][k]],col(i,Math.sin(m),Math.cos(m))); } return RG; };
  const shrink=(f,kx,ky)=>{ const c=f.reduce((a,v)=>[a[0]+v[0]/f.length,a[1]+v[1]/f.length,a[2]+v[2]/f.length],[0,0,0]); return f.map(v=>[c[0]+(v[0]-c[0])*kx,c[1]+(v[1]-c[1])*ky,c[2]+(v[2]-c[2])*ky]); };
  const ngon=(c,r,n,ax)=>Array.from({length:n},(_,k)=>{ const a=k*2*Math.PI/n; return ax==="y"?[c[0]+r*Math.cos(a),c[1],c[2]+r*Math.sin(a)]:[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a),c[2]]; });
  fn({F,add,ring,loft,shrink,ngon}); return F; }
/* caza naval (gris naval de dos tonos, tipo Armada): cabina burbuja, LEX, tomas laterales, doble deriva inclinada, estabilizadores, dos toberas y gancho de apontaje. Morro en +x, ~16,5 m */
const NAVJET=mkM(({add,loft,shrink,ngon})=>{ const G1=[132,140,150], G2=[104,112,122], GB=[158,164,172], DK=[50,54,60], RD=[96,100,106], GL=[34,54,78], NZ=[84,80,76];
  const FS=[[8.3,.05,.03,.03],[7.3,.06,.30,.30],[5.7,.12,.52,.52],[4.1,.18,.66,.70],[2.2,.2,.72,.95],[.4,.2,.74,1.22],[-2.5,.2,.70,1.28],[-5.2,.2,.62,1.18],[-7.3,.2,.56,1.06]];
  const RG=loft(FS,10,(i,sn)=>i===0?RD:sn>.35?G2:sn<-.35?GB:G1);
  add(RG[RG.length-1].slice().reverse(),DK);
  const topY=x0=>{ for(let i=0;i<FS.length-1;i++){ const a=FS[i], b=FS[i+1]; if(x0<=a[0]&&x0>=b[0]){ const t=(a[0]-x0)/(a[0]-b[0]); return a[1]+a[2]+(b[1]+b[2]-a[1]-a[2])*t; } } return .8; };
  // cabina burbuja (el parabrisas, más claro)
  const CS=[[5.1,.02,.26],[4.3,.40,.42],[3.1,.56,.46],[1.9,.44,.42],[1.0,.08,.30]].map(c=>Array.from({length:5},(_,k)=>{ const a=k*Math.PI/4; return [c[0],topY(c[0])-.04+c[1]*Math.sin(a),c[2]*Math.cos(a)]; }));
  for(let i=0;i<CS.length-1;i++) for(let k=0;k<4;k++) add([CS[i][k],CS[i][k+1],CS[i+1][k+1],CS[i+1][k]],i===0?[64,92,122]:GL,{g:1});
  [-1,1].forEach(sd=>{
    // ala trapezoidal en flecha (tres tiras) con escarapela roja y amarilla
    const W=[[1.2,-4.6,1.15],[-.6,-4.9,2.5],[-2.1,-5.1,3.9],[-3.6,-5.3,5.3]];
    for(let i=0;i<3;i++){ const a=W[i], b=W[i+1]; const f=add([[a[0],.05,sd*a[2]],[b[0],.05,sd*b[2]],[b[1],.05,sd*b[2]],[a[1],.05,sd*a[2]]],G1);
      if(i===2) f.dc=[[ngon([-4.3,.06,sd*4.45],.48,10,"y"),[190,22,32]],[ngon([-4.3,.06,sd*4.45],.32,10,"y"),[236,184,20]],[ngon([-4.3,.06,sd*4.45],.15,10,"y"),[190,22,32]]]; }
    add([[4.4,.16,sd*.55],[1.2,.07,sd*1.2],[1.2,.07,sd*.85]],G2);   // LEX
    add([[1.9,.36,sd*1.02],[1.9,.36,sd*1.48],[1.9,-.3,sd*1.48],[1.9,-.3,sd*1.02]],[22,24,28]);   // boca de la toma
    add([[1.9,.36,sd*1.48],[-1.6,.36,sd*1.36],[-1.6,-.3,sd*1.36],[1.9,-.3,sd*1.48]],G1);
    add([[1.9,-.3,sd*1.02],[1.9,-.3,sd*1.48],[-1.6,-.3,sd*1.36],[-1.6,-.3,sd*1.0]],GB);
    add([[-5.0,.15,sd*1.0],[-6.9,.15,sd*3.4],[-7.9,.15,sd*3.4],[-7.5,.15,sd*1.0]],G2);   // estabilizador
    add([[-3.8,.72,sd*.72],[-5.9,3.45,sd*1.62],[-7.3,3.45,sd*1.62],[-6.8,.72,sd*.72]],G2);   // deriva inclinada hacia fuera
    add([[-2.5,.06,sd*5.32],[-5.5,.06,sd*5.32],[-5.5,-.16,sd*5.32],[-2.5,-.16,sd*5.32]],[214,216,218]);   // misil de punta de ala
    // tobera
    const N=[[-7.25,.2,.47,.47],[-8.2,.2,.41,.41]].map(q=>[q[0],q[1],q[2],q[3]]), RN=N.map(q=>Array.from({length:8},(_,k)=>{ const a=k*Math.PI/4; return [q[0],q[1]+q[2]*Math.sin(a),sd*.52+q[3]*Math.cos(a)]; }));
    for(let k=0;k<8;k++){ const k2=(k+1)%8; add([RN[0][k],RN[0][k2],RN[1][k2],RN[1][k]],NZ); }
    add(RN[1].slice(),[30,24,20]); });
  add([[-6.6,-.32,.06],[-7.9,-.55,.06],[-7.9,-.55,-.06],[-6.6,-.32,-.06]],[70,72,76]);   // gancho de apontaje
});
NAVJET.L={g:[-4.6,.06,5.36],r:[-4.6,.06,-5.36],w:[-7.6,.9,0],land:[5.6,-.4,0],gear:[[5.2,-.45,0,5.2,-1.55,0],[-1.6,-.4,1.4,-1.6,-1.6,1.55],[-1.6,-.4,-1.4,-1.6,-1.6,-1.55]],noz:[[-8.25,.2,.52],[-8.25,.2,-.52]]};
/* reactor civil regional (blanco con franja azul): ala baja en flecha, motores bajo las alas y cola convencional. Morro en +x, ~22 m */
const CIVJET=mkM(({add,loft,shrink})=>{ const WH=[236,238,242], LG=[198,204,212], BL=[30,80,160], DK=[40,46,56], EN=[180,186,194];
  const FS=[[11,.0,.05,.05],[10.2,.05,.62,.62],[8.6,.12,1.18,1.18],[6.5,.12,1.4,1.38],[-4,.12,1.4,1.38],[-7.5,.35,1.05,1.0],[-10.4,.85,.32,.30]];
  const RG=loft(FS,12,(i,sn)=>sn<-.45?LG:WH);
  add(RG[RG.length-1].slice().reverse(),LG);
  [-1,1].forEach(sd=>{
    const W=[[2.6,-1.6,1.3],[1.0,-2.3,4.6],[-.6,-3.0,7.9],[-2.2,-3.6,11.2]];
    for(let i=0;i<3;i++){ const a=W[i], b=W[i+1]; add([[a[0],-.7,sd*a[2]],[b[0],-.45,sd*b[2]],[b[1],-.45,sd*b[2]],[a[1],-.7,sd*a[2]]],LG); }
    add([[-6.6,.6,sd*1.0],[-8.9,.75,sd*4.6],[-10.0,.75,sd*4.6],[-9.6,.6,sd*1.0]],WH);   // estabilizador
    // motor bajo el ala
    const ES=[[2.8,-1.25,.62,.62],[-.4,-1.25,.62,.62],[-1.5,-1.25,.42,.42]], RE=ES.map(q=>Array.from({length:8},(_,k)=>{ const a=k*Math.PI/4; return [q[0],q[1]+q[2]*Math.sin(a),sd*4.4+q[3]*Math.cos(a)]; }));
    for(let i=0;i<2;i++) for(let k=0;k<8;k++){ const k2=(k+1)%8; add([RE[i][k],RE[i][k2],RE[i+1][k2],RE[i+1][k]],i?LG:EN); }
    add(RE[0].slice(),DK); });
  add([[-5.2,1.3,0],[-9.0,4.6,0],[-10.4,4.6,0],[-10.0,.9,0]],BL);   // deriva azul
});
(()=>{ // franja azul y ventanas de cabina sobre las caras laterales y delanteras del fuselaje
  const isFus=f=>f.length===4&&f.c&&(f.c[0]===236||f.c[0]===198)&&Math.abs(f[0][0]-f[2][0])>.5;
  CIVJET.forEach(f=>{ if(!isFus(f)) return; const ym=(f[0][1]+f[1][1]+f[2][1]+f[3][1])/4, zm=Math.abs(f[0][2]+f[1][2]+f[2][2]+f[3][2])/4, xm=(f[0][0]+f[2][0])/2;
    if(zm>.9&&ym>-.2&&ym<.5&&xm<8) f.dc=[[f.map(v=>[v[0],ym-.12+(v[1]-ym)*.35,v[2]]),[30,80,160]]];
    if(xm>8&&xm<9.8&&ym>.35&&zm>.15) f.dc=[[f.map(v=>[v[0],ym+(v[1]-ym)*.55,v[2]]),[34,44,58]]]; }); })();
CIVJET.L={g:[-3.65,-.45,11.25],r:[-3.65,-.45,-11.25],w:[-10.5,.85,0],bt:[-1,1.55,0],bb:[-1,-1.32,0],land:[[1.6,-.85,2.2],[1.6,-.85,-2.2]],gear:[[8.4,-1.1,0,8.4,-2.5,0],[-1.6,-1.0,2.4,-1.6,-2.6,2.5],[-1.6,-1.0,-2.4,-1.6,-2.6,-2.5]]};
/* pinta una malla: pos, rumbo (rad, 0 = +x, positivo hacia −z), cabeceo y alabeo; devuelve también los puntos de las luces */
function meshDraw(x,P,M,pos,yaw,pit,rol,K,col,lit,d,out){ const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pit), sp=Math.sin(pit), cr=Math.cos(rol), sr=Math.sin(rol);
  const T=p=>{ let [a,b,c]=[p[0]*K,p[1]*K,p[2]*K]; let b1=b*cr-c*sr, c1=b*sr+c*cr; b=b1; c=c1; let a1=a*cp-b*sp, b2=a*sp+b*cp; a=a1; b=b2; return [pos[0]+a*cy+c*sy,pos[1]+b,pos[2]-a*sy+c*cy]; };
  const fs=M.map(f=>{ const w=f.map(T), q=w.map(P); if(q.some(v=>!v)) return null; const n=vnorm(vcross(vsub(w[1],w[0]),vsub(w[2],w[0]))); return {q,z:q.reduce((s,v)=>s+v[2],0)/q.length,sh:.55+.45*Math.abs(vdot(n,vnorm([-.3,.9,.4]))),c:f.c||col,g:f.g,dc:f.dc&&f.dc.map(e=>[e[0].map(p=>P(T(p))),e[1]])}; }).filter(Boolean);
  const poly=q=>{ x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); };
  if(out) out.push(...fs.map(f=>({z:f.z,f:()=>{ poly(f.q); const k=f.sh*lit, c=f.c; x.fillStyle=`rgb(${c[0]*k|0},${c[1]*k|0},${c[2]*k|0})`; x.fill();
    if(f.c!==col){ x.strokeStyle=x.fillStyle; x.lineWidth=.7; x.stroke(); }   // sin rendijas entre caras de la malla detallada
    if(f.g){ const b=f.q.reduce((a,v)=>[Math.min(a[0],v[0]),Math.min(a[1],v[1]),Math.max(a[2],v[0]),Math.max(a[3],v[1])],[1e9,1e9,-1e9,-1e9]), gr=x.createLinearGradient(b[0],b[1],b[2],b[3]); gr.addColorStop(0,`rgba(255,255,255,${.28*lit})`); gr.addColorStop(.45,"rgba(255,255,255,0)"); gr.addColorStop(1,`rgba(255,255,255,${.12*lit})`); x.fillStyle=gr; poly(f.q); x.fill(); }
    if(f.dc) for(const e of f.dc){ if(e[0].some(v=>!v)) continue; const cc=e[1], kk=Math.max(.35,f.sh)*Math.max(lit,.08); poly(e[0]); x.fillStyle=`rgb(${cc[0]*kk|0},${cc[1]*kk|0},${cc[2]*kk|0})`; x.fill(); } }})));
  return T; }
const glowAt=(x,q,c,r,a)=>{ if(!q) return; const g=x.createRadialGradient(q[0],q[1],0,q[0],q[1],r); g.addColorStop(0,c); g.addColorStop(.25,c); g.addColorStop(1,"rgba(0,0,0,0)"); x.globalAlpha=a==null?1:a; x.fillStyle=g; x.beginPath(); x.arc(q[0],q[1],r,0,7); x.fill(); x.globalAlpha=1; };

/* =====================================================================
   15 · SEÑALES LUMINOSAS Y ÁREA DE SEÑALES EN 3D (010, SERA apéndice 1): la torre apunta con la pistola de luz a un avión en vuelo o en tierra
   ===================================================================== */
V.sig3d=(()=>{
const LS=[
 {k:"gs",n:"Verde fija",c:"#3cf07f",fl:0,air:"Autorizado a aterrizar",gnd:"Autorizado a despegar"},
 {k:"gf",n:"Verde a destellos",c:"#3cf07f",fl:1,air:"Regrese para aterrizar (la autorización para aterrizar y para rodar se le dará a su debido tiempo)",gnd:"Autorizado a rodar"},
 {k:"rs",n:"Roja fija",c:"#ff3b30",fl:0,air:"Ceda el paso a las otras aeronaves y siga en el circuito",gnd:"Pare"},
 {k:"rf",n:"Roja a destellos",c:"#ff3b30",fl:1,air:"Aeródromo peligroso: no aterrice",gnd:"Apártese del área de aterrizaje en uso"},
 {k:"wf",n:"Blanca a destellos",c:"#ffffff",fl:1,air:"Aterrice en este aeródromo y diríjase a la plataforma (las autorizaciones para aterrizar y rodar se le darán a su debido tiempo)",gnd:"Regrese a su punto de partida en el aeródromo"},
 {k:"py",n:"Bengala roja",c:"#ff3b30",fl:2,air:"A pesar de cualquier instrucción anterior, no aterrice por ahora",gnd:"— (sin significado en tierra)"}];
const GS=[
 {k:"x2",n:"Cuadrado rojo con dos diagonales amarillas",m:"Prohibido aterrizar, y la prohibición puede prolongarse"},
 {k:"x1",n:"Cuadrado rojo con una diagonal amarilla",m:"Precaución especial en la aproximación y el aterrizaje (mal estado del área de maniobras u otra causa)"},
 {k:"db",n:"Mancuerna blanca",m:"Aterrizar, despegar y rodar solo por pistas y calles de rodaje"},
 {k:"dbs",n:"Mancuerna con una franja negra en cada círculo",m:"Aterrizar y despegar solo en pistas; las demás maniobras no tienen que limitarse a pistas y calles de rodaje"},
 {k:"gl",n:"Doble cruz blanca",m:"Hay planeadores volando"},
 {k:"tt",n:"T de aterrizaje",m:"Aterrizar y despegar en la dirección del palo de la T, hacia el travesaño"},
 {k:"rh",n:"Flecha en sentido horario",m:"Virajes a la derecha antes de aterrizar y después de despegar"},
 {k:"cx",n:"Cruces sobre la pista",m:"Pista (o calle) no apta para el movimiento de aeronaves"}];
const ACK="<b>Acuse de recibo</b>: en vuelo, de día alabeando (salvo en base y final) y de noche con dos destellos de las luces de aterrizaje o, si no tiene, de navegación; en tierra, de día moviendo alerones o timón y de noche con dos destellos de esas luces.";
const BANK=[]; LS.forEach(l=>{ for(const tg of ["a","g"]){ if(l.k==="py"&&tg==="g") continue; const pool=LS.filter(o=>o!==l&&o.k!=="py").map(o=>tg==="a"?o.air:o.gnd);
  BANK.push({q:`Estás <b>${tg==="a"?"en vuelo":"en tierra"}</b> y la torre te envía esta señal. ¿Qué significa?`,o:[tg==="a"?l.air:l.gnd,...shuf3(pool).slice(0,2)],a:0,e:`<b>${l.n}</b> ${tg==="a"?"en vuelo":"en tierra"}: ${tg==="a"?l.air:l.gnd}.`,s:{l:l.k,tg}}); } });
GS.forEach(g=>BANK.push({q:"¿Qué significa la señal que ves en el área de señales (o sobre la pista)?",o:[g.m,...shuf3(GS.filter(o=>o!==g).map(o=>o.m)).slice(0,2)],a:0,e:`<b>${g.n}</b>: ${g.m}.`,s:{g:g.k}}));
function shuf3(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
return {t:"3D · Señales luminosas de la torre y área de señales",
cap:"SERA, apéndice 1. Escena esquemática con la vertical exagerada ×3 y el área de señales agrandada para que se vea. El avión en vuelo está en final de la pista 09 y el de tierra, en el punto de espera. Arrastra para girar la vista.",
init(el){
  const ctl=row("Avión",bt("data-tg","a","En vuelo",1)+bt("data-tg","g","En tierra"))+row("Luz",LS.map((l,i)=>bt("data-l",l.k,l.n,!i)).join(""))
   +row("Área de señales",GS.map(g=>bt("data-g",g.k,g.n.replace("Cuadrado rojo con ","Rojo · ").replace("Mancuerna con una franja negra en cada círculo","Mancuerna con franjas"))).join(""))+row("",bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Aeródromo en 3D con la torre, la pistola de señales, un avión en vuelo y otro en tierra, y el área de señales",ctl,this.cap);
  let tg="a", lk="gs", gk="x2", qm=false, fl=0;
  const EV=3, TW=[60,0,-210], SA=[-200,0,-210], AIR=[-860,70,0], GND=[-640,0,-70];
  const S=orbit(u.c,{yaw:-38,pit:24,ar:.62,hmin:300,hmax:480,pmin:4,pmax:89,draw,hd:"sig",st:()=>{ const l=LS.find(q=>q.k===lk)||{}; return {tg,lk,gk,col:l.c||"",fl:l.fl||0}; }}); S.anim=true;
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp, span=1150, k=Math.min(W,H*1.6)/span*1.2;
    S.cam(k,W*.5,H*.56,[-380,30,-110],span*6); const P0=S.P, P=p=>P0([p[0],p[1]*EV,p[2]]);
    x.setTransform(1,0,0,1,0,0); const sk=x.createLinearGradient(0,0,0,H); sk.addColorStop(0,"#5f8fc2"); sk.addColorStop(1,"#cfdde8"); x.fillStyle=sk; x.fillRect(0,0,W,H);
    const fillP=(pts,c)=>{ const q=pts.map(P); x.fillStyle=c; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); };
    const ln=(pts,c,w,dash)=>{ const q=pts.map(P); x.strokeStyle=c; x.lineWidth=(w||1)*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); x.setLineDash([]); };
    const lb=(p,tt,c)=>{ const q=P(p); tag(x,q[0],q[1],tt,{dp:d,fs:11,al:"c",c:c||"#fff"}); };
    // terreno, pista 09/27, calle de rodaje y plataforma
    fillP([[-1500,0,-700],[900,0,-700],[900,0,500],[-1500,0,500]],"#7d9a5b");
    fillP([[-700,0,-20],[700,0,-20],[700,0,20],[-700,0,20]],"#3c4046"); ln([[-670,.1,0],[670,.1,0]],"#f4f4f0",1,[8,8]);
    for(let i=-3;i<=3;i++){ ln([[-690,.1,i*5],[-650,.1,i*5]],"#f4f4f0",1.4); ln([[650,.1,i*5],[690,.1,i*5]],"#f4f4f0",1.4); } lb([-700,0,40],"09","#fff"); lb([700,0,40],"27","#fff");
    fillP([[-660,0,-120],[-620,0,-120],[-620,0,-20],[-660,0,-20]],"#4a4e54"); fillP([[-660,0,-140],[200,0,-140],[200,0,-110],[-660,0,-110]],"#4a4e54"); fillP([[-60,0,-300],[200,0,-300],[200,0,-140],[-60,0,-140]],"#555a61");
    ln([[-675,.2,-45],[-605,.2,-45]],"#ffd24d",2.5);
    // cruces de pista cerrada
    if(gk==="cx") for(const cx of [-450,0,450]){ ln([[cx-22,.3,-16],[cx+22,.3,16]],"#ffd24d",5); ln([[cx-22,.3,16],[cx+22,.3,-16]],"#ffd24d",5); }
    // área de señales (agrandada ×3) y su panel
    const s0=SA, A=60; fillP([[s0[0]-A,0,s0[2]-A],[s0[0]+A,0,s0[2]-A],[s0[0]+A,0,s0[2]+A],[s0[0]-A,0,s0[2]+A]],"#1d2228"); ln([[s0[0]-A,.2,s0[2]-A],[s0[0]+A,.2,s0[2]-A],[s0[0]+A,.2,s0[2]+A],[s0[0]-A,.2,s0[2]+A],[s0[0]-A,.2,s0[2]-A]],"#f4f4f0",2);
    lb([s0[0],0,s0[2]-A-22],"área de señales","#fff");
    const RQ=(a,b,c,e,col)=>fillP([[s0[0]+a*1.6,.4,s0[2]+b*1.6],[s0[0]+c*1.6,.4,s0[2]+b*1.6],[s0[0]+c*1.6,.4,s0[2]+e*1.6],[s0[0]+a*1.6,.4,s0[2]+e*1.6]],col);
    const Q=(pts,col)=>fillP(pts.map(p=>[s0[0]+p[0]*1.6,.5,s0[2]+p[1]*1.6]),col);
    const disc=(cx,cz,r,col)=>{ const pts=[]; for(let i=0;i<20;i++){ const a=i/20*2*Math.PI; pts.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]); } Q(pts,col); };
    if(gk==="x2"||gk==="x1"){ RQ(-30,-30,30,30,"#d62a2a"); Q([[-30,-26],[-26,-30],[30,26],[26,30]],"#ffd400"); if(gk==="x2") Q([[30,-26],[26,-30],[-30,26],[-26,30]],"#ffd400"); }
    if(gk==="db"||gk==="dbs"){ RQ(-18,-4,18,4,"#f4f4f0"); disc(-22,0,10,"#f4f4f0"); disc(22,0,10,"#f4f4f0"); if(gk==="dbs"){ RQ(-24,-10,-20,10,"#111"); RQ(20,-10,24,10,"#111"); } }
    if(gk==="gl"){ RQ(-30,-9,30,-4,"#f4f4f0"); RQ(-30,4,30,9,"#f4f4f0"); RQ(-9,-30,-4,30,"#f4f4f0"); RQ(4,-30,9,30,"#f4f4f0"); }
    if(gk==="tt"){ RQ(-28,-4,18,4,"#f4f4f0"); RQ(18,-24,26,24,"#f4f4f0"); lb([s0[0]-50,0,s0[2]-50],"aterriza hacia el travesaño →","#fff"); }
    if(gk==="rh"){ const pts=[]; for(let i=0;i<=26;i++){ const a=-Math.PI*.9+i/26*Math.PI*1.6; pts.push([20*Math.cos(a),20*Math.sin(a)]); } const o=[],ii=[]; pts.forEach(p=>{ const n=Math.hypot(p[0],p[1]); o.push([p[0]*(n+4)/n,p[1]*(n+4)/n]); ii.push([p[0]*(n-4)/n,p[1]*(n-4)/n]); }); Q(o.concat(ii.reverse()),"#ff8a1c");
      const e=pts[pts.length-1], a=Math.atan2(e[1],e[0])+Math.PI/2; Q([[e[0]+10*Math.cos(a),e[1]+10*Math.sin(a)],[e[0]-10*Math.cos(a-Math.PI/2),e[1]-10*Math.sin(a-Math.PI/2)],[e[0]+10*Math.cos(a-Math.PI/2),e[1]+10*Math.sin(a-Math.PI/2)]],"#ff8a1c"); }
    // objetos 3D: torre y aviones (ordenados por profundidad)
    const items=[]; const box=(c,w,h,dd,col)=>{ const [X,Y,Z]=c; const v=[[X-w,Y,Z-dd],[X+w,Y,Z-dd],[X+w,Y,Z+dd],[X-w,Y,Z+dd],[X-w,Y+h,Z-dd],[X+w,Y+h,Z-dd],[X+w,Y+h,Z+dd],[X-w,Y+h,Z+dd]];
      [[0,1,5,4,.8],[1,2,6,5,.65],[2,3,7,6,.9],[3,0,4,7,.7],[4,5,6,7,1]].forEach(([a,b,c2,e,sh])=>{ const q=[v[a],v[b],v[c2],v[e]].map(P); items.push({z:q.reduce((s,p)=>s+p[2],0)/4,f:()=>{ x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle=`rgb(${col.map(cc=>cc*sh|0)})`; x.fill(); }}); }); };
    box(TW,10,28,10,[210,206,196]); box([TW[0],28,TW[2]],14,8,14,[120,170,200]); box([TW[0],36,TW[2]],15,2,15,[90,95,100]);
    meshDraw(x,P,PLANE,AIR,0,-3*R,0,5.5,[236,238,242],1,d,items); meshDraw(x,P,PLANE,GND,-Math.PI/2,0,0,5.5,[236,238,242],1,d,items);
    items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
    lb([AIR[0],AIR[1]+30,AIR[2]],"en vuelo · final 09",tg==="a"?"#ffd24d":"#fff"); lb([GND[0]-70,0,GND[2]-40],"en tierra",tg==="g"?"#ffd24d":"#fff"); lb([TW[0],50,TW[2]],"torre","#fff");
    // haz de la pistola de señales o bengala
    const L=LS.find(l=>l.k===lk), src=[TW[0]-14,32,TW[2]], dst=tg==="a"?AIR:[GND[0],3,GND[2]];
    fl+=dt; const on=L.fl===0||(L.fl===1&&Math.floor(fl*2.4)%2===0);
    if(L.fl===2){ const ph=(fl%3)/3, px=src[0]-ph*260, py=src[1]+Math.sin(ph*Math.PI)*120, pz=src[2]+ph*80; for(let i=0;i<16;i++){ const pp=Math.max(0,ph-i*.012), q=P([src[0]-pp*260,src[1]+Math.sin(pp*Math.PI)*120,src[2]+pp*80]); glowAt(x,q,"rgba(255,70,50,.9)",(6-i*.3)*d,1-i/16); } glowAt(x,P([px,py,pz]),"rgba(255,200,180,1)",14*d,1); }
    else if(on){ const a=P(src), b=P(dst); const g=x.createLinearGradient(a[0],a[1],b[0],b[1]); g.addColorStop(0,L.c); g.addColorStop(1,"rgba(255,255,255,0)"); x.strokeStyle=g; x.globalAlpha=.55; x.lineWidth=9*d; x.lineCap="round"; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); x.globalAlpha=1; x.lineWidth=2.5*d; x.strokeStyle=L.c; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); glowAt(x,a,L.c,16*d,1); glowAt(x,b,L.c,22*d,.8); }
    return true; }
  const say=()=>{ if(qm) return; const L=LS.find(l=>l.k===lk), G=GS.find(g=>g.k===gk);
    u.out.innerHTML=`<b>${L.n}</b> · en vuelo: <b>${L.air}</b> · en tierra: <b>${L.gnd}</b>.<br><b>${G.n}</b>: ${G.m}.<br>${ACK}`; };
  u.qa("[data-tg]").forEach(b=>b.addEventListener("click",()=>{ tg=b.dataset.tg; press(u,"data-tg",tg); say(); }));
  u.qa("[data-l]").forEach(b=>b.addEventListener("click",()=>{ lk=b.dataset.l; fl=0; press(u,"data-l",lk); if(lk==="py"&&tg==="g"){ tg="a"; press(u,"data-tg","a"); } say(); }));
  u.qa("[data-g]").forEach(b=>b.addEventListener("click",()=>{ gk=b.dataset.g; press(u,"data-g",gk); say(); }));
  const Q=quiz(u,BANK,c=>{ const s=c.s; if(s.l){ lk=s.l; tg=s.tg; gk="none"; press(u,"data-l","?"); press(u,"data-tg",tg); } else { gk=s.g; lk="none_"; press(u,"data-g","?"); } fl=0; S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); if(!LS.some(l=>l.k===lk)) lk="gs"; if(!GS.some(g=>g.k===gk)) gk="x2"; press(u,"data-l",lk); press(u,"data-g",gk); say(); } });
  LS.push({k:"none_",n:"",c:"rgba(0,0,0,0)",fl:0,air:"",gnd:""});   // en el test de señales de tierra no hay haz
  say(); S.kick();
}};
})();

/* =====================================================================
   16 · ALTURAS MÍNIMAS (SERA.5005 y 5015) Y CIRCUITO DE AERÓDROMO (SERA.3225) EN 3D (010)
   ===================================================================== */
V.minh3d=(()=>{
const FT=.3048;
const TOWN=[-2700,-500], OBS=(()=>{ let sd=7; const r=()=>{ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; }; const o=[];
  for(let i=0;i<70;i++){ const x=lerp(TOWN[0]+80,TOWN[1]-80,r()), z=(r()-.5)*900; o.push({x,z,h:12+r()*28,w:22+r()*26,t:"b"}); }
  o.push({x:-1650,z:-260,h:92,w:5,t:"a",n:"antena 300 ft"}); o.push({x:1300,z:180,h:45,w:4,t:"a",n:"mástil 150 ft"}); for(let i=0;i<26;i++) o.push({x:lerp(0,2600,r()),z:(r()-.5)*1200,h:8+r()*10,w:7,t:"t"}); return o; })();
const LEG=[["Ascenso · upwind","tras despegar, en el eje de pista"],["Viento cruzado · crosswind","primer viraje, perpendicular a la pista"],["Viento en cola · downwind","paralelo a la pista y en sentido contrario al aterrizaje"],["Base","perpendicular a la pista, antes de final"],["Final","alineado con la pista hasta la toma"]];
const QZ=[
 {q:"VFR sobre una <b>ciudad</b>: ¿altura mínima?",o:["1 000 ft sobre el obstáculo más alto en un radio de 600 m","500 ft sobre el suelo","1 000 ft sobre el obstáculo más alto en 8 km"],a:0,e:"SERA.5005(f): sobre zonas pobladas o concentraciones al aire libre, <b>300 m (1 000 ft)</b> sobre el obstáculo más alto dentro de <b>600 m</b> del avión.",s:{m:"alt",x:-1500,h:900,r:"v"}},
 {q:"VFR en <b>campo abierto</b>: ¿altura mínima?",o:["500 ft sobre el suelo o el agua, o sobre el obstáculo más alto en 150 m","1 000 ft sobre el suelo","300 ft sobre el suelo"],a:0,e:"Fuera de zonas pobladas: <b>150 m (500 ft)</b> sobre el suelo o el agua, o sobre el obstáculo más alto dentro de <b>150 m</b> del avión.",s:{m:"alt",x:900,h:400,r:"v"}},
 {q:"IFR fuera de zonas montañosas: ¿altura mínima?",o:["1 000 ft sobre el obstáculo más alto en 8 km","2 000 ft sobre el obstáculo más alto en 8 km","500 ft sobre el terreno"],a:0,e:"SERA.5015: <b>300 m (1 000 ft)</b> sobre el obstáculo más alto en <b>8 km</b> de la posición estimada; en zonas de alta montaña, <b>600 m (2 000 ft)</b>.",s:{m:"alt",x:600,h:1200,r:"i"}},
 {q:"Sin otra indicación, ¿hacia qué lado se vira en el circuito?",o:["A la izquierda","A la derecha","Depende del viento"],a:0,e:"SERA.3225: <b>todos los virajes a la izquierda</b> al aproximarse para aterrizar y después de despegar, salvo otra indicación del ATC o del aeródromo.",s:{m:"circ",rh:0}},
 {q:"En el área de señales ves una <b>flecha en sentido horario</b>. ¿Qué haces?",o:["Virajes a la derecha antes de aterrizar y después de despegar","Aterrizar en la dirección de la flecha","Circuito prohibido"],a:0,e:"La flecha de color llamativo en sentido horario indica <b>circuito a derechas</b>.",s:{m:"circ",rh:1}},
 {q:"¿Cuál es el orden de los tramos del circuito?",o:["Ascenso, viento cruzado, viento en cola, base y final","Viento en cola, ascenso, base, viento cruzado y final","Ascenso, base, viento en cola, viento cruzado y final"],a:0,e:"<b>Upwind → crosswind → downwind → base → final</b>.",s:{m:"circ",rh:0}},
 {q:"¿En qué tramo vuelas paralelo a la pista y en sentido contrario al de aterrizaje?",o:["Viento en cola (downwind)","Base","Viento cruzado (crosswind)"],a:0,e:"El <b>downwind</b> va paralelo a la pista, con el viento de cola si se aterriza contra el viento.",s:{m:"circ",rh:0}}];
return {t:"3D · Alturas mínimas sobre ciudad y campo abierto, y el circuito de aeródromo",
cap:"SERA.5005(f) para VFR y SERA.5015 para IFR; circuito según SERA.3225 (virajes a la izquierda salvo otra indicación). Salvo para despegar o aterrizar, o con permiso de la autoridad. Vertical exagerada ×3. La altura del circuito no la fija SERA: la publica cada aeródromo (aquí 1 000 ft como ejemplo).",
init(el){
  const ctl=row("Tema",bt("data-m","alt","Alturas mínimas",1)+bt("data-m","circ","Circuito")+bt("data-m","quiz","Ponme a prueba"))
   +row("",bt("data-r","v","VFR",1)+bt("data-r","i","IFR")+sl("x","Posición del avión",-2600,2500,-1500,25)+sl("h","Altura sobre el suelo",100,2500,900,25),"data-pa")
   +row("",bt("data-rh","0","Circuito a izquierdas",1)+bt("data-rh","1","A derechas (flecha)")+LEG.map((l,i)=>bt("data-lg",i,(i+1)+" · "+l[0].split(" · ")[0])).join(""),"data-pc hidden")+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Escena 3D con una ciudad, campo abierto, un avión y el circuito del aeródromo",ctl,this.cap);
  let mode="alt", rule="v", ax=-1500, hh=900, rh=0, leg=-1, qm=false, ph=0;
  const EV=3, ALT=1000*FT, RWY=[1500,0,-200];   // umbral de la pista 09 del aeródromo del circuito
  const S=orbit(u.c,{yaw:-30,pit:26,ar:.6,hmin:300,hmax:480,pmin:4,pmax:89,draw,hd:"minh",ex:{OBS,TOWN,RWY,ALT,LEG,req:()=>req()},st:()=>({mode:(mode==="circ"||(mode==="quiz"&&qs&&qs.m==="circ"))?"circ":"alt",rule,ax,hh,rh,leg})}); S.anim=true;
  const req=()=>{ if(rule==="i"){ const o=OBS.filter(b=>Math.hypot(b.x-ax,b.z)<=8000).reduce((m,b)=>Math.max(m,b.h),0); return {need:o/FT+1000,why:"1 000 ft sobre el obstáculo más alto en 8 km",r:8000,o}; }
    const town=ax>=TOWN[0]&&ax<=TOWN[1];
    if(town){ const o=OBS.filter(b=>Math.hypot(b.x-ax,b.z)<=600).reduce((m,b)=>Math.max(m,b.h),0); return {need:o/FT+1000,why:"zona poblada: 1 000 ft sobre el obstáculo más alto en 600 m",r:600,o,town}; }
    const o=OBS.filter(b=>Math.hypot(b.x-ax,b.z)<=150).reduce((m,b)=>Math.max(m,b.h),0); return {need:Math.max(500,o/FT+500),why:"campo abierto: 500 ft sobre el suelo o sobre el obstáculo más alto en 150 m",r:150,o}; };
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp, circ=(mode==="circ")||(mode==="quiz"&&qs&&qs.m==="circ"), span=circ?4600:5600, k=Math.min(W,H*1.6)/span*1.2;
    S.cam(k,W*.5,H*.58,circ?[RWY[0]+550,250,RWY[2]+(rh?650:-650)]:[0,150,0],span*6); const P0=S.P, P=p=>P0([p[0],p[1]*EV,p[2]]);
    x.setTransform(1,0,0,1,0,0); const sk=x.createLinearGradient(0,0,0,H); sk.addColorStop(0,"#5f8fc2"); sk.addColorStop(1,"#d7e3ea"); x.fillStyle=sk; x.fillRect(0,0,W,H);
    const fillP=(pts,c,a)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=c; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.globalAlpha=1; };
    const ln=(pts,c,w,dash,a)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.strokeStyle=c; x.lineWidth=(w||1)*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
    const lb=(p,tt,c)=>{ const q=P(p); tag(x,q[0],q[1],tt,{dp:d,fs:11,al:"c",c:c||"#fff"}); };
    fillP([[-3000,0,-1900],[3800,0,-1900],[3800,0,900],[-3000,0,900]],"#7d9a5b"); fillP([[TOWN[0],0,-480],[TOWN[1],0,-480],[TOWN[1],0,480],[TOWN[0],0,480]],"#a39c8c");
    if(!circ) lb([(TOWN[0]+TOWN[1])/2,0,560],"zona poblada","#fff"), lb([1400,0,560],"campo abierto","#fff");
    // pista del aeródromo
    fillP([[RWY[0],0,RWY[2]-15],[RWY[0]+1100,0,RWY[2]-15],[RWY[0]+1100,0,RWY[2]+15],[RWY[0],0,RWY[2]+15]],"#3c4046"); ln([[RWY[0]+20,.2,RWY[2]],[RWY[0]+1080,.2,RWY[2]]],"#f4f4f0",1,[8,8]); lb([RWY[0]-40,0,RWY[2]+40],"09","#fff");
    const items=[];
    for(const b of OBS){ const c=b.t==="b"?[196,190,178]:b.t==="t"?[60,110,55]:[200,60,60]; const w=b.w/2, v=[[b.x-w,0,b.z-w],[b.x+w,0,b.z-w],[b.x+w,0,b.z+w],[b.x-w,0,b.z+w],[b.x-w,b.h,b.z-w],[b.x+w,b.h,b.z-w],[b.x+w,b.h,b.z+w],[b.x-w,b.h,b.z+w]];
      for(const [a,bb,c2,e,sh] of [[0,1,5,4,.8],[1,2,6,5,.65],[2,3,7,6,.9],[3,0,4,7,.7],[4,5,6,7,1]]){ const q=[v[a],v[bb],v[c2],v[e]].map(P); items.push({z:q.reduce((s,p)=>s+p[2],0)/4,f:()=>{ x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle=`rgb(${c.map(cc=>cc*sh|0)})`; x.fill(); }}); } }
    let mv=true;
    if(!circ){ const R0=req(), ok=hh>=R0.need, Y=hh*FT, A=[ax,Y,0];
      // radio de búsqueda del obstáculo y altura exigida
      const rr=Math.min(R0.r,2900), ring=[]; for(let i=0;i<=48;i++){ const a=i/48*2*Math.PI; ring.push([ax+rr*Math.cos(a),.5,rr*Math.sin(a)]); } ln(ring,"#ffd24d",2,[6,4]);
      const ny=R0.need*FT; fillP([[ax-rr,ny,-rr*.25],[ax+rr,ny,-rr*.25],[ax+rr,ny,rr*.25],[ax-rr,ny,rr*.25]],ok?"#6ee7a0":"#ff6b6b",.18); ln([[ax-rr,ny,0],[ax+rr,ny,0]],ok?"#2a9d5c":"#d93d3d",2.5);
      ln([[ax,0,0],A],"rgba(20,30,40,.5)",1,[3,3]); meshDraw(x,P,PLANE,A,0,0,0,9,ok?[236,238,242]:[255,170,170],1,d,items);
      items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
      lb([ax,ny+25,-rr*.25],`mínimo ${f0(R0.need)} ft`,ok?"#b6f5cf":"#ffc0c0"); lb([ax,Y+45,0],`${f0(hh)} ft`,"#ffd24d"); lb([ax+rr*.7,0,rr*.75],rule==="i"?"radio 8 km":R0.town?"radio 600 m":"radio 150 m","#ffe7a0");
      for(const b of OBS) if(b.t==="a") lb([b.x,b.h+40,b.z],b.n,"#ffd0d0"); mv=false; }
    else { const lft=!rh, sgn=lft?-1:1, A0=RWY[0]+1100, Z0=RWY[2], L1=1500, Wd=1300*sgn;
      const C=[[RWY[0]+100,0,Z0],[A0+L1*.6,ALT,Z0],[A0+L1*.6,ALT,Z0+Wd],[RWY[0]-900,ALT,Z0+Wd],[RWY[0]-900,ALT,Z0],[RWY[0]+60,0,Z0]];
      const segs=[[C[0],C[1]],[C[1],C[2]],[C[2],C[3]],[C[3],C[4]],[C[4],C[5]]]; const len=segs.map(s=>Math.hypot(...vsub(s[1],s[0]))), tot=len.reduce((a,b)=>a+b,0);
      segs.forEach((s,i)=>{ ln([s[0],s[1]],leg===i?"#ffd24d":"rgba(255,255,255,.85)",leg===i?4:2.5); const m=vmul(vadd(s[0],s[1]),.5); lb([m[0],m[1]+60,m[2]],(i+1)+" · "+LEG[i][0],leg===i?"#ffd24d":"#fff"); });
      ph=(ph+dt*.045)%1; let dd=ph*tot, i=0; while(i<4&&dd>len[i]){ dd-=len[i]; i++; } const s=segs[i], f=dd/len[i], p=vadd(s[0],vmul(vsub(s[1],s[0]),f)), dir=vsub(s[1],s[0]), yaw=Math.atan2(-dir[2],dir[0]);
      meshDraw(x,P,PLANE,p,yaw,Math.atan2(dir[1],Math.hypot(dir[0],dir[2])),i>0&&f<.12?sgn*-.5:0,9,[236,238,242],1,d,items);
      // área de señales junto a la pista: T de aterrizaje y, si es a derechas, la flecha
      const SA=[RWY[0]+500,0,RWY[2]+120]; fillP([[SA[0]-60,0,SA[2]-60],[SA[0]+60,0,SA[2]-60],[SA[0]+60,0,SA[2]+60],[SA[0]-60,0,SA[2]+60]],"#1d2228");
      fillP([[SA[0]-45,.5,SA[2]-6],[SA[0]+25,.5,SA[2]-6],[SA[0]+25,.5,SA[2]+6],[SA[0]-45,.5,SA[2]+6]],"#f4f4f0"); fillP([[SA[0]+25,.5,SA[2]-36],[SA[0]+37,.5,SA[2]-36],[SA[0]+37,.5,SA[2]+36],[SA[0]+25,.5,SA[2]+36]],"#f4f4f0");
      if(rh){ const pts=[]; for(let j=0;j<=20;j++){ const a=-Math.PI*.9+j/20*Math.PI*1.6; pts.push([SA[0]+30*Math.cos(a),.6,SA[2]+30*Math.sin(a)]); } ln(pts,"#ff8a1c",4); }
      items.sort((a,b)=>a.z-b.z).forEach(o=>o.f()); lb([SA[0],0,SA[2]+90],rh?"T + flecha: circuito a derechas":"T de aterrizaje","#fff"); }
    return mv; }
  let qs=null;
  const say=()=>{ if(qm) return; if(mode==="alt"){ const R0=req(), ok=hh>=R0.need;
      u.out.innerHTML=`<b>${rule==="i"?"IFR":"VFR"}</b> · ${R0.why}. Obstáculo más alto en el radio: <b>${f0(R0.o/FT)} ft</b> → mínimo <b>${f0(R0.need)} ft</b> sobre el suelo. Vas a <b>${f0(hh)} ft</b>: ${ok?"<span class=\"ok\">cumples</span>.":"<b class=\"bad\">demasiado bajo</b>."} ${rule==="i"?"En zonas de alta montaña, 2 000 ft.":""}`; }
    else u.out.innerHTML=`Circuito <b>${rh?"a derechas":"a izquierdas"}</b>: ${rh?"lo indica la flecha en sentido horario del área de señales (o el ATC).":"es el estándar: SERA.3225, virajes a la izquierda salvo otra indicación."} ${leg>=0?`<b>${leg+1} · ${LEG[leg][0]}</b>: ${LEG[leg][1]}.`:"Pulsa un tramo para ver qué es."} La T de aterrizaje marca el sentido: se aterriza hacia el travesaño.`; };
  const setMode=m=>{ mode=m; press(u,"data-m",m); u.q("[data-pa]").hidden=m!=="alt"; u.q("[data-pc]").hidden=m!=="circ"; if(m==="quiz") Q.start(); else { Q.stop(); qs=null; say(); } S.kick(); };
  const XI=u.q('[data-k="x"]'), XO=u.q('[data-o="x"]'), HI=u.q('[data-k="h"]'), HO=u.q('[data-o="h"]');
  const sync=()=>{ XI.value=ax; HI.value=hh; XO.textContent=ax>=TOWN[0]&&ax<=TOWN[1]?"sobre la ciudad":"campo abierto"; HO.textContent=f0(hh)+" ft"; press(u,"data-r",rule); press(u,"data-rh",rh); say(); S.kick(); };
  XI.addEventListener("input",()=>{ ax=+XI.value; sync(); }); HI.addEventListener("input",()=>{ hh=+HI.value; sync(); });
  u.qa("[data-r]").forEach(b=>b.addEventListener("click",()=>{ rule=b.dataset.r; sync(); }));
  u.qa("[data-rh]").forEach(b=>b.addEventListener("click",()=>{ rh=+b.dataset.rh; sync(); }));
  u.qa("[data-lg]").forEach(b=>b.addEventListener("click",()=>{ leg=+b.dataset.lg; press(u,"data-lg",leg); say(); }));
  u.qa("[data-m]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.m)));
  const Q=quiz(u,QZ,c=>{ qs=c.s; if(qs.m==="alt"){ ax=qs.x; hh=qs.h; rule=qs.r; } else { rh=qs.rh; } sync(); });
  sync();
}};
})();

/* =====================================================================
   17 · INTERCEPTACIÓN DE AERONAVES CIVILES EN 3D (010, SERA apéndice 2 · OACI Anexo 2, apéndice 2): lo que ves desde tu cabina
   ===================================================================== */
V.icpt3d=(()=>{
const SR={
 1:{n:"Serie 1 · «Sígame»",me:"Usted ha sido interceptado. Sígame.",sig:"Ligeramente por encima, delante y normalmente a tu izquierda, alabea y hace destellos irregulares con las luces de navegación; tras tu acuse, vira despacio, nivelado, normalmente a la izquierda, hacia el rumbo deseado.",resp:"Alabear, hacer destellos irregulares con las luces de navegación y seguirle. Significa «Entendido, cumpliré»."},
 2:{n:"Serie 2 · «Puede proseguir»",me:"Puede proseguir.",sig:"Maniobra brusca de separación: viraje en ascenso de 90° o más, sin cruzar tu línea de vuelo.",resp:"Alabear. Significa «Entendido, cumpliré»."},
 3:{n:"Serie 3 · «Aterrice en este aeródromo»",me:"Aterrice en este aeródromo.",sig:"Baja el tren, enciende las luces de aterrizaje fijas y sobrevuela la pista en uso.",resp:"Bajar el tren, encender las luces de aterrizaje fijas, seguirle y, si tras sobrevolar la pista el aterrizaje es seguro, aterrizar. Significa «Entendido, cumpliré»."}};
const MINE={
 4:{n:"Serie 4 · «El aeródromo designado no es adecuado»",sig:"Subir el tren y hacer destellos con las luces de aterrizaje al pasar sobre la pista en uso entre 1 000 y 2 000 ft sobre el aeródromo, y seguir en circuito.",resp:"Si quiere que le sigas a otro aeródromo, sube el tren y usa la Serie 1; si te deja ir, la Serie 2."},
 5:{n:"Serie 5 · «No puedo cumplir»",sig:"Encender y apagar con regularidad todas las luces, de forma que se distinga de los destellos.",resp:"Serie 2: «Entendido»."},
 6:{n:"Serie 6 · «En peligro»",sig:"Destellos irregulares de todas las luces disponibles.",resp:"Serie 2: «Entendido»."}};
const QZ=[
 {q:"Mira al interceptor (a tu izquierda). ¿Qué te está diciendo?",o:["Usted ha sido interceptado. Sígame","Puede proseguir","Aterrice en este aeródromo"],a:0,e:"Serie 1: alabeo y destellos irregulares de las luces de navegación, por encima, delante y a tu izquierda.",s:{s:1}},
 {q:"¿Qué significa esta maniobra del interceptor?",o:["Puede proseguir","Sígame","Aterrice en este aeródromo"],a:0,e:"Serie 2: viraje brusco en ascenso de 90° o más, <b>sin cruzar tu línea de vuelo</b>.",s:{s:2}},
 {q:"Tren abajo, luces de aterrizaje fijas y sobrevuelo de la pista. ¿Qué significa?",o:["Aterrice en este aeródromo","Sígame","El aeródromo no es adecuado"],a:0,e:"Serie 3. Respondes bajando el tren, con luces de aterrizaje fijas, siguiéndole y aterrizando si es seguro.",s:{s:3}},
 {q:"Te ha hecho la Serie 1. ¿Cómo respondes de día y de noche?",o:["Alabeando, con destellos irregulares de las luces de navegación, y siguiéndole","Bajando el tren","Encendiendo y apagando todas las luces con regularidad"],a:0,e:"Respuesta a la Serie 1, de día o de noche: alabear, destellos irregulares de las luces de navegación y seguirle.",s:{s:1}},
 {q:"Quieres decirle «<b>no puedo cumplir</b>». ¿Qué haces?",o:["Encender y apagar todas las luces con regularidad (distinto de los destellos)","Destellos irregulares de todas las luces","Alabear"],a:0,e:"Serie 5. Los destellos <b>irregulares</b> de todas las luces son la Serie 6: «en peligro».",s:{s:1,my:5}},
 {q:"Interceptado: además de seguir las señales, ¿qué haces?",o:["Avisar al ATS, llamar en 121,5 MHz y poner 7700 salvo otra instrucción","Squawk 7500 y silencio de radio","Squawk 7600 y seguir el plan de vuelo"],a:0,e:"SERA.11015: seguir las instrucciones del interceptor, notificarlo al ATS, intentar contacto en <b>121,5 MHz</b> (o 243,0) y seleccionar el modo A <b>7700</b> salvo otra instrucción del ATS.",s:{s:1}}];
return {t:"3D · Interceptación: lo que ves desde tu cabina y qué respondes",
cap:"SERA, apéndice 2 (= OACI Anexo 2, apéndice 2). Escena esquemática desde la cabina del avión interceptado; arrastra para mirar alrededor. La posición del interceptor puede invertirse si el tiempo o el terreno lo exigen; si tú eres un helicóptero, se coloca a tu derecha.",
init(el){
  const ctl=row("Señal del interceptor",[1,2,3].map(i=>bt("data-s",i,SR[i].n,i===1)).join(""))+row("Tus señales",[4,5,6].map(i=>bt("data-my",i,MINE[i].n)).join(""))+row("",bt("data-n","0","De día",1)+bt("data-n","1","De noche")+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Vista desde la cabina del avión interceptado con el caza interceptor maniobrando",ctl,this.cap);
  let cnt=0, sr=1, my=0, night=0, T=0, qm=false;
  const S=orbit(u.c,{yaw:-30,pit:4,ar:.58,hmin:280,hmax:460,pmin:-25,pmax:40,ky:.35,draw,hd:"icpt",st:()=>({sr,my,n:night?1:0,c:cnt})}); S.anim=true;
  let cut=0, chase=false;   // chase: vista desde el caza (detrás y a la izquierda del civil) mientras el interceptado responde con las series 4, 5 y 6
  const NL=NAVJET.L, CL=CIVJET.L;
  const lights=(x,P,body,L,on,rad,d)=>{ if(!on) return; glowAt(x,P(body(L.g)),"rgba(60,255,120,1)",rad*d,1); glowAt(x,P(body(L.r)),"rgba(255,60,50,1)",rad*d,1); glowAt(x,P(body(L.w)),"rgba(255,255,255,1)",rad*.8*d,1); };
  const gearDraw=(x,P,body,G,k,night,d)=>{ if(k<=.02) return; x.strokeStyle=night?"#2a2d33":"#24272c"; x.lineWidth=2.2*d; for(const g of G){ const a=P(body([g[0],g[1],g[2]])), b=P(body([g[0],g[1]+(g[4]-g[1])*k,g[2]+(g[5]-g[2])*k])); if(a&&b){ x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); x.fillStyle="#15171a"; x.beginPath(); x.arc(b[0],b[1],Math.max(1.2,2.6*d*k*Math.min(1,60/b[2])),0,7); x.fill(); } } };
  function sky(x,W,H,hy,roll){ const sk=x.createLinearGradient(0,0,0,H); if(night){ sk.addColorStop(0,"#02040b"); sk.addColorStop(1,"#0c1626"); } else { sk.addColorStop(0,"#3f78b8"); sk.addColorStop(1,"#c9dcec"); } x.fillStyle=sk; x.fillRect(0,0,W,H);
    x.save(); x.translate(W/2,hy); x.rotate(roll); x.fillStyle=night?"#05080c":"#6f8d55"; x.fillRect(-W*1.5,0,W*3,H*2); x.restore();
    if(night){ x.fillStyle="#fff"; for(let i=0;i<70;i++){ x.globalAlpha=.25+.6*((i*37)%10)/10; x.fillRect(((i*73.7)%1+i*.618)%1*W,((i*31)%17)/17*hy*.95,S.dp,S.dp); } x.globalAlpha=1; } }
  // cámara de cabina: tú vuelas hacia +x a 100 kt; el interceptor se mueve respecto a ti
  function draw(S,dt,t){ const x=S.x, W=S.W, H=S.H, d=S.dp, F=Math.min(W,H)*1.05; T+=dt; cut=Math.max(0,cut-dt*2.2);
    x.setTransform(1,0,0,1,0,0);
    if(chase) drawChase(x,W,H,d,F); else drawCockpit(x,W,H,d,F);
    tag(x,W/2,18*d,(chase?"VISTA DESDE EL CAZA · ":"")+(night?"DE NOCHE":"DE DÍA"),{dp:d,fs:11,al:"c",c:"#ffd24d"});
    if(cut>0){ x.setTransform(1,0,0,1,0,0); x.fillStyle=`rgba(0,0,0,${(cut*.85).toFixed(3)})`; x.fillRect(0,0,W,H); }
    return true; }
  function drawCockpit(x,W,H,d,F){
    const yw=S.yaw*R, pt=S.pit*R, rollMe=(my===0&&(T%12)>7&&(T%12)<10&&sr!==3)?Math.sin(T*4)*.25:0;   // tu respuesta: alabeo
    const cy=Math.cos(yw), sy=Math.sin(yw), cp=Math.cos(pt), sp=Math.sin(pt), cr=Math.cos(rollMe), srr=Math.sin(rollMe);
    const P=p=>{ let X=p[0]*cy+p[2]*sy, Z=-p[0]*sy+p[2]*cy, Y=p[1]; const X2=X*cp+Y*sp, Y2=-X*sp+Y*cp; X=X2; Y=Y2; if(X<1) return null; let sx=Z/X*F, sy2=Y/X*F; const a=sx*cr-sy2*srr, b=sx*srr+sy2*cr; return [W/2+a,H*.45-b,X]; };
    const hz=P([1e5,-1200,0]); sky(x,W,H,hz?hz[1]:H*.5,rollMe);
    // pista delante y abajo (para la Serie 3)
    const rwy=[[3200,-1200,-25],[5200,-1200,-25],[5200,-1200,25],[3200,-1200,25]].map(P); if(rwy.every(Boolean)&&sr===3){ x.fillStyle=night?"#1a1e24":"#3c4046"; x.beginPath(); rwy.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(night) for(let i=0;i<=10;i++) for(const zz of [-25,25]){ const q=P([3200+i*200,-1200,zz]); glowAt(x,q,"#ffe9a8",3*d,1); } }
    // interceptor (caza naval)
    const ph=T%12; let pos, hd=0, pi=0, rl=0, gear=false, flash=false, land=false;
    if(sr===1){ pos=[60,8,-25]; if(ph<7){ rl=Math.sin(T*5)*.45; flash=true; } else { const k2=sst(7,12,ph); hd=k2*.6; pos=[60+k2*40,8,-25-k2*70]; } }
    else if(sr===2){ pos=[60,8,-25]; if(ph>3){ const k2=sst(3,7,ph); hd=k2*1.7; pi=k2*.5; rl=-k2*1.0; pos=[60+k2*60,8+k2*90,-25-k2*80]; } }
    else { gear=true; land=true; const k2=sst(0,12,ph); pos=[70+k2*2000,8-k2*700,-25+k2*10]; pi=-.12; }
    const Wv=[]; const body=meshDraw(x,P,NAVJET,pos,hd,pi,rl,1,[132,140,150],night?.13:1,d,Wv);
    Wv.sort((a,b)=>b.z-a.z).forEach(o=>o.f());   // más lejos primero (aquí z = distancia)
    if(gear) gearDraw(x,P,body,NL.gear,1,night,d);
    const irr=flash?(((Math.sin(T*7.3)+Math.sin(T*3.1)+Math.sin(T*11.7))>.6)):true;
    lights(x,P,body,NL,irr,night?16:9,d);
    if(land) glowAt(x,P(body(NL.land)),"rgba(255,250,220,1)",(night?30:18)*d,1);
    // tu morro y tus puntas de ala
    x.save(); x.translate(W/2,H); x.rotate(rollMe); x.fillStyle=night?"#0a0e13":"#d9dde3"; x.beginPath(); x.moveTo(-W*.6,0); x.lineTo(-W*.6,-H*.1); x.lineTo(-W*.08,-H*.16); x.lineTo(W*.08,-H*.16); x.lineTo(W*.6,-H*.1); x.lineTo(W*.6,0); x.closePath(); x.fill(); x.restore();
    glowAt(x,[W*.04,H*.88],"rgba(255,60,50,1)",14*d,1); glowAt(x,[W*.96,H*.88],"rgba(60,255,120,1)",14*d,1); }
  // vista desde el caza: el civil delante y a la derecha, haciendo su señal; el caza en primer plano
  function drawChase(x,W,H,d,F){
    const G=-450, CY=0, cyc=my===4?20:12, tau=T%cyc;
    const FP=[-34,5+Math.sin(T*.9)*.4,-16], C=[FP[0]-20,FP[1]+7,FP[2]+3], by=Math.atan2(-C[2],-C[0])/R-8, bp=Math.atan2(-C[1],Math.hypot(C[0],C[2]))/R+(my===4?-6:0);
    const yw=(by+S.yaw)*R, pt=(bp+S.pit)*R, cy=Math.cos(yw), sy=Math.sin(yw), cp=Math.cos(pt), sp=Math.sin(pt);
    const P=p=>{ const vx=p[0]-C[0], vy=p[1]-C[1], vz=p[2]-C[2]; const X=vx*cy+vz*sy, Z=-vx*sy+vz*cy, X2=X*cp+vy*sp, Y2=-X*sp+vy*cp; if(X2<1) return null; return [W/2+Z/X2*F,H*.5-Y2/X2*F,X2]; };
    const hz=P([C[0]+1e5*cy,G,C[2]+1e5*sy]); sky(x,W,H,hz?hz[1]:H*.5,0);
    // pista que pasa por debajo (Serie 4): el civil vuela a 1 000–2 000 ft sobre ella
    let over=false;
    if(my===4){ const xa=500-200*tau, L=3000; over=xa<0&&xa+L>0; const x0=Math.max(xa,C[0]+60), q=x0<xa+L?[[x0,G,-30],[xa+L,G,-30],[xa+L,G,30],[x0,G,30]].map(P):[null];
      if(q.every(Boolean)){ x.fillStyle=night?"#1a1e24":"#41454b"; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); }
      for(let i=0;i<=L;i+=150){ const a=P([xa+i,G,0]), b=P([xa+i+70,G,0]); if(a&&b&&!night){ x.strokeStyle="rgba(255,255,255,.8)"; x.lineWidth=Math.max(1,d*600/a[2]); x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); }
        if(night) for(const zz of [-30,30]) glowAt(x,P([xa+i,G,zz]),"#ffe9a8",Math.max(1.5,3*d*700/Math.max(700,Math.abs(xa+i-C[0])+400)),1); } }
    // el civil (reactor regional) y el caza, ordenados juntos por distancia
    const Wv=[], civ=[0,CY,0], gk=my===4?1-sst(.5,2.5,tau):0;
    const bc=meshDraw(x,P,CIVJET,civ,0,0,0,1,[236,238,242],night?.12:1,d,Wv), bf=meshDraw(x,P,NAVJET,FP,0,.02,Math.sin(T*.7)*.03,1,[132,140,150],night?.13:1,d,Wv);
    Wv.sort((a,b)=>b.z-a.z).forEach(o=>o.f());
    gearDraw(x,P,bc,CL.gear,gk,night,d);
    // luces del civil según su señal
    const reg=Math.floor(T*1.25)%2===0, irr=(Math.sin(T*9.1)+Math.sin(T*4.3)+Math.sin(T*13.7))>.5, blink=Math.floor(T*4)%2===0;
    const allOn=my===5?reg:my===6?irr:true, landOn=my===4?(over&&blink):my===5?reg:my===6?irr:false, R0=night?16:10;
    lights(x,P,bc,CL,allOn,R0,d);
    if(allOn&&((T%1.2)<.15)){ glowAt(x,P(bc(CL.bt)),"rgba(255,40,30,1)",R0*1.1*d,1); glowAt(x,P(bc(CL.bb)),"rgba(255,40,30,1)",R0*1.1*d,1); }
    if(landOn) for(const lp of CL.land) glowAt(x,P(bc(lp)),"rgba(255,250,220,1)",(night?26:13)*d,1);
    // luces del caza y brillo de las toberas
    lights(x,P,bf,NL,true,night?11:7,d); for(const n of NL.noz) glowAt(x,P(bf(n)),"rgba(255,150,70,1)",(night?9:5)*d,night?.9:.5);
    const what=my===4?(tau<2.5?"El civil sube el tren":over?"Destellos de las luces de aterrizaje sobre la pista (1 000–2 000 ft)":"Sigue en circuito sobre el aeródromo"):my===5?"Enciende y apaga todas sus luces con regularidad":"Destellos irregulares de todas sus luces";
    tag(x,W/2,H-16*d,`Serie ${my} · ${what}`,{dp:d,fs:11.5,al:"c",c:"#ffd24d"}); }
  const setChase=on=>{ if(on!==chase){ chase=on; cut=1; S.go(on?0:-30,on?0:4); } };
  const say=()=>{ if(qm) return; if(my){ const m=MINE[my]; u.out.innerHTML=`<b>${m.n}</b> (lo haces tú): ${m.sig}<br><b>Respuesta del interceptor</b>: ${m.resp}`; return; }
    const s=SR[sr]; u.out.innerHTML=`<b>${s.n}</b> · significa «${s.me}» ${s.sig}<br><b>Tu respuesta</b> (de día y de noche): ${s.resp}<br>Además (SERA.11015): sigue sus instrucciones, avisa al ATS, llama en <b>121,5 MHz</b> (o 243,0) y pon <b>7700</b> salvo otra instrucción del ATS.`; };
  u.qa("[data-s]").forEach(b=>b.addEventListener("click",()=>{ cnt++; sr=+b.dataset.s; my=0; T=0; setChase(false); press(u,"data-s",sr); press(u,"data-my",""); say(); }));
  u.qa("[data-my]").forEach(b=>b.addEventListener("click",()=>{ cnt++; my=+b.dataset.my; sr=my===4?3:1; T=0; setChase(true); press(u,"data-my",my); press(u,"data-s",""); say(); }));
  u.qa("[data-n]").forEach(b=>b.addEventListener("click",()=>{ night=+b.dataset.n; press(u,"data-n",night); }));
  const Q=quiz(u,QZ,c=>{ cnt++; sr=c.s.s; my=c.s.my||0; T=0; setChase(!!my); press(u,"data-s",""); press(u,"data-my",""); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); press(u,"data-s",sr); say(); } });
  say(); S.kick();
}};
})();

/* =====================================================================
   18 · PROYECCIONES CARTOGRÁFICAS EN 3D (061): Mercator (cilindro), Lambert cónica conforme (cono secante) y estereográfica polar (plano)
   Esfera de radio 1. Mercator y Lambert se colocan sobre su superficie con su fórmula matemática (no son proyecciones de luz);
   la estereográfica polar sí es geométrica: rayos desde el polo opuesto.
   ===================================================================== */
V.proj3d=(()=>{
const RD=Math.PI/180, P3=(la,lo)=>[Math.cos(la*RD)*Math.sin(lo*RD),Math.sin(la*RD),Math.cos(la*RD)*Math.cos(lo*RD)];
const MERC=la=>Math.log(Math.tan(Math.PI/4+la*RD/2)), ML=70;
// Lambert con paralelos estándar 30° y 60° N; cono geométrico secante por esos dos paralelos (semiángulo 45°, vértice en y = 1,366)
const S1=30, S2=60, NL=Math.log(Math.cos(S1*RD)/Math.cos(S2*RD))/Math.log(Math.tan(Math.PI/4+S2*RD/2)/Math.tan(Math.PI/4+S1*RD/2));
const RHO=la=>Math.pow(Math.tan(Math.PI/4+la*RD/2),-NL), AY=.5+Math.cos(S1*RD)*1, SL1=Math.hypot(Math.cos(S1*RD),AY-Math.sin(S1*RD)), GA=Math.atan2(Math.cos(S1*RD),AY-Math.sin(S1*RD));
const SLANT=la=>RHO(la)/RHO(S1)*SL1;
const ON={m:(la,lo)=>Math.abs(la)>ML?null:[Math.sin(lo*RD),MERC(la),Math.cos(lo*RD)],
          l:(la,lo)=>la<0||la>88?null:(s=>[s*Math.sin(GA)*Math.sin(lo*RD),AY-s*Math.cos(GA),s*Math.sin(GA)*Math.cos(lo*RD)])(SLANT(la)),
          p:(la,lo)=>la<15?null:(r=>[r*Math.sin(lo*RD),1,r*Math.cos(lo*RD)])(2*Math.tan((90-la)*RD/2))};
const K={m:la=>1/Math.cos(la*RD), l:la=>(RHO(la)/Math.cos(la*RD))/(RHO(S1)/Math.cos(S1*RD)), p:la=>2/(1+Math.sin(la*RD))};
const NAME={m:"Mercator · cilíndrica",l:"Lambert cónica conforme · cono secante",p:"Estereográfica polar · plano tangente"};
const ROUTE={ny:[[40.47,-3.56],[40.64,-73.78],"Madrid → Nueva York"],ty:[[40.47,-3.56],[35.77,140.39],"Madrid → Tokio"]};
const gc=(A,B,n)=>{ const a=P3(...A), b=P3(...B), om=Math.acos(Math.max(-1,Math.min(1,vdot(a,b)))), s=Math.sin(om); return Array.from({length:n+1},(_,i)=>{ const t=i/n, p=vadd(vmul(a,Math.sin((1-t)*om)/s),vmul(b,Math.sin(t*om)/s)); return [Math.asin(p[1])/RD,Math.atan2(p[0],p[2])/RD]; }); };
const rl=(A,B,n)=>{ let dl=B[1]-A[1]; if(dl>180) dl-=360; if(dl<-180) dl+=360; const y0=MERC(A[0]), y1=MERC(B[0]); return Array.from({length:n+1},(_,i)=>{ const t=i/n, y=y0+(y1-y0)*t; return [(2*Math.atan(Math.exp(y))-Math.PI/2)/RD,A[1]+dl*t]; }); };
const QZ=[
 {q:"En <b>Mercator</b>, ¿qué línea es recta?",o:["La loxodrómica (rhumb line)","La ortodrómica (great circle)","Las dos"],a:0,e:"Mercator: meridianos paralelos y rumbo constante = <b>recta</b>. La ortodrómica sale curva, <b>cóncava hacia el ecuador</b>.",s:{p:"m"}},
 {q:"¿Dónde es exacta la escala en <b>Mercator</b>?",o:["En el ecuador (y crece con la secante de la latitud)","En los paralelos estándar","En el polo"],a:0,e:"Cilindro tangente en el ecuador: escala exacta allí y crece con <b>sec φ</b>: a 60° es el doble.",s:{p:"m",la:60}},
 {q:"En la <b>Lambert</b>, ¿dónde es exacta la escala?",o:["En los dos paralelos estándar; entre ellos algo menor","En el ecuador","Solo en el paralelo de origen"],a:0,e:"Cono <b>secante</b>: corta la Tierra en los dos paralelos estándar. Entre ellos la escala es algo <b>menor</b> que 1 y fuera, algo mayor.",s:{p:"l",la:45}},
 {q:"En la <b>Lambert</b>, ¿qué forma tiene la ortodrómica?",o:["Casi recta (ligeramente cóncava al paralelo de origen)","Una curva cóncava al ecuador","Una espiral"],a:0,e:"Clave ATPL: <b>Lambert = great circle ≈ recto</b>; la loxodrómica es <b>cóncava al polo</b>.",s:{p:"l"}},
 {q:"Convergencia de la carta en una <b>Lambert</b>:",o:["Δlongitud × n (constante del cono = sen del paralelo de origen)","Δlongitud × sen de la latitud media","Cero: los meridianos son paralelos"],a:0,e:"En la Lambert la convergencia de la carta es <b>constante</b>: Δλ × n, con n = sen φ₀ (paralelo de origen).",s:{p:"l"}},
 {q:"¿Desde dónde se proyecta la <b>estereográfica polar</b>?",o:["Desde el polo opuesto, sobre un plano tangente al polo","Desde el centro de la Tierra","Desde el infinito"],a:0,e:"Rayos desde el <b>polo opuesto</b>: por eso es conforme. Escala exacta en el polo y crece al alejarse (k = 2 / (1 + sen φ)).",s:{p:"p"}},
 {q:"En la <b>estereográfica polar</b>, la ortodrómica cerca del polo es…",o:["Casi recta","Una curva cóncava al ecuador","Un círculo alrededor del polo"],a:0,e:"Cerca del polo la ortodrómica es <b>casi recta</b> y la loxodrómica, cóncava al polo. Convergencia de la carta = Δλ (n = 1).",s:{p:"p"}},
 {q:"¿Qué tienen en común las tres proyecciones de la carta aeronáutica?",o:["Son conformes: los ángulos se conservan","Son equivalentes: las áreas se conservan","La escala es la misma en toda la carta"],a:0,e:"Mercator, Lambert y estereográfica polar son <b>conformes</b> (ortomórficas): rumbos y formas pequeñas correctos.",s:{p:"m"}}];
return {t:"3D · Proyecciones: Mercator, Lambert y estereográfica polar",
cap:"Esfera de radio 1. En Mercator y Lambert cada punto se coloca en su superficie con la fórmula de la proyección (no son proyecciones de luz); la estereográfica polar sí lo es, desde el polo opuesto. Lambert de ejemplo con paralelos estándar 30° y 60° N. Arrastra para girar.",
init(el){
  const ctl=row("Proyección",bt("data-p","m","Mercator",1)+bt("data-p","l","Lambert")+bt("data-p","p","Estereográfica polar")+bt("data-m","quiz","Ponme a prueba"))
   +row("Ruta",Object.keys(ROUTE).map((k,i)=>bt("data-r",k,ROUTE[k][2],!i)).join("")+`<label class="v3k"><input type="checkbox" data-rays checked> Rayos de proyección</label>`)
   +row("",sl("la","Latitud para leer la escala",0,85,60,1))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Globo terrestre dentro de la superficie de proyección: cilindro, cono o plano",ctl,this.cap);
  let pj="m", rk="ny", rays=true, la=60, qm=false;
  const S=orbit(u.c,{yaw:-25,pit:18,ar:.66,hmin:320,hmax:520,pmin:-30,pmax:89,draw});
  function draw(S){ const x=S.x, W=S.W, H=S.H, d=S.dp, k=Math.min(W,H)*(pj==="m"?.22:.27), T=pj==="m"?[0,.1,0]:pj==="l"?[0,.55,0]:[0,.4,0];
    S.cam(k,W*.5,H*.52,T,12); const P=S.P;
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0b1626"); g.addColorStop(1,"#13263b"); x.fillStyle=g; x.fillRect(0,0,W,H);
    const back=p=>vdot(p,S.eye)<0;
    const ln=(pts,c,w,al,dash)=>{ x.strokeStyle=c; x.lineWidth=(w||1)*d; x.globalAlpha=al==null?1:al; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); let on=false; for(const p of pts){ if(!p){ on=false; continue; } const q=P(p); on?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); on=true; } x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
    const lb=(p,t,c)=>{ if(!p) return; const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:11,al:"c",c:c||"#fff"}); };
    // superficie de proyección (translúcida, por bandas)
    const surf=[], band=(f,la0,la1)=>{ for(let lo=-180;lo<180;lo+=15){ const a=f(la0,lo), b=f(la0,lo+15), c=f(la1,lo+15), e=f(la1,lo); if(a&&b&&c&&e){ const q=[a,b,c,e].map(P); surf.push({z:q.reduce((s,v)=>s+v[2],0)/4,q}); } } };
    if(pj==="m") for(let l=-ML;l<ML;l+=10) band(ON.m,l,l+10); else if(pj==="l") for(let l=0;l<88;l+=8) band(ON.l,l,Math.min(88,l+8)); else for(let l=15;l<90;l+=5) band(ON.p,l,l+5);
    // globo: cara oculta primero
    const sph=(f)=>{ for(let lo=-180;lo<180;lo+=30){ const pts=[]; for(let l=-90;l<=90;l+=5){ const p=P3(l,lo); pts.push(f(p)?p:null); } ln(pts,"#8fb3d6",1,.55); } for(let l=-60;l<=60;l+=30){ const pts=[]; for(let lo=-180;lo<=180;lo+=5){ const p=P3(l,lo); pts.push(f(p)?p:null); } ln(pts,l===0?"#ffffff":"#8fb3d6",l===0?1.6:1,.55); } };
    sph(back);
    surf.sort((a,b)=>a.z-b.z).forEach(s=>{ x.globalAlpha=.16; x.fillStyle="#ffd24d"; x.beginPath(); s.q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); x.globalAlpha=1; });
    { const og=x.createRadialGradient(...P([0,0,0]).slice(0,2),0,...P([0,0,0]).slice(0,2),k); og.addColorStop(0,"rgba(47,111,174,.55)"); og.addColorStop(1,"rgba(23,63,109,.35)"); const c0=P([0,0,0]); x.fillStyle=og; x.beginPath(); x.arc(c0[0],c0[1],k,0,7); x.fill(); }
    sph(p=>!back(p));
    // meridianos y paralelos sobre la superficie
    const F=ON[pj];
    for(let lo=-180;lo<180;lo+=30){ const pts=[]; for(let l=-90;l<=90;l+=2) pts.push(F(l,lo)); ln(pts,"#ffe7a0",1.2,.85); }
    const pars=pj==="m"?[-60,-30,0,30,60]:pj==="l"?[0,15,30,45,60,75]:[20,30,45,60,75];
    for(const l of pars){ const pts=[]; for(let lo=-180;lo<=180;lo+=4) pts.push(F(l,lo)); const std=(pj==="l"&&(l===S1||l===S2))||(pj==="m"&&l===0); ln(pts,std?"#6ee7a0":"#ffe7a0",std?3:1.2,std?1:.85); }
    if(pj==="p") glowAt(x,P([0,1,0]),"rgba(110,231,160,1)",10*d,1);
    // latitud elegida: anillo en el globo y en la superficie, con su escala
    { const pts=[], pts2=[]; for(let lo=-180;lo<=180;lo+=4){ pts.push(P3(la,lo)); pts2.push(F(la,lo)); } ln(pts,"#ff8a80",2,.9,[4,3]); ln(pts2,"#ff8a80",2.4,1); lb(F(la,60)||P3(la,60),`${la}° · escala ×${f2p(K[pj](la))}`,"#ffc0b8"); }
    // rayos de la estereográfica (desde el polo sur)
    if(pj==="p"&&rays) for(const [l,lo] of [[30,0],[45,90],[60,-90],[75,180],[30,180]]){ const a=[0,-1,0], b=ON.p(l,lo); ln([a,P3(l,lo),b],"#9fe0ff",1.2,.8,[5,4]); }
    // rutas: en el globo y en la superficie
    const R=ROUTE[rk], G=gc(R[0],R[1],80), L=rl(R[0],R[1],80);
    ln(G.map(q=>P3(...q)),"#ff6b6b",2,.55); ln(L.map(q=>P3(...q)),"#55d0ff",2,.55);
    ln(G.map(q=>F(...q)),"#ff6b6b",3.2); ln(L.map(q=>F(...q)),"#55d0ff",3.2);
    lb(F(...R[0]),"Madrid","#fff"); lb(F(...R[1]),R[2].split("→ ")[1],"#fff");
    lb(pj==="m"?[0,MERC(ML)+.15,1]:pj==="l"?[0,AY+.12,0]:[0,1.08,-1.9],NAME[pj],"#ffd24d");
    // leyenda
    const fs=11.5*d; x.font=`600 ${fs}px system-ui,sans-serif`; let y=H-10*d-2*fs*1.5; for(const [c,t] of [["#ff6b6b","Ortodrómica · great circle"],["#55d0ff","Loxodrómica · rhumb line"],["#6ee7a0",pj==="m"?"Escala exacta: ecuador":pj==="l"?"Escala exacta: paralelos estándar 30° y 60°":"Escala exacta: el polo"]]){ x.fillStyle="rgba(8,16,28,.75)"; x.fillRect(8*d,y-fs*.85,x.measureText(t).width+30*d,fs*1.3); x.fillStyle=c; x.fillRect(12*d,y-fs*.25,14*d,3*d); x.fillStyle="#e9f0f7"; x.textBaseline="middle"; x.fillText(t,30*d,y); y+=fs*1.5; }
    return false; }
  function f2p(v){ return (Math.round(v*100)/100).toString().replace(".",","); }
  const say=()=>{ if(qm) return; const kk=f2p(K[pj](la));
    u.out.innerHTML=pj==="m"?`<b>Mercator</b>: cilindro tangente en el ecuador. Meridianos <b>rectas paralelas</b> (convergencia de la carta 0) y paralelos cada vez más separados. <b>Loxodrómica recta</b>; ortodrómica <b>cóncava al ecuador</b>. Escala exacta en el ecuador y crece con sec φ: a ${la}° vale <b>×${kk}</b>. Uso hasta unos 70°.`
     :pj==="l"?`<b>Lambert cónica conforme</b>: cono <b>secante</b> en los paralelos estándar <b>30° y 60°</b> (en verde). Meridianos rectas que convergen; convergencia de la carta <b>constante = Δλ × n</b> (aquí n ≈ ${f2p(NL)}). <b>Ortodrómica ≈ recta</b>; loxodrómica <b>cóncava al polo</b>. Escala a ${la}°: <b>×${kk}</b> (menor que 1 entre los paralelos estándar). Buena entre 30° y 70°.`
     :`<b>Estereográfica polar</b>: plano tangente en el polo y rayos desde el <b>polo opuesto</b> (azules). Meridianos rectas radiales; convergencia de la carta = <b>Δλ</b> (n = 1). Cerca del polo la <b>ortodrómica es casi recta</b> y la loxodrómica, cóncava al polo. Escala exacta en el polo; a ${la}°: <b>×${kk}</b>. Uso de 70° a 90°.`; };
  const I=u.q('[data-k="la"]'), O=u.q('[data-o="la"]'); const setLa=v=>{ la=+v; I.value=la; O.textContent=la+"°"; say(); S.kick(); }; I.addEventListener("input",()=>setLa(I.value));
  const setP=p=>{ pj=p; press(u,"data-p",p); S.go(p==="p"?-25:-25,p==="p"?38:18); say(); S.kick(); };
  u.qa("[data-p]").forEach(b=>b.addEventListener("click",()=>{ if(qm){ qm=false; press(u,"data-m","x"); Q.stop(); } setP(b.dataset.p); }));
  u.qa("[data-r]").forEach(b=>b.addEventListener("click",()=>{ rk=b.dataset.r; press(u,"data-r",rk); S.kick(); }));
  u.q("[data-rays]").addEventListener("change",e=>{ rays=e.target.checked; S.kick(); });
  const Q=quiz(u,QZ,c=>{ pj=c.s.p; press(u,"data-p",pj); if(c.s.la!=null){ la=c.s.la; I.value=la; O.textContent=la+"°"; } S.go(-25,pj==="p"?38:18); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  setLa(60); setP("m");
}};
})();

/* =====================================================================
   19 · SISTEMA VESTIBULAR Y DESORIENTACIÓN EN 3D (040): canales semicirculares, endolinfa y cúpula, otolitos
   Modelo de primer orden: la endolinfa alcanza la velocidad del canal con una constante de tiempo de unos segundos (escena acelerada).
   ===================================================================== */
V.vest3d=(()=>{
const PH=[
 {k:"in",n:"1 · Empiezas a virar",d:16},{k:"sus",n:"2 · Viraje mantenido"},{k:"out",n:"3 · Nivelas (somatogirálica)"},{k:"lean",n:"4 · The leans",d:16},{k:"sg",n:"5 · Aceleras (somatográvica)",d:10}];
const QZ=[
 {q:"Empiezas un viraje. ¿Qué hace la endolinfa del canal horizontal?",o:["Se queda atrás por inercia, dobla la cúpula y notas el giro","Gira a la vez que el canal: no notas nada","Se mueve hacia delante del canal"],a:0,e:"Al <b>acelerar</b> el giro, el canal gira y la endolinfa se retrasa: dobla la <b>cúpula</b> y el cerebro nota el giro correctamente.",s:"in"},
 {q:"Tras unos 20 s de viraje a ritmo constante…",o:["La endolinfa gira con el canal, la cúpula vuelve al centro y sientes que vas recto","Sigues notando el giro igual","Notas que el giro aumenta"],a:0,e:"Los canales solo detectan <b>aceleraciones angulares</b>. Con giro constante la endolinfa se iguala y la sensación desaparece.",s:"sus"},
 {q:"Sales de un viraje largo y nivelas. ¿Qué sientes?",o:["Que giras hacia el lado contrario","Que sigues recto, como es real","Que el morro sube"],a:0,e:"Ilusión <b>somatogirálica</b>: al frenar el giro la endolinfa sigue moviéndose y dobla la cúpula al otro lado. La tentación de volver a virar lleva a la <b>espiral mortal</b>.",s:"out"},
 {q:"<b>The leans</b>: un alabeo muy lento no se nota; al corregir rápido a nivelado…",o:["Sientes que estás alabeado hacia el otro lado y te inclinas hacia el lado original","Sientes el alabeo real","Sientes que el morro baja"],a:0,e:"El alabeo lento quedó <b>por debajo del umbral</b> (unos 0,5 °/s²). La corrección sí se nota, así que el cerebro cree que ahora estás inclinado al lado contrario.",s:"lean"},
 {q:"Despegue o motor y al aire de noche, acelerando fuerte. ¿Qué sientes?",o:["Que el morro sube (ilusión somatográvica)","Que el morro baja","Que giras"],a:0,e:"Los <b>otolitos</b> no distinguen aceleración de inclinación: la aceleración hacia delante se siente como <b>morro arriba</b>. Si picas para corregirlo, vas hacia el suelo.",s:"sg"},
 {q:"¿Qué detecta cada parte del oído interno?",o:["Canales: aceleración angular · otolitos: aceleración lineal y gravedad","Canales: aceleración lineal · otolitos: giros","Los dos detectan velocidad constante"],a:0,e:"Tres <b>canales semicirculares</b> a 90° (aceleración angular) y dos <b>otolitos</b>, utrículo y sáculo (aceleración lineal y gravedad).",s:"in"}];
const TXT={
 in:"<b>Empiezas a virar</b>: el canal horizontal gira con la cabeza y la <b>endolinfa se queda atrás</b> por inercia. Dobla la <b>cúpula</b> y el cerebro nota el giro: <span class=\"ok\">sensación correcta</span>.",
 sus:"<b>Viraje mantenido</b>: tras unos <b>20 s</b> la endolinfa ya gira igual que el canal, la cúpula vuelve al centro y <b class=\"bad\">sientes que vas recto</b> aunque sigas virando.",
 out:"<b>Nivelas</b> tras el viraje largo: el canal se para pero la endolinfa sigue girando y dobla la cúpula al <b>lado contrario</b>: <b class=\"bad\">sientes que viras al otro lado</b> (ilusión <b>somatogirálica</b>). Si corriges por sensación vuelves a entrar en el viraje original: <b>espiral mortal</b>. Mira los instrumentos.",
 lean:"<b>The leans</b>: el avión se inclina tan despacio que queda <b>por debajo del umbral</b> de los canales (unos 0,5 °/s²) y no lo notas. Al ver el horizonte artificial corriges rápido a nivelado: esa corrección sí se nota y <b class=\"bad\">sientes que estás alabeado al otro lado</b>, así que te inclinas hacia el lado original.",
 sg:"<b>Aceleración fuerte</b> (despegue, motor y al aire): la inercia empuja la membrana de los <b>otolitos</b> hacia atrás, igual que si inclinaras la cabeza atrás. <b class=\"bad\">Sientes el morro arriba</b> (ilusión <b>somatográvica</b>); si picas para corregirlo, vas hacia el suelo, sobre todo de noche."};
return {t:"3D · Oído interno: canales semicirculares, otolitos y desorientación",
cap:"Modelo esquemático del laberinto derecho, muy aumentado y con la escena acelerada. Los canales miden aceleración angular y los otolitos aceleración lineal y gravedad; ninguno mide posición. Umbral y tiempos como en el temario: unos 0,5 °/s² y unos 20 s para que la endolinfa se iguale.",
init(el){
  const ctl=row("Fase",PH.map((p,i)=>bt("data-ph",p.k,p.n,!i)).join(""))+row("",`<button type="button" data-rp>⟲ Repetir</button>`+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Laberinto del oído interno en 3D con los tres canales semicirculares, la endolinfa y los otolitos",ctl,this.cap);
  let ph="in", T=0, qm=false, ang=0, om=0, ome=0, rollR=0, rollP=0, relA=0, relR=0, rRate=0;
  const S=orbit(u.c,{yaw:-35,pit:20,ar:w=>w<620?1.2:.62,hmin:320,hmax:560,pmin:-20,pmax:80,draw}); S.anim=true;
  const ring=(c,n,u0,v0,r)=>Array.from({length:n+1},(_,i)=>{ const a=i/n*2*Math.PI; return vadd(c,vadd(vmul(u0,r*Math.cos(a)),vmul(v0,r*Math.sin(a)))); });
  // canales (centro, ejes del plano): horizontal, anterior y posterior, a 90°
  const s2=Math.SQRT1_2, CAN=[{k:"h",n:"canal horizontal (lateral)",c:[.55,0,0],u:[1,0,0],v:[0,0,1],col:[255,170,80]},{k:"a",n:"canal anterior",c:[0,.6,.35],u:[s2,0,s2],v:[0,1,0],col:[110,200,255]},{k:"p",n:"canal posterior",c:[0,.6,-.35],u:[s2,0,-s2],v:[0,1,0],col:[160,230,140]}];
  function step(dt){ T+=dt; const deg=Math.PI/180;
    // velocidad del canal (giro de la cabeza) según la fase
    if(ph==="in"){ om=T<2?T*.6:1.2; } else if(ph==="sus"){ om=1.2; } else if(ph==="out"){ om=T<1.2?1.2*(1-T/1.2):0; } else om=0;
    const tau=ph==="sus"?1.2:2.2; ome+=(om-ome)*Math.min(1,dt/tau); ang+=om*dt;
    if(ph==="lean"){ const p0=rollP; rollR=T<10?20*T/10:T<11.5?20*(1-(T-10)/1.5):0; rollP=T<10?0:T<11.5?-20*(T-10)/1.5:-20*Math.max(0,1-(T-11.5)/6); rRate=dt>0?(rollP-p0)/dt:0; relR+=rRate*dt/12; } else rRate=0;
    relA+=(ome-om)*dt*1.4;
    const P=PH.find(p=>p.k===ph); if(P.d&&T>P.d){ T=0; if(ph==="in"){ om=0; ome=0; } } }
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp; step(Math.min(dt,.05)); const nar=W/d<620, k=nar?Math.min(W,H*.62)*.4:Math.min(W*.62,H)*.42;
    S.cam(k,nar?W*.5:W*.36,nar?H*.34:H*.52,[0,.35,0],8); const yaw=ph==="lean"||ph==="sg"?0:ang, cy=Math.cos(yaw), sy=Math.sin(yaw), Rot=p=>[p[0]*cy+p[2]*sy,p[1],-p[0]*sy+p[2]*cy], P=p=>S.P(Rot(p));
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#121d2b"); g.addColorStop(1,"#0b1520"); x.fillStyle=g; x.fillRect(0,0,W,H);
    const items=[];
    // vestíbulo (utrículo y sáculo) y cóclea
    const vb=P([0,0,0]); items.push({z:vb[2],f:()=>{ const gr=x.createRadialGradient(vb[0]-k*.08,vb[1]-k*.08,2,vb[0],vb[1],k*.26); gr.addColorStop(0,"#f3e6d2"); gr.addColorStop(1,"#b99c7a"); x.fillStyle=gr; x.beginPath(); x.ellipse(vb[0],vb[1],k*.26,k*.2,0,0,7); x.fill(); }});
    { const pts=[]; for(let i=0;i<=80;i++){ const a=i/80*Math.PI*5, r=.32*(1-i/95); pts.push([-.35+r*Math.cos(a)*.6,-.35+r*Math.sin(a)*.6,-.15-i*.003]); } const q=pts.map(P); items.push({z:q[0][2],f:()=>{ x.strokeStyle="#d9c3a5"; x.lineWidth=9*d; x.lineCap="round"; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); }}); }
    // canales: tubo grueso por segmentos
    const act=ph==="lean"?"a":ph==="sg"?"":"h";
    for(const C of CAN){ const pts=ring(C.c,60,C.u,C.v,.55), q=pts.map(P), on=C.k===act;
      for(let i=0;i<60;i++){ const a=q[i], b=q[i+1]; items.push({z:(a[2]+b[2])/2,f:()=>{ x.strokeStyle=`rgba(${C.col.join(",")},${on?.95:.45})`; x.lineWidth=(on?13:10)*d; x.lineCap="round"; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); }}); }
      // cúpula en la ampolla (al principio del anillo) doblada por la endolinfa
      const rel=C.k==="h"?(ome-om):C.k==="a"&&ph==="lean"?Math.max(-1.2,Math.min(1.2,rRate/12)):0, a0=pts[2], cup=P(a0);
      items.push({z:cup[2]+.01,f:()=>{ x.save(); x.translate(cup[0],cup[1]); x.rotate(-rel*.9); x.fillStyle=on?"#ffffff":"rgba(255,255,255,.6)"; x.beginPath(); x.ellipse(0,0,3*d,11*d,0,0,7); x.fill(); x.restore(); }});
      // endolinfa: partículas dentro del canal activo
      if(on){ for(let j=0;j<14;j++){ const base=j/14*2*Math.PI, off=(C.k==="h"?relA:relR)+base; const p=vadd(C.c,vadd(vmul(C.u,.55*Math.cos(off)),vmul(C.v,.55*Math.sin(off)))), q2=P(p);
          items.push({z:q2[2]+.02,f:()=>{ x.fillStyle="#fffbe0"; x.beginPath(); x.arc(q2[0],q2[1],2.6*d,0,7); x.fill(); }}); } } }
    // otolitos (utrículo): membrana con cristales; se desplaza atrás al acelerar
    const acc=ph==="sg"?Math.min(1,T/2)*(T<8?1:Math.max(0,1-(T-8)/2)):0, sh=-.12*acc, oc=[[ -.12+sh,.02,-.08],[.12+sh,.02,-.08],[.12+sh,.02,.08],[-.12+sh,.02,.08]].map(P);
    items.push({z:P([0,.05,0])[2]+.05,f:()=>{ x.fillStyle=ph==="sg"?"#fff2b0":"rgba(255,242,176,.7)"; x.beginPath(); oc.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); for(let i=0;i<9;i++){ const q=P([-.09+sh+(i%3)*.09,.04,-.05+Math.floor(i/3)*.05]); x.fillStyle="#c9a24a"; x.fillRect(q[0]-2*d,q[1]-2*d,4*d,4*d); } }});
    items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
    for(const C of CAN){ const q=P(vadd(C.c,vmul(C.v,.72))); if(C.k===act||W/d>620) tag(x,q[0],q[1],C.n,{dp:d,fs:10.5,al:"c",c:C.k===act?"#ffd24d":"#cfd8e3"}); }
    { const q=P([0,-.05,.3]); tag(x,q[0],q[1],"otolitos (utrículo)",{dp:d,fs:10.5,al:"c",c:ph==="sg"?"#ffd24d":"#cfd8e3"}); }
    // panel: lo que hace el avión y lo que sientes
    const bx=nar?8*d:W*.7, bw=nar?W-16*d:W*.28, by=nar?H*.66:12*d, bh=nar?H*.34-8*d:H-24*d; x.fillStyle="rgba(8,16,28,.82)"; x.fillRect(bx,by,bw,bh);
    const plane=(cx,cyy,roll,pitch,lab,turn)=>{ const s=nar?Math.min(bw*.15,bh*.3):Math.min(bw*.32,bh*.14); x.save(); x.translate(cx,cyy); x.fillStyle="#22384f"; x.beginPath(); x.arc(0,0,s*1.25,0,7); x.fill();
      x.save(); x.beginPath(); x.arc(0,0,s*1.25,0,7); x.clip(); x.rotate(-roll*Math.PI/180); x.fillStyle="#3f78b8"; x.fillRect(-s*2,-s*2+pitch*s/14,s*4,s*2); x.fillStyle="#7a5a3a"; x.fillRect(-s*2,pitch*s/14,s*4,s*2); x.restore();
      x.strokeStyle="#ffd24d"; x.lineWidth=3*d; x.beginPath(); x.moveTo(-s*.8,0); x.lineTo(-s*.2,0); x.lineTo(0,s*.15); x.lineTo(s*.2,0); x.lineTo(s*.8,0); x.stroke();
      if(turn){ x.strokeStyle=turn>0?"#6ee7a0":"#ff8a80"; x.lineWidth=3*d; x.beginPath(); x.arc(0,0,s*1.45,-Math.PI/2,-Math.PI/2+turn*1.2,turn<0); x.stroke(); }
      x.restore(); x.font=`700 ${11*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.textAlign="center"; x.fillText(lab,cx,cyy+s*1.25+16*d); x.textAlign="left"; };
    const rb=ph==="in"||ph==="sus"?20:ph==="out"?Math.max(0,20*(1-T/1.2)):ph==="lean"?rollR:0;
    const realTurn=om>.05?Math.min(1,om):0, feltTurn=(om-ome);
    plane(nar?bx+bw*.27:bx+bw/2,nar?by+bh*.42:by+bh*.27,rb,0,"El avión",realTurn);
    plane(nar?bx+bw*.73:bx+bw/2,nar?by+bh*.42:by+bh*.7,ph==="lean"?rollP:ph==="out"&&feltTurn<-.15?-12:(ph==="in"&&feltTurn>.15?rb:0),ph==="sg"?acc*18:0,"Lo que sientes",Math.abs(feltTurn)>.12?Math.max(-1,Math.min(1,feltTurn)):0);
    return true; }
  const say=()=>{ if(qm) return; u.out.innerHTML=TXT[ph]; };
  const go=p=>{ ph=p; T=0; relA=0; relR=0; if(p==="in"){ om=0; ome=0; } if(p==="sus"){ om=1.2; ome=0; } if(p==="out"){ om=1.2; ome=1.2; } rollR=0; rollP=0; press(u,"data-ph",p); say(); S.kick(); };
  u.qa("[data-ph]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.ph)));
  u.q("[data-rp]").addEventListener("click",()=>go(ph));
  const Q=quiz(u,QZ,c=>{ go(c.s); press(u,"data-ph",""); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); press(u,"data-ph",ph); say(); } });
  go("in");
}};
})();

/* =====================================================================
   20 · GIRÓSCOPO EN 3D (022): rigidez en el espacio, precesión (la fuerza actúa 90° más allá) y deriva del DI
   Deriva aparente: earth rate 15 × sen λ °/h, transport wander Vew × tg λ / 60 °/h y tuerca de latitud.
   Signo: + = el eje del giróscopo gira en sentido horario visto desde arriba = la lectura del DI DISMINUYE.
   ===================================================================== */
V.gyro3d=(()=>{
const ER=15.04, rotA=(v,k,a)=>{ const c=Math.cos(a), s=Math.sin(a), kv=vcross(k,v), kd=vdot(k,v); return [v[0]*c+kv[0]*s+k[0]*kd*(1-c),v[1]*c+kv[1]*s+k[1]*kd*(1-c),v[2]*c+kv[2]*s+k[2]*kd*(1-c)]; };
const FOR={top:{a:[0,.7,0],n:"borde superior",tau:[0,0,1],b:[0,0,.7]},fr:{a:[0,0,.7],n:"borde delantero",tau:[0,-1,0],b:[0,-.7,0]}};
const QZ=[
 {q:"¿De qué depende la <b>rigidez</b> de un giróscopo?",o:["Masa, velocidad de giro y masa concentrada lejos del eje","Solo del tamaño de la caja","De la latitud y la velocidad del avión"],a:0,e:"Rigidez ∝ <b>momento de inercia × rpm</b>: más masa, más rpm y masa en el borde. Con el rotor parado no hay rigidez (pruébalo).",s:"rig"},
 {q:"Aplicas una fuerza al borde de un rotor que gira. ¿Dónde se nota el efecto?",o:["90° más allá en el sentido de giro","En el mismo punto","90° antes, en contra del giro"],a:0,e:"<b>Precesión</b>: el rotor se mueve como si la fuerza se aplicara <b>90° más allá en el sentido de rotación</b>.",s:"pre"},
 {q:"La velocidad de precesión es…",o:["Proporcional a la fuerza (par) e inversa a la rigidez","Independiente de las rpm","Proporcional a las rpm"],a:0,e:"ω<sub>prec</sub> = par ÷ (I·ω). Más rpm = <b>menos precesión</b> para la misma fuerza.",s:"pre"},
 {q:"Deriva aparente (earth rate) de un DI parado a <b>30° N</b>:",o:["≈ 7,5 °/h","15 °/h","0 °/h"],a:0,e:"15 × sen 30° = <b>7,5 °/h</b>. Es 15 °/h en el polo y 0 en el ecuador.",s:"dri",la:30},
 {q:"Hemisferio norte, DI sin corregir y avión parado. Con el tiempo, la lectura…",o:["Disminuye","Aumenta","No cambia"],a:0,e:"El eje se queda fijo en el espacio y la Tierra gira por debajo: visto desde arriba el giróscopo deriva en sentido horario y la <b>lectura baja</b>. En el hemisferio sur, sube.",s:"dri",la:50},
 {q:"DI con la tuerca de latitud ajustada a <b>50° N</b>, avión parado a <b>30° N</b>. Deriva:",o:["≈ 4 °/h y la lectura aumenta","≈ 4 °/h y la lectura disminuye","0 °/h"],a:0,e:"Tuerca: +15 × sen 50 ≈ +11,5 °/h. Earth rate: −15 × sen 30 = −7,5 °/h. Total ≈ <b>+4 °/h, la lectura aumenta</b> (sobrecorrige).",s:"dri",la:30,nut:50},
 {q:"<b>Transport wander</b> (vuelo hacia el este o el oeste) vale…",o:["Δlongitud × sen de la latitud media","Δlatitud × cos de la longitud","15 × cos λ"],a:0,e:"Es la convergencia de meridianos: <b>Δlong × sen λ</b> (por hora: Vew × tg λ ÷ 60). Hacia el este en el hemisferio norte se suma al earth rate.",s:"dri",la:50,gs:300},
 {q:"¿Dónde es <b>nula</b> la deriva aparente (earth rate) de un DI?",o:["En el ecuador","En los polos","A 45° de latitud"],a:0,e:"sen 0° = 0: en el ecuador el plano horizontal no gira alrededor de la vertical local.",s:"dri",la:0}];
return {t:"3D · Giróscopo: rigidez, precesión y deriva del DI",
cap:"Rotor esquemático (eje de giro en blanco). En «Deriva del DI» el tiempo va acelerado: 1 h de vuelo cada 2 s. Signo: deriva horaria vista desde arriba = la lectura del DI disminuye. No se incluye la deriva real por rozamientos (random wander).",
init(el){
  const ctl=row("Modo",bt("data-m","rig","Rigidez",1)+bt("data-m","pre","Precesión")+bt("data-m","dri","Deriva del DI")+bt("data-m","quiz","Ponme a prueba"))
   +row("",`<label class="v3k"><input type="checkbox" data-sp checked> Rotor girando</label>`,'data-g="rp"')
   +row("Fuerza",`<button type="button" data-f="top">Empuja el borde superior</button><button type="button" data-f="fr">Empuja el borde delantero</button><button type="button" data-f0>⟲ Rotor recto</button>`,'data-g="p" hidden')
   +row("",sl("la","Latitud (+N / −S)",-89,89,40,1)+sl("gs","Velocidad E (+) / O (−)",-600,600,0,10),'data-g="d" hidden')
   +row("",`<label class="v3k"><input type="checkbox" data-nut> Tuerca de latitud</label>`+sl("nl","Tuerca ajustada a",-89,89,40,1),'data-g="d" hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Giróscopo en 3D: rotor con su eje, fuerzas aplicadas y la Tierra con la deriva aparente del indicador de dirección",ctl,this.cap);
  let mode="rig", qm=false, spin=true, sa=0, T=0, cyaw=0, ryaw=0, L=[1,0,0], fk=null, ft=0, la=40, gs=0, nut=false, nl=40, hrs=0;
  const S=orbit(u.c,{yaw:-28,pit:16,ar:w=>w<620?1.05:.6,hmin:320,hmax:520,pmin:-60,pmax:80,draw}); S.anim=true; let lastLon=0;
  const rate=()=>{ const s=Math.sin(la*R), tr=gs*Math.tan(cl(la,-89,89)*R)/60, nc=nut?-ER*Math.sin(nl*R):0; return {er:ER*s,tr,nc,tot:ER*s+tr+nc}; };
  function rotor(x,P,c,ax,rad,on,d){ ax=vnorm(ax); let u0=vcross(ax,[0,1,0]); if(Math.hypot(...u0)<.1) u0=vcross(ax,[0,0,1]); u0=vnorm(u0); const v0=vcross(ax,u0), th=.09;
    const rim=(o)=>Array.from({length:49},(_,i)=>{ const a=i/48*2*Math.PI; return vadd(vadd(c,vmul(ax,o)),vadd(vmul(u0,rad*Math.cos(a)),vmul(v0,rad*Math.sin(a)))); });
    const fr=rim(th), bk=rim(-th), fq=fr.map(P), bq=bk.map(P), front=vdot(ax,S.eye)>0;
    const face=(q,col)=>{ x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); };
    face(front?bq:fq,"#5b6f86");
    for(let i=0;i<48;i++){ const a=front?bq:fq, b=front?fq:bq; x.fillStyle=i%6<3?"#8193a8":"#71849a"; x.beginPath(); x.moveTo(a[i][0],a[i][1]); x.lineTo(a[i+1][0],a[i+1][1]); x.lineTo(b[i+1][0],b[i+1][1]); x.lineTo(b[i][0],b[i][1]); x.closePath(); x.fill(); }
    const fq2=front?fq:bq, o=front?th:-th; face(fq2,"#a9b8c9"); x.strokeStyle="#e9f0f7"; x.lineWidth=1.5*d; x.beginPath(); fq2.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke();
    for(let j=0;j<4;j++){ const a=sa+j*Math.PI/2, p=P(vadd(vadd(c,vmul(ax,o*1.02)),vadd(vmul(u0,rad*.92*Math.cos(a)),vmul(v0,rad*.92*Math.sin(a))))), q=P(vadd(c,vmul(ax,o*1.02))); x.strokeStyle=on?"#ffd24d":"#33475e"; x.lineWidth=3*d; x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(p[0],p[1]); x.stroke(); }
    const e1=P(vadd(c,vmul(ax,1.15))), e0=P(vadd(c,vmul(ax,-1.15))); x.strokeStyle="#ffffff"; x.lineWidth=3*d; x.beginPath(); x.moveTo(e0[0],e0[1]); x.lineTo(e1[0],e1[1]); x.stroke(); x.fillStyle="#fff"; x.beginPath(); x.arc(e1[0],e1[1],4*d,0,7); x.fill();
    return {u0,v0}; }
  function arr(x,P,a,b,col,d,dash){ const p=P(a), q=P(b), g=Math.atan2(q[1]-p[1],q[0]-p[0]); x.strokeStyle=col; x.fillStyle=col; x.lineWidth=3*d; x.setLineDash(dash?[6*d,4*d]:[]); x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); x.setLineDash([]); x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(q[0]-11*d*Math.cos(g-.4),q[1]-11*d*Math.sin(g-.4)); x.lineTo(q[0]-11*d*Math.cos(g+.4),q[1]-11*d*Math.sin(g+.4)); x.closePath(); x.fill(); }
  function bg(x,W,H){ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0c1828"); g.addColorStop(1,"#14263a"); x.fillStyle=g; x.fillRect(0,0,W,H); }
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp; dt=Math.min(dt,.05); T+=dt; if(spin) sa+=dt*9; bg(x,W,H);
    if(mode==="dri") return drawDri(S,dt);
    const k=Math.min(W,H)*.34; S.cam(k,W*.5,H*.5,[0,0,0],8); const P=S.P;
    if(mode==="rig"){ cyaw=40*Math.sin(T*.7)*R; ryaw=spin?ryaw*Math.max(0,1-dt*.05):ryaw+(cyaw-ryaw)*Math.min(1,dt*8); L=[Math.cos(ryaw),0,-Math.sin(ryaw)];
      // caja / avión que gira alrededor del rotor
      const cy=Math.cos(cyaw), sy=Math.sin(cyaw), B=p=>[p[0]*cy+p[2]*sy,p[1],-p[0]*sy+p[2]*cy];
      const bx=[[-1.1,-.9,-.9],[1.1,-.9,-.9],[1.1,-.9,.9],[-1.1,-.9,.9],[-1.1,.9,-.9],[1.1,.9,-.9],[1.1,.9,.9],[-1.1,.9,.9]].map(B), E=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      x.strokeStyle="rgba(143,179,214,.7)"; x.lineWidth=1.5*d; for(const [a,b] of E){ const p=P(bx[a]), q=P(bx[b]); x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); }
      arr(x,P,B([-.2,.9,0]),B([1.25,.9,0]),"#55d0ff",d); { const q=P(B([1.3,1.05,0])); tag(x,q[0],q[1],"morro (la caja gira con el avión)",{dp:d,fs:10.5,al:"c",c:"#9fe0ff"}); }
      rotor(x,P,[0,0,0],L,.7,spin,d);
      { const q=P(vmul(L,1.35)); tag(x,q[0],q[1],spin?"eje fijo en el espacio":"el rotor parado gira con la caja",{dp:d,fs:11,al:"c",c:spin?"#6ee7a0":"#ff8a80"}); }
    } else {
      if(fk){ ft=Math.min(2.5,ft+dt); const ph=sst(0,2.5,ft)*35*R, F=FOR[fk]; L=spin?vnorm(vadd(vmul([1,0,0],Math.cos(ph)),vmul(F.tau,Math.sin(ph)))):rotA([1,0,0],F.tau,ph); }
      const g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,k*1.4); g.addColorStop(0,"rgba(255,210,77,.06)"); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(0,0,W,H);
      rotor(x,P,[0,0,0],L,.7,spin,d);
      if(spin){ const pts=[]; for(let i=0;i<=20;i++){ const a=-.6+i/20*1.2; pts.push(P([.25,.85*Math.cos(a+Math.PI/2),.85*Math.sin(a+Math.PI/2)])); } x.strokeStyle="#ffd24d"; x.lineWidth=2*d; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); const q=pts[20]; tag(x,q[0],q[1]-10*d,"sentido de giro",{dp:d,fs:10.5,al:"c",c:"#ffd24d"}); }
      for(const key of Object.keys(FOR)){ const F=FOR[key], on=key===fk||!fk; if(!on) continue; arr(x,P,vadd(F.a,[.65,0,0]),vadd(F.a,[.08,0,0]),"#ff6b6b",d); const q=P(vadd(F.a,[.7,.1,0])); tag(x,q[0],q[1],"fuerza ("+F.n+")",{dp:d,fs:10.5,al:"c",c:"#ffb3ad"});
        if(spin&&fk){ arr(x,P,vadd(F.b,[.65,0,0]),vadd(F.b,[.08,0,0]),"#6ee7a0",d,true); const r=P(vadd(F.b,[.75,-.12,0])); tag(x,r[0],r[1],"efecto: 90° más allá",{dp:d,fs:10.5,al:"c",c:"#b9f5cf"}); } }
    }
    return true; }
  function drawDri(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; hrs+=dt*.5; if(hrs>8) hrs=0; const rt=rate(), sp=ER*hrs, lon=sp+(Math.abs(la)<89?gs*hrs/(60*Math.cos(la*R)):0);
    const dL=lon-lastLon; lastLon=lon; S.yaw+=dL; S.tY=S.yaw;   // la cámara acompaña al punto, que gira con la Tierra
    const k=Math.min(W*(nar?.36:.3),H*.36); S.cam(k,nar?W*.5:W*.4,nar?H*.42:H*.5,[0,0,0],9); const P=S.P, P3=(a,b)=>[Math.cos(a*R)*Math.sin(b*R),Math.sin(a*R),Math.cos(a*R)*Math.cos(b*R)];
    const c0=P([0,0,0]), og=x.createRadialGradient(c0[0]-k*.3,c0[1]-k*.3,k*.1,c0[0],c0[1],k); og.addColorStop(0,"#2f6fae"); og.addColorStop(1,"#173f6d"); x.fillStyle=og; x.beginPath(); x.arc(c0[0],c0[1],k,0,7); x.fill();
    const vis=p=>vdot(p,S.eye)>-.05, ln=(pts,c,w)=>{ x.strokeStyle=c; x.lineWidth=w*d; x.beginPath(); let on=false; for(const p of pts){ if(!vis(p)){ on=false; continue; } const q=P(p); on?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); on=true; } x.stroke(); };
    for(let lo=0;lo<360;lo+=30){ const pts=[]; for(let a=-90;a<=90;a+=5) pts.push(P3(a,lo+sp)); ln(pts,"rgba(160,200,235,.35)",1); }
    for(let a=-60;a<=60;a+=30){ const pts=[]; for(let lo=0;lo<=360;lo+=5) pts.push(P3(a,lo)); ln(pts,a===0?"rgba(255,255,255,.7)":"rgba(160,200,235,.35)",a===0?1.6:1); }
    { const pts=[]; for(let lo=0;lo<=360;lo+=4) pts.push(P3(la,lo)); ln(pts,"rgba(255,201,77,.8)",1.6); }
    { const a=P([0,1.35,0]), b=P([0,-1.35,0]); x.strokeStyle="rgba(255,255,255,.5)"; x.setLineDash([4*d,4*d]); x.lineWidth=1.2*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); x.setLineDash([]); tag(x,a[0],a[1]-8*d,"eje terrestre · gira 15 °/h hacia el E",{dp:d,fs:10.5,al:"c",c:"#cfd8e3"}); }
    // plano horizontal local, norte verdadero y eje del giróscopo
    const up=P3(la,lon), e=vnorm(vcross([0,1,0],up)), n=vcross(up,e), dl=rt.tot*hrs*R, gyr=vadd(vmul(n,Math.cos(dl)),vmul(e,Math.sin(dl))), cpt=vmul(up,1.02), sz=.42;
    const sq=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(vadd(cpt,vadd(vmul(n,a*sz),vmul(e,b*sz)))));
    x.fillStyle="rgba(233,240,247,.18)"; x.strokeStyle="rgba(233,240,247,.6)"; x.lineWidth=1.2*d; x.beginPath(); sq.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.stroke();
    arr(x,P,cpt,vadd(cpt,vmul(n,.55)),"#ffd24d",d); { const q=P(vadd(cpt,vmul(n,.66))); tag(x,q[0],q[1],"N verdadero",{dp:d,fs:10.5,al:"c",c:"#ffe7a0"}); }
    arr(x,P,cpt,vadd(cpt,vmul(gyr,.5)),"#ff6b6b",d); { const q=P(vadd(cpt,vmul(gyr,.6))); tag(x,q[0],q[1]+12*d,"eje del giróscopo",{dp:d,fs:10.5,al:"c",c:"#ffb3ad"}); }
    // DI: con el avión al 000 verdadero, la lectura es 000 − deriva acumulada
    const rd=((-rt.tot*hrs)%360+360)%360, r=Math.min(W,H)*(nar?.13:.15), cx=nar?W-r-14*d:W*.82, cy=nar?H-r-18*d:H*.42;
    x.fillStyle="#0d1724"; x.beginPath(); x.arc(cx,cy,r*1.08,0,7); x.fill(); x.strokeStyle="#5d6f84"; x.lineWidth=2*d; x.stroke();
    x.save(); x.translate(cx,cy); x.rotate(-rd*R); for(let i=0;i<72;i++){ const a=i*5*R, l=i%6===0?r*.18:r*.09; x.strokeStyle="#e9f0f7"; x.lineWidth=(i%6===0?2:1)*d; x.beginPath(); x.moveTo(Math.sin(a)*r,-Math.cos(a)*r); x.lineTo(Math.sin(a)*(r-l),-Math.cos(a)*(r-l)); x.stroke(); }
    x.font=`700 ${r*.2}px system-ui,sans-serif`; x.textAlign="center"; x.textBaseline="middle"; for(const [t,a] of [["N",0],["3",30],["6",60],["E",90],["12",120],["15",150],["S",180],["21",210],["24",240],["W",270],["30",300],["33",330]]){ x.save(); x.rotate(a*R); x.fillStyle=t.length===1?"#ffd24d":"#e9f0f7"; x.fillText(t,0,-r*.66); x.restore(); } x.restore();
    x.fillStyle="#ffd24d"; x.beginPath(); x.moveTo(cx,cy-r*1.08); x.lineTo(cx-6*d,cy-r*1.08-9*d); x.lineTo(cx+6*d,cy-r*1.08-9*d); x.closePath(); x.fill(); x.strokeStyle="#ffd24d"; x.lineWidth=2.5*d; x.beginPath(); x.moveTo(cx,cy-r*.35); x.lineTo(cx,cy+r*.35); x.moveTo(cx-r*.35,cy+r*.05); x.lineTo(cx+r*.35,cy+r*.05); x.stroke(); x.textAlign="left";
    tag(x,cx,cy+r*1.08+12*d,"DI: "+d3(rd)+"° · real 000°",{dp:d,fs:11.5,al:"c",c:"#ffd24d"}); tag(x,cx,cy-r*1.08-22*d,"t = "+f1(hrs)+" h",{dp:d,fs:11,al:"c",c:"#cfd8e3"});
    return true; }
  const sg=v=>(v>=0?"+":"−")+f1(Math.abs(v)), dir=v=>Math.abs(v)<.05?"no cambia":v>0?"<b>disminuye</b>":"<b>aumenta</b>";
  const say=()=>{ if(qm) return; if(mode==="rig") u.out.innerHTML=spin?"<b>Rigidez en el espacio</b>: con el rotor girando, el eje <b>no se mueve</b> aunque la caja (el avión) gire a su alrededor. Es lo que usan el horizonte artificial y el DI como referencia. Más rigidez con más masa, más rpm y la masa en el borde.":"<b>Rotor parado</b>: sin giro no hay rigidez y el rozamiento lo arrastra con la caja. Vuelve a activar «Rotor girando» y compara.";
    else if(mode==="pre") u.out.innerHTML=spin?"<b>Precesión</b>: empuja un borde y mira: el rotor reacciona como si la fuerza actuara <b>90° más allá en el sentido de giro</b> (flecha verde). Empujar el borde superior hace <b>girar el eje en horizontal</b>, no inclinarse. Velocidad de precesión = par ÷ (I·ω).":"<b>Rotor parado</b>: ahora el rotor se inclina justo hacia donde lo empujas, como cualquier objeto. Con giro, el efecto aparece 90° más allá.";
    else if(mode==="dri"){ const r=rate(); u.out.innerHTML=`Earth rate 15 × sen ${la}° = <b>${sg(r.er)} °/h</b>${gs?` · transport wander ${gs} × tg ${la}° ÷ 60 = <b>${sg(r.tr)} °/h</b>`:""}${nut?` · tuerca (${nl}°) <b>${sg(r.nc)} °/h</b>`:""} → deriva total <b>${sg(r.tot)} °/h</b>: la lectura del DI ${dir(r.tot)}. En el hemisferio norte el earth rate hace <b>bajar</b> la lectura; la tuerca de latitud la corrige para una latitud concreta.`; } };
  const sync=()=>{ u.qa("[data-g]").forEach(g=>{ const k=g.dataset.g; g.hidden=!(k==="rp"?(mode==="rig"||mode==="pre"):k==="p"?mode==="pre":mode==="dri"); }); };
  const setM=m=>{ mode=m; press(u,"data-m",m); T=0; if(m==="pre"){ fk=null; ft=0; L=[1,0,0]; } if(m==="rig"){ ryaw=0; } if(m==="dri"){ hrs=0; lastLon=0; } S.go(m==="dri"?-20:m==="pre"?-62:-28,m==="dri"?cl(la*.55,-45,60):m==="pre"?24:16); sync(); say(); S.kick(); };
  const sv=(key,v)=>{ const I=u.q(`[data-k="${key}"]`), O=u.q(`[data-o="${key}"]`); I.value=v; O.textContent=key==="gs"?(v>0?v+" kt E":v<0?(-v)+" kt O":"0 kt"):(Math.abs(v)+"° "+(v>=0?"N":"S")); };
  ["la","gs","nl"].forEach(key=>{ const I=u.q(`[data-k="${key}"]`); I.addEventListener("input",()=>{ const v=+I.value; if(key==="la"){ la=v; if(mode==="dri") S.go(S.tY,cl(la*.55,-45,60)); } else if(key==="gs") gs=v; else nl=v; sv(key,v); hrs=0; say(); S.kick(); }); });
  u.q("[data-sp]").addEventListener("change",e=>{ spin=e.target.checked; fk=null; ft=0; L=[1,0,0]; ryaw=0; say(); S.kick(); });
  u.q("[data-nut]").addEventListener("change",e=>{ nut=e.target.checked; hrs=0; say(); S.kick(); });
  u.qa("[data-f]").forEach(b=>b.addEventListener("click",()=>{ fk=b.dataset.f; ft=0; L=[1,0,0]; S.kick(); }));
  u.q("[data-f0]").addEventListener("click",()=>{ fk=null; ft=0; L=[1,0,0]; S.kick(); });
  const Q=quiz(u,QZ,c=>{ mode=c.s; if(c.la!=null){ la=c.la; sv("la",la); } gs=c.gs||0; sv("gs",gs); nut=c.nut!=null; u.q("[data-nut]").checked=nut; if(nut){ nl=c.nut; sv("nl",nl); } spin=true; u.q("[data-sp]").checked=true; fk=null; ft=0; L=[1,0,0]; hrs=0; lastLon=0; sync(); S.go(mode==="dri"?-20:mode==="pre"?-62:-28,mode==="dri"?cl(la*.55,-45,60):mode==="pre"?24:16); S.kick(); });
  u.qa("[data-m]").forEach(b=>b.addEventListener("click",()=>{ const m=b.dataset.m; if(m==="quiz"){ qm=!qm; b.setAttribute("aria-pressed",qm); if(qm){ Q.start(); } else { Q.stop(); setM(mode); } return; } if(qm){ qm=false; Q.stop(); } setM(m); }));
  sv("la",la); sv("gs",gs); sv("nl",nl); setM("rig");
}};
})();

/* =====================================================================
   21 · BRÚJULA MAGNÉTICA EN 3D (022): campo terrestre e inclinación (dip), errores de viraje (UNOS) y de aceleración (ANDS)
   Modelo esquemático: error de viraje ∝ cos(rumbo), error de aceleración ∝ sen(rumbo); ambos crecen con el dip y cambian de signo en el hemisferio sur.
   ===================================================================== */
V.comp3d=(()=>{
const DIP=ml=>Math.atan(2*Math.tan(ml*R))/R;
const QZ=[
 {q:"Hemisferio norte, viras <b>hacia el norte</b> con la brújula. ¿Cuándo nivelas?",o:["Antes de que marque el N (undershoot)","Cuando marque exactamente el N","Después de que pase el N (overshoot)"],a:0,e:"<b>UNOS</b>: Undershoot North. Pasando por el norte la brújula <b>se retrasa</b> (perezosa): nivela antes de que marque el rumbo.",s:{m:"turn",t:"N",ml:50}},
 {q:"Hemisferio norte, viras <b>hacia el sur</b>. La brújula…",o:["Se adelanta: nivela después de que marque el S (overshoot)","Se retrasa: nivela antes","No tiene error en el sur"],a:0,e:"<b>UNOS</b>: Overshoot South. Pasando por el sur la brújula <b>se adelanta</b> (viva).",s:{m:"turn",t:"S",ml:50}},
 {q:"Hemisferio norte, rumbo <b>270°</b> y aceleras. La brújula indica…",o:["Un viraje aparente hacia el norte","Un viraje aparente hacia el sur","Nada"],a:0,e:"<b>ANDS</b>: Accelerate North. En el 270 eso es que la lectura <b>sube</b> hacia 360.",s:{m:"acc",h:270,a:1,ml:50}},
 {q:"Hemisferio <b>sur</b>, rumbo 090° y aceleras. La brújula indica…",o:["Un viraje aparente hacia el sur","Un viraje aparente hacia el norte","Nada"],a:0,e:"En el hemisferio sur todo va al revés: acelerar da un viraje aparente hacia el <b>sur</b>.",s:{m:"acc",h:90,a:1,ml:-45}},
 {q:"¿En qué rumbos son <b>máximos</b> los errores de aceleración?",o:["Este y oeste","Norte y sur","En todos por igual"],a:0,e:"Aceleración: máximos en <b>E/W</b>, nulos en N/S. Viraje: máximos en <b>N/S</b>, nulos en E/W.",s:{m:"acc",h:90,a:1,ml:50}},
 {q:"Inclinación (dip) a 45° de latitud magnética:",o:["≈ 63°","45°","≈ 27°"],a:0,e:"tg dip = 2 × tg (latitud magnética) = 2 → dip ≈ <b>63°</b>.",s:{m:"dip",ml:45}},
 {q:"¿Por qué la brújula no es fiable cerca de los polos magnéticos?",o:["La componente horizontal H del campo tiende a cero","El campo total desaparece","La variación es siempre 0"],a:0,e:"La brújula solo usa <b>H</b>, que es máxima en el ecuador magnético y casi nula en los polos (dip ≈ 90°).",s:{m:"dip",ml:70}},
 {q:"¿Qué causa los errores de viraje y aceleración?",o:["El dip: el CG del imán está desplazado hacia el ecuador respecto al pivote","El desvío del avión","La variación magnética"],a:0,e:"Para compensar el dip el imán es <b>pendular</b>: su CG queda del lado del ecuador. En virajes y aceleraciones la inercia sobre ese CG y la componente Z lo hacen girar.",s:{m:"dip",ml:50}}];
return {t:"3D · Brújula magnética: dip y errores de viraje y aceleración",
cap:"Campo de un dipolo: tg dip = 2 × tg(latitud magnética). Errores de la brújula de forma esquemática (proporcionales al dip; los reales dependen del avión, del alabeo y del líquido). Escena acelerada. Arrastra para girar.",
init(el){
  const ctl=row("Modo",bt("data-m","dip","Campo y dip",1)+bt("data-m","turn","Viraje (UNOS)")+bt("data-m","acc","Aceleración (ANDS)")+bt("data-m","quiz","Ponme a prueba"))
   +row("",sl("ml","Latitud magnética (+N / −S)",-70,70,45,1),'data-g="l"')
   +row("Virar hacia",bt("data-t","N","Norte",1)+bt("data-t","S","Sur")+bt("data-dr","1","A la derecha",1)+bt("data-dr","-1","A la izquierda"),'data-g="t" hidden')
   +row("Rumbo",bt("data-h","90","090° (E)",1)+bt("data-h","270","270° (W)")+bt("data-a","1","Acelera",1)+bt("data-a","-1","Decelera"),'data-g="a" hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Avión con brújula magnética en 3D, vector del campo terrestre con su inclinación y comparación entre el rumbo real y el que marca la brújula",ctl,this.cap);
  let mode="dip", qm=false, ml=45, tg="N", dr=1, hd=90, ac=1, T=0, hr=0, err=0, bank=0, done=false;
  const S=orbit(u.c,{yaw:28,pit:24,ar:w=>w<620?1.05:.6,hmin:320,hmax:520,pmin:-5,pmax:85,draw}); S.anim=true;
  const amp=()=>{ const dp=DIP(ml); return {dp,A:30*Math.sin(Math.abs(dp)*R),B:20*Math.sin(Math.abs(dp)*R),hs:ml>0?1:ml<0?-1:0}; };
  function step(dt){ T+=dt; const a=amp();
    if(mode==="turn"){ const st=(tg==="N"?360:180)-90*dr, tt=3, rl=T<.6?T/.6:T<.6+tt?1:Math.max(0,1-(T-.6-tt)/.6), p=cl((T-.3)/(tt+.6),0,1); hr=st+90*dr*sst(0,1,p); bank=25*dr*rl;
      const e0=-a.A*Math.cos(hr*R)*dr*a.hs; err=T<.6+tt+.3?e0*Math.min(1,T/.6):err*Math.max(0,1-dt*1.6); if(T>.6+tt+3.6){ T=0; err=0; } }
    else if(mode==="acc"){ hr=hd; bank=0; const on=T<3?sst(0,.8,T):0; err=on?-a.B*Math.sin(hd*R)*ac*a.hs*on:err*Math.max(0,1-dt*1.8); if(T>6){ T=0; err=0; } }
    else { hr=30; bank=0; err=0; } }
  function plane(x,P,psi,phi,d){ const f=[Math.sin(psi*R),0,-Math.cos(psi*R)], rt0=[Math.cos(psi*R),0,Math.sin(psi*R)], up0=[0,1,0], c=Math.cos(phi*R), s=Math.sin(phi*R), rt=vadd(vmul(rt0,c),vmul(up0,-s)), up=vadd(vmul(up0,c),vmul(rt0,s));
    const Wp=(a,b,cc)=>vmul(vadd(vadd(vmul(f,a),vmul(rt,b)),vmul(up,cc)),.72), poly=(pts,col)=>{ const q=pts.map(P); x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); };
    poly([Wp(.15,-1,0),Wp(.25,0,.02),Wp(.15,1,0),Wp(-.05,1,0),Wp(-.05,-1,0)],"#c9d6e3"); poly([Wp(-.75,-.35,0),Wp(-.65,0,.02),Wp(-.75,.35,0),Wp(-.85,.35,0),Wp(-.85,-.35,0)],"#aebdcc");
    poly([Wp(1,0,.03),Wp(-.9,.06,.03),Wp(-.9,-.06,.03)],"#e9f0f7"); poly([Wp(-.6,0,.03),Wp(-.88,0,.32),Wp(-.9,0,.03)],"#8fa3b8"); }
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; step(Math.min(dt,.05)); const a=amp(), k=Math.min(W*(nar?.25:.21),H*.30);
    S.cam(k,W*.52,H*.56,[0,.3,0],9); const P=S.P;
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0c1828"); g.addColorStop(1,"#162a3e"); x.fillStyle=g; x.fillRect(0,0,W,H);
    x.strokeStyle="rgba(143,179,214,.22)"; x.lineWidth=1*d; for(let i=-4;i<=4;i++){ let p=P([i*.5,-.6,-2]), q=P([i*.5,-.6,2]); x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); p=P([-2,-.6,i*.5]); q=P([2,-.6,i*.5]); x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); }
    for(const [t,v] of [["N",[0,-.6,-2.25]],["S",[0,-.6,2.25]],["E",[2.25,-.6,0]],["W",[-2.25,-.6,0]]]){ const q=P(v); tag(x,q[0],q[1],t,{dp:d,fs:12,al:"c",c:t==="N"?"#ffd24d":"#cfd8e3"}); }
    const ar=(A,B,col,w,dash)=>{ const p=P(A), q=P(B), gg=Math.atan2(q[1]-p[1],q[0]-p[0]); x.strokeStyle=col; x.fillStyle=col; x.lineWidth=(w||3)*d; x.setLineDash(dash?[6*d,4*d]:[]); x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); x.setLineDash([]); x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(q[0]-11*d*Math.cos(gg-.4),q[1]-11*d*Math.sin(gg-.4)); x.lineTo(q[0]-11*d*Math.cos(gg+.4),q[1]-11*d*Math.sin(gg+.4)); x.closePath(); x.fill(); };
    // campo terrestre: total, H (horizontal, al norte magnético) y Z (vertical)
    const dp=a.dp*R, o=[-1.75,1.25,.5], Fv=[0,-Math.sin(dp)*1.2,-Math.cos(dp)*1.2], Hv=[0,0,Fv[2]], Zv=[0,Fv[1],0];
    ar(o,vadd(o,Hv),"#6ee7a0",2.2,true); if(Math.abs(Fv[1])>.05) ar(vadd(o,Hv),vadd(o,Fv),"#55d0ff",2.2,true); ar(o,vadd(o,Fv),"#ff6b6b",3.2);
    { const q=P(vadd(o,vmul(Fv,1.08))); tag(x,q[0],q[1]+14*d,"campo total · dip "+f0(Math.abs(a.dp))+"°",{dp:d,fs:10.5,al:"c",c:"#ffb3ad"}); const h=P(vadd(o,vmul(Hv,.5))); tag(x,h[0],h[1]-12*d,"H",{dp:d,fs:11,al:"c",c:"#b9f5cf"}); if(Math.abs(Fv[1])>.05){ const z=P(vadd(vadd(o,Hv),vmul(Zv,.5))); tag(x,z[0]+12*d,z[1],"Z",{dp:d,fs:11,al:"c",c:"#9fe0ff"}); } }
    // avión y aguja de la brújula (marca el norte que «cree» la brújula)
    plane(x,P,hr,bank,d);
    const nd=-err*R, nv=[Math.sin(nd)*.75,0,-Math.cos(nd)*.75], c0=[0,.55,0];
    ar(c0,vadd(c0,[0,0,-.8]),"rgba(255,210,77,.55)",1.6,true); ar(vadd(c0,vmul(nv,-.6)),vadd(c0,nv),"#ff4d4d",3.4);
    { const q=P(vadd(c0,vmul(nv,1.15))); tag(x,q[0],q[1],"N de la brújula",{dp:d,fs:10.5,al:"c",c:"#ffb3ad"}); }
    if(mode==="acc"&&T<3){ const fv=[Math.sin(hr*R),0,-Math.cos(hr*R)]; ar([0,-.2,0],vadd([0,-.2,0],vmul(fv,ac>0?1.1:-1.1)),"#ffd24d",3); const q=P(vadd([0,-.2,0],vmul(fv,ac>0?1.25:-1.25))); tag(x,q[0],q[1],ac>0?"acelera":"decelera",{dp:d,fs:10.5,al:"c",c:"#ffe7a0"}); }
    // panel: rumbo real y lo que marca la brújula
    const rd=((hr%360)+360)%360, cd=(((hr+err)%360)+360)%360, bw=nar?W-16*d:Math.min(W*.3,260*d), bx=nar?8*d:W-bw-10*d, by=10*d, bh=(mode==="dip"?3:2)*24*d+14*d;
    x.fillStyle="rgba(8,16,28,.82)"; x.fillRect(bx,by,bw,bh); x.font=`700 ${13*d}px ui-monospace,Menlo,Consolas,monospace`; x.textBaseline="middle";
    if(mode==="dip"){ const hr0=Math.cos(ml*R); [["Dip",f0(Math.abs(a.dp))+"°"],["H (fuerza directriz)",Math.round(hr0*100)+" %"],["Hemisferio",ml>0?"norte":ml<0?"sur":"ecuador magnético"]].forEach(([l,v],i)=>{ x.fillStyle="#8fa3b8"; x.fillText(l,bx+10*d,by+19*d+i*24*d); x.fillStyle="#ffd24d"; x.textAlign="right"; x.fillText(v,bx+bw-10*d,by+19*d+i*24*d); x.textAlign="left"; }); }
    else { [["Rumbo real",d3(rd)+"°","#e9f0f7"],["Brújula",d3(cd)+"°",Math.abs(err)>2?"#ff8a80":"#6ee7a0"]].forEach(([l,v,c],i)=>{ x.fillStyle="#8fa3b8"; x.fillText(l,bx+10*d,by+19*d+i*24*d); x.fillStyle=c; x.textAlign="right"; x.fillText(v,bx+bw-10*d,by+19*d+i*24*d); x.textAlign="left"; }); }
    return true; }
  const say=()=>{ if(qm) return; const a=amp(), hs=ml>0?"norte":"sur";
    if(mode==="dip") u.out.innerHTML=`Latitud magnética <b>${Math.abs(ml)}° ${ml>=0?"N":"S"}</b>: tg dip = 2 × tg ${Math.abs(ml)}° → <b>dip ${f0(Math.abs(a.dp))}°</b>. La brújula solo usa la componente horizontal <b>H</b> (verde), que aquí es el <b>${Math.round(Math.cos(ml*R)*100)} %</b> de la del ecuador: cuanto más cerca del polo, menos fuerza directriz y más errores.`;
    else if(mode==="turn") u.out.innerHTML=ml===0?"En el <b>ecuador magnético</b> no hay dip y, por tanto, no hay error de viraje.":`Hemisferio ${hs}, viraje hacia el <b>${tg==="N"?"norte":"sur"}</b>: la brújula ${(tg==="N")===(ml>0)?"<b>se retrasa</b> (perezosa): nivela <b>antes</b> de que marque el rumbo":"<b>se adelanta</b> (viva): nivela <b>después</b> de que marque el rumbo"}. Error máximo en los rumbos N y S, nulo en E y W. Regla <b>UNOS</b> (norte): Undershoot North, Overshoot South; en el sur, al revés.`;
    else u.out.innerHTML=ml===0?"En el <b>ecuador magnético</b> no hay dip y no hay error de aceleración.":`Hemisferio ${hs}, rumbo <b>${d3(hd)}°</b>: al ${ac>0?"acelerar":"decelerar"} la brújula marca un viraje aparente hacia el <b>${(ac>0)===(ml>0)?"norte":"sur"}</b>. Regla <b>ANDS</b> (norte): Accelerate North, Decelerate South. Máximo en E y W, nulo en N y S.`; };
  const sync=()=>{ u.qa("[data-g]").forEach(g=>{ const k=g.dataset.g; g.hidden=!(k==="l"||(k==="t"&&mode==="turn")||(k==="a"&&mode==="acc")); }); };
  const setMl=v=>{ ml=+v; const I=u.q('[data-k="ml"]'), O=u.q('[data-o="ml"]'); I.value=ml; O.textContent=Math.abs(ml)+"° "+(ml>=0?"N":"S"); T=0; err=0; say(); S.kick(); };
  const setM=m=>{ mode=m; press(u,"data-m",m); T=0; err=0; sync(); say(); S.kick(); };
  u.q('[data-k="ml"]').addEventListener("input",e=>setMl(e.target.value));
  u.qa("[data-t]").forEach(b=>b.addEventListener("click",()=>{ tg=b.dataset.t; press(u,"data-t",tg); T=0; err=0; say(); }));
  u.qa("[data-dr]").forEach(b=>b.addEventListener("click",()=>{ dr=+b.dataset.dr; press(u,"data-dr",dr); T=0; err=0; say(); }));
  u.qa("[data-h]").forEach(b=>b.addEventListener("click",()=>{ hd=+b.dataset.h; press(u,"data-h",hd); T=0; err=0; say(); }));
  u.qa("[data-a]").forEach(b=>b.addEventListener("click",()=>{ ac=+b.dataset.a; press(u,"data-a",ac); T=0; err=0; say(); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; mode=s.m; if(s.t){ tg=s.t; press(u,"data-t",tg); dr=1; press(u,"data-dr",1); } if(s.h){ hd=s.h; press(u,"data-h",hd); ac=s.a; press(u,"data-a",ac); } setMl(s.ml); sync(); T=0; err=0; S.kick(); });
  u.qa("[data-m]").forEach(b=>b.addEventListener("click",()=>{ const m=b.dataset.m; if(m==="quiz"){ qm=!qm; b.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); setM(mode); } return; } if(qm){ qm=false; Q.stop(); } setM(m); }));
  setMl(45); setM("dip");
}};
})();

/* =====================================================================
   22 · TRAYECTORIA DE DESPEGUE CLASE A EN 3D (032): segmentos con un motor parado, trayectoria bruta y neta, franqueamiento de obstáculos
   CS-25: gradientes mínimos brutos 1.º/2.º/final = 0/2,4/1,2 % (2 mot.), 0,3/2,7/1,5 % (3), 0,5/3,0/1,7 % (4); neto = bruto − 0,8/0,9/1,0 %.
   La neta libra los obstáculos por 35 ft. Aceleración horizontal: en la neta se resta la aceleración equivalente al decremento (tramo más largo).
   ===================================================================== */
V.tos3d=(()=>{
const EN={2:{m:[0,2.4,1.2],dec:.8,g1:.4},3:{m:[.3,2.7,1.5],dec:.9,g1:.7},4:{m:[.5,3,1.7],dec:1,g1:.9}}, FT=.3048, AG=.545, VS=150;
const QZ=[
 {q:"Gradiente bruto mínimo del <b>2.º segmento</b> de un bimotor con un motor parado:",o:["2,4 %","1,2 %","3,0 %"],a:0,e:"2,4 % (bimotor) · 2,7 % (tri) · 3,0 % (cuatri). Suele ser el segmento que <b>limita la masa</b> por ascenso.",s:{n:2}},
 {q:"Trayectoria <b>neta</b> de un bimotor:",o:["Bruta − 0,8 %","Bruta − 1,0 %","Bruta × 0,8"],a:0,e:"Decremento: <b>0,8 %</b> (2 motores), 0,9 % (3), 1,0 % (4). Es un margen por si el avión real rinde menos.",s:{n:2}},
 {q:"La trayectoria neta debe librar los obstáculos por al menos…",o:["35 ft en vertical","50 ft","1 000 ft"],a:0,e:"<b>35 ft</b> (50 ft si se vira con más de 15° de alabeo).",s:{n:2}},
 {q:"Configuración del <b>2.º segmento</b>:",o:["Tren arriba, flaps de despegue, V2 y empuje de despegue","Tren abajo, flaps de despegue y VLOF","Limpio, VFTO y empuje máximo continuo"],a:0,e:"1.º: tren <b>abajo</b> (hasta recogerlo) · 2.º: tren <b>arriba</b>, flaps de despegue, <b>V2</b> · 3.º: aceleración y recogida de flaps · final: limpio, VFTO, MCT.",s:{n:2}},
 {q:"Altura mínima para empezar a acelerar y recoger flaps (3.er segmento):",o:["400 ft","35 ft","1 500 ft"],a:0,e:"Al menos <b>400 ft</b> sobre la pista. La trayectoria de despegue termina a <b>1 500 ft</b> o al completar la configuración de ruta, lo que sea más alto.",s:{n:2}},
 {q:"Gradiente bruto mínimo del <b>segmento final</b> (bimotor):",o:["1,2 %","2,4 %","0 %"],a:0,e:"Final: <b>1,2 %</b> (2) · 1,5 % (3) · 1,7 % (4), limpio y a VFTO con empuje máximo continuo.",s:{n:2}},
 {q:"Obstáculo de <b>300 ft</b> a <b>3 000 m</b> del final de la TODR (35 ft). Gradiente neto mínimo aproximado:",o:["3,05 %","2,25 %","1,2 %"],a:0,e:"(300 + 35 − 35) ft = 300 ft = 91,4 m; 91,4 ÷ 3 000 = <b>3,05 %</b>. Bruto necesario (bimotor): 3,05 + 0,8 = 3,85 %.",s:{n:2,od:3,oh:300}},
 {q:"En el 1.<sup>er</sup> segmento de un <b>cuatrimotor</b>, el gradiente bruto mínimo es…",o:["0,5 %","0 % (solo positivo)","3,0 %"],a:0,e:"1.º segmento: positivo (2 mot.), <b>0,3 %</b> (3) y <b>0,5 %</b> (4).",s:{n:4}}];
return {t:"3D · Despegue Clase A: segmentos, trayectoria neta y obstáculos",
cap:"Escala vertical muy exagerada. Distancias desde el final de la TODR (35 ft, «reference zero»). Ejemplo simplificado: 1.er segmento de 500 m, aceleración de 3,5 km en la bruta (en la neta se alarga) y sin virajes. Valores mínimos de CS-25; los reales salen del AFM.",
init(el){
  const ctl=row("Motores",bt("data-n","2","Bimotor",1)+bt("data-n","3","Trimotor")+bt("data-n","4","Cuatrimotor")+bt("data-m","quiz","Ponme a prueba"))
   +row("",sl("g2","Gradiente bruto 2.º segmento (%)",1.5,6,3,.1)+sl("g4","Gradiente bruto final (%)",.8,4,2,.1))
   +row("",sl("ha","Altura de aceleración (ft)",400,1200,400,50))
   +row("Obstáculo",sl("od","Distancia (km)",.5,20,4,.5)+sl("oh","Altura (ft)",50,1200,200,10))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Trayectoria de despegue con un motor parado en 3D: pista, segmentos, trayectoria bruta y neta y un obstáculo",ctl,this.cap);
  let n=2, g2=3, g4=2, ha=400, od=4, oh=200, qm=false;
  const S=orbit(u.c,{yaw:-14,pit:10,ar:w=>w<620?.95:.5,hmin:300,hmax:480,pmin:-5,pmax:60,draw});
  // trayectoria: lista de puntos [x km, h ft, segmento]; dec en %
  function path(dec){ const E=EN[n], pts=[[0,35,0]]; let X=0, h=35; const climb=(g,len)=>{ X+=len; h+=g/100*len*1000/FT; pts.push([X,h]); };
    climb(E.g1-dec,.5); const ga=g2-dec; if(ga<=.01){ climb(ga,Math.max(8,22-X)); return {pts,lvl:null,ok:false}; } const L2=(ha-h)*FT/(ga/100)/1000; if(L2>0) climb(ga,L2); else { h=Math.max(h,ha); }
    const lvl=X, fa=AG/(AG-9.81*dec/100); X+=3.5*fa; pts.push([X,h]); const gf=g4-dec; if(gf<=.01){ X+=6; pts.push([X,h]); return {pts,lvl,ok:false}; } const top=Math.max(1500,h); climb(gf,(top-h)*FT/(gf/100)/1000); return {pts,lvl,ok:true}; }
  const clip=(pts,L)=>{ const o=[]; for(let i=0;i<pts.length;i++){ if(pts[i][0]<=L){ o.push(pts[i]); continue; } const a=pts[i-1]; o.push([L,a[1]+(pts[i][1]-a[1])*(L-a[0])/(pts[i][0]-a[0])]); break; } return o; };
  const hAt=(pts,x)=>{ if(x<=pts[0][0]) return pts[0][1]; for(let i=1;i<pts.length;i++) if(x<=pts[i][0]){ const a=pts[i-1], b=pts[i]; return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]); } return pts[pts.length-1][1]; };
  function draw(S){ const x=S.x, W=S.W, H=S.H, d=S.dp, G=path(0), N0=path(EN[n].dec), Lx=Math.max(G.pts[G.pts.length-1][0],od+2), N={pts:clip(N0.pts,Lx)}, Y=h=>h/VS, nar=W/d<620;
    const k=Math.min(W/(Lx+5),H/(Y(1700)+4))*(nar?1.05:1); S.cam(k,W*.5,H*.58,[Lx/2-1.2,Y(700),0],Lx*3); const P=S.P;
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0d1a2b"); g.addColorStop(.7,"#1a3149"); g.addColorStop(1,"#203a2c"); x.fillStyle=g; x.fillRect(0,0,W,H);
    const q4=(pts,col,a)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.globalAlpha=1; };
    const ln=(pts,col,w,dash)=>{ x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); };
    q4([[-3.5,0,-2],[Lx+1,0,-2],[Lx+1,0,2],[-3.5,0,2]],"#24402f"); q4([[-3,0,-.18],[0,0,-.18],[0,0,.18],[-3,0,.18]],"#3a4452"); ln([[-2.9,0,0],[-.1,0,0]],"#e9f0f7",1.2,[6,6]);
    // alturas de referencia
    for(const [h,t,c] of [[35,"35 ft",null],[ha,ha+" ft · aceleración","#9fe0ff"],[1500,"1 500 ft · fin de la trayectoria de despegue","#cfd8e3"]]){ if(!c) continue; ln([[0,Y(h),0],[Lx,Y(h),0]],"rgba(207,216,227,.35)",1,[4,5]); const q=P([Lx,Y(h),0]); tag(x,q[0],q[1]-9*d,t,{dp:d,fs:10,al:"r",c}); }
    { const a=P([0,0,0]), b=P([0,Y(35),0]); x.strokeStyle="#ffd24d"; x.lineWidth=2*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); tag(x,b[0],a[1]+14*d,"35 ft · fin TODR",{dp:d,fs:10,al:"c",c:"#ffe7a0"}); }
    // cortina bajo la bruta, por segmentos
    const SC=["#ff9f43","#ffd24d","#55d0ff","#6ee7a0"], NM=["1.º","2.º","3.º acelera","final"];
    for(let i=1;i<G.pts.length&&i<=4;i++){ const a=G.pts[i-1], b=G.pts[i]; q4([[a[0],0,0],[b[0],0,0],[b[0],Y(b[1]),0],[a[0],Y(a[1]),0]],SC[i-1],.18); const m=P([(a[0]+b[0])/2,Y((a[1]+b[1])/2),0]); tag(x,m[0],m[1]-16*d,NM[i-1],{dp:d,fs:10.5,al:"c",c:SC[i-1]}); }
    // obstáculo
    const oz=.25, ox=od, ot=Y(oh), nh=hAt(N.pts,od), mg=nh-oh, okO=mg>=35;
    q4([[ox-.12,0,-oz],[ox+.12,0,-oz],[ox+.12,ot,-oz],[ox-.12,ot,-oz]],"#7a5a3a"); q4([[ox+.12,0,-oz],[ox+.12,0,oz],[ox+.12,ot,oz],[ox+.12,ot,-oz]],"#5d4530"); q4([[ox-.12,ot,-oz],[ox+.12,ot,-oz],[ox+.12,ot,oz],[ox-.12,ot,oz]],"#9a7650");
    ln([[ox,Y(oh+35),0],[ox,Y(Math.max(oh+35,nh)),0]],okO?"#6ee7a0":"#ff6b6b",2.5); ln([[ox-.35,Y(oh+35),0],[ox+.35,Y(oh+35),0]],"rgba(255,255,255,.7)",1.2,[3,3]);
    { const q=P([ox,ot,0]); tag(x,q[0],q[1]+14*d,"obstáculo "+oh+" ft",{dp:d,fs:10.5,al:"c",c:"#e8d2b8"}); const r=P([ox,Y(Math.max(nh,oh+35)),0]); tag(x,r[0]+8*d,r[1]-12*d,mg>=35?"libra por "+f0(mg)+" ft":mg>=0?"solo "+f0(mg)+" ft":"choca: faltan "+f0(-mg)+" ft",{dp:d,fs:11,c:okO?"#b9f5cf":"#ffb3ad"}); }
    ln(G.pts.map(p=>[p[0],Y(p[1]),0]),"#ffd24d",3.2); ln(N.pts.map(p=>[p[0],Y(p[1]),0]),"#ff6b6b",2.6,[7,5]);
    const fs=11*d; x.font=`600 ${fs}px system-ui,sans-serif`; let yy=12*d+fs*.6; for(const [c,t] of [["#ffd24d","Trayectoria bruta (gross)"],["#ff6b6b","Trayectoria neta = bruta − "+f1(EN[n].dec)+" %"]]){ x.fillStyle="rgba(8,16,28,.75)"; x.fillRect(8*d,yy-fs*.85,x.measureText(t).width+30*d,fs*1.3); x.fillStyle=c; x.fillRect(12*d,yy-fs*.25,14*d,3*d); x.fillStyle="#e9f0f7"; x.textBaseline="middle"; x.fillText(t,30*d,yy); yy+=fs*1.5; }
    return false; }
  const say=()=>{ if(qm) return; const E=EN[n], N=path(E.dec), nh=hAt(N.pts,od), mg=nh-oh, req=oh*FT/(od*1000)*100, w=[];
    if(g2<E.m[1]) w.push(`el 2.º segmento (${f1(g2)} %) <b class="bad">no llega al mínimo de ${f1(E.m[1])} %</b>: hay que bajar la masa (limitada por ascenso)`);
    if(g4<E.m[2]) w.push(`el segmento final (${f1(g4)} %) <b class="bad">no llega al mínimo de ${f1(E.m[2])} %</b>`);
    u.out.innerHTML=`<b>${n} motores</b>, uno parado. Mínimos brutos: 1.º ${E.m[0]?f1(E.m[0])+" %":"positivo"} · 2.º <b>${f1(E.m[1])} %</b> · final <b>${f1(E.m[2])} %</b>; neto = bruto − <b>${f1(E.dec)} %</b>. `
     +(w.length?"Ojo: "+w.join("; ")+". ":"")
     +`Obstáculo de ${oh} ft a ${f1(od)} km: la neta pasa a ${f0(nh)} ft → ${mg>=35?`<span class="ok">libra por ${f0(mg)} ft (≥ 35 ft)</span>`:(mg>=0?`<b class="bad">solo ${f0(mg)} ft: no libra los 35 ft</b>`:`<b class="bad">va ${f0(-mg)} ft por debajo del obstáculo</b>`)}. En línea recta desde la pantalla haría falta un neto de (${oh} + 35 − 35) ft ÷ ${f0(od*1000)} m ≈ <b>${f1(req)} %</b> (bruto ≈ ${f1(req+E.dec)} %).`; };
  const SL={g2:v=>f1(v)+" %",g4:v=>f1(v)+" %",ha:v=>v+" ft",od:v=>f1(v)+" km",oh:v=>v+" ft"};
  const sv=(key,v)=>{ const I=u.q(`[data-k="${key}"]`), O=u.q(`[data-o="${key}"]`); I.value=v; O.textContent=SL[key](+v); };
  Object.keys(SL).forEach(key=>u.q(`[data-k="${key}"]`).addEventListener("input",e=>{ const v=+e.target.value; if(key==="g2") g2=v; else if(key==="g4") g4=v; else if(key==="ha") ha=v; else if(key==="od") od=v; else oh=v; sv(key,v); say(); S.kick(); }));
  const setN=v=>{ n=v; press(u,"data-n",v); const E=EN[n]; if(g2<E.m[1]){ g2=Math.round((E.m[1]+.6)*10)/10; sv("g2",g2); } if(g4<E.m[2]){ g4=Math.round((E.m[2]+.6)*10)/10; sv("g4",g4); } say(); S.kick(); };
  u.qa("[data-n]").forEach(b=>b.addEventListener("click",()=>setN(+b.dataset.n)));
  const Q=quiz(u,QZ,c=>{ const s=c.s; n=s.n; press(u,"data-n",n); if(s.od){ od=s.od; sv("od",od); } if(s.oh){ oh=s.oh; sv("oh",oh); } S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["g2","g4","ha","od","oh"].forEach(key=>sv(key,{g2,g4,ha,od,oh}[key])); setN(2);
}};
})();

/* =====================================================================
   23 · HÉLICE COMPLETA EN 3D (081.07 · 021.10.09): geometría de la pala, triángulo de velocidades al 75 % del radio,
   paso fijo frente a velocidad constante (corto, largo, bandera, molinete y reversa) y los cuatro efectos que guiñan a la izquierda.
   Hélice de ejemplo: 2 palas, diámetro 2 m, giro horario visto desde la cabina. Ejes: +x hacia delante, y arriba, +z a la derecha del piloto.
   Modelo de pala sencillo: CL = 0,1/° hasta 14° (pérdida después), CD con polar parabólica; la torsión mantiene el paso geométrico en toda la pala.
   ===================================================================== */
V.prop3d=(()=>{
const RF=.75, RH=.16, CIRC=2*Math.PI*RF;
const clf=a=>{ const A=Math.abs(a), s=Math.sign(a); return A<=14?.1*a:s*Math.max(.55,1.4-.06*(A-14)); };
const cdf=a=>{ const A=Math.abs(a); return .012+.0002*A*A+(A>14?.03*(A-14):0); };
const calc=(tas,rpm,beta)=>{ const om=rpm*2*Math.PI/60, Vt=om*RF, Vv=tas*.5144, phi=Vt<.01?(Vv>0?90:0):Math.atan2(Vv,Vt)/R, al=beta-phi, q=Vt*Vt+Vv*Vv, Lf=clf(al)*q, Df=cdf(al)*q, p=phi*R,
  T=Lf*Math.cos(p)-Df*Math.sin(p), Q=Lf*Math.sin(p)+Df*Math.cos(p), eta=T>0&&Q>0&&Vt>0?T*Vv/(Q*Vt):0, GP=CIRC*Math.tan(beta*R), EP=rpm>0?Vv/(rpm/60):Infinity;
  return {om,Vt,V:Vv,phi,al,q,Lf,Df,T,Q,eta,GP,EP}; };
const TREF=calc(0,2700,13).T;
const LV={auto:"Gobernador (auto)",fine:"Paso corto · fine",coarse:"Paso largo · coarse",feath:"Bandera · feather",wind:"Molinete · motor parado",rev:"Reversa · reverse"};
const EF={tq:"1 · Par motor (torque)",ss:"2 · Estela helicoidal (slipstream)",pf:"3 · Factor P",gy:"4 · Precesión giroscópica"};
const QZ=[
 {q:"¿Para qué fase se selecciona <b>paso corto (fine pitch)</b>?",o:["Despegue y ascenso: ángulo de pala pequeño y RPM máximas","Crucero rápido con pocas RPM","Motor parado en vuelo"],a:0,e:"Paso corto = <b>ángulo de pala pequeño</b>: a baja TAS da un α eficaz y deja al motor subir a sus RPM máximas, máxima potencia.",s:{m:"cs",lv:"fine",tas:70,v:"cut"}},
 {q:"En crucero rápido, la hélice de velocidad constante va en <b>paso largo (coarse)</b> porque…",o:["Con más TAS el ángulo de avance crece y hace falta más ángulo de pala para mantener el α","Así sube el ángulo de ataque por encima de 15°","Reduce la velocidad tangencial de la punta"],a:0,e:"α = β − φ. Si la TAS sube, φ sube: para que α no caiga hay que <b>aumentar β</b> (paso largo). Además permite menos RPM: menos ruido y consumo.",s:{m:"cs",lv:"coarse",tas:150,v:"cut"}},
 {q:"¿Qué es poner la hélice en <b>bandera</b>?",o:["Girar las palas a unos 85–90°, alineadas con el flujo: se para y frena lo mínimo","Pasar las palas a ángulo negativo para frenar","Dejar que el viento la haga girar"],a:0,e:"En <b>bandera</b> la cuerda queda casi paralela a la corriente: no hay par que la haga girar y la resistencia del motor parado es <b>mínima</b>.",s:{m:"cs",lv:"feath",tas:110,v:"cut"}},
 {q:"Falla el motor y la hélice queda <b>en molinete</b> (windmilling). ¿Qué pasa?",o:["El aire la hace girar con α negativo: tracción negativa y mucha resistencia","Sigue dando algo de tracción","La resistencia es la mínima posible"],a:0,e:"En molinete el viento relativo llega por el extradós (α negativo): la hélice <b>frena</b> el avión y mueve el motor. Más resistencia que parada y, sobre todo, que en bandera.",s:{m:"cs",lv:"wind",tas:110,v:"cut"}},
 {q:"Hélice de <b>paso fijo</b>, RPM constantes: si la TAS aumenta, el ángulo de ataque de la pala…",o:["Disminuye y la tracción baja","Aumenta y la tracción sube","No cambia"],a:0,e:"Con β fijo, más TAS → más ángulo de avance φ → <b>menos α</b> = β − φ. Por eso el paso fijo solo es eficiente a una TAS y RPM concretas.",s:{m:"fix",tas:150,rpm:2300,v:"cut"}},
 {q:"Paso fijo al empezar la carrera de despegue (TAS ≈ 0, RPM altas). La pala…",o:["Trabaja con un α muy grande, cerca o pasada la pérdida: poca eficiencia","Trabaja con α negativo","Tiene la máxima eficiencia"],a:0,e:"Con TAS casi nula φ ≈ 0 y α ≈ β: una hélice de paso fijo de crucero puede tener la pala <b>en pérdida</b> en el despegue.",s:{m:"fix",tas:0,rpm:2400,v:"cut"}},
 {q:"¿Por qué la pala está <b>torsionada</b> (más ángulo en la raíz que en la punta)?",o:["Porque la velocidad tangencial crece con el radio: así el α es parecido en toda la pala","Para que la punta entre antes en pérdida","Para que la raíz dé más tracción"],a:0,e:"La velocidad angular es la misma en toda la pala, pero ω·r crece hacia la punta: el ángulo de avance baja hacia la punta y el ángulo de pala también (<b>torsión</b>), para mantener el α.",s:{m:"cs",lv:"auto",tas:100,v:"front"}},
 {q:"<b>Slip</b> de la hélice es…",o:["Avance geométrico − avance efectivo","Avance efectivo − avance geométrico","El ángulo entre la cuerda y el plano de rotación"],a:0,e:"Avance geométrico: lo que avanzaría en una vuelta con α = 0. Efectivo: lo que avanza de verdad (siempre menos). <b>Slip = GP − EP</b>.",s:{m:"cs",lv:"auto",tas:100,v:"cut"}},
 {q:"Hélice a derechas (horaria vista desde cabina) en <b>ascenso</b> con mucho ángulo de ataque. El <b>factor P</b>…",o:["Da más tracción a la pala descendente (derecha) y el morro guiña a la izquierda","Da más tracción a la pala ascendente","Alabea el avión a la derecha"],a:0,e:"Con el avión encabritado, la pala que <b>baja</b> (la derecha) tiene más α y más tracción: el centro de empuje se va a la derecha y el morro a la <b>izquierda</b>.",s:{m:"fx",e:"pf",v:"iso"}},
 {q:"Avión de <b>patín de cola</b>, hélice a derechas: al levantar la cola en la carrera…",o:["La precesión giroscópica guiña el morro a la izquierda","El morro guiña a la derecha","No hay ningún efecto"],a:0,e:"Levantar la cola es una fuerza hacia delante en la parte de arriba del disco; aparece <b>90° después en el sentido de giro</b> (a la derecha): el lado derecho avanza y el morro va a la <b>izquierda</b>.",s:{m:"fx",e:"gy",v:"iso"}},
 {q:"Con hélice a derechas, la <b>estela helicoidal</b> (slipstream)…",o:["Golpea el lado izquierdo de la deriva y el morro guiña a la izquierda","Golpea el lado derecho de la deriva","Solo afecta a los alerones"],a:0,e:"La estela gira en el mismo sentido que la hélice y envuelve el fuselaje: arriba va de izquierda a derecha y empuja la <b>deriva por su lado izquierdo</b>: cola a la derecha, morro a la izquierda.",s:{m:"fx",e:"ss",v:"cab"}},
 {q:"¿Para qué sirve el <b>paso inverso (reverse)</b>?",o:["Para frenar en tierra: ángulo de pala negativo y tracción hacia atrás","Para parar la hélice en vuelo","Para despegar más corto"],a:0,e:"Con β negativo la tracción se invierte: ayuda a <b>frenar en la carrera de aterrizaje</b> (solo en tierra).",s:{m:"cs",lv:"rev",tas:50,v:"iso"}}];
return {t:"3D · Hélice: geometría de la pala, paso fijo y variable, bandera, reversa y efectos asimétricos",
cap:"Hélice de ejemplo de 2 palas y 2 m de diámetro, giro horario visto desde la cabina. Triángulo de velocidades al 75 % del radio (estación de referencia): α = β − φ. La pala mantiene el mismo avance geométrico en toda su longitud (torsión). Modelo aerodinámico sencillo para ver tendencias: pérdida de la pala por encima de unos 14° de α. Gobernador de ejemplo: 2 400 rpm y topes de paso de 13° y 40°. Arrastra para girar la vista.",
init(el){
  const ctl=row("Vista",bt("data-v","front","Frontal · disco")+bt("data-v","cut","Corte al 75 %")+bt("data-v","iso","Isométrica 3D",1)+bt("data-v","cab","Desde cabina")+`<button type="button" data-pz aria-pressed="false">⏸ Parar el giro</button>`)
   +row("Modo",bt("data-m","fix","Paso fijo")+bt("data-m","cs","Paso variable · velocidad constante",1)+bt("data-m","fx","Efectos asimétricos")+bt("data-m","quiz","Ponme a prueba"))
   +row("Palanca",Object.keys(LV).map(k=>bt("data-lv",k,LV[k],k==="auto")).join(""),'data-g="cs"')
   +row("Efecto",Object.keys(EF).map(k=>bt("data-e",k,EF[k],k==="tq")).join(""),'data-g="fx" hidden')
   +row("",sl("tas","TAS",0,200,100,1)+sl("rpm","RPM (paso fijo 20°)",800,2800,2300,50),'data-g="sl"')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Hélice en 3D con su buje, el mecanismo de paso, las palas torsionadas y el triángulo de velocidades al 75 % del radio",ctl,this.cap);
  let view="iso", mode="cs", lv="auto", eff="tq", tas=100, rpm=2300, beta=20, th=0, pz=false, qm=false, T=0;
  const VW={front:[90,4],iso:[42,22],cab:[-90,8]}, VF={front:[90,6],iso:[-90,60],cab:[-90,12]};
  const S=orbit(u.c,{yaw:42,pit:22,ar:w=>w<620?1.12:.6,hmin:330,hmax:540,pmin:-30,pmax:85,draw}); S.anim=true;
  // estado objetivo de la palanca
  const tgt=()=>{ if(mode==="fix") return {b:20,r:rpm,t:tas};
    if(lv==="fine") return {b:13,r:2700,t:tas}; if(lv==="coarse") return {b:32,r:2100,t:tas}; if(lv==="feath") return {b:86,r:0,t:tas};
    if(lv==="rev") return {b:-12,r:2000,t:Math.min(tas,60)};
    if(lv==="wind"){ const b=13, ph=(b+2)*R, Vv=tas*.5144, r2=tas<15?0:Math.min(2700,Vv/Math.tan(ph)/RF*60/(2*Math.PI)); return {b,r:r2,t:tas}; }
    const ph=calc(tas,2400,0).phi; return {b:cl(ph+4,13,40),r:2400,t:tas}; };
  let rcur=2400;
  const arw=(x,a,b,col,d,w,dash)=>{ const g=Math.atan2(b[1]-a[1],b[0]-a[0]), L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<2) return; x.strokeStyle=col; x.fillStyle=col; x.lineWidth=(w||3)*d; x.setLineDash(dash?[6*d,4*d]:[]); x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); x.setLineDash([]); const h=Math.min(11*d,L*.45); x.beginPath(); x.moveTo(b[0],b[1]); x.lineTo(b[0]-h*Math.cos(g-.42),b[1]-h*Math.sin(g-.42)); x.lineTo(b[0]-h*Math.cos(g+.42),b[1]-h*Math.sin(g+.42)); x.closePath(); x.fill(); };
  const bg=(x,W,H)=>{ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0d1a2b"); g.addColorStop(1,"#15283d"); x.fillStyle=g; x.fillRect(0,0,W,H); };
  /* ---------- geometría 3D de la hélice (coordenadas locales, buje en el origen) ---------- */
  function propParts(items,M,P,b,thr,d,x,opt){ opt=opt||{};
    const LIT=vnorm([.4,.8,.45]), poly=(pts,col,a,zb)=>{ const w=pts.map(M), q=w.map(P); const n=vnorm(vcross(vsub(w[1],w[0]),vsub(w[2],w[0]))), sh=.5+.5*Math.abs(vdot(n,LIT)); items.push({z:q.reduce((s,v)=>s+v[2],0)/q.length+(zb||0),f:()=>{ x.globalAlpha=a==null?1:a; x.fillStyle=`rgb(${col.map(c=>c*sh|0)})`; x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); x.globalAlpha=1; }}); };
    const p=CIRC*Math.tan(cl(b,-80,89.5)*R);
    for(let k=0;k<2;k++){ const t=thr+k*Math.PI, er=[0,Math.cos(t),Math.sin(t)], et=[0,-Math.sin(t),Math.cos(t)], N=14, sec=[];
      for(let i=0;i<=N;i++){ const r=RH+(1-RH)*i/N, bb=Math.atan2(p,2*Math.PI*r), c=(.1+.09*Math.sin(Math.PI*Math.min(1,(r-.05)/.95)))*(opt.sc||1), cd=vadd(vmul(et,Math.cos(bb)),[Math.sin(bb),0,0]);
        sec.push({r,le:vadd(vmul(er,r),vmul(cd,c*.35)),te:vadd(vmul(er,r),vmul(cd,-c*.65)),bb}); }
      for(let i=0;i<N;i++){ const a=sec[i], c2=sec[i+1], tip=a.r>.93; poly([a.le,c2.le,c2.te,a.te],tip?[255,205,70]:k?[176,190,206]:[200,212,226]); }
      if(opt.st!==false){ const r=RF, bb=Math.atan2(p,2*Math.PI*r), cd=vadd(vmul(et,Math.cos(bb)),[Math.sin(bb),0,0]), a=M(vadd(vmul(er,r),vmul(cd,.07))), c2=M(vadd(vmul(er,r),vmul(cd,-.13))), qa=P(a), qb=P(c2);
        items.push({z:Math.max(qa[2],qb[2])+.02,f:()=>{ x.strokeStyle=k?"rgba(85,208,255,.6)":"#55d0ff"; x.lineWidth=3*d; x.beginPath(); x.moveTo(qa[0],qa[1]); x.lineTo(qb[0],qb[1]); x.stroke(); }}); }
      // raíz de la pala dentro del buje
      const q0=M(vmul(er,.05)), q1=M(vmul(er,RH+.02)), pa=P(q0), pb=P(q1); items.push({z:(pa[2]+pb[2])/2,f:()=>{ x.strokeStyle="#7c8a99"; x.lineWidth=7*d; x.beginPath(); x.moveTo(pa[0],pa[1]); x.lineTo(pb[0],pb[1]); x.stroke(); }}); }
    // cono (spinner) y buje
    const SN=18; for(let i=0;i<SN;i++){ const a0=i/SN*2*Math.PI, a1=(i+1)/SN*2*Math.PI; poly([[-.02,.2*Math.cos(a0),.2*Math.sin(a0)],[-.02,.2*Math.cos(a1),.2*Math.sin(a1)],[.36,0,0]],[210,216,224],opt.see?.38:1); }
    for(let i=0;i<SN;i++){ const a0=i/SN*2*Math.PI, a1=(i+1)/SN*2*Math.PI; poly([[-.02,.21*Math.cos(a0),.21*Math.sin(a0)],[-.02,.21*Math.cos(a1),.21*Math.sin(a1)],[-.12,.21*Math.cos(a1),.21*Math.sin(a1)],[-.12,.21*Math.cos(a0),.21*Math.sin(a0)]],[150,160,172]); }
    // mecanismo de cambio de paso: émbolo que avanza o retrocede y bielas a la raíz de cada pala
    if(opt.mech){ const xp=.02+.0018*(b-13), pc=M([xp,0,0]);
      for(let k=0;k<2;k++){ const t=thr+k*Math.PI, er=[0,Math.cos(t),Math.sin(t)], et=[0,-Math.sin(t),Math.cos(t)], pin=M(vadd(vadd(vmul(er,.12),vmul(et,.06)),[.0,0,0])), p1=P(M([xp,0,0])), p2=P(pin);
        items.push({z:Math.max(p1[2],p2[2])+.03,f:()=>{ x.strokeStyle="#ffb347"; x.lineWidth=2.4*d; x.beginPath(); x.moveTo(p1[0],p1[1]); x.lineTo(p2[0],p2[1]); x.stroke(); x.fillStyle="#ffb347"; x.beginPath(); x.arc(p2[0],p2[1],3*d,0,7); x.fill(); }}); }
      const pq=P(pc); items.push({z:pq[2]+.04,f:()=>{ x.fillStyle="#ff8c42"; x.beginPath(); x.arc(pq[0],pq[1],6*d,0,7); x.fill(); x.strokeStyle="#12202f"; x.lineWidth=1.5*d; x.stroke(); }}); } }
  function nacelle(items,P,x,d){ const N=18, L0=-.12, L1=-1.25, LIT=vnorm([.4,.8,.45]); for(let i=0;i<N;i++){ const a0=i/N*2*Math.PI, a1=(i+1)/N*2*Math.PI, r0=.3, r1=.27, w=[[L0,r0*Math.cos(a0),r0*Math.sin(a0)],[L0,r0*Math.cos(a1),r0*Math.sin(a1)],[L1,r1*Math.cos(a1),r1*Math.sin(a1)],[L1,r1*Math.cos(a0),r1*Math.sin(a0)]], q=w.map(P), n=vnorm(vcross(vsub(w[1],w[0]),vsub(w[2],w[0]))), sh=.45+.55*Math.abs(vdot(n,LIT));
    items.push({z:q.reduce((s,v)=>s+v[2],0)/4,f:()=>{ x.fillStyle=`rgb(${[90,104,120].map(c=>c*sh|0)})`; x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); }}); } }
  /* ---------- corte de la pala al 75 % (vista desde la punta) ---------- */
  function drawCut(x,W,H,d,c,b){ const nar=W/d<620, ox=nar?W*.2:W*.17, oy=nar?H*.52:H*.7, L0=nar?W*.68:W*.46, mx=Math.max(c.Vt,c.V,30), s=L0/mx;
    const Pp=(a,l)=>[ox+Math.cos(a*R)*l,oy-Math.sin(a*R)*l];
    x.strokeStyle="rgba(207,216,227,.45)"; x.lineWidth=1.2*d; x.setLineDash([7*d,5*d]); x.beginPath(); x.moveTo(6*d,oy); x.lineTo(nar?W-6*d:W*.67,oy); x.stroke(); x.setLineDash([]);
    tag(x,nar?W-8*d:W*.66,oy+(nar?30:-10)*d,"plano de rotación",{dp:d,fs:10.5,al:"r",c:"#cfd8e3"});
    // perfil de la pala girado β, con el borde de ataque delante (arriba y en el sentido de giro)
    const Lc=L0*.42, ca=Math.cos(b*R), sa=Math.sin(b*R), yt=t=>.6*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1015*t**4), yc=t=>t<.4?.02/.16*(.8*t-t*t):.02/.36*(.2+.8*t-t*t), prof=[];
    for(let i=0;i<=24;i++){ const t=i/24; prof.push([t,yc(t)+yt(t)]); } for(let i=23;i>=1;i--){ const t=i/24; prof.push([t,yc(t)-yt(t)]); }
    const pt=([u2,v])=>{ const X=(.3-u2)*Lc, Y=v*Lc; return [ox+X*ca-Y*sa,oy-(X*sa+Y*ca)]; };
    x.fillStyle="#46566b"; x.strokeStyle="#e9f0f7"; x.lineWidth=1.6*d; x.beginPath(); prof.forEach((p,i)=>{ const q=pt(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle="#ffd24d"; x.lineWidth=1.4*d; x.setLineDash([4*d,4*d]); x.beginPath(); x.moveTo(...Pp(b+180,Lc*.8)); x.lineTo(...Pp(b,L0*.95)); x.stroke(); x.setLineDash([]);
    { const q=Pp(b+180,Lc*.8); tag(x,Math.max(q[0],40*d),q[1]+12*d,"cuerda",{dp:d,fs:10.5,al:"c",c:"#ffe7a0"}); }
    // triángulo de velocidades
    const A=[ox,oy], Bv=[ox+c.Vt*s,oy], Cv=[ox+c.Vt*s,oy-c.V*s];
    if(c.Vt>.5) arw(x,A,Bv,"#e9f0f7",d,3); if(c.V>.5) arw(x,c.Vt>.5?Bv:A,c.Vt>.5?Cv:[ox,oy-c.V*s],"#9fe0ff",d,3); if(c.Vt>.5&&c.V>.5) arw(x,A,Cv,"#ffd24d",d,3.4);
    if(c.Vt>.5) tag(x,Bv[0]-4*d,oy+14*d,`giro ω·r ${f0(c.Vt)} m/s`,{dp:d,fs:10.5,al:"r",c:"#e9f0f7"});
    if(c.V>.5) tag(x,(c.Vt>.5?Bv[0]:ox)+6*d,oy-c.V*s/2,`TAS ${f0(c.V)} m/s`,{dp:d,fs:10.5,c:"#9fe0ff"});
    if(c.Vt>.5&&c.V>.5) tag(x,Cv[0]+6*d,Cv[1]-10*d,"resultante",{dp:d,fs:10,c:"#ffe7a0",al:nar?"r":null});
    // ángulos: cada etiqueta a su radio, al final del arco
    const arc=(a0,a1,r,col,lab,dy)=>{ x.strokeStyle=col; x.lineWidth=2.2*d; if(Math.abs(a1-a0)>.3){ x.beginPath(); x.arc(ox,oy,r,-Math.max(a0,a1)*R,-Math.min(a0,a1)*R); x.stroke(); } const m=Math.max(a0,a1); tag(x,ox+Math.cos(m*R)*r+4*d,oy-Math.sin(m*R)*r+(dy||0)*d,lab,{dp:d,fs:11,c:col,w:700}); };
    const ac=c.al<0||c.al>14?"#ff8a80":"#6ee7a0";
    arc(0,c.phi,L0*.34,"#9fe0ff",`φ ${f1(c.phi)}° (avance)`,10); arc(0,b,L0*.56,"#ffd24d",`β ${f1(b)}° (pala)`,-10); arc(c.phi,b,L0*.78,ac,`α ${f1(c.al)}°${c.al>14?" · PÉRDIDA":c.al<0?" · negativo":""}`,-2);
    // fuerzas en la sección: tracción (adelante) y fuerza de par (contra el giro)
    const fk=L0*.32/Math.max(TREF,Math.abs(c.T),Math.abs(c.Q),1), Fv=(vx,vy)=>[ox+vx*fk,oy-vy*fk];
    if(Math.abs(c.T)>TREF*.01){ arw(x,A,Fv(0,c.T),c.T>=0?"#ffffff":"#ff6b6b",d,4); tag(x,ox-6*d,Fv(0,c.T)[1],c.T>=0?"T · tracción":"T negativa",{dp:d,fs:10.5,al:"r",c:c.T>=0?"#fff":"#ffb3ad",w:800}); }
    if(Math.abs(c.Q)>TREF*.01){ arw(x,A,Fv(-c.Q,0),"#c9a6ff",d,3); tag(x,Fv(-c.Q,0)[0],oy-12*d,c.Q>=0?"Q · frena el giro":"Q · el aire la mueve",{dp:d,fs:10,al:"c",c:"#ddc9ff"}); }
    // avance geométrico frente a efectivo: la hélice desenrollada al 75 % del radio
    const px=nar?10*d:W*.69, py=nar?H*.75:H*.12, pw=nar?W-20*d:W*.29, ph2=nar?H*.22:H*.42; x.fillStyle="rgba(8,16,28,.82)"; x.fillRect(px,py,pw,ph2);
    x.font=`700 ${11*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.textBaseline="alphabetic"; x.fillText("Avance por vuelta (desenrollado)",px+8*d,py+15*d);
    const bx0=px+10*d, by0=py+ph2-14*d, BW=pw*.62, hmax=ph2-40*d, GPh=Math.tan(cl(b,-60,80)*R)*BW, EPh=Math.tan(cl(c.phi,0,80)*R)*BW, sc2=Math.max(1,Math.max(Math.abs(GPh),Math.abs(EPh))/hmax), gh=GPh/sc2, eh=EPh/sc2, bw2=BW/sc2;
    x.strokeStyle="#e9f0f7"; x.lineWidth=2*d; x.beginPath(); x.moveTo(bx0,by0); x.lineTo(bx0+bw2,by0); x.stroke(); x.font=`600 ${9.5*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.fillText(`2πr = ${f1(CIRC)} m`,bx0,by0+11*d);
    x.strokeStyle="#ffd24d"; x.beginPath(); x.moveTo(bx0,by0); x.lineTo(bx0+bw2,by0-gh); x.stroke(); x.strokeStyle="#9fe0ff"; x.beginPath(); x.moveTo(bx0,by0); x.lineTo(bx0+bw2,by0-eh); x.stroke();
    const vx=bx0+bw2+4*d; x.lineWidth=3*d; x.strokeStyle="#ffd24d"; x.beginPath(); x.moveTo(vx,by0); x.lineTo(vx,by0-gh); x.stroke(); x.strokeStyle="#9fe0ff"; x.beginPath(); x.moveTo(vx+6*d,by0); x.lineTo(vx+6*d,by0-eh); x.stroke();
    const gp=c.GP, ep=c.EP, sl=gp-ep; x.font=`600 ${10*d}px system-ui,sans-serif`; const tx=Math.min(vx+12*d,px+pw-92*d);
    x.fillStyle="#ffd24d"; x.fillText(`Geométrico ${b>80?"≈ ∞":f1(gp)+" m"}`,tx,py+32*d); x.fillStyle="#9fe0ff"; x.fillText(`Efectivo ${isFinite(ep)?f1(ep)+" m":"—"}`,tx,py+46*d); x.fillStyle="#e9f0f7"; x.fillText(`Slip ${b>80||!isFinite(ep)?"—":f1(sl)+" m"}`,tx,py+60*d); }
  /* ---------- panel de eficiencia del paso fijo ---------- */
  function effPanel(x,W,H,d,low){ const nar=W/d<620, pw=nar?W*.5:Math.min(W*.3,230*d), ph=pw*.62, px=W-pw-8*d, py=low?H-ph-8*d:8*d; x.fillStyle="rgba(8,16,28,.84)"; x.fillRect(px,py,pw,ph);
    const pts=[]; let tm=1e-9; for(let v=0;v<=200;v+=5){ const c=calc(v,rpm,20); pts.push([v,c.T,c.eta]); tm=Math.max(tm,c.T); }
    const X=v=>px+8*d+v/200*(pw-16*d), Y=f=>py+ph-14*d-cl(f,-.15,1)*(ph-30*d);
    x.strokeStyle="rgba(207,216,227,.25)"; x.lineWidth=d; x.beginPath(); x.moveTo(X(0),Y(0)); x.lineTo(X(200),Y(0)); x.stroke();
    for(const [k,col] of [[1,"#ffd24d"],[2,"#6ee7a0"]]){ x.strokeStyle=col; x.lineWidth=2*d; x.beginPath(); pts.forEach((p,i)=>{ const f=k===1?p[1]/tm:p[2]; i?x.lineTo(X(p[0]),Y(f)):x.moveTo(X(p[0]),Y(f)); }); x.stroke(); }
    const c=calc(tas,rpm,20); x.fillStyle="#fff"; x.beginPath(); x.arc(X(tas),Y(c.eta),4*d,0,7); x.fill(); x.strokeStyle="rgba(255,255,255,.5)"; x.setLineDash([3*d,3*d]); x.beginPath(); x.moveTo(X(tas),py+16*d); x.lineTo(X(tas),py+ph-12*d); x.stroke(); x.setLineDash([]);
    x.font=`700 ${10*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.textBaseline="alphabetic"; x.fillText(`Paso fijo a ${rpm} rpm`,px+8*d,py+13*d); x.fillStyle="#ffd24d"; x.fillText("tracción",px+8*d,py+26*d); x.fillStyle="#6ee7a0"; x.fillText("eficiencia",px+60*d,py+26*d); x.fillStyle="#8fa3b8"; x.fillText("TAS →",px+pw-44*d,py+ph-3*d); }
  /* ---------- inserto de torsión (secciones vistas desde la punta) ---------- */
  function twistPanel(x,W,H,d,b){ const nar=W/d<620, pw=nar?W*.56:Math.min(W*.3,230*d), ph=pw*.6, px=8*d, py=H-ph-8*d, p=CIRC*Math.tan(cl(b,-80,89.5)*R); x.fillStyle="rgba(8,16,28,.84)"; x.fillRect(px,py,pw,ph);
    x.font=`700 ${10*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.textBaseline="alphabetic"; x.fillText("Torsión: secciones vistas desde la punta",px+8*d,py+13*d);
    const cy=py+ph*.62; x.strokeStyle="rgba(207,216,227,.35)"; x.lineWidth=d; x.beginPath(); x.moveTo(px+6*d,cy); x.lineTo(px+pw-6*d,cy); x.stroke();
    [[.25,"25 %"],[.5,"50 %"],[.75,"75 %"],[1,"punta"]].forEach(([r,lab],i)=>{ const bb=Math.atan2(p,2*Math.PI*r)/R, cx=px+pw*(.14+i*.24), L=pw*.08; x.save(); x.translate(cx,cy); x.rotate(-bb*R); x.fillStyle=r===.75?"#55d0ff":"#b9c6d6"; x.beginPath(); x.ellipse(0,0,L,L*.22,0,0,7); x.fill(); x.restore();
      x.font=`600 ${9.5*d}px system-ui,sans-serif`; x.fillStyle=r===.75?"#9fe0ff":"#cfd8e3"; x.textAlign="center"; x.fillText(`${f0(bb)}°`,cx,cy+L+12*d); x.fillText(lab,cx,cy+L+23*d); x.textAlign="left"; }); }
  /* ---------- efectos asimétricos: avioneta con la hélice en el morro ---------- */
  function drawFx(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, k=Math.min(W,H*1.3)*(view==="iso"?(W/d<620?.075:.05):.1); S.cam(k,W*.5,H*.55,view==="iso"?(W/d<620?[3.6,.3,0]:[2.4,.3,0]):[2.2,.3,0],60); const P=S.P, items=[];
    let pit=0, rol=0; if(eff==="pf") pit=12*R; if(eff==="gy") pit=lerp(11,0,sst(.5,2.6,T%4.5))*R; if(eff==="tq") rol=(-4-1.5*Math.sin(T*2))*R;
    const Tm=meshDraw(x,P,PLANE,[0,0,0],0,pit,rol,1,[226,231,238],1,d,items), M=p=>Tm([4.42+p[0]*1.35,p[1]*1.35,p[2]*1.35]);
    propParts(items,M,P,20,th,d,x,{st:false}); const Mb=M;
    // tren (patín de cola)
    for(const [a,b] of [[[-.3,-.7,1.1],[-.3,-1.25,1.25]],[[-.3,-.7,-1.1],[-.3,-1.25,-1.25]],[[-4,-.2,0],[-4.1,-.45,0]]]){ const q1=P(Tm(a)), q2=P(Tm(b)), left=b[2]<-1; items.push({z:q2[2],f:()=>{ x.strokeStyle="#2b3442"; x.lineWidth=2.5*d; x.beginPath(); x.moveTo(q1[0],q1[1]); x.lineTo(q2[0],q2[1]); x.stroke(); x.fillStyle=eff==="tq"&&left?"#ff6b6b":"#1b222c"; x.beginPath(); x.arc(q2[0],q2[1],(b[0]<-3?3:6)*d*(eff==="tq"&&left?1.35:1),0,7); x.fill(); }}); }
    items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
    const A3=(a,b,col,w,dash)=>arw(x,P(a),P(b),col,d,w,dash), nar=W/d<620, LEG=[], L3=(p,t,c)=>{ if(nar){ LEG.push([t,c]); return; } const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:10.5,al:"c",c}); };
    // guiñada a la izquierda (−z) del morro, común a los cuatro
    { const n0=Tm([5.6,1.5,0]), n1=Tm([5.2,1.5,-2.2]); A3(n0,n1,"#ff6b6b",3.6); L3(Tm([5.4,2.05,-1.4]),"morro a la IZQUIERDA","#ffb3ad"); }
    if(eff==="tq"){ const pts=[]; for(let i=0;i<=24;i++){ const a=(40-80*i/24)*R; pts.push(P(Tm([-1.2,2.3*Math.cos(a),2.3*Math.sin(a)]))); } x.strokeStyle="#c9a6ff"; x.lineWidth=3*d; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); arw(x,pts[22],pts[24],"#c9a6ff",d,3); L3(Tm([-1.2,2.6,0]),"reacción al par: alabea a la izquierda","#ddc9ff"); L3(Tm([-.3,-1.7,-1.6]),"más peso en la rueda izquierda","#ffb3ad"); }
    if(eff==="ss"){ const n=46; for(let i=0;i<n;i++){ const s=((i/n+T*.18)%1), xx=4.3-s*9, rr=1.05-.35*s, a=i*.9+s*7.5, p=Tm([xx,rr*Math.cos(a),rr*Math.sin(a)]), q=P(p); x.fillStyle=`rgba(120,210,255,${.9-.5*s})`; x.beginPath(); x.arc(q[0],q[1],2.6*d,0,7); x.fill(); }
      const fin=[[-3.3,.3,-.05],[-4.1,1.9,-.05],[-4.4,1.9,-.05],[-4.2,.3,-.05]].map(p=>P(Tm(p))); x.fillStyle="rgba(255,90,80,.55)"; x.beginPath(); fin.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.closePath(); x.fill();
      A3(Tm([-3.9,1.1,-1.7]),Tm([-3.9,1.1,-.12]),"#ff6b6b",3); L3(Tm([-3.9,1.6,-2]),"golpea el lado izquierdo de la deriva","#ffb3ad"); A3(Tm([-4.5,.4,.1]),Tm([-4.5,.4,1.3]),"#ffd24d",2.6); L3(Tm([-4.6,.0,1.5]),"cola a la derecha","#ffe7a0"); }
    if(eff==="pf"){ const tr=Mb([0,0,.75]), tl=Mb([0,0,-.75]); A3(tr,Mb([2.4,0,.75]),"#6ee7a0",4.4); A3(tl,Mb([1.0,0,-.75]),"#6ee7a0",2.6); L3(Mb([2.2,-.3,2.6]),"pala que BAJA (dcha.): más α y más tracción","#b9f5cf"); L3(Mb([1.0,-.3,-2.4]),"pala que sube (izda.): menos α","#cfd8e3");
      if(view!=="iso"){ A3(Tm([7.5,-1.6,0]),Tm([5.2,-.5,0]),"rgba(159,224,255,.9)",2,true); L3(Tm([7.6,-1.9,0]),"viento relativo desde abajo (alto α del avión)","#9fe0ff"); } }
    if(eff==="gy"){ const up=Mb([0,.95,0]), rt=Mb([0,0,.95]); A3(up,Mb([1.2,.95,0]),"#ff8a80",3.4); L3(Mb([1.3,1.3,0]),"al levantar la cola: fuerza arriba del disco","#ffb3ad"); A3(rt,Mb([1.2,0,.95]),"#6ee7a0",3.4,true); L3(Mb([1.3,-.35,1.25]),"efecto: 90° después, en el sentido de giro","#b9f5cf"); }
    // sentido de giro de la hélice
    { const pts=[]; for(let i=0;i<=16;i++){ const a=(15+60*i/16)*R; pts.push(P(Mb([.05,1.25*Math.cos(a),1.25*Math.sin(a)]))); } x.strokeStyle="#ffd24d"; x.lineWidth=2*d; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); arw(x,pts[14],pts[16],"#ffd24d",d,2); }
    tag(x,10*d,18*d,EF[eff]+(nar?"":" · hélice horaria vista desde cabina"),{dp:d,fs:11.5,c:"#ffd24d"});
    if(LEG.length){ const fs=10.5*d, lh=fs*1.55, bh=LEG.length*lh+10*d; x.fillStyle="rgba(8,16,28,.82)"; x.fillRect(6*d,H-bh-6*d,W-12*d,bh); x.font=`600 ${fs}px system-ui,sans-serif`; x.textBaseline="middle";
      LEG.forEach(([t,c],i)=>{ const yy=H-bh-6*d+5*d+lh*(i+.5); x.fillStyle=c; x.beginPath(); x.arc(16*d,yy,4*d,0,7); x.fill(); x.fillStyle="#e9f0f7"; x.fillText(t,26*d,yy); }); }
    return true; }
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp; dt=Math.min(dt,.05); T+=dt; bg(x,W,H);
    const g=tgt(); beta+=(g.b-beta)*Math.min(1,dt*2.2); rcur+=(g.r-rcur)*Math.min(1,dt*2.5); if(!pz) th+=dt*(mode==="fx"?6:rcur/2700*5);
    if(mode==="fx") return drawFx(S,dt);
    const c=calc(g.t,rcur,beta);
    if(view==="cut"){ drawCut(x,W,H,d,c,beta); if(mode==="fix"&&W/d>=620) effPanel(x,W,H,d,true); statusTag(x,W,H,d,c); return true; }
    const nar=W/d<620, k=Math.min(W,H)*(nar?.34:.3); S.cam(k,W*(nar?.5:.46),H*(nar?.44:.5),[-.25,0,0],9); const P=S.P, items=[], M=p=>p;
    nacelle(items,P,x,d); propParts(items,M,P,beta,th,d,x,{mech:view==="iso",see:view==="iso"}); items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
    // disco: círculo del 75 % y radio R
    const ring=(r,xx)=>Array.from({length:61},(_,i)=>{ const a=i/60*2*Math.PI; return P([xx||0,r*Math.cos(a),r*Math.sin(a)]); });
    x.strokeStyle="rgba(85,208,255,.8)"; x.lineWidth=1.6*d; x.setLineDash([5*d,4*d]); x.beginPath(); ring(RF).forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); x.strokeStyle="rgba(233,240,247,.3)"; x.beginPath(); ring(1).forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); x.setLineDash([]);
    { const a=P([0,0,0]), b=P([0,-1,0]), m=P([0,-RF,0]); x.strokeStyle="#e9f0f7"; x.lineWidth=1.4*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); tag(x,b[0]+8*d,b[1],"R = 1 m",{dp:d,fs:10.5,c:"#e9f0f7"}); tag(x,m[0]+8*d,m[1],"75 % R · estación de referencia",{dp:d,fs:10.5,c:"#9fe0ff"}); }
    // sentido de giro
    { const pts=[]; for(let i=0;i<=20;i++){ const a=(20+70*i/20)*R; pts.push(P([0,1.14*Math.cos(a),1.14*Math.sin(a)])); } x.strokeStyle="#ffd24d"; x.lineWidth=2.4*d; x.beginPath(); pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); arw(x,pts[18],pts[20],"#ffd24d",d,2.4); tag(x,pts[10][0],pts[10][1]-12*d,view==="front"?"giro antihorario visto de frente (horario desde cabina)":"sentido de giro",{dp:d,fs:10.5,al:"c",c:"#ffe7a0"}); }
    // tracción y par
    const Tn=cl(c.T/TREF,-1.2,1.4); if(Math.abs(Tn)>.02){ const a=P([Tn>0?.4:-.05,0,0]), b=P([Tn>0?.4+1.1*Tn:-.05+1.1*Tn,0,0]); arw(x,a,b,Tn>0?"#ffffff":"#ff6b6b",d,4); tag(x,b[0],b[1]-14*d,Tn>0?`Tracción ${f0(Tn*100)} %`:`Tracción negativa ${f0(Tn*100)} %`,{dp:d,fs:11,al:"c",c:Tn>0?"#fff":"#ffb3ad",w:800}); }
    if(Math.abs(c.Q)>TREF*.02){ const pts=[]; const sg=c.Q>0?-1:1; for(let i=0;i<=18;i++){ const a=(200+sg*60*i/18)*R; pts.push(P([-.9,.5*Math.cos(a),.5*Math.sin(a)])); } x.strokeStyle="#c9a6ff"; x.lineWidth=2.6*d; x.beginPath(); pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); arw(x,pts[16],pts[18],"#c9a6ff",d,2.6); tag(x,pts[9][0],pts[9][1]+14*d,c.Q>0?"par resistente (lo vence el motor)":"el viento hace girar la hélice",{dp:d,fs:10.5,al:"c",c:"#ddc9ff"}); }
    if(view==="iso"){ const q=P([.06,.28,0]); tag(x,q[0]+8*d,q[1]-6*d,"émbolo y bielas: cambian el paso",{dp:d,fs:10,c:"#ffc48a"}); }
    if(view==="front") twistPanel(x,W,H,d,beta); if(mode==="fix") effPanel(x,W,H,d);
    statusTag(x,W,H,d,c); return true; }
  function statusTag(x,W,H,d,c){ const lab=mode==="fix"?"Paso fijo":LV[lv]; tag(x,10*d,18*d,`${lab} · β₇₅ ${f1(beta)}° · ${f0(rcur)} rpm · α ${f1(c.al)}°`,{dp:d,fs:11.5,c:"#ffd24d"}); }
  const say=()=>{ if(qm) return; if(mode==="fx"){ u.out.innerHTML={
     tq:"<b>Par motor (torque)</b>: el motor hace girar la hélice en sentido horario (visto desde cabina) y, por reacción, el avión tiende a <b>alabear a la izquierda</b>. En la carrera eso carga más la <b>rueda izquierda</b>: más rozamiento y guiñada a la izquierda. Máximo con mucha potencia y poca velocidad.",
     ss:"<b>Estela helicoidal (slipstream)</b>: el aire que sale de la hélice gira en el mismo sentido y envuelve el fuselaje. Por arriba va de izquierda a derecha y golpea el <b>lado izquierdo de la deriva</b>: la cola va a la derecha y el morro a la <b>izquierda</b>. Máximo con mucha potencia y poca velocidad (despegue): pie derecho.",
     pf:"<b>Factor P (carga asimétrica)</b>: con el avión encabritado (ascenso, alto α), el viento llega algo desde abajo. La pala que <b>baja</b> (derecha) tiene más α y más tracción que la que sube: el centro de empuje se desplaza a la derecha y el morro guiña a la <b>izquierda</b>. Desaparece en vuelo recto a bajo α.",
     gy:"<b>Precesión giroscópica</b>: la hélice es un giróscopo. Al <b>levantar la cola</b> en un avión de patín de cola se aplica una fuerza hacia delante en la parte de arriba del disco; el efecto aparece <b>90° después en el sentido de giro</b> (lado derecho): el morro guiña a la <b>izquierda</b>. Solo actúa mientras cambia la actitud."}[eff]+" <i>Con hélice que gira al revés, todos los efectos van al lado contrario.</i>"; return; }
    const g=tgt(), c=calc(g.t,g.r,g.b), Tn=c.T/TREF; let s=`α = β − φ = ${f1(g.b)}° − ${f1(c.phi)}° = <b>${f1(c.al)}°</b>. `;
    if(mode==="fix"){ s=`<b>Paso fijo</b> (β = 20° al 75 %), ${tas} kt y ${rpm} rpm: `+s; s+=c.al>14?"<b class=\"bad\">La pala está en pérdida</b>: mucho α y poca tracción útil (pasa en el despegue con hélices de crucero).":c.al<0?"<b class=\"bad\">α negativo</b>: la tracción se invierte y el aire mueve la hélice (molinete).":c.eta>.6?`<span class="ok">Zona eficiente</span>: rendimiento ${f0(c.eta*100)} %.`:`Rendimiento ${f0(c.eta*100)} %: lejos de la combinación de diseño.`; s+=" Una hélice de paso fijo solo es eficiente a una TAS y unas RPM concretas: mira la curva."; }
    else if(lv==="auto") s=`<b>Gobernador</b>: mantiene ${f0(g.r)} rpm y ajusta el ángulo de pala para que α ≈ 4°. Al subir la TAS, φ crece y el gobernador <b>alarga el paso</b> (más β); al bajar, lo acorta. `+s+(g.b<=13.01?"Está en el tope de paso corto.":g.b>=39.99?"Está en el tope de paso largo.":"");
    else if(lv==="fine") s=`<b>Paso corto (fine)</b>: β pequeño y ${f0(g.r)} rpm, para despegue y ascenso: máxima potencia a baja TAS. `+s+(c.al<1?"A esta TAS el paso corto ya da poca tracción: toca alargar el paso.":"");
    else if(lv==="coarse") s=`<b>Paso largo (coarse)</b>: β grande y pocas RPM, para crucero rápido y eficiente. `+s+(c.al>14?"<b class=\"bad\">A poca TAS la pala entra en pérdida</b>: no se despega en paso largo.":"");
    else if(lv==="feath") s=`<b>Bandera</b>: palas a ${f0(g.b)}°, casi alineadas con la corriente. La hélice se para, no hay par que la mueva y la resistencia del motor parado es la <b>mínima</b>. `;
    else if(lv==="wind") s=`<b>Molinete (motor parado sin bandera)</b>: el viento hace girar la hélice a unas ${f0(g.r)} rpm con α negativo: <b class="bad">tracción negativa</b> y mucha resistencia, la peor situación con un motor parado. Solución: <b>bandera</b>. `+s;
    else s=`<b>Reversa</b>: β negativo (${f0(g.b)}°) y motor con potencia: la tracción va <b>hacia atrás</b> y frena el avión en la carrera de aterrizaje. Solo en tierra (aquí ${f0(g.t)} kt). `+s;
    s+=` Tracción <b>${f0(Tn*100)} %</b> de la estática en paso corto.`; u.out.innerHTML=s; };
  const sync=()=>{ u.qa("[data-g]").forEach(gr=>{ const k=gr.dataset.g; gr.hidden=k==="cs"?mode!=="cs":k==="fx"?mode!=="fx":mode==="fx"; }); u.q('[data-k="rpm"]').closest("label").hidden=mode!=="fix";
    press(u,"data-m",qm?"quiz":mode); press(u,"data-v",view); press(u,"data-lv",lv); press(u,"data-e",eff); };
  const setV=v=>{ view=v; if(mode==="fx"&&v==="cut") view="iso"; if(view!=="cut"){ const a=(mode==="fx"?VF:VW)[view]; S.go(a[0],a[1]); } sync(); S.kick(); };
  const sv=(key,v)=>{ const I=u.q(`[data-k="${key}"]`), O=u.q(`[data-o="${key}"]`); I.value=v; O.textContent=key==="tas"?v+" kt":v+" rpm"; };
  u.q('[data-k="tas"]').addEventListener("input",e=>{ tas=+e.target.value; sv("tas",tas); say(); });
  u.q('[data-k="rpm"]').addEventListener("input",e=>{ rpm=+e.target.value; sv("rpm",rpm); say(); });
  u.qa("[data-v]").forEach(b=>b.addEventListener("click",()=>setV(b.dataset.v)));
  const LT={fine:60,coarse:140,feath:100,wind:100,rev:50}; u.qa("[data-lv]").forEach(b=>b.addEventListener("click",()=>{ lv=b.dataset.lv; if(LT[lv]!=null){ tas=LT[lv]; sv("tas",tas); } sync(); say(); }));
  u.qa("[data-e]").forEach(b=>b.addEventListener("click",()=>{ eff=b.dataset.e; T=0; sync(); say(); }));
  u.q("[data-pz]").addEventListener("click",e=>{ pz=!pz; e.currentTarget.setAttribute("aria-pressed",pz); e.currentTarget.textContent=pz?"▶ Girar":"⏸ Parar el giro"; });
  const Q=quiz(u,QZ,c=>{ const s=c.s; mode=s.m; if(s.lv) lv=s.lv; if(s.e) eff=s.e; if(s.tas!=null){ tas=s.tas; sv("tas",tas); } if(s.rpm){ rpm=s.rpm; sv("rpm",rpm); } T=0; setV(s.v||"iso"); });
  u.qa("[data-m]").forEach(b=>b.addEventListener("click",()=>{ const m=b.dataset.m; if(m==="quiz"){ qm=!qm; if(qm) Q.start(); else { Q.stop(); say(); } sync(); return; } if(qm){ qm=false; Q.stop(); } mode=m; if(m==="fx"&&view==="cut") view="iso"; if(m==="fx"&&view==="front") view="front"; T=0; setV(view); say(); }));
  sv("tas",tas); sv("rpm",rpm); sync(); say(); S.kick();
}};
})();

/* =====================================================================
   24 · VUELO TRANSÓNICO EN 3D (081.02/03): ala en flecha con perfil supercrítico, Mcrit, onda de choque, shock stall,
   generadores de vórtices, Mach tuck con Mach trim y coffin corner.
   Modelo didáctico: Mcrit = Mcrit del perfil ÷ √cos Λ (aprox.); la onda aparece algo por encima de Mcrit y se retrasa al subir el Mach.
   ===================================================================== */
V.mach3d=(()=>{
const pr=h=>h<=36089?Math.pow(1-6.8756e-6*h,5.2559):.22336*Math.exp(-(h-36089)/20806);
const tk=(h,dv)=>(h<=36089?288.15-1.98*h/1000:216.65)+dv, snd=(h,dv)=>38.945*Math.sqrt(tk(h,dv));
const lsb=(h,n)=>.28*Math.sqrt(1/pr(h))*Math.sqrt(n), hsb=h=>.89-Math.max(0,h-30000)*2e-6, MMO=.82;
const QZ=[
 {q:"¿Qué es el <b>Mach crítico</b> (Mcrit)?",o:["El Mach de vuelo más bajo al que en algún punto del ala se alcanza M = 1","El Mach al que aparece el buffet de alta velocidad","Mach 1 sobre todo el avión"],a:0,e:"Mcrit: Mach de vuelo al que el aire, acelerado sobre el extradós, llega a <b>M = 1 en un punto</b>. La onda de choque se forma un poco por encima.",s:{m:.8}},
 {q:"La velocidad del sonido depende solo de…",o:["La temperatura","La presión","La densidad"],a:0,e:"a = 38,94 · √T(K) kt. Por eso baja con la altitud (hasta la tropopausa) y con el aire frío: a la misma TAS, más Mach.",s:{m:.78}},
 {q:"Al atravesar una <b>onda de choque normal</b>, el aire…",o:["Pasa a subsónico y suben la presión estática, la temperatura y la densidad","Se acelera a supersónico","Mantiene su velocidad y baja la presión"],a:0,e:"Detrás de la onda normal: velocidad <b>subsónica</b>, presión estática, temperatura y densidad <b>suben</b>, y se pierde presión total (energía).",s:{m:.86}},
 {q:"<b>Mach tuck</b>: ¿por qué pica el avión?",o:["El centro de presiones se va atrás y baja el downwash en la cola","El centro de presiones avanza","Aumenta la sustentación de la cola"],a:0,e:"Con la onda en el extradós el <b>CP se retrasa</b> y la flecha reduce la sustentación en las raíces: momento de <b>picado</b>. Lo corrige el <b>Mach trim</b>.",s:{m:.9,trim:0}},
 {q:"¿Cómo aumenta el Mcrit un ala en <b>flecha</b>?",o:["El aire solo «ve» la componente de velocidad perpendicular al borde de ataque","Aumenta el espesor relativo","Aumenta la curvatura"],a:0,e:"Solo cuenta la componente <b>normal al borde de ataque</b> (M·cos Λ): con flecha se llega más tarde a M = 1 local. También ayudan el perfil fino y el <b>supercrítico</b>.",s:{m:.84,sw:35}},
 {q:"¿Qué hacen los <b>generadores de vórtices</b>?",o:["Energizan la capa límite y retrasan la separación detrás de la onda","Suben el Mcrit","Eliminan la onda de choque"],a:0,e:"Los VG mezclan aire rápido de fuera con la capa límite: <b>retrasan la separación</b> (shock stall) y el buffet. <b>No</b> cambian el Mcrit.",s:{m:.9,vg:1}},
 {q:"<b>Coffin corner</b>:",o:["Altitud a la que se juntan el buffet de baja velocidad y el de alta (o MMO)","Altitud máxima por presurización","Mach al que se forma la primera onda"],a:0,e:"Al subir, el Mach de buffet de baja sube y el margen hasta el de alta (o MMO) se estrecha. Lo empeoran la <b>masa</b> y el <b>factor de carga</b> (virajes, turbulencia).",s:{m:.78,fl:430,n:1.3}},
 {q:"¿Qué efecto <b>no</b> es del shock stall?",o:["Bajada del Mcrit","Buffet","Aumento brusco de la resistencia y pérdida de mando"],a:0,e:"La separación detrás de la onda da <b>buffet</b>, pérdida de sustentación, <b>wave drag</b> y menos eficacia de alerones y timones. El Mcrit es una propiedad del ala: no cambia.",s:{m:.94,vg:0}}];
return {t:"3D · Vuelo transónico: Mach crítico, onda de choque, Mach tuck y coffin corner",
cap:"Ala en flecha esquemática con perfil de unos 11 % de espesor. Mcrit aproximado como Mcrit del perfil ÷ √cos Λ (supercrítico 0,75 · convencional 0,68 sin flecha). Coffin corner de un reactor de ejemplo con MMO 0,82. La onda y la separación se dibujan sobre el extradós (y el intradós a más Mach). Arrastra para girar.",
init(el){
  const ctl=row("Vista",bt("data-v","34","3/4",1)+bt("data-v","pf","Perfil")+bt("data-v","pl","Planta")+bt("data-m","quiz","Ponme a prueba"))
   +row("",sl("m","Número de Mach",.6,1.15,.8,.01)+sl("fl","Nivel de vuelo",250,450,370,10)+sl("dv","Temperatura (ISA ±)",-10,20,0,1))
   +row("Ala",bt("data-sw","0","Recta")+bt("data-sw","25","Flecha 25°",1)+bt("data-sw","35","Flecha 35°")+`<label class="v3k"><input type="checkbox" data-sc checked> Perfil supercrítico</label><label class="v3k"><input type="checkbox" data-vg> Generadores de vórtices</label><label class="v3k"><input type="checkbox" data-tr> Mach trim</label><label class="v3k"><input type="checkbox" data-n> Viraje 40° (1,3 g)</label>`)
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Avión con ala en flecha en 3D, con la onda de choque sobre el extradós, la separación de la capa límite y el centro de presiones",ctl,this.cap);
  let M=.8, fl=370, dv=0, sw=25, sc=true, vg=false, trim=false, n13=false, qm=false, view="34", th=0, T=0;
  const S=orbit(u.c,{yaw:-35,pit:24,ar:w=>w<620?1.1:.6,hmin:330,hmax:540,pmin:-10,pmax:89,draw}); S.anim=true;
  const st=()=>{ const mc0=sc?.75:.68, mc=mc0/Math.sqrt(Math.cos(sw*R)), dM=M-mc, xs=M>=1?1:cl(.38+2.2*Math.max(0,dM-.02),.38,1), up=dM>.02, lo=dM>.09, xl=M>=1?1:cl(.48+3*(dM-.09),.48,1), sep=up&&xs<.97&&dM>(vg?.1:.055), cp=.25+.3*cl(dM/.3,0,1), mdd=mc+.06, cdw=M>mdd?Math.pow((M-mdd)/.1,2):0, h=fl*100;
    return {mc,dM,xs,up,lo,xl,sep,cp,mdd,cdw,a:snd(h,dv),tas:M*snd(h,dv),ls:lsb(h,n13?1.3:1),hs:hsb(h),sonic:dM>=0}; };
  const B=2.4, yt=u2=>.11/.2*(.2969*Math.sqrt(u2)-.126*u2-.3516*u2*u2+.2843*u2**3-.1015*u2**4);
  const ca=u2=>sc&&u2>.5?.03*Math.sin(Math.PI*(u2-.5)/.5):0;
  const W3=(s,u2,top,h0)=>{ const z=s*B, c=1-.45*Math.abs(s), xl=.7+Math.abs(s)*B*Math.tan(sw*R)*.55+(1-c)*.25, y=(top?yt(u2)*(sc?.9:1)+ca(u2):-yt(u2)+ca(u2)*.7)*c+Math.abs(z)*.07+(h0||0)*c; return [xl+u2*c,y,z]; };
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; dt=Math.min(dt,.05); T+=dt; const s0=st();
    const tgt=trim?0:-(s0.cp-.25)*28; th+=(tgt-th)*Math.min(1,dt*1.5);
    const k=Math.min(W,H)*(nar?.17:.17); S.cam(k,W*(nar?.5:.4),H*(nar?.32:.5),[1.3,0,0],12);
    const c0=Math.cos(th*R), s1=Math.sin(th*R), CG=1.25, Rt=p=>{ const X=p[0]-CG, Y=p[1]; return [CG+X*c0+Y*s1,-X*s1+Y*c0,p[2]]; }, P=p=>S.P(Rt(p));   // th < 0: morro (−x) abajo
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0b1626"); g.addColorStop(1,"#18304a"); x.fillStyle=g; x.fillRect(0,0,W,H);
    const items=[], LIT=vnorm([.3,.9,.4]), poly=(w,col,a,zb)=>{ const q=w.map(P), wr=w.map(Rt), nn=vnorm(vcross(vsub(wr[1],wr[0]),vsub(wr[2],wr[0]))), sh=.5+.5*Math.abs(vdot(nn,LIT)); items.push({z:q.reduce((s,v)=>s+v[2],0)/q.length+(zb||0),f:()=>{ x.globalAlpha=a==null?1:a; x.fillStyle=typeof col==="string"?col:`rgb(${col.map(cc=>Math.min(255,cc*sh)|0)})`; x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); x.globalAlpha=1; }}); };
    // fuselaje (morro hacia −x, el aire llega de −x) y cola
    const FN=12; for(let i=0;i<FN;i++){ const a0=i/FN*2*Math.PI, a1=(i+1)/FN*2*Math.PI, r=.22; poly([[-1.6,r*Math.cos(a0),r*Math.sin(a0)],[4.2,r*Math.cos(a0)*.8,r*Math.sin(a0)*.8],[4.2,r*Math.cos(a1)*.8,r*Math.sin(a1)*.8],[-1.6,r*Math.cos(a1),r*Math.sin(a1)]],[190,198,210]); poly([[-1.6,r*Math.cos(a0),r*Math.sin(a0)],[-2.1,0,0],[-1.6,r*Math.cos(a1),r*Math.sin(a1)]],[200,208,220]); }
    for(const sg of [1,-1]) poly([[3.5,.1,0],[4.1,.12,sg*.95],[4.35,.12,sg*.95],[4.25,.1,0]],[170,180,195]); poly([[3.4,.15,0],[4.15,1,0],[4.4,1,0],[4.3,.15,0]],[160,172,188]);
    // ala: extradós coloreado por zonas
    const NS=10, NU=16;
    for(const sg of [1,-1]) for(let j=0;j<NS;j++){ const sa=sg*j/NS, sb=sg*(j+1)/NS; for(let i=0;i<NU;i++){ const ua=i/NU, ub=(i+1)/NU, um=(ua+ub)/2;
        let col=[205,214,226]; if(s0.up&&um>.14&&um<s0.xs) col=[200,120,235]; else if(s0.sonic&&!s0.up&&um>.12&&um<.24) col=[230,170,250]; if(s0.sep&&um>s0.xs) col=[235,120,110];
        poly([W3(sa,ua,1),W3(sb,ua,1),W3(sb,ub,1),W3(sa,ub,1)],col); poly([W3(sa,ua,0),W3(sb,ua,0),W3(sb,ub,0),W3(sa,ub,0)],s0.lo&&um>.2&&um<s0.xl?[160,110,210]:[150,160,175]); } }
    // ondas de choque: lámina sobre el extradós (y en el intradós si toca)
    const sheet=(u2,top,hgt,col,a)=>{ for(const sg of [1,-1]) for(let j=0;j<NS;j++){ const sa=sg*j/NS, sb=sg*(j+1)/NS; poly([W3(sa,u2,top),W3(sb,u2,top),W3(sb,u2,top,top?hgt:-hgt),W3(sa,u2,top,top?hgt:-hgt)],col,a,.02); } };
    if(s0.up) sheet(s0.xs,1,.16+.25*cl(s0.dM/.2,0,1),"#e9f6ff",.55); if(s0.lo) sheet(s0.xl,0,.12,"#e9f6ff",.45);
    if(M>1){ const dd=.08+.6*(1.15-M)/.15; for(let j=-NS;j<NS;j++){ const sa=j/NS, sb=(j+1)/NS, a=W3(sa,0,1), b=W3(sb,0,1); poly([[a[0]-dd,a[1]-.25,a[2]],[b[0]-dd,b[1]-.25,b[2]],[b[0]-dd,b[1]+.3,b[2]],[a[0]-dd,a[1]+.3,a[2]]],"#bfe4ff",.35,.03); } }
    // generadores de vórtices: aletitas en la parte exterior del ala
    if(vg) for(const sg of [1,-1]) for(let j=3;j<10;j++){ const s=sg*(j+.5)/NS, p=W3(s,.2,1), q=W3(s,.24,1); poly([p,q,[q[0],q[1]+.05,q[2]]],[255,200,80],1,.03); }
    items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
    // capa límite separada detrás de la onda
    if(s0.sep) for(let i=0;i<60;i++){ const s=((i*.37)%2)-1, uu=s0.xs+(1-s0.xs)*((i*.61+T*.6)%1), p=W3(s,cl(uu,0,1),1,.03+.06*Math.abs(Math.sin(T*9+i))), q=P(p); x.fillStyle="rgba(255,120,100,.85)"; x.beginPath(); x.arc(q[0]+(Math.random()-.5)*3*d,q[1]+(Math.random()-.5)*3*d,2*d,0,7); x.fill(); }
    // CG, centro de presiones y momento
    const sm=.42, cpP=W3(sm,s0.cp,1,.02), cgP=[CG,.02,0], q1=P(cpP), q2=P(vadd(cpP,[0,.9,0]));
    x.strokeStyle="#6ee7a0"; x.lineWidth=3.4*d; x.beginPath(); x.moveTo(q1[0],q1[1]); x.lineTo(q2[0],q2[1]); x.stroke(); x.fillStyle="#6ee7a0"; x.beginPath(); x.arc(q2[0],q2[1],4*d,0,7); x.fill(); tag(x,q2[0]+6*d,q2[1],`CP ${Math.round(s0.cp*100)} %`,{dp:d,fs:11,c:"#b9f5cf"});
    { const q=P(cgP); x.fillStyle="#ffd24d"; x.beginPath(); x.arc(q[0],q[1],5*d,0,7); x.fill(); }
    if(s0.cp>.27&&!trim){ const pts=[]; for(let i=0;i<=16;i++){ const a=(200+i*7)*R; pts.push(P([-1.2+.6*Math.cos(a),.6+.6*Math.sin(a),0])); } x.strokeStyle="#ff6b6b"; x.lineWidth=3*d; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); tag(x,pts[0][0],pts[0][1]-12*d,"MACH TUCK: pica",{dp:d,fs:11,al:"c",c:"#ffb3ad",w:800}); }
    if(s0.up){ const q=P(W3(.5,s0.xs,1,.4)); tag(x,q[0],q[1],"onda de choque",{dp:d,fs:10.5,al:"c",c:"#e9f6ff"}); }
    if(s0.sep&&!nar){ const q=P(W3(-.6,Math.min(.99,s0.xs+.12),1,.1)); tag(x,q[0],q[1],"shock stall: capa límite separada",{dp:d,fs:10.5,al:"c",c:"#ffb3ad"}); }
    if(s0.up&&!nar){ const q=P(W3(.95,.3,1,.2)); tag(x,q[0],q[1],"zona supersónica",{dp:d,fs:10.5,al:"c",c:"#e8c4ff"}); }
    { const q=P([-2.6,0,0]); tag(x,q[0],q[1],"aire →",{dp:d,fs:10.5,al:"c",c:"#9fe0ff"}); }
    // cabecera con los números
    tag(x,10*d,18*d,nar?`M ${f2(M)} · Mcrit ${f2(s0.mc)}`:`M ${f2(M)} · TAS ${f0(s0.tas)} kt · a ${f0(s0.a)} kt · Mcrit ${f2(s0.mc)}`,{dp:d,fs:11.5,c:"#ffd24d"});
    // coffin corner
    const pw=nar?W*.5:Math.min(W*.3,240*d), ph=pw*(nar?.62:.72), px=W-pw-8*d, py=H-ph-8*d; x.fillStyle="rgba(8,16,28,.86)"; x.fillRect(px,py,pw,ph);
    const X=m=>px+22*d+(m-.4)/.6*(pw-30*d), Y=h=>py+ph-14*d-(h-25000)/20000*(ph-34*d);
    x.font=`700 ${10*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.textBaseline="alphabetic"; x.fillText("Coffin corner",px+8*d,py+13*d);
    const curve=(f,col,dash)=>{ x.strokeStyle=col; x.lineWidth=2*d; x.setLineDash(dash?[4*d,3*d]:[]); x.beginPath(); for(let h=25000;h<=45000;h+=500){ const m=f(h); h===25000?x.moveTo(X(m),Y(h)):x.lineTo(X(m),Y(h)); } x.stroke(); x.setLineDash([]); };
    curve(h=>lsb(h,n13?1.3:1),"#ff8a80"); curve(hsb,"#ff8a80"); curve(()=>MMO,"#ffd24d",1);
    const ok=M>s0.ls&&M<Math.min(s0.hs,MMO); x.fillStyle=ok?"#6ee7a0":"#ff6b6b"; x.beginPath(); x.arc(X(cl(M,.4,1)),Y(fl*100),4.5*d,0,7); x.fill();
    x.font=`600 ${9*d}px system-ui,sans-serif`; x.fillStyle="#ffb3ad"; x.fillText("buffet baja",px+46*d,py+ph-18*d); x.fillText("buffet alta",X(.83),py+26*d); x.fillStyle="#ffd24d"; x.fillText("MMO",X(.82)-30*d,py+ph*.62); x.fillStyle="#8fa3b8"; x.fillText("FL450",px+2*d,Y(45000)+3*d); x.fillText("FL250",px+2*d,Y(25000));
    return true; }
  const f2=v=>(Math.round(v*100)/100).toFixed(2).replace(".",",");
  const say=()=>{ if(qm) return; const s0=st(); let t=`Mcrit de esta ala ≈ <b>${f2(s0.mc)}</b> (${sc?"supercrítico":"convencional"}, flecha ${sw}°). `;
    t+=!s0.sonic?"Por debajo de Mcrit todo el flujo es subsónico: sin onda.":!s0.up?"<b>Mcrit alcanzado</b>: hay un punto a M = 1 en el extradós, pero aún no se forma la onda.":`<b>Onda de choque</b> en el extradós al ${Math.round(s0.xs*100)} % de la cuerda${s0.lo?" y otra en el intradós":""}: delante, zona supersónica; detrás, el aire vuelve a subsónico con más presión y temperatura. `;
    if(s0.sep) t+="<b class=\"bad\">Shock stall</b>: la onda separa la capa límite → buffet, pérdida de sustentación y de mando. "; else if(s0.up&&vg) t+="Los <b>generadores de vórtices</b> mantienen pegada la capa límite detrás de la onda. ";
    if(s0.cp>.27) t+=trim?"El <b>Mach trim</b> compensa el retraso del CP. ":`<b class="bad">Mach tuck</b>: el CP se va al ${Math.round(s0.cp*100)} % y el morro pica. `;
    if(s0.cdw>0) t+=`Resistencia de onda: por encima de M<sub>DD</sub> ≈ ${f2(s0.mdd)}. `;
    t+=`Coffin corner a FL${fl}: buffet de baja a M ${f2(s0.ls)}, techo M ${f2(Math.min(s0.hs,MMO))} → margen <b>${f2(Math.max(0,Math.min(s0.hs,MMO)-s0.ls))}</b>.`; u.out.innerHTML=t; };
  const SL={m:v=>"M "+f2(v),fl:v=>"FL"+v,dv:v=>"ISA "+(v>=0?"+":"−")+Math.abs(v)};
  const sv=(key,v)=>{ u.q(`[data-k="${key}"]`).value=v; u.q(`[data-o="${key}"]`).textContent=SL[key](+v); };
  Object.keys(SL).forEach(key=>u.q(`[data-k="${key}"]`).addEventListener("input",e=>{ const v=+e.target.value; if(key==="m") M=v; else if(key==="fl") fl=v; else dv=v; sv(key,v); say(); }));
  u.qa("[data-sw]").forEach(b=>b.addEventListener("click",()=>{ sw=+b.dataset.sw; press(u,"data-sw",sw); say(); }));
  for(const [k2,f] of [["sc",v=>sc=v],["vg",v=>vg=v],["tr",v=>trim=v],["n",v=>n13=v]]) u.q(`[data-${k2}]`).addEventListener("change",e=>{ f(e.target.checked); say(); });
  const VW={"34":[-35,24],pf:[0,4],pl:[-90,88]}; u.qa("[data-v]").forEach(b=>b.addEventListener("click",()=>{ view=b.dataset.v; const a=VW[view]; S.go(a[0],a[1]); press(u,"data-v",view); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; M=s.m; sv("m",M); if(s.fl){ fl=s.fl; sv("fl",fl); } if(s.sw!=null){ sw=s.sw; press(u,"data-sw",sw); } if(s.vg!=null){ vg=!!s.vg; u.q("[data-vg]").checked=vg; } if(s.trim!=null){ trim=!!s.trim; u.q("[data-tr]").checked=trim; } if(s.n){ n13=true; u.q("[data-n]").checked=true; } });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  sv("m",M); sv("fl",fl); sv("dv",dv); say(); S.kick();
}};
})();

/* =====================================================================
   25 · DRIFT-DOWN CON UN MOTOR PARADO EN 3D (032.04.04): bimotor en crucero a FL370 sobre una cordillera
   Modelo didáctico: gradiente bruto γ = k·(H_OEI − h) con k = 0,028 %/100 ft; neto = bruto − 1,1 % (bimotor; 1,4 % tri, 1,6 % cuatri).
   Techo OEI bruto de ejemplo: 23 500 ft a 60 t en ISA, −600 ft por tonelada y −350 ft por °C sobre ISA.
   Requisitos (CAT.POL.A.210): neta ≥ 2 000 ft sobre el terreno a 5 NM de la ruta durante el drift-down; con pendiente positiva
   a 1 000 ft sobre el terreno si se nivela; y pendiente positiva a 1 500 ft sobre el aeródromo donde se aterriza.
   ===================================================================== */
V.dd3d=(()=>{
const KG=.00028, DEC=1.1, CR=37000, L=300, EA=2200, EB=1500;
const QZ=[
 {q:"¿A qué velocidad se hace el <b>drift-down</b>?",o:["Cerca de la de mejor L/D (mínima resistencia), con empuje máximo continuo","A VMO para llegar antes","A la de máximo alcance con los dos motores"],a:0,e:"Con un motor parado se pone <b>MCT</b> y la velocidad de <b>mejor L/D</b>: así el descenso es el más tendido y se nivela lo más alto posible.",s:{m:65,t:0,o:11000,x:60}},
 {q:"Trayectoria <b>neta</b> en ruta con un motor parado, bimotor:",o:["Bruta − 1,1 %","Bruta − 0,8 %","Bruta − 2,4 %"],a:0,e:"En ruta: <b>1,1 %</b> (2 motores), 1,4 % (3) y 1,6 % (4). El 0,8 % es el de la trayectoria de despegue.",s:{m:65,t:0,o:11000,x:60}},
 {q:"Durante el drift-down, la trayectoria neta debe librar el terreno por…",o:["2 000 ft en vertical","1 000 ft","35 ft"],a:0,e:"<b>2 000 ft</b> sobre el terreno y obstáculos a ambos lados de la ruta hasta el aeródromo donde se aterrizaría.",s:{m:70,t:10,o:12000,x:60}},
 {q:"Si el avión puede <b>nivelar</b> (net level-off), la neta debe tener pendiente positiva al menos…",o:["1 000 ft por encima del terreno","2 000 ft por encima del terreno","500 ft por encima del terreno"],a:0,e:"Opción de nivelar: gradiente neto <b>positivo a 1 000 ft</b> sobre el terreno. Opción de descender hacia un aeródromo: librar por <b>2 000 ft</b>.",s:{m:60,t:0,o:9000,x:60}},
 {q:"Sobre el aeródromo donde se aterriza tras el fallo, la neta debe tener pendiente positiva a…",o:["1 500 ft","1 000 ft","2 000 ft"],a:0,e:"<b>1 500 ft</b> sobre el aeródromo donde se supone el aterrizaje (CAT.POL.A.210).",s:{m:60,t:0,o:9000,x:200}},
 {q:"Más <b>masa</b> o más <b>temperatura</b>: el techo con un motor parado…",o:["Baja","Sube","No cambia"],a:0,e:"Con más masa hace falta más empuje y con más temperatura el motor da menos: la <b>altitud de estabilización baja</b>.",s:{m:76,t:15,o:11000,x:60}},
 {q:"¿Qué anchura se mira a cada lado de la ruta?",o:["5 NM (10 NM si la precisión de navegación no llega al 95 %)","1 NM","25 NM siempre"],a:0,e:"Terreno dentro de <b>5 NM</b> a cada lado de la ruta prevista; <b>10 NM</b> si la navegación no cumple el 95 % de precisión.",s:{m:65,t:0,o:11000,x:60}},
 {q:"Con tanta masa que la neta no libra la cordillera antes de pasarla, ¿qué se planifica?",o:["Un punto de decisión: antes de él se vuelve, después se sigue (o se reduce masa)","Nada: el ATC te desvía","Subir más en crucero"],a:0,e:"Se planifican <b>rutas de escape</b> y un <b>punto crítico</b>: si el fallo ocurre antes, se vuelve; si ocurre después, se sigue. La otra opción es bajar la masa.",s:{m:74,t:10,o:12000,x:110}}];
return {t:"3D · Drift-down: fallo de motor en crucero sobre montañas",
cap:"Bimotor de ejemplo a FL370 en una ruta de 300 NM con una cordillera hacia la mitad (perfil a lo Pirineos). Vertical muy exagerada. Banda naranja: terreno más alto a 5 NM de la ruta + 2 000 ft. Techos OEI y gradientes de ejemplo; los reales salen del AFM. Requisitos de CAT.POL.A.210.",
init(el){
  const ctl=row("",sl("m","Masa",55,78,66,1)+sl("t","Temperatura (ISA +)",0,20,0,1))+row("",sl("o","Cumbres más altas",6000,14000,11000,250)+sl("x","Punto del fallo (NM desde A)",20,280,90,5))
   +row("Dirección",bt("data-d","f","Seguir hacia B",1)+bt("data-d","b","Volver hacia A")+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Ruta 3D sobre una cordillera con la trayectoria de drift-down bruta y neta tras un fallo de motor",ctl,this.cap);
  let m=66, tI=0, ob=11000, xf=90, dir="f", qm=false, T=0;
  const S=orbit(u.c,{yaw:-18,pit:16,ar:w=>w<620?1:.55,hmin:320,hmax:500,pmin:0,pmax:80,draw}); S.anim=true;
  const terr=(xn,zn)=>{ const r=Math.exp(-Math.pow((xn-150)/38,2)), w=.7+.3*Math.sin(xn*.21+zn*.5)*Math.cos(xn*.09-zn*.3); return Math.max(xn<15?EA:xn>285?EB:600+1200*Math.sin(xn*.05)**2,1500+(ob-1500)*r*w*(1-.25*Math.min(1,Math.abs(zn)/18))); };
  const env=xn=>Math.max(terr(xn,0),terr(xn,2.5),terr(xn,-2.5),terr(xn,5),terr(xn,-5));
  const calc=()=>{ const Hg=23500-600*(m-60)-350*tI, Hn=Hg-DEC/KG; const run=sg=>{ const g=[], n=[]; let hg=CR, hn=CR, ok=true, mg=1e9; for(let xx=xf;sg>0?xx<=L:xx>=0;xx+=sg){ g.push([xx,hg]); n.push([xx,hn]); const e=env(xx), dest=sg>0?xx>L-10:xx<10; if(!dest){ mg=Math.min(mg,hn-e); if(hn<e+2000) ok=false; } hg+=KG*(Hg-hg)*60.76; hn+=(KG*(Hg-hn)-DEC)*60.76; } const el=sg>0?EB:EA, land=Hn>=el+1500; return {g,n,ok:ok&&land,mg,land,el}; };
    return {Hg,Hn,F:run(1),Bk:run(-1)}; };
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; T+=Math.min(dt,.05); const c=calc(), XS=.1, YS=1/4000, Pk=p=>[p[0]*XS,p[1]*YS,p[2]*XS];
    const k=Math.min(W/(L*XS+4),H/(CR*YS+4))*(nar?1.12:1); S.cam(k,W*.5,H*.6,[15,4.2,0],120); const P=p=>S.P(Pk(p));
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0d1a2b"); g.addColorStop(1,"#1d3148"); x.fillStyle=g; x.fillRect(0,0,W,H);
    // terreno
    const items=[], ZS=[-20,-12,-5,0,5,12,20];
    for(let xx=0;xx<L;xx+=6) for(let j=0;j<ZS.length-1;j++){ const a=[xx,terr(xx,ZS[j]),ZS[j]], b=[xx+6,terr(xx+6,ZS[j]),ZS[j]], c2=[xx+6,terr(xx+6,ZS[j+1]),ZS[j+1]], e=[xx,terr(xx,ZS[j+1]),ZS[j+1]], q=[a,b,c2,e].map(P), hh=(a[1]+b[1]+c2[1]+e[1])/4, f=cl((hh-1500)/(ob-1500),0,1);
      items.push({z:q.reduce((s,v)=>s+v[2],0)/4,f:()=>{ x.fillStyle=`rgb(${80+110*f|0},${110+60*f|0},${70+150*f*f|0})`; x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); x.strokeStyle="rgba(0,0,0,.12)"; x.lineWidth=.5*d; x.stroke(); }}); }
    items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
    const ln=(pts,col,w,dash,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
    const lb=(p,t,col,al)=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:10.5,al:al||"c",c:col}); };
    // pasillo de 5 NM y banda de 2 000 ft
    const band=[]; for(let xx=0;xx<=L;xx+=3) band.push([xx,env(xx)+2000,0]); ln(band,"#ff9f43",2,[5,4]);
    ln([[0,0,5],[L,0,5]],"rgba(255,255,255,.25)",1,[3,4]); ln([[0,0,-5],[L,0,-5]],"rgba(255,255,255,.25)",1,[3,4]);
    // techos OEI
    ln([[0,c.Hg,0],[L,c.Hg,0]],"rgba(255,210,77,.45)",1,[6,5]); ln([[0,c.Hn,0],[L,c.Hn,0]],"rgba(255,107,107,.45)",1,[6,5]);
    lb([L,c.Hg,0],`techo OEI bruto ${f0(c.Hg)} ft`,"#ffe7a0","r"); lb([L,c.Hn,0],`neto ${f0(c.Hn)} ft`,"#ffb3ad","r");
    // crucero y trayectorias
    ln([[0,CR,0],[xf,CR,0]],"#e9f0f7",2.5); const R0=dir==="f"?c.F:c.Bk, O=dir==="f"?c.Bk:c.F;
    ln(O.g.map(p=>[p[0],p[1],0]),"rgba(255,210,77,.35)",1.5); ln(O.n.map(p=>[p[0],p[1],0]),"rgba(255,107,107,.3)",1.5,[5,4]);
    ln(R0.g.map(p=>[p[0],p[1],0]),"#ffd24d",3); ln(R0.n.map(p=>[p[0],p[1],0]),"#ff6b6b",2.6,[7,5]);
    // aeródromos
    for(const [xx,el2,n] of [[4,EA,"A · origen"],[296,EB,"B · destino"]]){ const q=P([xx,el2,0]); x.fillStyle="#e9f0f7"; x.fillRect(q[0]-6*d,q[1]-2*d,12*d,4*d); ln([[xx,el2,0],[xx,el2+1500,0]],"#9fe0ff",2); lb([xx,el2+3200,0],n,"#cfe9ff"); }
    // avión en el punto del fallo y moviéndose por la bruta
    { const q=P([xf,CR,0]); x.fillStyle="#ff6b6b"; x.beginPath(); x.arc(q[0],q[1],6*d,0,7); x.fill(); tag(x,q[0],q[1]-14*d,"fallo de motor · FL370",{dp:d,fs:10.5,al:"c",c:"#ffb3ad",w:800}); const i=Math.floor((T*25)%R0.g.length), p=R0.g[i]; if(p){ const r=P([p[0],p[1],0]); x.fillStyle="#fff"; x.beginPath(); x.arc(r[0],r[1],4*d,0,7); x.fill(); } }
    // margen mínimo
    tag(x,10*d,18*d,`${dir==="f"?"Seguir":"Volver"}: margen ${nar?"":"neto mínimo sobre el terreno "}${f0(R0.mg)} ft · ${R0.ok?"CUMPLE":"NO CUMPLE"}`,{dp:d,fs:11.5,c:R0.ok?"#6ee7a0":"#ff8a80",w:700});
    const fs=10.5*d; x.font=`600 ${fs}px system-ui,sans-serif`; let yy=H-10*d-2*fs*1.5; for(const [col,t] of [["#ffd24d","Drift-down bruto"],["#ff6b6b","Trayectoria neta (bruto − 1,1 %)"],["#ff9f43","Terreno a 5 NM + 2 000 ft"]]){ x.fillStyle="rgba(8,16,28,.75)"; x.fillRect(8*d,yy-fs*.85,x.measureText(t).width+30*d,fs*1.3); x.fillStyle=col; x.fillRect(12*d,yy-fs*.25,14*d,3*d); x.fillStyle="#e9f0f7"; x.textBaseline="middle"; x.fillText(t,30*d,yy); yy+=fs*1.5; }
    return true; }
  const say=()=>{ if(qm) return; const c=calc(), F=c.F, Bk=c.Bk, v=o=>o.ok?`<span class="ok">cumple</span> (margen neto mínimo ${f0(o.mg)} ft)`:o.land?`<b class="bad">no libra los 2 000 ft</b> (margen ${f0(o.mg)} ft)`:`<b class="bad">no llega con 1 500 ft sobre el aeródromo</b>`;
    const rec=F.ok&&Bk.ok?"Las dos opciones son válidas: se sigue la planificada (o la más cercana).":F.ok?"<b>Decisión: seguir hacia B.</b>":Bk.ok?"<b>Decisión: volver hacia A.</b>":"<b class=\"bad\">Ninguna opción cumple</b>: hay que bajar la masa o planificar una ruta de escape.";
    u.out.innerHTML=`${m} t e ISA +${tI}: techo OEI bruto <b>${f0(c.Hg)} ft</b>, neto <b>${f0(c.Hn)} ft</b> (neto = bruto − 1,1 % de gradiente). Fallo a ${xf} NM de A. Seguir hacia B: ${v(F)}. Volver a A: ${v(Bk)}. ${rec} Requisitos: neta 2 000 ft sobre el terreno a 5 NM durante el drift-down, pendiente positiva a 1 000 ft si se nivela y a 1 500 ft sobre el aeródromo de aterrizaje.`; };
  const SL={m:v=>v+" t",t:v=>"ISA +"+v,o:v=>f0(v)+" ft",x:v=>v+" NM"};
  const sv=(key,v)=>{ u.q(`[data-k="${key}"]`).value=v; u.q(`[data-o="${key}"]`).textContent=SL[key](+v); };
  Object.keys(SL).forEach(key=>u.q(`[data-k="${key}"]`).addEventListener("input",e=>{ const v=+e.target.value; if(key==="m") m=v; else if(key==="t") tI=v; else if(key==="o") ob=v; else xf=v; sv(key,v); say(); }));
  u.qa("[data-d]").forEach(b=>b.addEventListener("click",()=>{ dir=b.dataset.d; press(u,"data-d",dir); say(); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; m=s.m; tI=s.t; ob=s.o; xf=s.x; ["m","t","o","x"].forEach(k2=>sv(k2,{m,t:tI,o:ob,x:xf}[k2])); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["m","t","o","x"].forEach(k2=>sv(k2,{m,t:tI,o:ob,x:xf}[k2])); say(); S.kick();
}};
})();

/* =====================================================================
   26 · RADAR PRIMARIO, SECUNDARIO (SSR / Modo S) Y TCAS II EN 3D (062.03 · 021)
   Escena esquemática: antena giratoria con PSR (grande) y SSR (encima); interrogación 1030 MHz y respuesta 1090 MHz.
   TCAS II: avisos por tiempo hasta el punto de máxima aproximación (tau). Valores típicos en crucero: TA ≈ 40 s, RA ≈ 25 s.
   ===================================================================== */
V.radar3d=(()=>{
const QZ=[
 {q:"¿Qué información da el <b>radar primario</b> (PSR)?",o:["Solo distancia y marcación: el avión no tiene que llevar nada","Distancia, marcación, identidad y altitud","Solo la altitud"],a:0,e:"El PSR recibe el <b>eco</b> reflejado: distancia (por el tiempo) y marcación (por la antena). Ni identidad ni altitud. Detecta aviones <b>sin transpondedor</b>.",s:{m:"psr"}},
 {q:"¿Por qué la antena del PSR es <b>mayor</b> que la del SSR?",o:["Emite mucha potencia y debe captar un eco muy débil","Porque trabaja en 1090 MHz","Para medir la altitud"],a:0,e:"El eco vuelve muy atenuado (ida y vuelta, ∝ 1/R⁴). El SSR recibe una <b>respuesta activa</b> fuerte del transpondedor: le basta una antena pequeña.",s:{m:"psr"}},
 {q:"Frecuencias del SSR:",o:["Interroga en 1030 MHz y el transpondedor responde en 1090 MHz","Interroga en 1090 y responde en 1030","121,5 y 243 MHz"],a:0,e:"Tierra → avión <b>1030 MHz</b>; avión → tierra <b>1090 MHz</b>. Al revés que el DME, aquí pregunta la tierra.",s:{m:"ssr"}},
 {q:"Códigos de emergencia:",o:["7500 interferencia ilícita · 7600 fallo de radio · 7700 emergencia","7500 emergencia · 7600 secuestro · 7700 radio","7000 emergencia · 7600 radio · 7700 secuestro"],a:0,e:"<b>75</b> «taking alive», <b>76</b> «radio fix», <b>77</b> «going to heaven»: 7500 secuestro, 7600 comunicaciones, 7700 emergencia.",s:{m:"ssr",code:"7700"}},
 {q:"¿Qué es el <b>garbling</b> y qué lo resuelve?",o:["Respuestas de dos aviones próximos que se solapan; lo resuelve el Modo S (interrogación selectiva)","Respuestas a interrogaciones de otro radar; lo resuelve el PSR","Pérdida de la señal por lluvia"],a:0,e:"<b>Garbling</b>: dos aviones a menos de ~1,7 NM en distancia y en el mismo haz → respuestas mezcladas. <b>FRUIT</b>: respuestas a otro interrogador. El <b>Modo S</b> interroga a cada avión por su dirección de 24 bits.",s:{m:"ssr",gb:1}},
 {q:"Modo C transmite la altitud…",o:["De presión (referida a 1013,25 hPa) en pasos de 100 ft","Corregida con el QNH","Radioaltimétrica"],a:0,e:"El Modo C envía la <b>altitud de presión</b> (1013,25 hPa) en incrementos de 100 ft; el Modo S, en pasos de 25 ft. El controlador la ve corregida con su QNH.",s:{m:"ssr"}},
 {q:"Intruso con transpondedor en <b>Modo A</b> (sin altitud). ¿Qué puede darte el TCAS II?",o:["Solo un TA (aviso de tráfico), nunca un RA","TA y RA","Nada: no lo ve"],a:0,e:"Sin altitud el TCAS no puede calcular la separación vertical: <b>solo TA</b>. Sin transpondedor el TCAS <b>no lo ve</b>.",s:{m:"tcas",it:"a"}},
 {q:"Recibes un <b>RA «CLIMB»</b> y el ATC te ordena descender. ¿Qué haces?",o:["Sigues el RA y lo comunicas al ATC","Sigues al ATC","Mantienes el nivel"],a:0,e:"El <b>RA manda</b> sobre las instrucciones del ATC: se sigue de inmediato y se notifica («TCAS RA»). Los RA son solo verticales y se coordinan con el otro TCAS por Modo S.",s:{m:"tcas",it:"s"}}];
return {t:"3D · Radar: primario, secundario (Modo A/C/S) y TCAS II",
cap:"Escena esquemática con la altura exagerada. PSR: antena grande y eco pasivo. SSR: la tierra interroga en 1030 MHz y el transpondedor responde en 1090 MHz. TCAS II: los avisos dependen del tiempo hasta el punto de máxima aproximación; en crucero, TA ≈ 35–48 s y RA ≈ 20–35 s según el nivel de sensibilidad (aquí 40 y 25 s).",
init(el){
  const ctl=row("Modo",bt("data-m","psr","PSR · primario",1)+bt("data-m","ssr","SSR · Modo A/C")+bt("data-m","ms","Modo S")+bt("data-m","tcas","TCAS II")+bt("data-m","quiz","Ponme a prueba"))
   +row("Código",["4512","7500","7600","7700"].map(c=>bt("data-c",c,c,c==="4512")).join("")+`<label class="v3k"><input type="checkbox" data-gb> Dos aviones juntos (garbling)</label>`,'data-g="ssr" hidden')
   +row("Intruso",bt("data-it","s","Modo C/S con TCAS",1)+bt("data-it","c","Modo C sin TCAS")+bt("data-it","a","Solo Modo A (sin altitud)")+bt("data-it","n","Sin transpondedor"),'data-g="tc" hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Estación radar en 3D con antena giratoria, aviones con y sin transpondedor y, en el modo TCAS, el volumen de protección alrededor del avión",ctl,this.cap);
  let mode="psr", code="4512", gb=false, it="s", qm=false, az=0, T=0, tau=60, last={};
  const S=orbit(u.c,{yaw:-30,pit:28,ar:w=>w<620?1.15:.6,hmin:330,hmax:540,pmin:2,pmax:89,draw}); S.anim=true;
  const TG=()=>{ const t=[{id:"t1",r:6,b:40,h:1.2,xp:true,c:()=>code,fl:"FL120",adr:"3C4A21"},{id:"t2",r:4.2,b:150,h:.6,xp:false},{id:"t3",r:7.5,b:250,h:2,xp:true,c:()=>"2263",fl:"FL250",adr:"4CA1F3"}];
    if(gb) t.push({id:"t4",r:6.25,b:42,h:1.4,xp:true,c:()=>"5011",fl:"FL140",adr:"3C66B9"}); return t; };
  const pos=t=>[t.r*Math.sin(t.b*R),t.h,-t.r*Math.cos(t.b*R)];
  function plane(x,P,p,yaw,col,d,s){ const c=Math.cos(yaw), sn=Math.sin(yaw), Tm=q=>{ const X=q[0]*c+q[2]*sn, Z=-q[0]*sn+q[2]*c; return P([p[0]+X*s,p[1]+q[1]*s,p[2]+Z*s]); };
    const poly=pts=>{ const q=pts.map(Tm); x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); };
    x.fillStyle=col; poly([[1,0,0],[-1,0,.12],[-1,0,-.12]]); poly([[.2,0,0],[-.3,0,.9],[-.45,0,.9],[-.25,0,0]]); poly([[.2,0,0],[-.3,0,-.9],[-.45,0,-.9],[-.25,0,0]]); poly([[-.75,0,0],[-.95,.4,0],[-1.05,.4,0],[-.95,0,0]]); }
  function drawRadar(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620, k=Math.min(W,H)*(nar?.06:.052); S.cam(k,W*(nar?.5:.4),H*(nar?.4:.52),[0,.8,0],40); const P=S.P;
    az=(az+dt*70)%360;
    // suelo con anillos de distancia
    for(let r=2;r<=8;r+=2){ const pts=[]; for(let i=0;i<=64;i++){ const a=i/64*2*Math.PI; pts.push(P([r*Math.sin(a),0,-r*Math.cos(a)])); } x.strokeStyle="rgba(110,231,160,.22)"; x.lineWidth=d; x.beginPath(); pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); }
    // haz giratorio
    const bw=mode==="psr"?3:2.5, A0=(az-bw)*R, A1=(az+bw)*R, top=mode==="psr"?2.4:3; const fan=[[0,.5,0],[9*Math.sin(A0),0,-9*Math.cos(A0)],[9*Math.sin(A0),top,-9*Math.cos(A0)],[9*Math.sin(A1),top,-9*Math.cos(A1)],[9*Math.sin(A1),0,-9*Math.cos(A1)]].map(P);
    x.fillStyle=mode==="psr"?"rgba(255,170,60,.24)":"rgba(85,170,255,.24)"; x.beginPath(); fan.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.closePath(); x.fill();
    // antena: PSR grande y SSR pequeña encima
    { const base=P([0,0,0]), mast=P([0,.45,0]); x.strokeStyle="#9aa6b2"; x.lineWidth=4*d; x.beginPath(); x.moveTo(base[0],base[1]); x.lineTo(mast[0],mast[1]); x.stroke();
      const a=az*R, dir=[Math.sin(a),0,-Math.cos(a)], side=[Math.cos(a),0,Math.sin(a)], W1=.9, H1=.35, c0=[0,.6,0], quad=(cc,w,h,col)=>{ const q=[vadd(cc,vadd(vmul(side,-w),[0,-h,0])),vadd(cc,vadd(vmul(side,w),[0,-h,0])),vadd(cc,vadd(vmul(side,w),[0,h,0])),vadd(cc,vadd(vmul(side,-w),[0,h,0]))].map(P); x.fillStyle=col; x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); };
      quad(c0,W1,H1,mode==="psr"?"#d9a35c":"#7b8794"); quad(vadd(c0,[0,.5,0]),W1*.85,.08,mode==="psr"?"#7b8794":"#5aa9ff"); const l1=P(vadd(c0,[0,-.5,0])); tag(x,l1[0],l1[1]+12*d,"PSR (grande) + SSR (barra encima)",{dp:d,fs:10,al:"c",c:"#cfd8e3"}); }
    // blancos
    const tg=TG(), now=T;
    for(const t of tg){ const p=pos(t), q=P(p), hit=Math.abs(((az-t.b+540)%360)-180)<bw+1; if(hit) last[t.id]=now;
      const vis=mode==="psr"?true:t.xp; plane(x,P,p,(t.b+90)*R,vis?"#e9f0f7":"rgba(233,240,247,.35)",d,.8);
      const ag=now-(last[t.id]||-9);
      if(ag<.7&&(mode==="psr"||t.xp)){ const f=ag/.7, src=[0,.9,0];
        if(mode==="psr"){ const out=vadd(src,vmul(vsub(p,src),Math.min(1,f*2))), back=vadd(p,vmul(vsub(src,p),Math.max(0,f*2-1))); const o=P(out); x.fillStyle="rgba(255,170,60,.95)"; x.beginPath(); x.arc(o[0],o[1],4*d,0,7); x.fill(); if(f>.5){ const b=P(back); x.fillStyle="rgba(255,170,60,.35)"; x.beginPath(); x.arc(b[0],b[1],2.2*d,0,7); x.fill(); } }
        else { const sel=mode!=="ms"||t.id===["t1","t3","t4"][Math.floor(now*1.2)%(gb?3:2)]; if(sel){ const out=vadd(src,vmul(vsub(p,src),Math.min(1,f*2))), back=vadd(p,vmul(vsub(src,p),Math.max(0,f*2-1))); const o=P(out); x.fillStyle="#5aa9ff"; x.beginPath(); x.arc(o[0],o[1],4*d,0,7); x.fill(); if(f>.5){ const b=P(back); x.fillStyle="#6ee7a0"; x.beginPath(); x.arc(b[0],b[1],5*d,0,7); x.fill(); } } } }
      if(mode!=="psr"&&t.xp){ const e=t.c(), em=e==="7500"||e==="7600"||e==="7700"; tag(x,q[0]+10*d,q[1]-10*d,mode==="ms"?`${t.adr} · ${e} · ${t.fl}`:`${e} · ${t.fl}`,{dp:d,fs:10,c:em?"#ff8a80":"#b9f5cf",w:em?800:600}); }
      if(!t.xp) tag(x,q[0]+10*d,q[1]-10*d,mode==="psr"?"eco PSR":"sin transpondedor: el SSR no lo ve",{dp:d,fs:10,c:mode==="psr"?"#ffd08a":"#8fa3b8"}); }
    // pantalla del controlador (PPI)
    const r=Math.min(W,H)*(nar?.2:.22), cx=nar?W-r-12*d:W-r-14*d, cy=nar?H-r-12*d:H*.5; x.fillStyle="#04110b"; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); x.strokeStyle="#2c6b4a"; x.lineWidth=1.5*d; x.stroke();
    for(const rr of [.25,.5,.75]){ x.strokeStyle="rgba(110,231,160,.18)"; x.beginPath(); x.arc(cx,cy,r*rr,0,7); x.stroke(); }
    { const a=az*R; x.strokeStyle="rgba(110,231,160,.8)"; x.lineWidth=2*d; x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx+Math.sin(a)*r,cy-Math.cos(a)*r); x.stroke(); }
    const blip=[]; for(const t of tg){ const ag=now-(last[t.id]||-9), al=Math.max(0,1-ag/5); if(al<=0) continue; const bx=cx+Math.sin(t.b*R)*t.r/8.5*r, by=cy-Math.cos(t.b*R)*t.r/8.5*r;
      if(mode==="psr"||!t.xp){ if(mode==="psr"){ x.fillStyle=`rgba(255,200,90,${al})`; x.beginPath(); x.arc(bx,by,3*d,0,7); x.fill(); } continue; }
      x.fillStyle=`rgba(110,231,160,${al})`; x.fillRect(bx-3*d,by-3*d,6*d,6*d); blip.push([t,bx,by,al]); }
    const garb=gb&&mode==="ssr";
    for(const [t,bx,by,al] of blip){ const e=t.c(), em=["7500","7600","7700"].includes(e); let lab=garb&&(t.id==="t1"||t.id==="t4")?"???? · FL???":`${e} ${t.fl.replace("FL","")}`; if(mode==="ms") lab=`${e} ${t.fl.replace("FL","")}`; if(t.id==="t4"&&garb) continue;
      x.font=`700 ${9.5*d}px ui-monospace,Menlo,monospace`; x.fillStyle=em?`rgba(255,120,110,${al})`:`rgba(170,255,200,${al})`; x.fillText(lab+(e==="7700"?" EMRG":e==="7600"?" RDO":e==="7500"?" HIJ":""),bx+5*d,by-4*d); }
    x.font=`700 ${10*d}px system-ui,sans-serif`; x.fillStyle="#6ee7a0"; x.textAlign="center"; x.fillText(mode==="psr"?"PPI · PSR":mode==="ms"?"PPI · Modo S":"PPI · SSR",cx,cy+r+14*d); x.textAlign="left";
    tag(x,10*d,18*d,mode==="psr"?"PSR: el avión solo refleja el pulso":mode==="ms"?"Modo S: interroga a cada avión por su dirección de 24 bits (1030 / 1090 MHz)":"SSR: interrogación 1030 MHz (azul) · respuesta 1090 MHz (verde)",{dp:d,fs:11,c:"#ffd24d"});
    return true; }
  function drawTcas(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; tau-=dt*4; if(tau<-12) tau=60; const k=Math.min(W,H)*(nar?.055:.05); S.cam(k,W*(nar?.5:.38),H*(nar?.4:.52),[2,0,0],50); const P=S.P;
    const CL=500/3600, TA=40, RA=25, alt=it==="s"||it==="c", seen=it!=="n", taOn=seen&&tau<=TA&&tau>-6, raOn=alt&&tau<=RA&&tau>-4, clr=alt&&tau<=-4&&tau>-12;
    const own=[0,raOn||clr?Math.min(1.2,(RA-Math.min(RA,tau))*.05):0,0], dist=Math.max(-2,tau)*CL*.5*2.2, ivh=.3-(raOn&&it==="s"?Math.min(1,(RA-Math.min(RA,tau))*.04):0), intr=[dist,ivh,0];
    // volúmenes de protección (cilindros por tiempo)
    const cyl=(rr,hh,col,a)=>{ for(const yy of [-hh,hh]){ const pts=[]; for(let i=0;i<=48;i++){ const g=i/48*2*Math.PI; pts.push(P([own[0]+rr*Math.cos(g),own[1]+yy,own[2]+rr*Math.sin(g)])); } x.strokeStyle=col; x.globalAlpha=a; x.lineWidth=1.6*d; x.beginPath(); pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); x.globalAlpha=1; } for(let i=0;i<8;i++){ const g=i/8*2*Math.PI, a1=P([own[0]+rr*Math.cos(g),own[1]-hh,own[2]+rr*Math.sin(g)]), b1=P([own[0]+rr*Math.cos(g),own[1]+hh,own[2]+rr*Math.sin(g)]); x.strokeStyle=col; x.globalAlpha=a*.6; x.beginPath(); x.moveTo(a1[0],a1[1]); x.lineTo(b1[0],b1[1]); x.stroke(); x.globalAlpha=1; } };
    cyl(TA*CL*2.2*.5,.85,"#ffb347",.8); cyl(RA*CL*2.2*.5,.6,"#ff5a4f",.9);
    { const q=P([own[0],own[1]+.95,own[2]+TA*CL*1.1]); tag(x,q[0],q[1],"zona TA ≈ 40 s",{dp:d,fs:10,al:"c",c:"#ffcf8a"}); const q2=P([own[0],own[1]+.7,own[2]-RA*CL*1.1]); tag(x,q2[0],q2[1],"zona RA ≈ 25 s",{dp:d,fs:10,al:"c",c:"#ffb3ad"}); }
    plane(x,P,own,0,"#6ee7a0",d,1.1); { const q=P(own); tag(x,q[0],q[1]+16*d,"tu avión",{dp:d,fs:10.5,al:"c",c:"#b9f5cf"}); }
    plane(x,P,intr,Math.PI,raOn?"#ff6b6b":taOn?"#ffb347":"#e9f0f7",d,1.1); { const q=P(intr); tag(x,q[0],q[1]-14*d,it==="n"?"intruso sin transpondedor":it==="a"?"intruso Modo A":"intruso",{dp:d,fs:10.5,al:"c",c:"#e9f0f7"}); }
    // pantalla TCAS
    const r=Math.min(W,H)*(nar?.19:.21), cx=nar?W-r-12*d:W-r-16*d, cy=nar?H-r-14*d:H*.52; x.fillStyle="#05080d"; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); x.strokeStyle="#3a4b5e"; x.lineWidth=1.5*d; x.stroke();
    x.setLineDash([2*d,4*d]); x.strokeStyle="rgba(233,240,247,.5)"; x.beginPath(); x.arc(cx,cy,r*.35,0,7); x.stroke(); x.setLineDash([]);
    x.fillStyle="#fff"; x.beginPath(); x.moveTo(cx,cy-8*d); x.lineTo(cx-6*d,cy+6*d); x.lineTo(cx+6*d,cy+6*d); x.closePath(); x.fill();
    if(seen){ const rn=Math.max(0,tau)*CL/7*r, by=cy-Math.min(r*.92,rn), bx=cx, rel=Math.round((ivh-own[1])*10); x.save(); x.translate(bx,by);
      if(raOn){ x.fillStyle="#ff3b30"; x.fillRect(-6*d,-6*d,12*d,12*d); } else if(taOn){ x.fillStyle="#ffb347"; x.beginPath(); x.arc(0,0,6*d,0,7); x.fill(); } else { x.strokeStyle="#e9f0f7"; x.lineWidth=1.6*d; x.beginPath(); x.moveTo(0,-6*d); x.lineTo(6*d,0); x.lineTo(0,6*d); x.lineTo(-6*d,0); x.closePath(); if(rn<r*.4) { x.fillStyle="#e9f0f7"; x.fill(); } else x.stroke(); }
      x.restore(); if(alt){ x.font=`700 ${10*d}px ui-monospace,Menlo,monospace`; x.fillStyle=raOn?"#ff6b6b":taOn?"#ffb347":"#e9f0f7"; x.fillText((rel>=0?"+":"−")+String(Math.abs(rel)).padStart(2,"0")+(raOn&&it==="s"?"↓":""),bx+9*d,by+(rel>=0?-6:14)*d); } }
    x.font=`800 ${12*d}px system-ui,sans-serif`; x.textAlign="center"; const voice=raOn?"«CLIMB, CLIMB»":taOn?"«TRAFFIC, TRAFFIC»":clr?"«CLEAR OF CONFLICT»":it==="n"?"El TCAS no ve al intruso":""; x.fillStyle=raOn?"#ff6b6b":taOn?"#ffb347":"#6ee7a0"; if(voice) x.fillText(voice,nar?Math.min(cx,W-x.measureText(voice).width/2-6*d):cx,nar?cy-r-8*d:cy+r+16*d); x.textAlign="left";
    tag(x,10*d,18*d,`τ hasta la máxima aproximación: ${Math.max(0,Math.round(tau))} s · cierre 500 kt`,{dp:d,fs:11,c:"#ffd24d"});
    if(raOn&&it==="s") tag(x,10*d,38*d,"RA coordinado por Modo S: tú CLIMB · él DESCEND",{dp:d,fs:11,c:"#ffb3ad",w:700});
    return true; }
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H; dt=Math.min(dt,.05); T+=dt; x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0b1626"); g.addColorStop(1,"#14283c"); x.fillStyle=g; x.fillRect(0,0,W,H);
    return mode==="tcas"?drawTcas(S,dt):drawRadar(S,dt); }
  const say=()=>{ if(qm) return; u.out.innerHTML={
    psr:"<b>Radar primario (PSR)</b>: la antena emite pulsos muy potentes y recibe el <b>eco</b> que rebota en el avión. Da <b>distancia y marcación</b>, nada más: ni identidad ni altitud. Ve aviones <b>sin transpondedor</b>, pero también lluvia y terreno (clutter; el MTI quita lo que no se mueve). Antena grande porque el eco es muy débil.",
    ssr:`<b>Radar secundario (SSR)</b>: la tierra <b>interroga en 1030 MHz</b> y el transpondedor <b>responde en 1090 MHz</b> con una señal fuerte. Modo A = código (${code}${code==="7700"?": emergencia":code==="7600"?": fallo de radio":code==="7500"?": interferencia ilícita":""}); Modo C = altitud de presión (1013,25 hPa) en pasos de 100 ft. No sufre clutter. `+(gb?"<b class=\"bad\">Garbling</b>: los dos aviones juntos responden a la vez y las respuestas se mezclan («????»). Las respuestas a otros radares se llaman <b>FRUIT</b>.":"Activa «dos aviones juntos» para ver el garbling."),
    ms:"<b>Modo S</b>: cada avión tiene una <b>dirección de 24 bits</b> y la estación lo interroga <b>selectivamente</b>, uno a uno: se acaban el garbling y el FRUIT. Altitud en pasos de 25 ft, enlace de datos (identificación de vuelo, ADS-B, datos del avión) y coordinación de RA entre TCAS.",
    tcas:it==="n"?"<b>Intruso sin transpondedor</b>: el TCAS solo ve lo que responde a sus interrogaciones. Este tráfico es <b>invisible</b> para él: ni TA ni RA.":it==="a"?"<b>Intruso solo con Modo A</b>: el TCAS mide distancia y marcación, pero sin altitud no puede calcular la separación vertical: <b>solo TA</b> (círculo ámbar), nunca RA.":`<b>TCAS II</b> frente a un intruso ${it==="s"?"con Modo S y TCAS":"con Modo C"}: rombo blanco (otro tráfico), rombo relleno (próximo, a 6 NM y ±1 200 ft), <b>círculo ámbar TA</b> «Traffic, traffic» a unos 40 s y <b>cuadrado rojo RA</b> a unos 25 s con orden vertical «Climb, climb». ${it==="s"?"Por Modo S los dos TCAS se coordinan: a ti CLIMB y a él DESCEND.":"Sin TCAS el intruso no maniobra: solo tú."} El RA se sigue aunque el ATC diga lo contrario.`}[mode]; };
  const sync=()=>{ u.qa("[data-g]").forEach(g=>{ g.hidden=g.dataset.g==="ssr"?!(mode==="ssr"||mode==="ms"):mode!=="tcas"; }); press(u,"data-m",qm?"quiz":mode); press(u,"data-c",code); press(u,"data-it",it); };
  const setM=m=>{ mode=m; last={}; tau=60; if(m==="tcas") S.go(-25,22); else S.go(-30,28); sync(); say(); };
  u.qa("[data-m]").forEach(b=>b.addEventListener("click",()=>{ const m=b.dataset.m; if(m==="quiz"){ qm=!qm; if(qm) Q.start(); else { Q.stop(); say(); } sync(); return; } if(qm){ qm=false; Q.stop(); } setM(m); }));
  u.qa("[data-c]").forEach(b=>b.addEventListener("click",()=>{ code=b.dataset.c; sync(); say(); }));
  u.q("[data-gb]").addEventListener("change",e=>{ gb=e.target.checked; say(); });
  u.qa("[data-it]").forEach(b=>b.addEventListener("click",()=>{ it=b.dataset.it; tau=60; sync(); say(); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; mode=s.m; if(s.code) code=s.code; gb=!!s.gb; u.q("[data-gb]").checked=gb; if(s.it) it=s.it; tau=60; last={}; sync(); });
  setM("psr"); S.kick();
}};
})();

/* =====================================================================
   27 · CORRIENTES EN CHORRO Y CAT EN 3D (050.02.07): corte atmosférico mirando al este (hemisferio norte)
   Rotura de la tropopausa, jet del frente polar y subtropical con sus isotacas, zona de CAT en el lado frío y salida.
   Modelo didáctico: V = Vnúcleo · exp(−(Δlat/6°)² − (ΔFL/45)²) + 20 kt de fondo del oeste.
   ===================================================================== */
V.jet3d=(()=>{
const QZ=[
 {q:"¿Desde qué velocidad se habla de <b>corriente en chorro</b>?",o:["60 kt en el núcleo","30 kt","120 kt"],a:0,e:"Jet stream: banda estrecha de viento fuerte con núcleo de <b>60 kt o más</b>. En la SIGWX se dibujan desde 80 kt.",s:{la:45,fl:300}},
 {q:"El <b>jet del frente polar</b> se encuentra típicamente…",o:["Hacia FL300, entre 40° y 60° de latitud","Hacia FL450, a 25–30°","En superficie, en el frente"],a:0,e:"Jet polar: unos <b>FL300</b>, 40–60°, serpenteante y discontinuo. El <b>subtropical</b>, más alto (≈ FL400) y a 25–30°, más continuo.",s:{la:50,fl:300}},
 {q:"¿Hacia dónde sopla el jet stream?",o:["De oeste a este, en los dos hemisferios","De este a oeste","Hacia el polo"],a:0,e:"Siempre <b>del oeste</b>: el vuelo hacia el este lo aprovecha y el que va al oeste lo evita.",s:{la:45,fl:300}},
 {q:"¿Dónde es más probable la <b>CAT</b> asociada al jet?",o:["En el lado frío (polar) del núcleo, algo por debajo de la tropopausa","En el centro del núcleo","En el lado cálido, muy por encima de la tropopausa"],a:0,e:"La cizalladura es máxima en el <b>lado frío</b> (de bajas presiones) y junto a la rotura de la tropopausa. El núcleo suele ser liso.",s:{la:45.5,fl:285}},
 {q:"Estás en CAT cerca de un jet. ¿Qué haces?",o:["Cambiar de nivel y apartarte hacia el lado cálido","Mantener nivel y rumbo","Subir hasta el núcleo"],a:0,e:"Salir de la zona de cizalladura: <b>cambio de nivel</b> (unos miles de pies) y/o desplazarse hacia el <b>lado cálido</b>; velocidad de penetración en turbulencia.",s:{la:45.5,fl:285}},
 {q:"¿Qué origina el jet stream?",o:["Un fuerte gradiente horizontal de temperatura entre dos masas de aire","La rotación del Sol","El rozamiento con las montañas"],a:0,e:"El contraste térmico hace que el gradiente de presión crezca con la altura: <b>viento térmico</b>. Sin contraste de masas no hay jet.",s:{la:45,fl:300}},
 {q:"En <b>invierno</b> el jet polar…",o:["Es más fuerte y está más al sur","Es más débil y más al norte","Desaparece"],a:0,e:"En invierno el contraste térmico es mayor: chorro <b>más fuerte</b> y desplazado hacia el <b>ecuador</b>.",s:{la:42,fl:300,w:1}},
 {q:"El núcleo del jet está…",o:["En el aire cálido, justo bajo la tropopausa, en su rotura","En el aire frío, sobre la tropopausa polar","En la estratosfera"],a:0,e:"El núcleo queda en el <b>aire cálido</b>, bajo la tropopausa, donde ésta se rompe entre la polar (baja) y la de latitudes medias o tropical (alta).",s:{la:42,fl:310}}];
return {t:"3D · Corrientes en chorro y turbulencia en aire claro (CAT)",
cap:"Corte esquemático del hemisferio norte mirando hacia el este (el norte queda a la izquierda). Vertical muy exagerada; el chorro serpentea a lo largo de su recorrido. Isotacas de 60, 100 y 140 kt. Datos típicos de los manuales: el real se lee en las cartas de viento y SIGWX.",
init(el){
  const ctl=row("Vista",bt("data-v","cut","Corte (mirando al este)",1)+bt("data-v","34","3/4")+bt("data-v","pl","Planta")+bt("data-m","quiz","Ponme a prueba"))
   +row("",bt("data-s","w","Invierno",1)+bt("data-s","s","Verano")+`<label class="v3k"><input type="checkbox" data-st checked> Jet subtropical</label>`)
   +row("Tu avión",sl("la","Latitud",22,66,48,.5)+sl("fl","Nivel de vuelo",200,450,330,5))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Corte atmosférico en 3D con la tropopausa, los chorros polar y subtropical y la zona de turbulencia en aire claro",ctl,this.cap);
  let win=true, stj=true, la=48, fl=330, qm=false, view="cut", T=0;
  const S=orbit(u.c,{yaw:180,pit:6,ar:w=>w<620?1.05:.58,hmin:320,hmax:520,pmin:-5,pmax:89,draw,hd:"jet",ex:{PJ:()=>PJ(),ST:()=>ST(),wind:(a,b)=>wind(a,b),CAT:()=>CAT(),inCat:()=>inCat()},st:()=>({win:win?1:0,stj:stj?1:0,la,fl,view})}); S.anim=true;
  const PJ=()=>win?{lat:42,fl:300,v:170}:{lat:54,fl:310,v:110}, ST=()=>({lat:28,fl:395,v:win?140:100});
  const wind=(lat,f)=>{ let v=20; const js=[PJ()]; if(stj) js.push(ST()); for(const j of js) v+=j.v*Math.exp(-Math.pow((lat-j.lat)/6,2)-Math.pow((f-j.fl)/45,2)); return v; };
  const CAT=()=>{ const p=PJ(), c=[{lat:p.lat+3.2,fl:p.fl-18,rl:3.6,rf:38}]; if(stj){ const s=ST(); c.push({lat:s.lat+2.5,fl:s.fl-20,rl:2.6,rf:28}); } return c; };
  const inCat=()=>CAT().some(c=>((la-c.lat)/c.rl)**2+((fl-c.fl)/c.rf)**2<=1);
  const X=lat=>(lat-45)/7, Y=f=>f/75, Z0=-4, Z1=4, mz=z=>1.2*Math.sin(z*.55);
  const W3=(lat,f,z)=>[X(lat+mz(z)),Y(f),z];
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; dt=Math.min(dt,.05); T+=dt;
    const k=Math.min(W/(nar?7:9),H/8.5); S.cam(k,W*.5,H*.56,[0,3.2,0],30); const P=S.P;
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0a1424"); g.addColorStop(1,"#1a3350"); x.fillStyle=g; x.fillRect(0,0,W,H);
    const items=[], poly=(w,col,a,zb)=>{ const q=w.map(P); items.push({z:q.reduce((s,v)=>s+v[2],0)/q.length+(zb||0),f:()=>{ x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); x.globalAlpha=1; }}); };
    const p=PJ(), s=ST();
    // suelo
    poly([[X(70),0,Z0],[X(20),0,Z0],[X(20),0,Z1],[X(70),0,Z1]],"#2d4a33",1,-50);
    // masas de aire en el fondo
    const trop=lat=>lat>=p.lat+1.5?(win?265:285):stj&&lat<=s.lat-1.5?480:(stj?355:355+Math.max(0,p.lat-lat)*1.4);
    const back=Z1, cold=[], warm=[]; for(let l=70;l>=p.lat+1.5;l-=2) cold.push([X(l),Y(trop(l)),back]); cold.push([X(p.lat+1.5),0,back],[X(70),0,back]);
    poly(cold,"#3a78d0",.22,-40); const wpts=[]; for(let l=p.lat-1.5;l>=20;l-=1){ const t2=trop(l); if(t2!=null) wpts.push([X(l),Y(t2),back]); } wpts.push([X(20),0,back],[X(p.lat-1.5),0,back]); poly(wpts,"#e08a3a",.18,-40);
    // tropopausas (superficies a lo largo del recorrido, con su rotura)
    const tsurf=(l0,l1,f0,f1,col)=>{ for(let z=Z0;z<Z1;z+=1){ poly([W3(l0,f0,z),W3(l1,f1,z),W3(l1,f1,z+1),W3(l0,f0,z+1)],col,.28,-1); } };
    tsurf(70,p.lat-1,win?265:285,win?265:285,"#c9a6ff"); if(stj){ tsurf(p.lat+1.5,s.lat-1,355,365,"#c9a6ff"); tsurf(s.lat+1.5,20,480,480,"#c9a6ff"); } else tsurf(p.lat+1.5,20,355,420,"#c9a6ff");
    // isotacas: tubos de 60 y 100 kt y núcleo
    const tube=(j,V,col,a)=>{ const r=Math.sqrt(Math.log(j.v/V)); if(!isFinite(r)||r<=0) return; const al=6*r, af=45*r, N=18; for(let z=Z0;z<Z1;z+=.8){ for(let i=0;i<N;i++){ const t0=i/N*2*Math.PI, t1=(i+1)/N*2*Math.PI, e=(t,zz)=>W3(j.lat+al*Math.cos(t),j.fl+af*Math.sin(t),zz); poly([e(t0,z),e(t1,z),e(t1,z+.8),e(t0,z+.8)],col,a); } } };
    const jets=[p]; if(stj) jets.push(s); for(const j of jets){ tube(j,60,"#55d0ff",.07); tube(j,100,"#55d0ff",.12); }
    // CAT (lado frío)
    for(const c of CAT()) for(let z=Z0;z<Z1;z+=.8){ const N=14; for(let i=0;i<N;i++){ const t0=i/N*2*Math.PI, t1=(i+1)/N*2*Math.PI, e=(t,zz)=>W3(c.lat+c.rl*Math.cos(t),c.fl+c.rf*Math.sin(t),zz); poly([e(t0,z),e(t1,z),e(t1,z+.8),e(t0,z+.8)],"#ff5a4f",.07); } }
    items.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
    // corte frontal: elipses de isotacas y núcleo
    const ell=(cl0,cf,al,af,col,w,dash,z)=>{ x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?[4*d,3*d]:[]); x.beginPath(); for(let i=0;i<=40;i++){ const t=i/40*2*Math.PI, q=P(W3(cl0+al*Math.cos(t),cf+af*Math.sin(t),z)); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); } x.stroke(); x.setLineDash([]); };
    for(const j of jets){ for(const [V,col] of [[60,"#9fe0ff"],[100,"#55d0ff"],[140,"#ffffff"]]){ const r=Math.sqrt(Math.log(j.v/V)); if(r>0) ell(j.lat,j.fl,6*r,45*r,col,V===140?2.4:1.6,false,Z0); }
      const q=P(W3(j.lat,j.fl,Z0)); x.fillStyle="#fff"; x.beginPath(); x.arc(q[0],q[1],4*d,0,7); x.fill();
      const lab=j===p?`jet polar · ${j.v} kt · FL${j.fl}`:`jet subtropical · ${j.v} kt · FL${j.fl}`, qq=P(W3(j.lat,j.fl+70,Z0)); tag(x,qq[0],qq[1],lab,{dp:d,fs:10.5,al:"c",c:"#cfeeff"}); }
    for(const c of CAT()) ell(c.lat,c.fl,c.rl,c.rf,"#ff6b6b",2,true,Z0);
    { const c=CAT()[0], q=P(W3(c.lat+c.rl+.5,c.fl-c.rf-12,Z0)); tag(x,q[0],q[1],"CAT: lado frío, junto a la tropopausa",{dp:d,fs:10.5,al:"c",c:"#ffb3ad"}); }
    // partículas del flujo en el núcleo (del oeste: hacia +z, alejándose)
    for(const j of jets) for(let i=0;i<18;i++){ const zz=Z0+((i/18+T*.12*j.v/150)%1)*(Z1-Z0), a=i*2.4, q=P(W3(j.lat+2.2*Math.cos(a),j.fl+14*Math.sin(a),zz)); x.fillStyle="rgba(200,240,255,.9)"; x.beginPath(); x.arc(q[0],q[1],2.2*d,0,7); x.fill(); }
    // rótulos de masas y orientación
    const L2=(lat,f,t,c)=>{ const q=P(W3(lat,f,Z0)); tag(x,q[0],q[1],t,{dp:d,fs:10.5,al:"c",c}); };
    L2(63,140,"aire polar frío","#9fc8ff"); L2(27,170,"aire tropical cálido","#ffcf9a"); L2(64,(win?265:285)+18,"tropopausa polar","#e0ccff"); if(stj) L2(22,495,"tropopausa tropical","#e0ccff");
    if(!nar){ L2(70,25,"N ←","#fff"); L2(20,25,"→ S","#fff"); }
    // tu avión
    const ic=inCat(), a3=W3(la,fl,Z0+.5), q=P(a3), sh=ic?(Math.random()-.5)*5*d:0; x.fillStyle=ic?"#ff6b6b":"#ffd24d"; x.beginPath(); x.arc(q[0]+sh,q[1]+sh,6*d,0,7); x.fill(); x.strokeStyle="#12202f"; x.lineWidth=1.5*d; x.stroke();
    tag(x,10*d,18*d,`Tu avión: FL${fl} a ${f1(la)}° N · viento del oeste ${f0(wind(la,fl))} kt${ic?" · EN CAT":""}`,{dp:d,fs:11.5,c:ic?"#ff8a80":"#ffd24d",w:700});
    return true; }
  const say=()=>{ if(qm) return; const v=wind(la,fl), ic=inCat(), p=PJ();
    u.out.innerHTML=`<b>${win?"Invierno":"Verano"}</b>: jet polar de <b>${p.v} kt</b> a FL${p.fl} y ${p.lat}° N, en la <b>rotura de la tropopausa</b>, en el aire cálido y justo por debajo de la tropopausa${stj?"; jet subtropical más alto (FL395) a 28° N":""}. Sopla <b>del oeste</b>. En tu posición, viento ≈ <b>${f0(v)} kt</b>${v>=60?" (dentro del chorro)":""}. `+(ic?`<b class="bad">Estás en la zona de CAT</b>: lado frío del chorro, donde la cizalladura es máxima. Sal <b>cambiando de nivel</b> (unos miles de pies) y/o <b>apartándote hacia el lado cálido</b> (al sur en el hemisferio norte), a velocidad de penetración en turbulencia.`:"Fuera de la zona de CAT. La peor turbulencia está en el <b>lado frío</b> del núcleo, cerca de la tropopausa; el núcleo suele ser liso."); };
  const SL={la:v=>f1(v)+"° N",fl:v=>"FL"+v}, sv=(k2,v)=>{ u.q(`[data-k="${k2}"]`).value=v; u.q(`[data-o="${k2}"]`).textContent=SL[k2](+v); };
  ["la","fl"].forEach(k2=>u.q(`[data-k="${k2}"]`).addEventListener("input",e=>{ if(k2==="la") la=+e.target.value; else fl=+e.target.value; sv(k2,e.target.value); say(); }));
  u.qa("[data-s]").forEach(b=>b.addEventListener("click",()=>{ win=b.dataset.s==="w"; press(u,"data-s",b.dataset.s); say(); }));
  u.q("[data-st]").addEventListener("change",e=>{ stj=e.target.checked; say(); });
  const VW={cut:[180,6],"34":[148,22],pl:[180,89]}; u.qa("[data-v]").forEach(b=>b.addEventListener("click",()=>{ view=b.dataset.v; const a=VW[view]; S.go(a[0],a[1]); press(u,"data-v",view); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; la=s.la; fl=s.fl; sv("la",la); sv("fl",fl); win=true; press(u,"data-s","w"); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  sv("la",la); sv("fl",fl); say(); S.kick();
}};
})();

/* =====================================================================
   28 · PILOTO AUTOMÁTICO, FMA Y AUTOLAND (022.06 · 022.09): perfil del vuelo en 3D + MCP y PFD con el FMA
   Terminología tipo Boeing (entre paréntesis el equivalente Airbus). Qué canal controla la velocidad y cuál la trayectoria en cada fase.
   ===================================================================== */
V.afcs3d=(()=>{
const PH=[
 {k:"clb",n:"Ascenso · FLCH",at:"THR",rl:"LNAV",pt:"FLCH SPD",arm:["","","ALT"],ap:"CMD",btn:["FLCH","LNAV","CMD A"],pitch:12,spd:"280",alt:"FL180 ↑",who:"<b>Empuje fijo</b> (THR, empuje de ascenso) y la <b>velocidad la mantiene el cabeceo</b>: si sobra velocidad, el morro sube. Es el «open climb» de Airbus (THR CLB + OP CLB).",seg:[.06,.24]},
 {k:"vclb",n:"Ascenso · VNAV",at:"THR REF",rl:"LNAV",pt:"VNAV SPD",arm:["","",""],ap:"CMD",btn:["VNAV","LNAV","CMD A"],pitch:10,spd:"300",alt:"FL280 ↑",who:"Igual que FLCH pero gestionado por el FMS: <b>empuje de referencia</b> y velocidad por cabeceo, respetando las restricciones de la SID (CLB en Airbus).",seg:[.06,.24]},
 {k:"cru",n:"Crucero · ALT HOLD",at:"SPD",rl:"LNAV",pt:"ALT HOLD",arm:["","",""],ap:"CMD",btn:["ALT HLD","LNAV","CMD A","SPD"],pitch:2,spd:"M .78",alt:"FL370",who:"Ahora se intercambian: el <b>cabeceo mantiene la altitud</b> y el <b>autothrottle mantiene la velocidad</b> (SPD/MACH). En VNAV sería VNAV PTH.",seg:[.24,.52]},
 {k:"des",n:"Descenso · VNAV",at:"IDLE → HOLD",rl:"LNAV",pt:"VNAV PTH",arm:["","","G/S"],ap:"CMD",btn:["VNAV","LNAV","CMD A"],pitch:-2,spd:"280",alt:"FL220 ↓",who:"Descenso gestionado: gases a <b>IDLE</b> y luego <b>HOLD</b> (el piloto puede moverlos); el <b>cabeceo sigue la senda</b> calculada por el FMS (DES / managed en Airbus). Si la velocidad se escapa, el FMS avisa (DRAG REQUIRED).",seg:[.52,.76]},
 {k:"app",n:"Aproximación ILS · LOC / G/S",at:"SPD",rl:"LOC",pt:"G/S",arm:["","",""],ap:"CMD",btn:["APP","CMD A","CMD B","SPD"],pitch:-1,spd:"140",alt:"2 000 ft",who:"Con APP se <b>arman</b> LOC y G/S (en blanco o azul) y pasan a <b>activos</b> (verde) al capturarlos. El <b>cabeceo sigue la senda</b> y el autothrottle mantiene la velocidad de aproximación.",seg:[.76,.9]},
 {k:"land",n:"Autoland · LAND / FLARE / ROLLOUT",at:"SPD",rl:"LOC",pt:"G/S",arm:["","","FLARE"],ap:"LAND 3",btn:["APP","CMD A","CMD B","CMD C"],pitch:-1,spd:"140",alt:"",who:"",seg:[.9,1]}];
const QZ=[
 {q:"En <b>FLCH</b> (o OP CLB) durante el ascenso, ¿quién mantiene la velocidad?",o:["El cabeceo (elevador); el empuje queda fijo en THR","El autothrottle","Nadie: la velocidad cambia libremente"],a:0,e:"FLCH: <b>empuje fijo</b> de ascenso y <b>velocidad por cabeceo</b>. Por eso, si baja la velocidad, el morro baja.",s:"clb"},
 {q:"En crucero con <b>ALT HOLD</b>, ¿quién mantiene la velocidad?",o:["El autothrottle (SPD)","El cabeceo","El FMS mediante el elevador"],a:0,e:"El cabeceo mantiene la <b>altitud</b> y el <b>autothrottle</b> la velocidad: los papeles cambian respecto a FLCH.",s:"cru"},
 {q:"En el FMA, un modo escrito en <b>blanco</b> (Boeing) o <b>azul</b> (Airbus) está…",o:["Armado: se activará cuando se cumplan sus condiciones","Activo","Fallado"],a:0,e:"<b>Armado</b> = preparado (blanco/azul); <b>activo</b> = en verde. Ej.: LOC y G/S armados al pulsar APP.",s:"app"},
 {q:"Sistema de autoland <b>fail-passive</b>: tras un fallo…",o:["Se desconecta sin desviar el avión de forma significativa y el piloto toma el mando","Sigue aterrizando solo","Hace motor y al aire automáticamente"],a:0,e:"Fail-passive: el fallo <b>no provoca desviaciones peligrosas</b>, pero el sistema deja de aterrizar: aterrizas tú (si tienes referencias) o motor y al aire.",s:"land",fp:1},
 {q:"Sistema <b>fail-operational</b>: un fallo por debajo de la <b>alert height</b>…",o:["No obliga a hacer motor y al aire: el autoland continúa","Obliga siempre a motor y al aire","Desconecta el autothrottle"],a:0,e:"Fail-operational (p. ej. LAND 3, tres AP): por debajo de la <b>alert height</b> (unos 100 ft) un fallo no impide completar el aterrizaje automático.",s:"land"},
 {q:"¿Qué ocurre hacia <b>50 ft</b> de radioaltímetro en un autoland?",o:["FLARE: el AP levanta el morro y luego RETARD lleva los gases a ralentí","LOC: captura el localizador","ROLLOUT: frena el avión"],a:0,e:"Secuencia típica: LAND 3/2 a 1 500 ft → <b>FLARE</b> a ~50 ft → <b>RETARD</b> a ~25 ft → <b>ROLLOUT</b> al tocar (sigue el eje con el LOC).",s:"land"},
 {q:"En descenso <b>VNAV PTH</b> con los gases en IDLE/HOLD, ¿qué mantiene el cabeceo?",o:["La senda vertical calculada por el FMS","La velocidad","El rumbo"],a:0,e:"VNAV PTH: el <b>cabeceo sigue la senda</b>. La velocidad queda libre dentro de márgenes; si se sale, hay que añadir resistencia.",s:"des"},
 {q:"¿Qué necesita un <b>autoland CAT III</b>?",o:["Varios AP y receptores ILS independientes, radioaltímetros y autothrottle","Un solo AP y un GPS","Solo el flight director"],a:0,e:"Redundancia: <b>2–3 pilotos automáticos</b>, <b>2 o más</b> receptores ILS y radioaltímetros, <b>autothrottle</b> y, en tierra, un ILS de categoría III.",s:"land"}];
return {t:"Piloto automático: FMA, modos de cabeceo y empuje, y autoland CAT III",
cap:"Simulador visual con nombres tipo Boeing (Airbus usa otros: OP CLB, CLB, DES, EXPED…). Colores del FMA: verde activo, blanco armado, ámbar aviso. Perfil del vuelo en 3D con la vertical exagerada; arrástralo para girarlo. Alturas del autoland orientativas: cada avión tiene las suyas.",
init(el){
  const ctl=row("Fase",PH.map((p,i)=>bt("data-p",p.k,p.n,!i)).join(""))
   +row("Autoland",bt("data-fo","op","Fail-operational (3 AP · LAND 3)",1)+bt("data-fo","fp","Fail-passive (2 AP · LAND 2)")+`<button type="button" data-fail>⚠ Falla un canal</button><button type="button" data-rs>⟲ Repetir</button>`,'data-g="ld" hidden')
   +row("",bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Perfil de vuelo en 3D con el avión y, al lado, el panel de modos (MCP) y el PFD con el anunciador de modos (FMA)",ctl,this.cap);
  let ph="clb", fop=true, fail=null, ra=1500, qm=false, T=0;
  const S=orbit(u.c,{yaw:-30,pit:18,ar:w=>w<620?1.45:.6,hmin:380,hmax:560,pmin:0,pmax:85,draw}); S.anim=true;
  // perfil: x a lo largo de la ruta, y altitud (exagerada), z con los virajes de LNAV
  const prof=t=>{ const xx=t*20, z=Math.sin(xx*.33)*1.1*(t>.06&&t<.88?1:0); let a; if(t<.06) a=0; else if(t<.24) a=(t-.06)/.18*6; else if(t<.52) a=6; else if(t<.76) a=6-(t-.52)/.24*5.4; else if(t<.79) a=.6; else a=.6*(1-(t-.79)/.21); return [xx,a,z]; };
  const land=()=>{ const P0=PH.find(p=>p.k==="land"); let at="SPD", rl="LOC", pt="G/S", arm=["","","FLARE"], ap=fop?"LAND 3":"LAND 2", apc="#6ee7a0", warn="";
    if(ra<=1500&&ra>50) { pt="G/S"; }
    if(ra<=50){ pt="FLARE"; arm=["","",""]; } if(ra<=25){ at="RETARD"; } if(ra<=0){ rl="ROLLOUT"; at="IDLE"; }
    if(fail!=null){ if(fop){ if(fail<100){ ap="LAND 2"; apc="#ffd24d"; warn="NO LAND 3 · sigue el autoland"; } else { ap="LAND 2"; apc="#ffd24d"; warn="NO LAND 3 · manda la DH"; } } else { ap="AP OFF"; apc="#ff5a4f"; at=ra>0?"A/T":at; rl=""; pt=""; arm=["","",""]; warn="AUTOPILOT DISCONNECT"; } }
    return {at,rl,pt,arm,ap,apc,warn,btn:P0.btn,pitch:ra<=50&&ra>0?3:-2.5,spd:"140",alt:Math.max(0,Math.round(ra))+" RA"}; };
  function panel(x,bx,by,bw,bh,d,M){ x.fillStyle="#05080d"; x.fillRect(bx,by,bw,bh);
    // FMA
    const fh=Math.min(46*d,bh*.17), cw=bw/4, col=[M.at,M.rl,M.pt,M.ap], arm=[...M.arm,""], cc=["#6ee7a0","#6ee7a0","#6ee7a0",M.apc||"#6ee7a0"];
    for(let i=0;i<4;i++){ x.strokeStyle="#3a4b5e"; x.lineWidth=d; x.strokeRect(bx+i*cw,by,cw,fh); x.textAlign="center"; x.font=`700 ${Math.min(13*d,cw/7.2)}px ui-monospace,Menlo,monospace`; x.fillStyle=cc[i]; x.textBaseline="middle"; if(col[i]) x.fillText(col[i],bx+i*cw+cw/2,by+fh*.36); if(arm[i]){ x.font=`600 ${Math.min(11*d,cw/8)}px ui-monospace,Menlo,monospace`; x.fillStyle="#e9f0f7"; x.fillText(arm[i],bx+i*cw+cw/2,by+fh*.76); } }
    x.font=`600 ${9*d}px system-ui,sans-serif`; x.fillStyle="#8fa3b8"; ["EMPUJE","LATERAL","CABECEO","AP"].forEach((t,i)=>x.fillText(t,bx+i*cw+cw/2,by+fh+9*d));
    // ADI
    const ay=by+fh+18*d, ah=bh*.5, acx=bx+bw/2, acy=ay+ah/2, r=Math.min(ah*.46,bw*.26);
    x.save(); x.beginPath(); x.arc(acx,acy,r,0,7); x.clip(); const off=M.pitch*r/20; x.fillStyle="#3f78b8"; x.fillRect(acx-r,acy-r,2*r,r+off); x.fillStyle="#7a5a3a"; x.fillRect(acx-r,acy+off,2*r,r*2); x.strokeStyle="#fff"; x.lineWidth=1.4*d; x.beginPath(); x.moveTo(acx-r,acy+off); x.lineTo(acx+r,acy+off); x.stroke(); x.restore();
    x.strokeStyle="#ffd24d"; x.lineWidth=3*d; x.beginPath(); x.moveTo(acx-r*.6,acy); x.lineTo(acx-r*.18,acy); x.moveTo(acx+r*.18,acy); x.lineTo(acx+r*.6,acy); x.stroke(); x.fillStyle="#ffd24d"; x.fillRect(acx-2*d,acy-2*d,4*d,4*d);
    // cintas de velocidad y altitud
    const tw=Math.min(54*d,bw*.2); x.fillStyle="#1b2633"; x.fillRect(bx+6*d,acy-14*d,tw,28*d); x.fillRect(bx+bw-tw-6*d,acy-14*d,tw,28*d); x.font=`700 ${12*d}px ui-monospace,Menlo,monospace`; x.fillStyle="#fff"; x.fillText(M.spd,bx+6*d+tw/2,acy); x.fillText(M.alt,bx+bw-tw/2-6*d,acy);
    if(M.warn){ x.font=`800 ${11*d}px system-ui,sans-serif`; x.fillStyle=M.apc==="#ff5a4f"?"#ff5a4f":"#ffb347"; x.fillText(M.warn,acx,ay+ah+8*d); }
    // MCP
    const my=by+bh*.78, mh=bh*.2; x.fillStyle="#2b333d"; x.fillRect(bx,my,bw,mh); const BT=["A/T","SPD","FLCH","VNAV","LNAV","ALT HLD","APP","CMD A","CMD B","CMD C"], per=5, bw2=bw/per;
    BT.forEach((t,i)=>{ const cx2=bx+(i%per)*bw2+bw2/2, cy2=my+mh*(i<per?.3:.74), on=t==="A/T"||M.btn.includes(t)||(t==="SPD"&&M.at==="SPD"); x.fillStyle=on?"#1f3b2a":"#1a2029"; x.fillRect(cx2-bw2*.44,cy2-mh*.18,bw2*.88,mh*.36); x.font=`700 ${Math.min(10*d,bw2/6)}px system-ui,sans-serif`; x.fillStyle=on?"#6ee7a0":"#8fa3b8"; x.fillText(t,cx2,cy2); if(on){ x.fillStyle="#6ee7a0"; x.fillRect(cx2-bw2*.12,cy2-mh*.16,bw2*.24,2*d); } });
    x.textAlign="left"; }
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; dt=Math.min(dt,.05); T+=dt;
    x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0b1626"); g.addColorStop(1,"#17304a"); x.fillStyle=g; x.fillRect(0,0,W,H);
    const P0=PH.find(p=>p.k===ph); if(ph==="land"){ if(ra>-20) ra-=dt*(ra>200?160:ra>60?60:25); else { ra=1500; fail=null; } }
    // escena 3D
    const k=nar?Math.min(W/22,H*.4/8):Math.min(W*.55/22,H/9); S.cam(k,nar?W*.5:W*.3,nar?H*.26:H*.58,[10,2.5,0],80); const P=S.P;
    const pts=[]; for(let i=0;i<=200;i++) pts.push(prof(i/200));
    x.fillStyle="rgba(60,90,60,.5)"; { const q=[[-1,0,-3],[21,0,-3],[21,0,3],[-1,0,3]].map(P); x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); }
    for(const rx of [0,19.4]){ const q=[[rx-.5,0,-.08],[rx+.6,0,-.08],[rx+.6,0,.08],[rx-.5,0,.08]].map(P); x.fillStyle="#3c4046"; x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); }
    if(ph==="app"||ph==="land"){ const a=P([20,0,0]), b=P([14,2.2,0]), c=P([14,.2,0]); x.fillStyle="rgba(110,231,160,.12)"; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.lineTo(c[0],c[1]); x.closePath(); x.fill(); }
    x.lineWidth=2*d; for(let i=0;i<pts.length-1;i++){ const t=i/200, on=t>=P0.seg[0]&&t<=P0.seg[1]; const a=P(pts[i]), b=P(pts[i+1]); x.strokeStyle=on?"#ffd24d":"rgba(233,240,247,.35)"; x.lineWidth=(on?3.4:1.6)*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); }
    let tt; if(ph==="land") tt=P0.seg[0]+(1-Math.max(0,ra)/1500)*(P0.seg[1]-P0.seg[0]); else tt=P0.seg[0]+((T*.08)%1)*(P0.seg[1]-P0.seg[0]); const ac=P(prof(tt)); x.fillStyle="#fff"; x.beginPath(); x.arc(ac[0],ac[1],5*d,0,7); x.fill();
    for(const [t,lab] of [[.15,"FLCH / VNAV SPD"],[.38,"ALT HOLD"],[.64,"VNAV PTH"],[.84,"LOC · G/S"],[.97,"LAND"]]){ const q=P(vadd(prof(t),[0,.9,0])); if(!nar||t===.38||t===.84) tag(x,q[0],q[1],lab,{dp:d,fs:10,al:"c",c:Math.abs(t-(P0.seg[0]+P0.seg[1])/2)<.13?"#ffd24d":"#cfd8e3"}); }
    // panel
    const M=ph==="land"?land():P0, bx=nar?8*d:W*.6, by=nar?H*.46:12*d, bw=nar?W-16*d:W*.38, bh=nar?H*.52:H-24*d; panel(x,bx,by,bw,bh,d,M);
    return true; }
  const say=()=>{ if(qm) return; const P0=PH.find(p=>p.k===ph);
    if(ph!=="land"){ u.out.innerHTML=`<b>${P0.n}</b> · FMA: <b>${P0.at}</b> | <b>${P0.rl}</b> | <b>${P0.pt}</b>${P0.arm[2]?` (armado: ${P0.arm[2]})`:""}. ${P0.who}`; return; }
    u.out.innerHTML=`<b>Autoland ${fop?"fail-operational (LAND 3)":"fail-passive (LAND 2)"}</b>: a 1 500 ft RA aparece ${fop?"LAND 3":"LAND 2"}; hacia 50 ft <b>FLARE</b>, a ~25 ft <b>RETARD</b> y al tocar <b>ROLLOUT</b>. `+(fail==null?"Pulsa «Falla un canal» en cualquier momento.":fop?(fail<100?`Fallo a ${f0(fail)} ft, <b>por debajo de la alert height</b> (~100 ft): pasa a LAND 2 y el autoland <b>continúa</b>.`:`Fallo a ${f0(fail)} ft, por encima de la alert height: degrada a <b>LAND 2</b> (fail-passive) y manda la <b>DH</b>; sin referencias visuales, motor y al aire.`):`Fallo a ${f0(fail)} ft: el AP <b>se desconecta sin desviar el avión</b> (fail-passive). Aterrizas tú con referencias visuales o <b>motor y al aire</b>.`); };
  u.qa("[data-p]").forEach(b=>b.addEventListener("click",()=>{ ph=b.dataset.p; press(u,"data-p",ph); u.q('[data-g="ld"]').hidden=ph!=="land"; ra=1500; fail=null; T=0; say(); }));
  u.qa("[data-fo]").forEach(b=>b.addEventListener("click",()=>{ fop=b.dataset.fo==="op"; press(u,"data-fo",b.dataset.fo); ra=1500; fail=null; say(); }));
  u.q("[data-fail]").addEventListener("click",()=>{ if(ph==="land"&&fail==null&&ra>0){ fail=ra; say(); } });
  u.q("[data-rs]").addEventListener("click",()=>{ ra=1500; fail=null; say(); });
  const Q=quiz(u,QZ,c=>{ ph=c.s; press(u,"data-p",ph); u.q('[data-g="ld"]').hidden=ph!=="land"; fop=!c.fp; press(u,"data-fo",fop?"op":"fp"); ra=1500; fail=null; });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  say(); S.kick();
}};
})();

/* =====================================================================
   29 · HORA SOLAR MEDIA (LMT), UTC Y LÍNEA DE CAMBIO DE FECHA EN 3D (061.05): globo visto desde el Polo Norte
   LMT = UTC + longitud/15 h (Este +, Oeste −). Subsolar: (12 − UTC) × 15°. La fecha local se obtiene sumando la longitud a UTC.
   ===================================================================== */
V.time3d=(()=>{
const D0=Date.UTC(2026,11,1);
const CITY=[["Madrid",-3.7],["Nueva York",-74],["Los Ángeles",-118.4],["Honolulu",-157.9],["Tokio",139.7],["Auckland",174.8],["Sídney",151.2]];
const QZ=[
 {q:"¿Cuánto tiempo equivale a <b>1° de longitud</b>?",o:["4 minutos","15 minutos","1 hora"],a:0,e:"360° en 24 h → 15° = 1 h y <b>1° = 4 min</b> (1' de arco = 4 s).",s:{u:12,a:-3.7,b:139.7}},
 {q:"Son las 12:00 UTC. ¿Qué LMT hay en <b>45° W</b>?",o:["09:00","15:00","12:00"],a:0,e:"45° × 4 min = 3 h. Longitud <b>Oeste</b> → la hora local va por detrás: 12 − 3 = <b>09:00</b>.",s:{u:12,a:-45,b:30}},
 {q:"1 de diciembre, 22:00 UTC. ¿LMT en <b>120° E</b>?",o:["06:00 del 2 de diciembre","14:00 del 1 de diciembre","06:00 del 1 de diciembre"],a:0,e:"120° = 8 h. Este → se suma: 22:00 + 8 h = <b>06:00 del día siguiente</b>.",s:{u:22,a:120,b:-3.7}},
 {q:"LMT 10:00 en <b>30° E</b>. ¿UTC?",o:["08:00","12:00","10:00"],a:0,e:"«Longitude East, Greenwich time least»: UTC = LMT − 2 h = <b>08:00</b>.",s:{u:8,a:30,b:-3.7}},
 {q:"Cruzas el <b>antimeridiano (180°)</b> volando hacia el <b>Este</b>. La fecha…",o:["Retrocede un día","Avanza un día","No cambia"],a:0,e:"Al pasar de 180° E (UTC+12) a 180° W (UTC−12) la hora local salta 24 h atrás: <b>se resta un día</b>.",s:{u:23,a:175,b:-175}},
 {q:"Cruzas el antimeridiano hacia el <b>Oeste</b>. La fecha…",o:["Avanza un día","Retrocede un día","No cambia"],a:0,e:"De 180° W a 180° E: <b>se suma un día</b> (te «saltas» un día).",s:{u:23,a:-175,b:175}},
 {q:"Dos lugares en <b>75° W</b> y <b>105° E</b>. Diferencia de LMT:",o:["12 h","2 h","6 h"],a:0,e:"Δlongitud = 75 + 105 = 180° → 180/15 = <b>12 h</b>.",s:{u:12,a:-75,b:105}},
 {q:"¿Qué es <b>UTC</b> respecto a la hora solar media?",o:["La LMT de Greenwich (0°)","La hora del país en invierno","La hora solar aparente"],a:0,e:"UTC es, a efectos del examen, la <b>LMT del meridiano de Greenwich</b>. La hora oficial de cada país (hora estándar) puede no coincidir con su LMT.",s:{u:12,a:0,b:-3.7}}];
return {t:"3D · Hora solar media (LMT), UTC y línea de cambio de fecha",
cap:"Globo visto desde el Polo Norte: el Sol ilumina medio planeta y la Tierra gira hacia el este (sentido antihorario). Meridianos cada 15° = 1 hora. Fechas a partir del 1 de diciembre de 2026 a 00:00 UTC. LMT exacta por longitud: la hora oficial de cada país sigue su huso y puede diferir. Arrastra para girar.",
init(el){
  const ctl=row("",sl("ut","Hora UTC",0,24,10,.25)+`<button type="button" data-run aria-pressed="false">▶ Pasar el tiempo</button>`)
   +row("Punto A",sl("a","Longitud A (− W · + E)",-180,180,-3.7,.1)+`<select data-ca aria-label="Ciudad A">${CITY.map((c,i)=>`<option value="${i}"${i===0?" selected":""}>${c[0]}</option>`).join("")}</select>`)
   +row("Punto B",sl("b","Longitud B (− W · + E)",-180,180,139.7,.1)+`<select data-cb aria-label="Ciudad B">${CITY.map((c,i)=>`<option value="${i}"${i===4?" selected":""}>${c[0]}</option>`).join("")}</select>`)
   +row("Vuelo",bt("data-f","e","✈ De A a B hacia el Este")+bt("data-f","w","✈ De A a B hacia el Oeste")+bt("data-s","0","Equinoccio",1)+bt("data-s","1","21 de diciembre")+bt("data-s","2","21 de junio")+bt("data-m","quiz","Ponme a prueba"))+`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Globo terrestre visto desde el Polo Norte con la zona de día y de noche, los meridianos horarios, Greenwich y la línea de cambio de fecha",ctl,this.cap);
  let ut=10, A=-3.7, B=139.7, run=false, fly=null, sea=0, qm=false, T=0;
  const S=orbit(u.c,{yaw:0,pit:89,ar:w=>w<620?1.15:.62,hmin:330,hmax:540,pmin:-30,pmax:89,draw}); S.anim=true;
  const P3=(la,lo,r)=>{ r=r||1; return [r*Math.cos(la*R)*Math.sin(lo*R),r*Math.sin(la*R),r*Math.cos(la*R)*Math.cos(lo*R)]; };
  const wr=l=>((l+540)%360)-180;
  const loc=(lon,uh)=>{ const t=D0+uh*36e5+lon*4*6e4, dt=new Date(t); return {h:dt.getUTCHours(),m:dt.getUTCMinutes(),day:dt.getUTCDate(),mon:dt.getUTCMonth()}; };
  const fmt=o=>`${String(o.h).padStart(2,"0")}:${String(o.m).padStart(2,"0")} · ${o.day} ${["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][o.mon]}`;
  const lonS=l=>`${f1(Math.abs(l))}° ${l>=0?"E":"W"}`, off=l=>{ const mm=Math.round(Math.abs(l)*4); return `${l>=0?"+":"−"}${Math.floor(mm/60)} h ${String(mm%60).padStart(2,"0")} min`; };
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; dt=Math.min(dt,.05); T+=dt; if(run){ ut+=dt*1.2; if(ut>=48) ut=0; sv("ut",ut%24); }
    if(run&&Math.floor(T*3)!==Math.floor((T-dt)*3)) say(); if(fly){ fly.p+=dt*.18; if(fly.p>=1){ fly=null; press(u,"data-f",""); } }
    const k=Math.min(W,H)*(nar?.36:.4); S.cam(k,nar?W*.5:W*.42,H*(nar?.44:.5),[0,0,0],9); const P=S.P;
    x.setTransform(1,0,0,1,0,0); x.fillStyle="#050b18"; x.fillRect(0,0,W,H); for(let i=0;i<60;i++){ x.globalAlpha=.25+.5*((i*37)%11)/11; x.fillStyle="#cfe0ff"; x.fillRect(((i*97.3)%W+i*13)%W,((i*53.7)%H),d,d); } x.globalAlpha=1;
    const dec=[0,-23.44,23.44][sea]*R, sl=(12-ut)*15, sun=[Math.cos(dec)*Math.sin(sl*R),Math.sin(dec),Math.cos(dec)*Math.cos(sl*R)];
    const c0=P([0,0,0]); x.fillStyle="#1f5e9a"; x.beginPath(); x.arc(c0[0],c0[1],k,0,7); x.fill();
    // día y noche por celdas
    for(let la=-84;la<90;la+=6) for(let lo=-180;lo<180;lo+=6){ const n=P3(la+3,lo+3); if(vdot(n,S.eye)<0) continue; const q=[P3(la,lo),P3(la,lo+6),P3(la+6,lo+6),P3(la+6,lo)].map(p=>P(p)), lit=vdot(n,sun);
      x.fillStyle=lit>0?`rgba(255,240,190,${.08+.2*lit})`:"rgba(0,4,20,.62)"; x.beginPath(); q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1])); x.closePath(); x.fill(); }
    const ln=(pts,col,w,dash)=>{ x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); let on=false; for(const p of pts){ if(vdot(p,S.eye)<-.02){ on=false; continue; } const q=P(p); on?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); on=true; } x.stroke(); x.setLineDash([]); };
    for(let lo=-165;lo<=180;lo+=15){ const pts=[]; for(let la=-90;la<=90;la+=3) pts.push(P3(la,lo)); ln(pts,lo===0?"#ffffff":lo===180?"#ff6b6b":"rgba(200,225,255,.3)",lo===0||lo===180?2.2:1,lo===180?[6,4]:null); }
    for(const la of [0,30,60]){ const pts=[]; for(let lo=-180;lo<=180;lo+=3) pts.push(P3(la,lo)); ln(pts,la===0?"rgba(255,255,255,.55)":"rgba(200,225,255,.22)",1); }
    // horas de cada meridiano (LMT en ese meridiano) en el borde
    for(let lo=-165;lo<=180;lo+=15){ const p=P3(4,lo,1.12); if(vdot(P3(4,lo),S.eye)<.05) continue; const q=P(p), o=loc(lo,ut); if(nar&&lo%30) continue; tag(x,q[0],q[1],`${String(o.h).padStart(2,"0")}h`,{dp:d,fs:9.5,al:"c",c:lo===0?"#fff":lo===180?"#ffb3ad":"#cfe0ff",bg:"rgba(5,11,24,.6)"}); }
    { const q=P(P3(4,0,1.3)); if(vdot(P3(4,0),S.eye)>.02) tag(x,q[0],q[1]+(nar?0:14*d),"0° Greenwich · UTC",{dp:d,fs:10.5,al:"c",c:"#fff"}); const q2=P(P3(4,180,1.3)); if(vdot(P3(4,180),S.eye)>.02) tag(x,q2[0],q2[1],"180° · cambio de fecha",{dp:d,fs:10.5,al:"c",c:"#ffb3ad"}); }
    // Sol
    { const sp=P(vmul(sun,1.22)); const gr=x.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],22*d); gr.addColorStop(0,"#fff6c0"); gr.addColorStop(.4,"#ffd24d"); gr.addColorStop(1,"rgba(255,210,77,0)"); x.fillStyle=gr; x.beginPath(); x.arc(sp[0],sp[1],22*d,0,7); x.fill(); tag(x,sp[0],sp[1]+26*d,`Sol: mediodía en ${lonS(wr(sl))}`,{dp:d,fs:10,al:"c",c:"#ffe7a0"}); }
    // polo y sentido de giro
    { const pc=P([0,1,0]); x.fillStyle="#fff"; x.beginPath(); x.arc(pc[0],pc[1],3*d,0,7); x.fill(); const pts=[]; for(let i=0;i<=20;i++){ const lo=-40+i*4; pts.push(P(P3(78,lo))); } x.strokeStyle="#ffd24d"; x.lineWidth=2*d; x.beginPath(); pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); arw0(x,pts[18],pts[20],"#ffd24d",d); }
    // puntos A y B
    for(const [lon,lab,col,la] of [[A,"A","#6ee7a0",40],[B,"B","#55d0ff",35]]){ const p=P3(la,lon); if(vdot(p,S.eye)<0) continue; const q=P(p); x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],6*d,0,7); x.fill(); x.strokeStyle="#081018"; x.lineWidth=1.5*d; x.stroke(); tag(x,q[0]+9*d,q[1]-9*d,`${lab} · ${fmt(loc(lon,ut))}`,{dp:d,fs:10.5,c:col,w:700}); }
    // vuelo
    if(fly){ let dl=fly.dir==="e"?((B-A)%360+360)%360:-(((A-B)%360+360)%360); const lon=wr(A+dl*fly.p), u2=ut+fly.p*fly.h, q=P(P3(45,lon)); x.fillStyle="#fff"; x.beginPath(); x.arc(q[0],q[1],5*d,0,7); x.fill(); const o=loc(lon,u2); tag(x,q[0],q[1]-14*d,`✈ ${lonS(lon)} · ${fmt(o)}`,{dp:d,fs:10.5,al:"c",c:"#fff",w:800});
      const pts=[]; for(let i=0;i<=40;i++) pts.push(P3(45,wr(A+dl*i/40))); ln(pts,"rgba(255,255,255,.6)",1.4,[4,3]); }
    tag(x,10*d,18*d,`${String(Math.floor(ut%24)).padStart(2,"0")}:${String(Math.round((ut%1)*60)%60).padStart(2,"0")} UTC · ${loc(0,ut).day} dic`,{dp:d,fs:12,c:"#ffd24d",w:800});
    return true; }
  function arw0(x,a,b,col,d){ const g=Math.atan2(b[1]-a[1],b[0]-a[0]); x.fillStyle=col; x.beginPath(); x.moveTo(b[0],b[1]); x.lineTo(b[0]-9*d*Math.cos(g-.45),b[1]-9*d*Math.sin(g-.45)); x.lineTo(b[0]-9*d*Math.cos(g+.45),b[1]-9*d*Math.sin(g+.45)); x.closePath(); x.fill(); }
  const say=()=>{ if(qm) return; const a=loc(A,ut), b=loc(B,ut), dl=B-A, mm=Math.round(Math.abs(dl)*4);
    u.out.innerHTML=`<b>${String(Math.floor(ut)).padStart(2,"0")}:${String(Math.round((ut%1)*60)%60).padStart(2,"0")} UTC</b>. A (${lonS(A)}): LMT = UTC ${off(A)} = <b>${fmt(a)}</b>. B (${lonS(B)}): LMT = UTC ${off(B)} = <b>${fmt(b)}</b>. Diferencia de longitud ${f1(Math.abs(dl))}° → <b>${Math.floor(mm/60)} h ${String(mm%60).padStart(2,"0")} min</b>. Regla: 15° = 1 h, 1° = 4 min; <b>Este suma, Oeste resta</b> («longitude East, Greenwich time least»). Al cruzar 180° hacia el <b>este</b> se resta un día; hacia el <b>oeste</b>, se suma.`; };
  const sv=(k2,v)=>{ const I=u.q(`[data-k="${k2}"]`), O=u.q(`[data-o="${k2}"]`); I.value=v; O.textContent=k2==="ut"?`${String(Math.floor(v)).padStart(2,"0")}:${String(Math.round((v%1)*60)%60).padStart(2,"0")}`:lonS(+v); };
  ["ut","a","b"].forEach(k2=>u.q(`[data-k="${k2}"]`).addEventListener("input",e=>{ const v=+e.target.value; if(k2==="ut") ut=v; else if(k2==="a") A=v; else B=v; sv(k2,v); say(); }));
  u.q("[data-ca]").addEventListener("change",e=>{ A=CITY[+e.target.value][1]; sv("a",A); say(); }); u.q("[data-cb]").addEventListener("change",e=>{ B=CITY[+e.target.value][1]; sv("b",B); say(); });
  u.q("[data-run]").addEventListener("click",e=>{ run=!run; e.currentTarget.setAttribute("aria-pressed",run); e.currentTarget.textContent=run?"⏸ Parar":"▶ Pasar el tiempo"; });
  u.qa("[data-f]").forEach(b=>b.addEventListener("click",()=>{ fly={dir:b.dataset.f,p:0,h:10}; press(u,"data-f",b.dataset.f); }));
  u.qa("[data-s]").forEach(b=>b.addEventListener("click",()=>{ sea=+b.dataset.s; press(u,"data-s",sea); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; ut=s.u; A=s.a; B=s.b; sv("ut",ut); sv("a",A); sv("b",B); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  sv("ut",ut); sv("a",A); sv("b",B); say(); S.kick();
}};
})();

/* =====================================================================
   SERIE 5 · utilidades compartidas: fondo, líneas, polígonos, volúmenes (prismas) y selección por toque
   ===================================================================== */
{
const g5bg=(x,W,H,a,b)=>{ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; x.fillRect(0,0,W,H); };
const g5ln=(x,P,pts,col,w,d,dash,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
const g5pg=(x,P,pts,col,a,sc,sw,d)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(sc){ x.globalAlpha=1; x.strokeStyle=sc; x.lineWidth=(sw||1)*(d||1); x.stroke(); } x.globalAlpha=1; };
const g5dot=(x,q,r,col,glow,a)=>{ if(!q) return; x.globalAlpha=a==null?1:a; if(glow){ const g=x.createRadialGradient(q[0],q[1],0,q[0],q[1],r*glow); g.addColorStop(0,col); g.addColorStop(.3,col); g.addColorStop(1,"rgba(0,0,0,0)"); x.globalAlpha=(a==null?1:a)*.55; x.fillStyle=g; x.beginPath(); x.arc(q[0],q[1],r*glow,0,7); x.fill(); x.globalAlpha=a==null?1:a; } x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],r,0,7); x.fill(); x.globalAlpha=1; };
const g5pick=(hits,px,py,d)=>{ let b=null, bd=38*d; hits.forEach(h=>{ const e=Math.hypot(h.x-px,h.y-py); if(e<bd){ bd=e; b=h; } }); return b; };
const g5ring=(c,r,n)=>{ const o=[]; for(let i=0;i<n;i++){ const a=i/n*2*Math.PI; o.push([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)]); } return o; };
const g5box=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const g5leg=(x,items,d,yy)=>{ const fs=10.5*d; x.font=`600 ${fs}px system-ui,sans-serif`; x.textBaseline="middle"; let y=(yy||12*d)+fs*.6; items.forEach(([c,t])=>{ const w=x.measureText(t).width; x.fillStyle="rgba(8,16,28,.78)"; x.fillRect(8*d,y-fs*.8,w+30*d,fs*1.6); x.fillStyle=c; x.fillRect(12*d,y-2*d,13*d,4*d); x.fillStyle="#e9f0f7"; x.fillText(t,30*d,y); y+=fs*1.75; }); return y; };
/* volumen vertical: polígono en planta [[x,z]…] entre y0 e y1 (ya en unidades de escena); caras traseras primero */
function g5vol(x,S,poly,y0,y1,col,fa,ec,ew,d,o){ o=o||{}; const P=S.P, E=S.eye, n=poly.length; let cx=0, cz=0; poly.forEach(p=>{ cx+=p[0]; cz+=p[1]; }); cx/=n; cz/=n;
  const fac=[]; for(let i=0;i<n;i++){ const a=poly[i], b=poly[(i+1)%n]; let nx=b[1]-a[1], nz=-(b[0]-a[0]); if(nx*((a[0]+b[0])/2-cx)+nz*((a[1]+b[1])/2-cz)<0){ nx=-nx; nz=-nz; } fac.push(nx*E[0]+nz*E[2]>0); }
  const side=i=>{ const a=poly[i], b=poly[(i+1)%n]; return [[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]]; }, cap=y=>poly.map(p=>[p[0],y,p[1]]);
  if(fa>0){ for(let i=0;i<n;i++) if(!fac[i]) g5pg(x,P,side(i),col,fa*.7);
    if(o.fb!==false) g5pg(x,P,cap(y0),col,fa*.7); if(o.ft!==false) g5pg(x,P,cap(y1),col,fa);
    for(let i=0;i<n;i++) if(fac[i]) g5pg(x,P,side(i),col,fa); }
  if(ec){ const cl2=y=>cap(y).concat([[poly[0][0],y,poly[0][1]]]);
    if(o.rb!==false) g5ln(x,P,cl2(y0),ec,ew,d,o.dash,o.ea); if(o.rt!==false) g5ln(x,P,cl2(y1),ec,ew,d,o.dash,o.ea);
    for(let i=0;i<n;i++){ const pv=fac[(i-1+n)%n]; if(n<=8||pv!==fac[i]) g5ln(x,P,[[poly[i][0],y0,poly[i][1]],[poly[i][0],y1,poly[i][1]]],ec,ew,d,o.dash,o.ea); } } }
/* anillo plano (corona) a la altura y */
function g5ann(x,P,c,r0,r1,y,n,col,a){ for(let i=0;i<n;i++){ const t0=i/n*2*Math.PI, t1=(i+1)/n*2*Math.PI; const p=(r,t)=>[c[0]+r*Math.cos(t),y,c[1]+r*Math.sin(t)]; g5pg(x,P,r0>0?[p(r1,t0),p(r1,t1),p(r0,t1),p(r0,t0)]:[[c[0],y,c[1]],p(r1,t0),p(r1,t1)],col,a); } }
const g5plane=(x,P,pos,hdg,pit,rol,K,col,d)=>{ const out=[]; meshDraw(x,P,PLANE,pos,hdg,pit,rol,K,col,1,d,out); out.sort((a,b)=>a.z-b.z).forEach(o=>o.f()); };

/* =====================================================================
   30 · ESTRUCTURA DEL ESPACIO AÉREO EN 3D (010.07 · organización ATS): FIR/UIR, CTA, aerovía, TMA en «tarta invertida», CTR, ATZ y zonas P/R/D.
   Escena en NM; altura exagerada (1 000 ft = 1,5 unidades). Límites de ejemplo, no de un espacio real.
   ===================================================================== */
V.airsp3d=(()=>{
const VY=ft=>ft/1000*1.5, A0=[-25,5], B0=[58,-35], AT=[42,22], PZ=[-48,-30], DZ=[-2,-38], RB=[-64,34,-50,48], CB=[14,6,62,46], TIERS=[[15,2500],[25,4500],[35,6500]], TTOP=19500;
const FLs=ft=>ft>=10000?"FL"+String(Math.round(ft/100)).padStart(3,"0"):(ft<=0?"SFC":f0(ft)+" ft");
const QZ=[
 {q:"Límite inferior de un <b>CTR</b>:",o:["La superficie","200 m (700 ft) sobre el terreno","La base del TMA"],a:0,e:"El CTR empieza en la <b>superficie</b> y sube hasta un límite superior especificado (a menudo, la base del TMA).",s:"ctr"},
 {q:"Límite inferior mínimo de un <b>CTA</b> (o de un TMA):",o:["200 m (700 ft) sobre el terreno o el agua","150 m (500 ft) sobre el terreno","300 m (1 000 ft) sobre el obstáculo más alto"],a:0,e:"Un CTA nunca empieza por debajo de <b>200 m (700 ft)</b> sobre el terreno o el agua. Lo que va desde la superficie es un CTR.",s:"cta"},
 {q:"Extensión lateral mínima de un CTR desde el centro del aeródromo, en las direcciones de aproximación:",o:["5 NM (9,3 km)","2 NM (3,7 km)","10 NM (18,5 km)"],a:0,e:"Al menos <b>5 NM (9,3 km)</b> desde el centro del aeródromo (o aeródromos) en las direcciones desde las que se puede aproximar.",s:"ctr"},
 {q:"¿Qué zona se puede establecer <b>sobre alta mar</b>?",o:["Peligrosa (D)","Restringida (R)","Prohibida (P)"],a:0,e:"Las zonas P y R solo pueden estar sobre el territorio del Estado (incluidas sus aguas jurisdiccionales). La <b>D</b> también puede estar sobre alta mar.",s:"d"},
 {q:"Una <b>ATZ</b>…",o:["No es espacio controlado por sí sola: toma la clase del espacio en que está","Es siempre espacio controlado clase D","Va desde la superficie hasta FL100"],a:0,e:"La ATZ protege el tránsito de un aeródromo. Su clase es la del espacio donde está: G si está fuera de un CTR, o la del CTR (por ejemplo, D) si está dentro.",s:"atz"},
 {q:"Servicios que se dan en una <b>FIR</b> fuera del espacio controlado:",o:["Información de vuelo y alerta","Control de área","Control de aproximación"],a:0,e:"En toda la FIR hay <b>FIS</b> y <b>servicio de alerta</b>. El control (ATC) solo existe dentro de los espacios controlados (CTA, TMA, CTR, aerovías).",s:"fir"},
 {q:"Un <b>TMA</b> es…",o:["Un CTA en la confluencia de rutas ATS cerca de uno o más aeródromos principales","Una zona de control desde la superficie","Una zona alrededor de un aeródromo sin control"],a:0,e:"El TMA es un <b>área de control</b> (CTA) en el punto donde se juntan las rutas ATS cerca de aeródromos importantes.",s:"tma"},
 {q:"¿Qué dependencia controla normalmente a los IFR dentro de un <b>TMA</b>?",o:["Control de aproximación (APP)","Torre (TWR)","Solo el centro de control de área (ACC)"],a:0,e:"TMA → <b>APP</b> · CTR → <b>TWR</b> (con APP) · CTA y aerovías → <b>ACC</b>.",s:"tma"},
 {q:"Anchura normal de una <b>aerovía</b>:",o:["10 NM (5 NM a cada lado del eje)","5 NM en total","20 NM (10 NM a cada lado)"],a:0,e:"Una aerovía es un CTA en forma de corredor de <b>10 NM</b> de ancho (5 NM a cada lado del eje), con radioayudas.",s:"awy"},
 {q:"¿Por qué el TMA tiene forma de <b>tarta invertida</b>?",o:["Protege las llegadas y salidas sin convertir en controlado más espacio bajo del necesario","Porque el radar no ve por debajo","Para separar el espacio superior del inferior"],a:0,e:"Cerca del aeródromo los aviones van bajos y la base es baja; lejos van más altos y la base sube. Debajo de cada escalón queda espacio no controlado para el VFR.",s:"tma"}];
return {t:"3D · Estructura del espacio aéreo: FIR/UIR, CTA, TMA, CTR, ATZ, aerovía y zonas P/R/D",
cap:"Escala vertical muy exagerada. Límites de ejemplo, no de un espacio real: cada Estado publica los suyos en la AIP (ENR 2 y ENR 5). Arrastra para girar; pulsa una etiqueta o elige el volumen en la lista.",
init(el){
  const VOLS=[["fir","FIR"],["uir","UIR"],["cta","CTA"],["awy","Aerovía"],["tma","TMA"],["ctr","CTR"],["atz","ATZ"],["p","Zona P"],["r","Zona R"],["d","Zona D"]];
  const LAY=[["fir","FIR/UIR"],["cta","CTA y aerovía"],["tma","TMA y CTR"],["atz","ATZ"],["zon","Zonas P/R/D"]];
  const ctl=row("Capas",LAY.map(l=>bt("data-ly",l[0],l[1],1)).join(""))
   +row("Ver",`<select data-sel aria-label="Volumen"><option value="">Elige un volumen…</option>${VOLS.map(v=>`<option value="${v[0]}">${v[1]}</option>`).join("")}</select>`+bt("data-sp","24500","FIR/UIR en FL245",1)+bt("data-sp","19500","en FL195")+bt("data-nt","1","R y D activas (NOTAM)",1)+bt("data-m","quiz","Ponme a prueba"))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Espacio aéreo en 3D: FIR y UIR, área de control, aerovía, TMA escalonado, CTR, ATZ y zonas prohibida, restringida y peligrosa",ctl,this.cap);
  const ON={fir:1,cta:1,tma:1,atz:1,zon:1}; let sp=24500, nt=true, sel="", qm=false, hits=[];
  const U=(()=>{ const v=[B0[0]-A0[0],B0[1]-A0[1]], l=Math.hypot(v[0],v[1]); return [v[0]/l,v[1]/l]; })();
  const corr=()=>{ const s=[A0[0]+U[0]*35.5,A0[1]+U[1]*35.5], n=[-U[1]*5,U[0]*5]; return [[s[0]+n[0],s[1]+n[1]],[B0[0]+n[0],B0[1]+n[1]],[B0[0]-n[0],B0[1]-n[1]],[s[0]-n[0],s[1]-n[1]]]; };
  const vols=()=>[
   {id:"fir",lay:"fir",n:"FIR",lo:0,hi:sp,poly:g5box(-65,-50,65,50),col:"#9fb3c8",fa:.02,lab:[-63,VY(sp)-3,-48]},
   {id:"uir",lay:"fir",n:"UIR",lo:sp,hi:46000,poly:g5box(-65,-50,65,50),col:"#b39ddb",fa:.025,lab:[-63,VY(46000)-3,-48]},
   {id:"cta",lay:"cta",n:"CTA",lo:10500,hi:sp,poly:g5box(...CB),col:"#55d0ff",fa:.06,lab:[38,VY(sp),26]},
   {id:"awy",lay:"cta",n:"Aerovía",lo:7500,hi:sp,poly:corr(),col:"#6ee7a0",fa:.08,lab:[(A0[0]+U[0]*35.5+B0[0])/2,VY(sp),(A0[1]+U[1]*35.5+B0[1])/2]},
   {id:"tma",lay:"tma",n:"TMA",tiers:1,lo:2500,hi:TTOP,col:"#ffb74d",fa:.055,lab:[A0[0]-22,VY(TTOP),A0[1]+24]},
   {id:"ctr",lay:"tma",n:"CTR",lo:0,hi:2500,poly:g5ring(A0,8,28),col:"#ff6b6b",fa:.14,lab:[A0[0]+8,VY(2500),A0[1]]},
   {id:"atz",lay:"atz",n:"ATZ",lo:0,hi:2000,poly:g5ring(AT,2.5,20),col:"#f48fb1",fa:.2,lab:[AT[0],VY(2000)+1,AT[1]]},
   {id:"p",lay:"zon",n:"P",lo:0,hi:6000,poly:g5ring(PZ,4,20),col:"#ff3b30",fa:.18,lab:[PZ[0],VY(6000),PZ[1]]},
   {id:"r",lay:"zon",n:"R",lo:0,hi:15000,poly:g5box(...RB),col:"#ff9f43",fa:.13,nt:1,lab:[(RB[0]+RB[2])/2,VY(15000),(RB[1]+RB[3])/2]},
   {id:"d",lay:"zon",n:"D",lo:0,hi:6000,poly:g5ring(DZ,6,20),col:"#ffd24d",fa:.13,nt:1,lab:[DZ[0],VY(6000),DZ[1]]}];
  const lim=v=>v.id==="tma"?`${FLs(2500)}/${FLs(4500)}/${FLs(6500)}–${FLs(TTOP)}`:`${FLs(v.lo)}–${v.id==="uir"?"UNL":FLs(v.hi)}`;
  const INF={
   fir:()=>`<b>FIR</b> (región de información de vuelo) · de la superficie a ${FLs(sp)}. Se dan <b>servicio de información de vuelo (FIS)</b> y <b>servicio de alerta</b>; por sí sola <b>no</b> es espacio controlado. Dentro hay CTA, TMA, CTR… y espacio no controlado (G).`,
   uir:()=>`<b>UIR</b> (FIR superior) · de ${FLs(sp)} hacia arriba (UNL). Mismos servicios de información y alerta en el espacio superior. El límite FIR/UIR lo fija cada Estado: ${sp===24500?"aquí <b>FL245</b>, como en España":"aquí <b>FL195</b>, como en otras regiones"}.`,
   cta:()=>`<b>CTA</b> (área de control) · espacio <b>controlado</b> que se extiende hacia arriba desde un límite especificado sobre el terreno, nunca por debajo de <b>200 m (700 ft)</b>. Aquí ${FLs(10500)}–${FLs(sp)}. Lo controla el <b>centro de control de área (ACC)</b>. Clases A a E.`,
   awy:()=>`<b>Aerovía (AWY)</b> · CTA (o parte de uno) en forma de <b>corredor</b> balizado con radioayudas: aquí del VOR del TMA al VOR de ruta. Anchura normal <b>10 NM</b> (5 NM a cada lado del eje). Aquí FL075–${FLs(sp)}. Control: <b>ACC</b>.`,
   tma:()=>`<b>TMA</b> (área de control terminal) · CTA en la confluencia de rutas ATS cerca de uno o más aeródromos principales. Bases <b>escalonadas</b> («tarta invertida»): 2 500 ft hasta 15 NM, 4 500 ft hasta 25 NM y 6 500 ft hasta 35 NM; techo FL195. Debajo de cada escalón queda espacio no controlado. Control: <b>aproximación (APP)</b>.`,
   ctr:()=>`<b>CTR</b> (zona de control) · espacio controlado <b>desde la superficie</b> hasta un límite superior (aquí 2 500 ft, la base del TMA). Se extiende al menos <b>5 NM (9,3 km)</b> desde el centro del aeródromo en las direcciones de aproximación. Control: <b>torre (TWR)</b>, con APP.`,
   atz:()=>`<b>ATZ</b> (zona de tránsito de aeródromo) · protege el tránsito de un aeródromo. <b>No es espacio controlado por sí sola</b>: toma la clase del espacio en que está (aquí G, con AFIS o autoinformación; dentro de un CTR, la del CTR). Tamaño típico 2–2,5 NM y 2 000 ft sobre el aeródromo; cada AIP publica el suyo (LERJ: 8 km y 3 000 ft, dentro del CTR clase D).`,
   p:()=>`<b>Zona P (prohibida)</b> · ${lim({lo:0,hi:6000})}. Se <b>prohíbe</b> el vuelo. Solo sobre el territorio del Estado o sus aguas jurisdiccionales. Se nombra con el prefijo del país, la letra y un número (por ejemplo, LE P…).`,
   r:()=>`<b>Zona R (restringida)</b> · ${lim({lo:0,hi:15000})}. El vuelo está <b>restringido</b> según condiciones (horario, autorización). ${nt?"<b>Ahora activa por NOTAM</b>.":"Ahora inactiva: se activa por NOTAM o según el horario de la AIP."}`,
   d:()=>`<b>Zona D (peligrosa)</b> · ${lim({lo:0,hi:6000})}. Puede haber actividades peligrosas en horarios notificados: entrar <b>no</b> está prohibido, pero tienes que conocer el riesgo. Es la única que puede estar <b>sobre alta mar</b>. ${nt?"<b>Activa por NOTAM</b>.":"Ahora inactiva."}`};
  const S=orbit(u.c,{yaw:-32,pit:20,ar:w=>w<620?1.05:.6,hmin:320,hmax:520,pmin:-5,pmax:89,draw,tap:(px,py)=>{ const h=g5pick(hits,px,py,S.dp); if(h) pick(h.id); }});
  function draw(S){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; hits=[];
    const k=Math.min(W/(nar?150:185),H/(nar?150:128)); S.cam(k,W*.5,H*(nar?.6:.56),[0,VY(18000),0],900); const P=S.P;
    g5bg(x,W,H,"#0a1626","#1b3047");
    g5pg(x,P,[[-65,0,-50],[65,0,-50],[65,0,50],[-65,0,50]],"#1d3326",.95);
    for(let i=-60;i<=60;i+=20){ g5ln(x,P,[[i,0,-50],[i,0,50]],"rgba(150,190,160,.12)",1,d); if(i>-50&&i<50) g5ln(x,P,[[-65,0,i],[65,0,i]],"rgba(150,190,160,.12)",1,d); }
    // aeródromos y VOR
    g5ln(x,P,[[A0[0]-2.2,0,A0[1]-.6],[A0[0]+2.2,0,A0[1]+.6]],"#e9f0f7",3,d); g5ln(x,P,[[AT[0]-.9,0,AT[1]],[AT[0]+.9,0,AT[1]]],"#e9f0f7",2,d);
    for(const [c,t] of [[[A0[0]+3,A0[1]-3],"VOR"],[B0,"VOR"]]){ const h=g5ring(c,1.3,6).map(p=>[p[0],0,p[1]]); g5pg(x,P,h,"#55d0ff",.9,"#cfe9ff",1,d); const q=P([c[0],0,c[1]]); tag(x,q[0],q[1]+11*d,t,{dp:d,fs:9.5,al:"c",c:"#9fe0ff"}); }
    // volúmenes ordenados de lejos a cerca
    const L=vols().filter(v=>ON[v.lay]).map(v=>{ const pc=v.poly?v.poly.reduce((s,p)=>[s[0]+p[0]/v.poly.length,s[1]+p[1]/v.poly.length],[0,0]):A0; return Object.assign(v,{z:P([pc[0],VY((v.lo+v.hi)/2),pc[1]])[2]}); }).sort((a,b)=>a.z-b.z);
    L.forEach(v=>{ const on=sel===v.id, dim=sel&&!on, off=v.nt&&!nt, fa=(off?.35:1)*(on?v.fa*2.6:dim?v.fa*.55:v.fa), ec=on?"#ffd24d":v.col, ew=on?2.2:1, ea=on?1:dim?.28:off?.35:.6, dash=off?[5,5]:null;
      if(v.tiers){ const T=TIERS; T.forEach((t,i)=>{ const top=i===T.length-1?VY(TTOP):VY(T[i+1][1]); g5vol(x,S,g5ring(A0,t[0],32),VY(t[1]),top,v.col,fa,ec,ew,d,{ft:false,fb:false,rt:i===T.length-1,ea,dash}); g5ann(x,P,A0,i?T[i-1][0]:0,t[0],VY(t[1]),32,v.col,fa*.8); });
        g5ann(x,P,A0,0,T[T.length-1][0],VY(TTOP),32,v.col,fa); return; }
      g5vol(x,S,v.poly,VY(v.lo),VY(v.hi),v.col,fa,ec,ew,d,{ea,dash}); });
    // regla de altitudes
    const rx=-65, rz=-50; if(!nar){ g5ln(x,P,[[rx,0,rz],[rx,VY(46000),rz]],"rgba(233,240,247,.5)",1,d);
    [[0,"SFC"],[2500,"2 500 ft"],[6500,"6 500 ft"],[10500,"FL105"],[19500,"FL195"],[24500,"FL245"],[46000,"UNL"]].forEach(([f,t])=>{ const q=P([rx,VY(f),rz]), q2=P([rx+2,VY(f),rz]); x.strokeStyle="rgba(233,240,247,.6)"; x.lineWidth=d; x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(q2[0],q2[1]); x.stroke(); if(f===0||f>=2500) tag(x,q[0]-4*d,q[1],t,{dp:d,fs:9,al:"r",c:f===sp?"#ffd24d":"#cfd8e3",a:.9}); }); }
    // etiquetas (se pueden pulsar)
    L.slice().sort((a,b)=>b.z-a.z).forEach(v=>{ const q=P(v.lab), on=sel===v.id, off=v.nt&&!nt; hits.push({id:v.id,x:q[0],y:q[1]}); tag(x,q[0],q[1],(v.id==="awy"?"AWY":v.n)+" · "+lim(v)+(off?" (inactiva)":""),{dp:d,fs:on?11.5:10,al:"c",c:on?"#12202f":v.col,bg:on?"#ffd24d":"rgba(8,16,28,.82)",w:700}); });
    return false; }
  const say=()=>{ if(qm) return; u.out.innerHTML=sel?INF[sel]():`Pulsa una etiqueta o elige un volumen. Capas: FIR/UIR (información y alerta), CTA y aerovía (ACC), TMA y CTR (APP y TWR), ATZ y zonas P/R/D. Límite FIR/UIR: <b>${FLs(sp)}</b>.`; };
  function pick(id){ sel=sel===id&&!qm?"":id; const v=vols().find(o=>o.id===sel); if(v&&!ON[v.lay]){ ON[v.lay]=1; press2(); } u.q("[data-sel]").value=sel; say(); S.kick(); }
  const press2=()=>u.qa("[data-ly]").forEach(b=>b.setAttribute("aria-pressed",ON[b.dataset.ly]?"true":"false"));
  u.qa("[data-ly]").forEach(b=>b.addEventListener("click",()=>{ const k=b.dataset.ly; ON[k]=ON[k]?0:1; press2(); S.kick(); }));
  u.q("[data-sel]").addEventListener("change",e=>pick(e.target.value));
  u.qa("[data-sp]").forEach(b=>b.addEventListener("click",()=>{ sp=+b.dataset.sp; press(u,"data-sp",sp); say(); S.kick(); }));
  u.q("[data-nt]").addEventListener("click",e=>{ nt=!nt; e.currentTarget.setAttribute("aria-pressed",nt); say(); S.kick(); });
  const Q=quiz(u,QZ,c=>{ sel=c.s; const v=vols().find(o=>o.id===sel); if(v&&!ON[v.lay]){ ON[v.lay]=1; press2(); } u.q("[data-sel]").value=sel; S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  say();
}};
})();

/* =====================================================================
   31 · PISTA Y AERÓDROMO EN 3D (010.09 · Anexo 14): distancias declaradas, SWY, CWY, umbral desplazado, RESA,
   ALS, PAPI, luces de pista y de rodaje, barra de parada y puntos de espera A y B. Día, noche y baja visibilidad (CAT III).
   Pista de ejemplo 09/27 de 2 800 × 45 m, umbral 09 desplazado 300 m, SWY 200 m, CWY 400 m. x = a lo largo de la pista (m), z lateral exagerado ×1,8.
   ===================================================================== */
V.ad3d=(()=>{
const ZS=1.8, RL=2800, DT=300, SWY=200, CWY=400, HW=22.5, PX=650, PAPIS=[3.5,3+1/6,2+5/6,2.5], TWX=1700, HA=90, HB=150;
const W3=(a,y,z)=>[a,y,z*ZS];
const DIST={tora:{n:"TORA",a:0,b:RL,y:30,c:"#ffd24d",f:"TORA = longitud de pista disponible para la carrera de despegue"},toda:{n:"TODA",a:0,b:RL+CWY,y:55,c:"#55d0ff",f:"TODA = TORA + CWY"},asda:{n:"ASDA",a:0,b:RL+SWY,y:80,c:"#ff9f43",f:"ASDA = TORA + SWY"},lda:{n:"LDA",a:DT,b:RL,y:105,c:"#6ee7a0",f:"LDA = TORA − umbral desplazado"}};
const EL=[["thr","Umbral desplazado"],["swy","Zona de parada (SWY)"],["cwy","Zona libre de obstáculos (CWY)"],["resa","RESA"],["strip","Franja de pista"],["als","Luces de aproximación (ALS)"],["papi","PAPI"],["thrl","Luces de umbral"],["edge","Luces de borde de pista"],["cl","Luces de eje de pista"],["tdz","Luces de TDZ"],["end","Luces de extremo de pista"],["twcl","Eje de calle de rodaje"],["twedge","Borde de calle de rodaje"],["stop","Barra de parada"],["hpa","Punto de espera patrón A"],["hpb","Punto de espera patrón B"]];
const QZ=[
 {q:"<b>TODA</b> es igual a…",o:["TORA + CWY","TORA + SWY","ASDA + CWY"],a:0,e:"La zona libre de obstáculos (CWY) se suma al TORA para el despegue: <b>TODA = TORA + CWY</b>.",s:{dist:"toda",sel:"cwy"}},
 {q:"<b>ASDA</b> es igual a…",o:["TORA + SWY","TORA + CWY","LDA + SWY"],a:0,e:"La zona de parada (SWY) solo sirve para detenerse en un despegue abortado: <b>ASDA = TORA + SWY</b>.",s:{dist:"asda",sel:"swy"}},
 {q:"Con un <b>umbral desplazado</b>, ¿qué distancia declarada disminuye?",o:["Solo la LDA","La TORA y la LDA","Todas"],a:0,e:"La parte anterior al umbral sirve para rodar y despegar, pero no para aterrizar: solo baja la <b>LDA</b>.",s:{dist:"lda",sel:"thr"}},
 {q:"Longitud mínima de la <b>RESA</b> (claves 3 y 4):",o:["90 m (se recomiendan 240 m)","60 m","300 m"],a:0,e:"<b>90 m</b> mínimo desde el final de la franja; recomendados <b>240 m</b>.",s:{sel:"resa"}},
 {q:"Luces de borde de los últimos <b>600 m</b> de una pista de aproximación por instrumentos:",o:["Amarillas","Rojas","Alternas rojas y blancas"],a:0,e:"Los últimos 600 m (o el último tercio, lo que sea menor) son <b>amarillos</b>: zona de precaución.",s:{sel:"edge",mode:"night"}},
 {q:"Luces de <b>eje de pista</b> en los últimos 300 m:",o:["Rojas","Alternas rojas y blancas","Amarillas"],a:0,e:"Blancas hasta 900 m del final, <b>rojas y blancas alternas</b> de 900 a 300 m y <b>rojas</b> los últimos 300 m.",s:{sel:"cl",mode:"night"}},
 {q:"En el PAPI ves <b>3 rojas y 1 blanca</b>. Vas…",o:["Ligeramente bajo","Ligeramente alto","En senda"],a:0,e:"En senda: 2 blancas y 2 rojas. Una roja de más = <b>ligeramente bajo</b>; 4 rojas = muy bajo.",s:{sel:"papi",gs:2.7,mode:"night"}},
 {q:"Color de las luces de <b>borde de calle de rodaje</b>:",o:["Azul","Verde","Amarillo"],a:0,e:"Borde de rodaje: <b>azul</b>. Eje de rodaje: <b>verde</b>.",s:{sel:"twedge",mode:"night"}},
 {q:"Una <b>barra de parada encendida</b>…",o:["No se cruza nunca: pide al ATC que la apague","Se puede cruzar con autorización verbal","Solo se usa de noche"],a:0,e:"Nunca cruces una barra de parada encendida. Al apagarla se encienden las luces verdes de entrada (lead-on).",s:{sel:"stop",mode:"lvp"}},
 {q:"En la señal de punto de espera <b>patrón A</b>, el avión que va hacia la pista se detiene ante…",o:["Las líneas continuas","Las líneas discontinuas","Cualquiera de las dos"],a:0,e:"Las <b>continuas</b> están del lado de la calle de rodaje: ahí se para. Las discontinuas se cruzan al salir de la pista.",s:{sel:"hpa"}},
 {q:"Luces de eje de la calle de salida <b>alternas verde y amarillo</b> indican…",o:["Que aún estás en la zona sensible del ILS o en la franja","Una calle de salida rápida cerrada","Que debes parar"],a:0,e:"Las alternas verde/amarillo llegan hasta el límite de la zona crítica o sensible del ILS: hasta pasarlas no has dejado libre la pista.",s:{sel:"twcl",mode:"night"}},
 {q:"Color de las <b>luces de umbral</b>:",o:["Verde","Blanco","Rojo"],a:0,e:"Umbral <b>verde</b> (hacia la aproximación); extremo de pista <b>rojo</b>.",s:{sel:"thrl",mode:"night"}}];
return {t:"3D · Pista y aeródromo: distancias declaradas, luces, PAPI, señales y puntos de espera",
cap:"Pista de ejemplo 09/27 (2 800 × 45 m) con umbral 09 desplazado 300 m, SWY 200 m y CWY 400 m. Anchuras exageradas ×1,8 y luces espaciadas para que se vean. Valores del Anexo 14 para una pista de aproximación de precisión, clave 4.",
init(el){
  const ctl=row("Luz",bt("data-md","day","Día",1)+bt("data-md","night","Noche")+bt("data-md","lvp","Baja visibilidad (CAT III)"))
   +row("Medidas",["tora","toda","asda","lda"].map(k=>bt("data-ds",k,DIST[k].n)).join(""))
   +row("Ver",`<select data-sel aria-label="Elemento"><option value="">Elige un elemento…</option>${EL.map(v=>`<option value="${v[0]}">${v[1]}</option>`).join("")}</select>`+bt("data-cv","gen","Vista general",1)+bt("data-cv","app","Aproximación")+bt("data-cv","hold","Punto de espera"))
   +row("",sl("gs","Senda del avión respecto al PAPI (°)",1.8,4.2,3,.05)+bt("data-sb","1","Barra de parada encendida",1)+bt("data-m","quiz","Ponme a prueba"))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Pista y calle de rodaje en 3D con distancias declaradas, luces de aproximación, PAPI, luces de pista y de rodaje, barra de parada y puntos de espera",ctl,this.cap);
  let md="day", DS={}, sel="", cv="gen", gs=3, sb=true, qm=false, hits=[];
  const CV={gen:{y:-38,p:32,z:1,t:[1450,0,40]},app:{y:-90,p:7,z:3.2,t:[700,0,0]},hold:{y:-25,p:38,z:4.2,t:[TWX,0,HB-20]}};
  const S=orbit(u.c,{yaw:CV.gen.y,pit:CV.gen.p,ar:w=>w<620?1:.56,hmin:320,hmax:520,pmin:2,pmax:89,draw,tap:(px,py)=>{ const h=g5pick(hits,px,py,S.dp); if(h) pick(h.id); }});
  const papiW=s=>gs>s;   // blanca si vas por encima del ángulo de la unidad
  const papiTxt=()=>{ const n=PAPIS.filter(papiW).length; return ["4 rojas: muy bajo","3 rojas y 1 blanca: ligeramente bajo","2 blancas y 2 rojas: en senda","3 blancas y 1 roja: ligeramente alto","4 blancas: muy alto"][n]; };
  const INF={
   thr:()=>`<b>Umbral desplazado ${DT} m</b> · esa parte de la pista vale para rodar y <b>despegar</b> (cuenta en TORA, TODA y ASDA), pero no para aterrizar: reduce solo la <b>LDA</b>. Se señala con <b>flechas blancas</b> y una barra transversal; sus luces de borde se ven <b>rojas</b> desde la aproximación.`,
   swy:()=>`<b>Zona de parada (SWY)</b> · área al final del TORA preparada para <b>detener</b> el avión en un despegue abortado. ASDA = TORA + SWY. Misma anchura que la pista, <b>chevrones amarillos</b> y luces <b>rojas</b>. Aquí ${SWY} m.`,
   cwy:()=>`<b>Zona libre de obstáculos (CWY)</b> · área al final del TORA sobre la que el avión hace parte del ascenso inicial hasta 35 ft. TODA = TORA + CWY. Como máximo el <b>50 % del TORA</b> y al menos <b>150 m</b> de ancho (75 m a cada lado del eje). Aquí ${CWY} m.`,
   resa:()=>`<b>RESA</b> (área de seguridad de extremo de pista) · a continuación de la franja, en ambos extremos. Reduce los daños en un <b>aterrizaje corto</b> o una <b>salida de pista</b>. Mínimo <b>90 m</b>, recomendado <b>240 m</b> (claves 3 y 4); ancho mínimo, el doble de la pista.`,
   strip:()=>`<b>Franja de pista</b> · rodea la pista y la SWY: <b>60 m</b> más allá de cada extremo y, en pistas de precisión de claves 3 y 4, <b>140 m</b> a cada lado del eje (280 m). Sin obstáculos salvo los frangibles necesarios.`,
   als:()=>`<b>Luces de aproximación (ALS)</b> · precisión CAT I: eje de <b>900 m</b> con barretas blancas y <b>barra transversal a 300 m</b> del umbral. CAT II/III añade <b>filas laterales rojas</b> en los últimos 270 m y otra barra a 150 m${md==="lvp"?" (encendidas en este modo)":""}.`,
   papi:()=>`<b>PAPI</b> · 4 unidades a la <b>izquierda</b> de la pista, ajustadas a 2°30', 2°50', 3°10' y 3°30'. En senda (3°): <b>2 blancas y 2 rojas</b>; más blancas = alto, más rojas = bajo. Ahora vas a ${f1(gs)}°: <b>${papiTxt()}</b>.`,
   thrl:()=>`<b>Luces de umbral</b> · fila <b>verde</b> a lo ancho del umbral, hacia la aproximación. Con umbral desplazado se añaden <b>barras de ala</b> verdes a los lados.`,
   edge:()=>`<b>Luces de borde</b> · <b>blancas</b>, cada 60 m como máximo. En pista de aproximación por instrumentos, los últimos <b>600 m</b> (o el último tercio, lo que sea menor) son <b>amarillas</b>. Entre el principio de la pista y el umbral desplazado se ven <b>rojas</b> desde la aproximación.`,
   cl:()=>`<b>Luces de eje de pista</b> · <b>blancas</b> hasta 900 m del final; <b>rojas y blancas alternas</b> de 900 a 300 m del final; <b>rojas</b> los últimos <b>300 m</b>. Cada 15 m en CAT II/III (30 m en CAT I).`,
   tdz:()=>`<b>Luces de zona de toma de contacto (TDZ)</b> · barretas <b>blancas</b> a ambos lados del eje en los primeros <b>900 m</b> desde el umbral, en pistas CAT II y III.`,
   end:()=>`<b>Luces de extremo de pista</b> · fila <b>roja</b> al final de la pista, hacia la pista. Si hay zona de parada, también luces rojas en su final y sus bordes.`,
   twcl:()=>`<b>Eje de calle de rodaje</b> · luces <b>verdes</b>. En la salida de pista, desde el eje de la pista hasta el límite de la zona crítica o sensible del ILS, <b>alternan verde y amarillo</b>: hasta pasarlas no has dejado libre la pista.`,
   twedge:()=>`<b>Borde de calle de rodaje</b> · luces <b>azules</b> omnidireccionales.`,
   stop:()=>`<b>Barra de parada</b> · luces <b>rojas</b> a través de la calle de rodaje en el punto de espera. <b>Nunca se cruza encendida</b>: pide al ATC que la apague; entonces se encienden las luces verdes de entrada (lead-on). Obligatoria con RVR por debajo de 550 m. ${sb?"Ahora: <b>encendida</b>.":"Ahora: apagada (autorizado)."}`,
   hpa:()=>`<b>Punto de espera patrón A</b> · <b>dos líneas continuas y dos discontinuas</b> amarillas. Las continuas están del lado de la calle de rodaje: <b>te paras ante ellas</b>; las discontinuas se cruzan al salir de la pista. Letrero obligatorio <b>rojo con letras blancas</b> («09-27»). Es el más cercano a la pista (aquí ${HA} m del eje).`,
   hpb:()=>`<b>Punto de espera patrón B</b> · <b>dos líneas continuas unidas por barras</b> (escalera). Protege la zona crítica o sensible del ILS en CAT II/III; letrero «09 CAT II/III». Si hay varios puntos de espera, el más cercano a la pista es el A y los demás, B (aquí ${HB} m del eje).`};
  const ANC={thr:[DT,0,-HW],swy:[RL+SWY/2,0,HW],cwy:[RL+CWY-50,0,-75],resa:[RL+SWY+60+120,0,-45],strip:[1200,0,-140],als:[-450,0,0],papi:[PX,0,-HW-28],thrl:[DT,0,HW+8],edge:[2500,0,HW+3],cl:[2200,0,0],tdz:[700,0,11],end:[RL,0,-HW+5],twcl:[TWX,0,60],twedge:[TWX+12,0,215],stop:[TWX,0,HB],hpa:[TWX-12,0,HA],hpb:[TWX+14,0,HB+6]};
  function draw(S){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620, c=CV[cv]; hits=[];
    const k=Math.min(W/3700,H/1300)*(nar?1.25:1)*c.z; S.cam(k,W*.5,H*.56,W3(...c.t),cv==="app"?3200:9000); const P0=S.P, P=p=>P0(W3(p[0],p[1],p[2]));
    const DAY=md==="day", LVP=md==="lvp";
    g5bg(x,W,H,DAY?"#7fb6e8":LVP?"#3a4249":"#040912",DAY?"#d6ebff":LVP?"#5b646c":"#0e1b2c");
    const gc=DAY?"#5f8f4d":LVP?"#3b4a3f":"#0d1a10", rc=DAY?"#41464c":LVP?"#30353a":"#16191d", mk=DAY?"#f4f6f8":LVP?"rgba(220,226,232,.55)":"rgba(200,208,216,.35)", mka=1;
    // suelo, franja, RESA, CWY
    g5pg(x,P,[[-900,0,-420],[RL+900,0,-420],[RL+900,0,420],[-900,0,420]],gc,1);
    g5pg(x,P,[[-60,0,-140],[RL+SWY+60,0,-140],[RL+SWY+60,0,140],[-60,0,140]],DAY?"#6c9d58":LVP?"#435245":"#122117",1);
    for(const [a,b] of [[RL+SWY+60,RL+SWY+300],[-300,-60]]){ g5pg(x,P,[[a,0,-45],[b,0,-45],[b,0,45],[a,0,45]],DAY?"#a08a5c":"#4a4132",sel==="resa"?1:.8,sel==="resa"?"#ffd24d":null,2,d); }
    g5pg(x,P,[[RL,0,-75],[RL+CWY,0,-75],[RL+CWY,0,75],[RL,0,75]],"#55d0ff",sel==="cwy"?.35:.14,sel==="cwy"?"#ffd24d":"rgba(85,208,255,.6)",1.5,d);
    // pista y SWY
    g5pg(x,P,[[0,0,-HW],[RL,0,-HW],[RL,0,HW],[0,0,HW]],rc,1); g5pg(x,P,[[RL,0,-HW],[RL+SWY,0,-HW],[RL+SWY,0,HW],[RL,0,HW]],DAY?"#5a554a":"#25231f",1,sel==="swy"?"#ffd24d":null,2,d);
    for(let i=0;i<4;i++){ const a=RL+30+i*45; g5ln(x,P,[[a,.1,-HW+3],[a+25,.1,0],[a,.1,HW-3]],"#ffd24d",2,d,null,DAY?1:.55); }
    // calles de rodaje
    const TW=11.5; g5pg(x,P,[[TWX-TW,0,HW],[TWX+TW,0,HW],[TWX+TW,0,260],[TWX-TW,0,260]],rc,1); g5pg(x,P,[[TWX-500,0,260-TW],[TWX+500,0,260-TW],[TWX+500,0,260+TW],[TWX-500,0,260+TW]],rc,1);
    // señales de pista
    for(let i=0;i<12;i++){ const z0=-HW+2+i*3.6; if(Math.abs(z0+1.4)<2) continue; g5pg(x,P,[[DT+6,.1,z0],[DT+36,.1,z0],[DT+36,.1,z0+1.8],[DT+6,.1,z0+1.8]],mk,mka); }
    g5ln(x,P,[[DT,.1,-HW],[DT,.1,HW]],mk,3,d);
    for(let a=DT+60;a<RL-60;a+=50) g5ln(x,P,[[a,.1,0],[a+30,.1,0]],mk,1.6,d);
    for(let a=40;a<DT-40;a+=70){ g5ln(x,P,[[a,.1,0],[a+40,.1,0]],mk,1.6,d); g5ln(x,P,[[a+30,.1,-3],[a+40,.1,0],[a+30,.1,3]],mk,1.6,d); }
    for(const s of [-1,1]){ g5pg(x,P,[[DT+400,.1,s*6],[DT+460,.1,s*6],[DT+460,.1,s*12],[DT+400,.1,s*12]],mk,mka); for(const a of [DT+150,DT+600,DT+750]) g5pg(x,P,[[a,.1,s*7],[a+22,.1,s*7],[a+22,.1,s*10],[a,.1,s*10]],mk,mka); g5ln(x,P,[[0,.1,s*(HW-.6)],[RL,.1,s*(HW-.6)]],mk,1,d); }
    // puntos de espera (calle de rodaje, z = distancia al eje)
    const yl="#ffd24d", hla=sel==="hpa"?1:.9; for(const dz of [0,2.5]) g5ln(x,P,[[TWX-TW,.1,HA+dz],[TWX+TW,.1,HA+dz]],yl,1.6,d,[4,3],hla); for(const dz of [5,7.5]) g5ln(x,P,[[TWX-TW,.1,HA+dz],[TWX+TW,.1,HA+dz]],yl,1.6,d,null,hla);
    for(const dz of [0,3]) g5ln(x,P,[[TWX-TW,.1,HB+dz],[TWX+TW,.1,HB+dz]],yl,1.6,d); for(let a=TWX-TW+2;a<TWX+TW;a+=4) g5ln(x,P,[[a,.1,HB],[a,.1,HB+3]],yl,1.2,d);
    // letreros obligatorios
    for(const [z0,t,sd] of [[HA+9,"09-27",-1],[HB+8,"09 CAT II/III",1]]){ const xs=TWX+sd*(TW+6), q=P([xs,6,z0]), q0=P([xs,0,z0]); x.strokeStyle="#999"; x.lineWidth=1.5*d; x.beginPath(); x.moveTo(q0[0],q0[1]); x.lineTo(q[0],q[1]); x.stroke(); tag(x,q[0]+(sd>0?4*d:-4*d),q[1],t,{dp:d,fs:9.5,al:sd>0?"l":"r",c:"#fff",bg:"#c0251c",w:700}); }
    // luces
    const ap=[DT-250,30,0], lit=(p,col,r,on)=>{ if(on===false) return; let a=1; if(LVP){ const e=Math.hypot(p[0]-ap[0],(p[2]-ap[2]),p[1]-ap[1]); a=.12+.88*Math.exp(-e/380); } const q=P(p); if(DAY) g5dot(x,q,1.5*d*(r||1),col,0,.85); else g5dot(x,q,(LVP?1.4:1.2)*d*(r||1),col,LVP?6:4.5,a); };
    const hl=id=>sel===id?1.6:1;
    for(let a=DT-30;a>=DT-900;a-=30) for(const zz of [-2,0,2]) lit([a,1,zz],"#fff8e8",hl("als"));
    for(let zz=-15;zz<=15;zz+=3) lit([DT-300,1,zz],"#fff8e8",hl("als")); if(LVP){ for(let zz=-6;zz<=6;zz+=3) lit([DT-150,1,zz],"#fff8e8",hl("als")); for(let a=DT-30;a>=DT-270;a-=30) for(const s of [-1,1]) for(const zz of [11,13,15]) lit([a,1,s*zz],"#ff4136",hl("als")); }
    for(let zz=-HW;zz<=HW+.1;zz+=3) lit([DT,.5,zz],"#36ff6a",hl("thrl")); for(const s of [-1,1]) for(let zz=HW+3;zz<=HW+12;zz+=3) lit([DT,.5,s*zz],"#36ff6a",hl("thrl"));
    for(let a=0;a<=RL+.1;a+=60) for(const s of [-1,1]) lit([a,.5,s*(HW+2)],a<DT?"#ff4136":a>=RL-600?"#ffcc33":"#ffffff",hl("edge"));
    for(let a=DT+15;a<RL;a+=30){ const r=RL-a, alt=Math.round((a-DT)/30)%2; lit([a,.3,0],r<=300?"#ff4136":r<=900?(alt?"#ff4136":"#ffffff"):"#ffffff",hl("cl")*.9); }
    for(let a=DT+30;a<=DT+900;a+=60) for(const s of [-1,1]) for(const zz of [9,10.5,12]) lit([a,.3,s*zz],"#fff8e8",hl("tdz")*.8);
    for(let zz=-HW;zz<=HW+.1;zz+=4.5) lit([RL,.5,zz],"#ff4136",hl("end")); for(let a=RL+50;a<=RL+SWY;a+=50) for(const s of [-1,1]) lit([a,.5,s*(HW+2)],"#ff4136",hl("end")*.8); for(let zz=-HW;zz<=HW+.1;zz+=7.5) lit([RL+SWY,.5,zz],"#ff4136",hl("end")*.8);
    for(let zz=HW+8;zz<=258;zz+=15) lit([TWX,.3,zz],zz<HB+3&&Math.round(zz/15)%2?"#ffcc33":"#36ff6a",hl("twcl"),zz<HB?!sb:true);
    for(let a=TWX-480;a<=TWX+480;a+=30) lit([a,.3,260],"#36ff6a",hl("twcl")*.8);
    for(let zz=HW+12;zz<=248;zz+=30) for(const s of [-1,1]) lit([TWX+s*(TW+1),.5,zz],"#3d7bff",hl("twedge"));
    for(let a=TWX-480;a<=TWX+480;a+=60) for(const s of [-1,1]) lit([a,.5,260+s*(TW+1)],"#3d7bff",hl("twedge")*.8);
    if(sb) for(let a=TWX-TW;a<=TWX+TW+.1;a+=3) lit([a,.6,HB-2],"#ff2a1f",hl("stop")*1.2);
    // PAPI y avión en la senda
    PAPIS.forEach((s,i)=>{ const p=[PX,1,-(HW+12+i*7)]; const q=P(p); x.fillStyle="#2a2f35"; x.fillRect(q[0]-3*d,q[1]-1*d,6*d,4*d); const w=papiW(s); if(DAY) g5dot(x,q,2.2*d*hl("papi"),w?"#ffffff":"#ff3b30",0,1); else g5dot(x,q,2*d*hl("papi"),w?"#ffffff":"#ff3b30",5.5,1); });
    { const dd=1400, gr=gs*R, pp=[PX-dd*Math.cos(gr),dd*Math.sin(gr),0]; g5ln(x,P,[[PX,0,0],[PX-2200*Math.cos(3*R),2200*Math.sin(3*R),0]],"rgba(110,231,160,.55)",1.2,d,[6,5]); g5ln(x,P,[[PX,0,0],pp],"rgba(255,210,77,.7)",1,d,[3,4]); g5plane(x,P0,W3(pp[0],pp[1],0),0,-gr,0,4.5,[220,226,234],d); const q=P(pp); tag(x,q[0],q[1]-16*d,f1(gs)+"° · "+papiTxt().split(":")[0],{dp:d,fs:10,al:"c",c:"#ffe7a0"}); }
    if(LVP){ x.fillStyle="rgba(150,160,170,.22)"; x.fillRect(0,0,W,H); }
    // distancias declaradas
    Object.keys(DS).filter(k=>DS[k]).forEach(key=>{ const D=DIST[key], y=D.y; g5ln(x,P,[[D.a,y,0],[D.b,y,0]],D.c,3,d); for(const e of [D.a,D.b]) g5ln(x,P,[[e,0,0],[e,y,0]],D.c,1.2,d,[3,3]); const qa=P([D.a,y,0]), qb=P([D.b,y,0]); for(const [q,o] of [[qa,qb],[qb,qa]]){ const an=Math.atan2(o[1]-q[1],o[0]-q[0]); x.fillStyle=D.c; x.beginPath(); x.moveTo(q[0],q[1]); x.lineTo(q[0]+9*d*Math.cos(an+.4),q[1]+9*d*Math.sin(an+.4)); x.lineTo(q[0]+9*d*Math.cos(an-.4),q[1]+9*d*Math.sin(an-.4)); x.fill(); } const m=P([(D.a+D.b)/2,y,0]); tag(x,m[0],m[1]-10*d,D.n+" "+f0(D.b-D.a)+" m",{dp:d,fs:11,al:"c",c:"#12202f",bg:D.c,w:700}); });
    // etiquetas de zonas
    const zl=[["swy","SWY",[RL+SWY/2,0,-HW-10]],["cwy","CWY",[RL+CWY-60,0,70]],["resa","RESA 240 m",[RL+SWY+180,0,50]],["thr","Umbral desplazado",[DT/2,0,-HW-14]],["strip","Franja",[200,0,-130]]];
    if(!nar||cv!=="app") zl.forEach(([id,t,p])=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:9.5,al:"c",c:sel===id?"#12202f":"#e9f0f7",bg:sel===id?"#ffd24d":"rgba(8,16,28,.7)"}); });
    Object.keys(ANC).forEach(id=>{ const q=P(ANC[id]); hits.push({id,x:q[0],y:q[1]}); });
    if(sel){ const q=P(ANC[sel]); x.strokeStyle="#ffd24d"; x.lineWidth=2*d; x.beginPath(); x.arc(q[0],q[1],13*d,0,7); x.stroke(); tag(x,q[0],q[1]-22*d,EL.find(e=>e[0]===sel)[1],{dp:d,fs:11,al:"c",c:"#12202f",bg:"#ffd24d",w:700}); }
    g5leg(x,[[DAY?"#ffd24d":"#ffcc33",DAY?"Día":md==="night"?"Noche":"Baja visibilidad · RVR ≈ 200 m"]],d);
    return false; }
  const say=()=>{ if(qm) return; const ds=Object.keys(DS).filter(k=>DS[k]).map(k=>DIST[k].f+": <b>"+f0(DIST[k].b-DIST[k].a)+" m</b>");
    u.out.innerHTML=sel?INF[sel]():(ds.length?ds.join(" · ")+".":`TORA ${f0(RL)} m · TODA ${f0(RL+CWY)} m · ASDA ${f0(RL+SWY)} m · LDA ${f0(RL-DT)} m. Pulsa un elemento (o elígelo en la lista) para ver sus medidas, colores y reglas.`); };
  function pick(id){ sel=sel===id&&!qm?"":id; u.q("[data-sel]").value=sel; say(); S.kick(); }
  const setMd=m=>{ md=m; press(u,"data-md",m); say(); S.kick(); };
  const setCv=v=>{ cv=v; press(u,"data-cv",v); S.go(CV[v].y,CV[v].p); };
  u.qa("[data-md]").forEach(b=>b.addEventListener("click",()=>setMd(b.dataset.md)));
  u.qa("[data-cv]").forEach(b=>b.addEventListener("click",()=>setCv(b.dataset.cv)));
  u.qa("[data-ds]").forEach(b=>b.addEventListener("click",()=>{ const k=b.dataset.ds; DS[k]=!DS[k]; b.setAttribute("aria-pressed",DS[k]?"true":"false"); say(); S.kick(); }));
  u.q("[data-sel]").addEventListener("change",e=>pick(e.target.value));
  u.q("[data-sb]").addEventListener("click",e=>{ sb=!sb; e.currentTarget.setAttribute("aria-pressed",sb); e.currentTarget.textContent=sb?"Barra de parada encendida":"Barra apagada (autorizado)"; say(); S.kick(); });
  const sgs=v=>{ gs=v; u.q('[data-k="gs"]').value=v; u.q('[data-o="gs"]').textContent=f1(v)+"° · "+papiTxt().split(":")[0]; };
  u.q('[data-k="gs"]').addEventListener("input",e=>{ sgs(+e.target.value); if(sel!=="papi") sel="papi"; u.q("[data-sel]").value=sel; say(); S.kick(); });
  const Q=quiz(u,QZ,c=>{ const s=c.s; if(s.mode) setMd(s.mode); DS={}; u.qa("[data-ds]").forEach(b=>b.setAttribute("aria-pressed","false")); if(s.dist){ DS[s.dist]=true; u.q(`[data-ds="${s.dist}"]`).setAttribute("aria-pressed","true"); } if(s.gs) sgs(s.gs); sel=s.sel||""; u.q("[data-sel]").value=sel; if(s.sel==="hpa"||s.sel==="stop"||s.sel==="twcl"||s.sel==="twedge") setCv("hold"); else if(s.sel==="papi") setCv("app"); else setCv("gen"); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  sgs(3); say();
}};
})();

/* =====================================================================
   32 · ESPERAS EN 3D (010 · PANS-OPS): circuito estándar, sectores de entrada (directa 180°, paralela 110°, desplazada 70°) con ±5°,
   tiempo de alejamiento (1 min hasta FL140, 1,5 min por encima), velocidades máximas y corrección de viento (deriva × 3 en el alejamiento).
   Escena en NM, en planta (norte arriba) con opción 3D y niveles de la pila a ±1 000 ft. Viraje a 3°/s o 25° de alabeo (el menor de los dos).
   ===================================================================== */
V.hold3d=(()=>{
const dir=h=>[Math.sin(h*R),0,-Math.cos(h*R)], n360=a=>((a%360)+360)%360, sgn=a=>((a+540)%360)-180, LY=.9;
const SEC={dir:{n:"Directa",c:"#6ee7a0"},par:{n:"Paralela",c:"#55d0ff"},off:{n:"Desplazada (lágrima)",c:"#ff9f43"}};
const QZ=[
 {q:"Sentido de los virajes en una espera <b>estándar</b>:",o:["A la derecha","A la izquierda","Lo decide el piloto"],a:0,e:"Estándar: <b>a la derecha</b>. Si la carta no dice nada, virajes a la derecha.",s:{c:90,h:90,lr:1,fl:100}},
 {q:"Tiempo de alejamiento a <b>FL140 o por debajo</b>:",o:["1 minuto","1,5 minutos","2 minutos"],a:0,e:"<b>1 min</b> hasta FL140 inclusive; <b>1,5 min</b> por encima de FL140.",s:{c:90,h:90,lr:1,fl:140}},
 {q:"Espera derecha, acercamiento <b>090°</b>. Llegas al fijo con rumbo <b>210°</b>. Entrada:",o:["Desplazada (lágrima)","Paralela","Directa"],a:0,e:"Para virajes a la derecha: directa de C−70 a C+110 (020°–200°), desplazada de C+110 a C+180 (200°–270°), paralela de C+180 a C+290 (270°–020°). 210° → <b>desplazada</b>.",s:{c:90,h:210,lr:1,fl:100}},
 {q:"Espera derecha, acercamiento <b>090°</b>. Llegas con rumbo <b>300°</b>. Entrada:",o:["Paralela","Desplazada (lágrima)","Directa"],a:0,e:"300° está entre C+180 (270°) y C+290 (020°): <b>paralela</b>. Vienes desde el lado de la espera.",s:{c:90,h:300,lr:1,fl:100}},
 {q:"Espera derecha, acercamiento <b>090°</b>. Llegas con rumbo <b>045°</b>. Entrada:",o:["Directa","Paralela","Desplazada (lágrima)"],a:0,e:"045° está entre C−70 (020°) y C+110 (200°): <b>directa</b>.",s:{c:90,h:45,lr:1,fl:100}},
 {q:"En la entrada <b>desplazada</b>, el rumbo de alejamiento forma con el recíproco del acercamiento…",o:["30° hacia el lado de la espera","45° hacia el lado contrario","20° hacia el lado de la espera"],a:0,e:"Se aleja <b>30°</b> desviado hacia el lado de la espera durante 1 min (1,5 min por encima de FL140) y luego vira para interceptar el acercamiento.",s:{c:90,h:230,lr:1,fl:100}},
 {q:"Con viento cruzado, en el tramo de <b>alejamiento</b> la corrección de deriva es…",o:["El triple de la del acercamiento, al lado contrario","La misma que en el acercamiento","El doble, al mismo lado"],a:0,e:"Regla práctica: <b>deriva × 3</b> en el alejamiento (en sentido contrario al acercamiento), para compensar también los virajes.",s:{c:90,h:90,lr:1,fl:100,wd:180,ws:30}},
 {q:"Velocidad indicada máxima en espera <b>hasta 14 000 ft</b> (categorías C y D):",o:["230 kt","240 kt","265 kt"],a:0,e:"Hasta 14 000 ft: <b>230 kt</b> (170 kt cat. A y B) · hasta 20 000 ft: 240 · hasta 34 000 ft: 265 · por encima: M0,83.",s:{c:90,h:90,lr:1,fl:100}},
 {q:"Tamaño de los sectores de entrada:",o:["Directa 180°, paralela 110° y desplazada 70°","Los tres de 120°","Directa 110°, paralela 180° y desplazada 70°"],a:0,e:"<b>180° / 110° / 70°</b>, con una tolerancia de <b>±5°</b> en los límites.",s:{c:90,h:200,lr:1,fl:100}},
 {q:"Tu rumbo cae a <b>3°</b> del límite entre dos sectores. Puedes…",o:["Elegir cualquiera de las dos entradas","Usar solo la entrada directa","Hacer obligatoriamente la paralela"],a:0,e:"Hay <b>±5°</b> de flexibilidad en los límites: cualquiera de las dos entradas es válida.",s:{c:90,h:23,lr:1,fl:100}}];
return {t:"3D · Esperas (holding): sectores de entrada, tiempos, velocidades y viento",
cap:"Planta con el norte arriba (arrastra para verla en 3D). Circuito sin viento sobre el terreno; con viento se muestran los rumbos a volar. Radio de viraje a 3°/s o 25° de alabeo, el menor. Valores PANS-OPS (Doc 8168).",
init(el){
  const ctl=row("Espera",bt("data-lr","1","Virajes a la derecha",1)+bt("data-lr","-1","A la izquierda")+bt("data-v","3d","Vista 3D")+bt("data-m","fly","Volar la entrada")+bt("data-m","quiz","Ponme a prueba"))
   +row("",sl("c","Rumbo de acercamiento al fijo",0,355,90,5)+sl("h","Rumbo con el que llegas al fijo",0,359,210,1))
   +row("",sl("fl","Nivel (FL)",40,400,100,10)+sl("ias","IAS (kt)",140,280,210,5))
   +row("Viento",sl("wd","Dirección (de)",0,350,180,10)+sl("ws","Intensidad (kt)",0,60,0,5))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Espera en 3D: fijo, circuito, sectores de entrada y trayectoria de entrada del avión",ctl,this.cap);
  let c=90, h=210, lr=1, fl=100, ias=210, wd=180, ws=0, qm=false, v3=false, fly=0, path=[], cum=[];
  const S=orbit(u.c,{yaw:0,pit:89,ar:w=>w<620?1:.6,hmin:320,hmax:500,pmin:10,pmax:89,draw});
  const tas=()=>ias*(1+.02*fl/10), vmax=()=>fl<=140?230:fl<=200?240:fl<=340?265:null, tout=()=>fl<=140?1:1.5;
  const rad=()=>{ const v=tas(), ms=v*.5144, r2=ms*ms/(9.81*Math.tan(25*R))/1852; return Math.max(v/188.5,r2); };
  const sector=()=>{ const a=n360((h-c)*lr); return a<=110||a>=290?"dir":a<180?"off":"par"; };
  const near=()=>{ const a=n360((h-c)*lr); return [290,110,180].map(b=>Math.abs(sgn(a-b))).some(e=>e<=5); };
  // trayectoria: tramos rectos y virajes (rumbos en grados; t = +1 derecha, −1 izquierda)
  function build(){ const r=rad(), L=tas()/60*tout(), pts=[], s=lr; let p=vmul(dir(h),-7), hd=h; pts.push(p.slice());
    const go=len=>{ const n=Math.max(2,Math.ceil(len/.3)); const v=dir(hd); for(let i=1;i<=n;i++) pts.push(vadd(p,vmul(v,len*i/n))); p=vadd(p,vmul(v,len)); };
    const turn=(t,deg)=>{ const cc=vadd(p,vmul(dir(hd+90*t),r)), n=Math.max(2,Math.ceil(deg/8)); for(let i=1;i<=n;i++){ const hk=hd+t*deg*i/n; pts.push(vsub(cc,vmul(dir(hk+90*t),r))); } hd=hd+t*deg; p=pts[pts.length-1].slice(); };
    const toFix=()=>{ const v=vsub([0,0,0],p), dd=Math.hypot(v[0],v[2]); hd=Math.atan2(v[0],-v[2])/R; go(dd); };
    go(7); const sc=sector(), out=c+180;
    if(sc==="dir"){ turn(s,n360((out-hd)*s)); go(L); turn(s,180); toFix(); }
    else if(sc==="par"){ turn(-s,n360((hd-out)*s)); go(L); turn(-s,225); toFix(); }
    else { const o2=out-30*s; const dl=sgn(o2-hd); turn(dl>=0?1:-1,Math.abs(dl)); go(L); turn(s,n360((c-hd)*s)); toFix(); }
    hd=c; turn(s,180); go(L); turn(s,180); toFix();
    path=pts; cum=[0]; for(let i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2])); }
  const race=(y)=>{ const r=rad(), L=tas()/60*tout(), u0=dir(c), rr=dir(c+90*lr), o=[]; const ci=vmul(rr,r), co=vadd(ci,vmul(u0,-L));
    for(let i=0;i<=18;i++){ const a=c+lr*180*i/18; o.push(vadd(ci,vmul(dir(a+90*lr),-r))); }   // viraje en el fijo
    for(let i=0;i<=18;i++){ const a=c+180+lr*180*i/18; o.push(vadd(co,vmul(dir(a+90*lr),-r))); }
    o.push([0,0,0]); return o.map(p=>[p[0],y,p[2]]); };
  function draw(S,dt){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620;
    const k=Math.min(W,H)/(nar?20:21); S.cam(k,W*.5,H*.5,[0,0,0],400); const P=S.P;
    g5bg(x,W,H,"#0b1828","#16283d");
    // rosa de rumbos
    for(let a=0;a<360;a+=10){ const q1=P(vmul(dir(a),8.2)), q2=P(vmul(dir(a),a%30?8.5:8.9)); x.strokeStyle="rgba(207,216,227,.35)"; x.lineWidth=d; x.beginPath(); x.moveTo(q1[0],q1[1]); x.lineTo(q2[0],q2[1]); x.stroke(); if(a%90===0){ const q=P(vmul(dir(a),9.6)); tag(x,q[0],q[1],["N","E","S","W"][a/90],{dp:d,fs:10,al:"c",c:"#cfd8e3"}); } }
    // sectores de entrada (zona desde la que llega el avión)
    const wedge=(a0,a1,col,al)=>{ const pts=[[0,0,0]]; for(let a=a0;a<=a1+.1;a+=5) pts.push(vmul(dir(a),7.6)); g5pg(x,P,pts,col,al); };
    const cur=sector(), s=lr, W0=(b0,b1,id)=>wedge(c+b0*s<c+b1*s?c+b0*s:c+b1*s,c+b0*s<c+b1*s?c+b1*s:c+b0*s,SEC[id].c,id===cur?.32:.12);
    W0(110,290,"dir"); W0(0,110,"par"); W0(290,360,"off");
    g5ln(x,P,[vmul(dir(c),-8),vmul(dir(c),8)],"rgba(233,240,247,.55)",1,d,[5,4]); g5ln(x,P,[vmul(dir(c+110*s),8),vmul(dir(c+290*s),8)],"rgba(233,240,247,.55)",1,d,[5,4]);
    [["dir",c+200*s],["par",c+55*s],["off",c+325*s]].forEach(([id,a])=>{ const q=P(vmul(dir(a),nar?5.6:6.2)); tag(x,q[0],q[1],SEC[id].n+(id==="dir"?" 180°":id==="par"?" 110°":" 70°"),{dp:d,fs:nar?9.5:10.5,al:"c",c:id===cur?"#12202f":SEC[id].c,bg:id===cur?SEC[id].c:"rgba(8,16,28,.75)",w:700}); });
    // pila de esperas
    for(const dy of [-1,1]) g5ln(x,P,race(dy*LY),"rgba(207,216,227,.22)",1,d,[3,4]);
    g5ln(x,P,race(0),"#ffd24d",2.6,d);
    for(const dy of [-1,1]){ const q=P(vadd(race(dy*LY)[9],[0,0,0])); if(v3) tag(x,q[0],q[1],"FL"+String(fl+dy*10).padStart(3,"0"),{dp:d,fs:9,al:"c",c:"#cfd8e3",a:.8}); }
    if(v3) g5ln(x,P,[[0,-2*LY,0],[0,2*LY,0]],"rgba(233,240,247,.5)",1,d);
    // fijo
    { const q=P([0,0,0]); x.fillStyle="#ffd24d"; x.beginPath(); x.moveTo(q[0],q[1]-7*d); x.lineTo(q[0]+6*d,q[1]+5*d); x.lineTo(q[0]-6*d,q[1]+5*d); x.closePath(); x.fill(); tag(x,q[0]-9*d,q[1]-14*d,"Fijo",{dp:d,fs:10,al:"r",c:"#ffe7a0"}); }
    // tramos: rumbos a volar con viento
    if(!(nar&&v3)){ const L=tas()/60*tout(), mi=vmul(dir(c),-L*.5), mo=vadd(vmul(dir(c+90*lr),2*rad()),vmul(dir(c),-L*.5)), q1=P(mi), q2=P(mo), xw=ws*Math.sin((wd-c)*R), dr=Math.asin(cl(xw/tas(),-1,1))/R;
      tag(x,q1[0],q1[1]+12*d,"Acerc. "+d3(c)+"° · rumbo "+d3(c+dr)+"°",{dp:d,fs:9.5,al:"c",c:"#ffe7a0"}); tag(x,q2[0],q2[1]-12*d,"Alej. "+(tout()===1?"1 min":"1,5 min")+" · rumbo "+d3(c+180-3*dr)+"°",{dp:d,fs:9.5,al:"c",c:"#ffe7a0"}); }
    // viento
    if(ws>0){ const b=vmul(dir(wd),7.2), e=vmul(dir(wd),5.6), qb=P(b), qe=P(e), an=Math.atan2(qe[1]-qb[1],qe[0]-qb[0]); x.strokeStyle="#9fe0ff"; x.lineWidth=2.4*d; x.beginPath(); x.moveTo(qb[0],qb[1]); x.lineTo(qe[0],qe[1]); x.stroke(); x.fillStyle="#9fe0ff"; x.beginPath(); x.moveTo(qe[0],qe[1]); x.lineTo(qe[0]-9*d*Math.cos(an-.45),qe[1]-9*d*Math.sin(an-.45)); x.lineTo(qe[0]-9*d*Math.cos(an+.45),qe[1]-9*d*Math.sin(an+.45)); x.fill(); tag(x,qb[0],qb[1]-11*d,"Viento "+d3(wd)+"/"+ws+" kt",{dp:d,fs:9.5,al:"c",c:"#9fe0ff"}); }
    // trayectoria de entrada y avión
    if(!path.length) build();
    const total=cum[cum.length-1]; let pos, hdg;
    if(fly>0){ fly=Math.min(total,fly+dt*total/16); }
    const sAt=fly>0?fly:0; { let i=1; while(i<cum.length-1&&cum[i]<sAt) i++; const a=path[i-1], b=path[i], t=cl((sAt-cum[i-1])/((cum[i]-cum[i-1])||1),0,1); pos=[a[0]+(b[0]-a[0])*t,0,a[2]+(b[2]-a[2])*t]; hdg=Math.atan2(b[0]-a[0],-(b[2]-a[2])); }
    g5ln(x,P,path,SEC[cur].c,1.8,d,fly>0?null:[6,5],fly>0?.45:.9);
    if(fly>0){ let n=1; while(n<cum.length&&cum[n]<=fly) n++; g5ln(x,P,path.slice(0,n).concat([pos]),SEC[cur].c,2.6,d); }
    { const q=P(pos), a=hdg; const pt=(fw,sd)=>P([pos[0]+Math.sin(a)*fw+Math.cos(a)*sd,0,pos[2]-Math.cos(a)*fw+Math.sin(a)*sd]); const n1=pt(.42,0), l1=pt(-.25,-.3), r1=pt(-.25,.3), t1=pt(-.12,0); x.fillStyle="#ffffff"; x.strokeStyle="#12202f"; x.lineWidth=1.2*d; x.beginPath(); x.moveTo(n1[0],n1[1]); x.lineTo(r1[0],r1[1]); x.lineTo(t1[0],t1[1]); x.lineTo(l1[0],l1[1]); x.closePath(); x.fill(); x.stroke(); if(fly===0) tag(x,q[0],q[1]+14*d,"Rumbo "+d3(h)+"°",{dp:d,fs:10,al:"c",c:"#fff"}); }
    if(fly>=total) { fly=0; S.anim=false; u.q('[data-m="fly"]').setAttribute("aria-pressed","false"); }
    return fly>0; }
  const say=()=>{ if(qm) return; const sc=sector(), vm=vmax(), xw=ws*Math.sin((wd-c)*R), hw=ws*Math.cos((wd-(c+180))*R), dr=Math.asin(cl(xw/tas(),-1,1))/R;
    u.out.innerHTML=`Llegas con rumbo <b>${d3(h)}°</b> a una espera ${lr>0?"<b>derecha</b> (estándar)":"<b>izquierda</b>"} de acercamiento ${d3(c)}°: entrada <b><span style="color:${SEC[sc].c}">${SEC[sc].n}</span></b>${near()?" · estás a ±5° de un límite: <b>vale cualquiera de las dos</b>":""}. `
     +`FL${String(fl).padStart(3,"0")}: alejamiento <b>${tout()===1?"1 min":"1,5 min"}</b>, IAS máxima <b>${vm?vm+" kt":"M0,83"}</b>${vm&&fl<=140?" (170 kt cat. A/B)":""}${vm&&ias>vm?` <b class="bad">· vas a ${ias} kt: por encima del máximo</b>`:""}. `
     +(ws?`Viento ${d3(wd)}/${ws} kt: deriva en el acercamiento ${f1(Math.abs(dr))}° → rumbo ${d3(c+dr)}°; en el alejamiento <b>× 3</b> al otro lado → <b>${d3(c+180-3*dr)}°</b>. Tiempo de alejamiento ≈ ${tout()===1?60:90} s ${hw>2?"+ ":hw<-2?"− ":"± "}${Math.abs(Math.round(hw))} s (≈ 1 s por kt de cara/cola).`:"Sin viento.");
  };
  const SL={c:v=>d3(v)+"°",h:v=>d3(v)+"°",fl:v=>"FL"+String(v).padStart(3,"0"),ias:v=>v+" kt",wd:v=>d3(v)+"°",ws:v=>v+" kt"};
  const sv=(key,v)=>{ u.q(`[data-k="${key}"]`).value=v; u.q(`[data-o="${key}"]`).textContent=SL[key](+v); };
  const upd=()=>{ path=[]; fly=0; S.anim=false; u.q('[data-m="fly"]').setAttribute("aria-pressed","false"); say(); S.kick(); };
  Object.keys(SL).forEach(key=>u.q(`[data-k="${key}"]`).addEventListener("input",e=>{ const v=+e.target.value; ({c:()=>c=v,h:()=>h=v,fl:()=>fl=v,ias:()=>ias=v,wd:()=>wd=v,ws:()=>ws=v})[key](); sv(key,v); upd(); }));
  u.qa("[data-lr]").forEach(b=>b.addEventListener("click",()=>{ lr=+b.dataset.lr; press(u,"data-lr",lr); upd(); }));
  u.q('[data-v="3d"]').addEventListener("click",e=>{ v3=!v3; e.currentTarget.setAttribute("aria-pressed",v3); S.go(v3?-25:0,v3?32:89); });
  u.q('[data-m="fly"]').addEventListener("click",e=>{ if(!path.length) build(); fly=fly>0?0:.001; S.anim=fly>0; e.currentTarget.setAttribute("aria-pressed",fly>0); S.kick(); });
  const Q=quiz(u,QZ,q=>{ const s=q.s; c=s.c; h=s.h; lr=s.lr; fl=s.fl; if(s.wd!=null){ wd=s.wd; ws=s.ws; } else ws=0; press(u,"data-lr",lr); ["c","h","fl","wd","ws"].forEach(key=>sv(key,{c,h,fl,wd,ws}[key])); path=[]; fly=0; S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["c","h","fl","ias","wd","ws"].forEach(key=>sv(key,{c,h,fl,ias,wd,ws}[key])); say();
}};
})();

/* =====================================================================
   33 · ONDAS DE MONTAÑA Y FÖHN EN 3D (050.02.05): cordillera extruida, líneas de corriente con ondas a sotavento, rotor,
   lenticulares, nube de estancamiento (muro de Föhn) y temperaturas a cada lado.
   Modelo didáctico: longitud de onda ≈ 2πU/N (N = 0,011 s⁻¹); gradientes 1 °C/100 m (seco) y 0,6 °C/100 m (saturado); base de nube = 125 m × (T − Td).
   Escena en km; altura exagerada ×4.
   ===================================================================== */
V.mtw3d=(()=>{
const VS=4, BASE=.3, HR=2.5, Y=h=>h*VS, ht=(x,z)=>BASE+HR*Math.exp(-(x/9)*(x/9))*(1+.08*Math.sin((z||0)/6)), CREST=BASE+HR;
const QZ=[
 {q:"Condiciones para que se formen <b>ondas de montaña</b>:",o:["Viento casi perpendicular a la cordillera, fuerte (≥ 20 kt en la cima) y creciente con la altura, y una capa estable cerca de la cima","Aire inestable y viento flojo","Viento paralelo a la cordillera y aire húmedo"],a:0,e:"Viento a menos de 30° de la perpendicular, de unos <b>20 kt o más</b> en la cima y que <b>aumenta con la altura</b>, y una <b>capa estable</b> cerca de la cima.",s:{u:35,an:0,st:1,inc:1}},
 {q:"¿Dónde está la turbulencia <b>más fuerte</b> asociada a las ondas?",o:["En el rotor, bajo las crestas a sotavento","Dentro de las nubes lenticulares","Sobre la cima, a barlovento"],a:0,e:"El <b>rotor</b>, bajo la primera cresta a sotavento y a la altura de la cima o por debajo: turbulencia <b>severa</b>.",s:{u:45,an:0,st:1,inc:1}},
 {q:"Las <b>nubes lenticulares</b> (altocumulus lenticularis)…",o:["Marcan las crestas de la onda; dentro el aire suele ir liso","Indican turbulencia severa en su interior","Solo aparecen a barlovento"],a:0,e:"Son nubes estacionarias en las <b>crestas</b> de la onda. Señal de onda activa: el peligro está debajo (rotor) y en las descendencias.",s:{u:40,an:0,st:1,inc:1,hu:1}},
 {q:"Volando en la zona de <b>descendencia</b> a sotavento con viento fuerte, el altímetro…",o:["Puede indicar más altura de la real","Indica menos altura de la real","Es exacto"],a:0,e:"La aceleración del aire baja la presión: el altímetro puede <b>sobreindicar</b> (hasta ≈ 1 000 ft). Con la descendencia, el margen sobre el terreno se reduce mucho.",s:{u:45,an:0,st:1,inc:1}},
 {q:"¿Por qué el viento <b>Föhn</b> es cálido y seco a sotavento?",o:["Sube enfriándose al gradiente saturado (tras condensar y precipitar) y baja calentándose al gradiente seco","Porque viene de zonas tropicales","Por la fricción con la montaña"],a:0,e:"A barlovento se enfría a ≈ 0,6 °C/100 m una vez saturado y pierde agua; a sotavento baja seco a <b>1 °C/100 m</b>: llega más cálido y seco.",s:{u:30,an:0,st:1,inc:1,t:15,td:11}},
 {q:"Aire a 15 °C con punto de rocío 11 °C sube una cordillera de 2 500 m sobre los valles (gradientes 1 y 0,6 °C/100 m). Temperatura en el valle de sotavento:",o:["≈ 23 °C","≈ 15 °C","≈ 10 °C"],a:0,e:"Base de nube 125 × 4 = 500 m (10 °C). Saturado 2 000 m: −12 → <b>−2 °C</b> en la cima. Baja 2 500 m en seco: +25 → <b>≈ 23 °C</b>.",s:{u:30,an:0,st:1,inc:1,t:15,td:11}},
 {q:"Si el viento sopla <b>paralelo</b> a la cordillera…",o:["No se forman ondas de montaña","Las ondas son más fuertes","Solo hay rotor"],a:0,e:"Hace falta un viento casi <b>perpendicular</b> (a menos de 30°) para que el aire tenga que remontar la cordillera.",s:{u:35,an:80,st:1,inc:1}},
 {q:"Para cruzar una cordillera con onda, lo recomendable es…",o:["Cruzarla a 45° y con altura de sobra sobre la cima","Cruzarla en perpendicular y pegado a la cima","Volar a sotavento a baja altura"],a:0,e:"A <b>45°</b> puedes alejarte en poco viraje si encuentras descendencia; y con margen de altura amplio sobre la cima.",s:{u:40,an:0,st:1,inc:1}},
 {q:"Con aire <b>inestable</b> en vez de estable…",o:["Domina la convección y no se organizan ondas regulares","Las ondas son más regulares","Aparecen más lenticulares"],a:0,e:"La onda necesita <b>estabilidad</b>: el aire desplazado tiende a volver y oscila. Con inestabilidad sube libremente (cúmulos).",s:{u:35,an:0,st:0,inc:1}}];
return {t:"3D · Ondas de montaña, rotor, lenticulares y Föhn",
cap:"Corte de una cordillera de 2 500 m con la altura exagerada ×4. Modelo didáctico: ondas por encima de unos 15 kt efectivos con aire estable; gradientes de examen 1 °C/100 m (seco) y 0,6 °C/100 m (saturado).",
init(el){
  const ctl=row("Aire",bt("data-st","1","Capa estable en la cima",1)+bt("data-inc","1","Viento aumenta con la altura",1)+bt("data-hu","1","Humedad en altura",1)+bt("data-m","quiz","Ponme a prueba"))
   +row("Viento",sl("u","Viento en la cima (kt)",0,60,35,1)+sl("an","Ángulo con la perpendicular (°)",0,80,0,5))
   +row("Föhn",sl("t","Temperatura a barlovento (°C)",0,30,15,1)+sl("td","Punto de rocío (°C)",-10,30,11,1))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Cordillera en 3D con el viento remontándola: ondas a sotavento, rotor, nubes lenticulares y efecto Föhn",ctl,this.cap);
  let U=35, an=0, st=1, inc=1, hu=1, T=15, Td=11, qm=false;
  const S=orbit(u.c,{yaw:-18,pit:14,ar:w=>w<620?1:.56,hmin:320,hmax:500,pmin:-5,pmax:70,draw}); S.anim=true;
  const Up=()=>U*Math.cos(an*R), Af=()=>{ if(!st) return 0; let a=cl((Up()-12)/23,0,1); if(an>30) a*=.3; return a; }, lam=()=>cl(2*Math.PI*Up()*.5144/.011/1000,4,22);
  const amp=h0=>{ const b=inc?Math.exp(-Math.pow((h0-5)/3.6,2)):Math.exp(-Math.pow((h0-3.4)/1.8,2)); return 1.15*Af()*b; };
  const sy=(x,h0)=>{ const tp=(ht(x,0)-BASE)*Math.exp(-(h0-BASE)/3), L=lam(), w=x>0?-amp(h0)*Math.sin(2*Math.PI*x/L)*Math.exp(-x/(4*L)):0; return Math.max(ht(x,0)+.12,h0+tp+w); };
  const foehn=()=>{ const sp=Math.max(0,T-Td), hb=.125*sp, sat=hb<HR, tc=sat?T-10*hb-6*(HR-hb):T-10*HR; return {hb,sat,tc,tl:tc+10*HR}; };
  const LV=[.8,1.6,2.6,3.6,4.8,6,7.4,9];
  function draw(S,dt,ts){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620, L=lam(), A=Af(), F=foehn();
    const k=Math.min(W/(nar?105:128),H/(nar?62:56)); S.cam(k,W*.5,H*.6,[18,Y(4),0],600); const P=S.P;
    g5bg(x,W,H,"#3d6f9e","#a9cbe6");
    // terreno: cuadrículas ordenadas de lejos a cerca
    const Q=[]; for(let i=-40;i<80;i+=2.5) for(let j=-20;j<20;j+=5){ const p=[[i,Y(ht(i,j)),j],[i+2.5,Y(ht(i+2.5,j)),j],[i+2.5,Y(ht(i+2.5,j+5)),j+5],[i,Y(ht(i,j+5)),j+5]]; const n=vnorm(vcross(vsub(p[2],p[0]),vsub(p[1],p[3]))), sh=.45+.55*Math.abs(vdot(n,vnorm([-.5,.8,.3]))), hh=ht(i+1.25,j+2.5); Q.push({p,z:P([i+1.25,Y(hh),j+2.5])[2],c:hh>2.2?[200,205,210]:hh>1.2?[110,120,95]:[85,120,70],sh}); }
    Q.sort((a,b)=>a.z-b.z).forEach(q=>g5pg(x,P,q.p,`rgb(${q.c.map(v=>v*q.sh|0)})`,1));
    // nube de estancamiento (muro de Föhn) y lluvia a barlovento
    if(F.sat){ const cb=BASE+F.hb; for(let zz=-16;zz<=16;zz+=4){ const pts=[]; for(let xx=-16;xx<=2;xx+=1){ const g=ht(xx,zz); if(g>cb-.05) pts.push([xx,Y(Math.max(g,cb)),zz]); } for(let xx=2;xx>=-16;xx-=1) pts.push([xx,Y(CREST+.35-Math.max(0,xx)*.12),zz]); if(pts.length>4) g5pg(x,P,pts,"#eef3f7",.5); }
      for(let xx=-14;xx<=-3;xx+=1.6) g5ln(x,P,[[xx,Y(BASE+F.hb),-2],[xx-.6,Y(ht(xx-.6,-2)),-2]],"rgba(200,220,240,.6)",1,d,[2,3]); }
    // líneas de corriente (plano z = 0) y partículas
    LV.forEach((h0,i)=>{ const pts=[]; for(let xx=-40;xx<=80;xx+=1) pts.push([xx,Y(sy(xx,h0)),0]); g5ln(x,P,pts,"rgba(255,255,255,.75)",1.3,d);
      const sp=Up()*.12+1; for(let j=0;j<6;j++){ const xx=-40+(((ts*sp+j*20+i*7)%120)+120)%120; g5dot(x,P([xx,Y(sy(xx,h0)),0]),2*d,"#1f4f80",0,.9); } });
    for(const h0 of [2.6,4.8]){ const pts=[]; for(let xx=-40;xx<=80;xx+=2) pts.push([xx,Y(sy(xx,h0)),-18]); g5ln(x,P,pts,"rgba(255,255,255,.35)",1,d); }
    // lenticulares
    if(hu&&A>.3) for(let n=0;n<3;n++){ const xc=.75*L+n*L; if(xc>75) break; for(const hc of [4.8,6.2]){ if(amp(hc)<.15) continue; const yc=sy(xc,hc)+.15; for(const zz of [-10,0,10]){ const q=P([xc,Y(yc),zz]); x.fillStyle="rgba(250,252,255,.9)"; x.beginPath(); x.ellipse(q[0],q[1],L*.13*k,.4*k,0,0,7); x.fill(); } } }
    // rotor
    if(A>.5){ const xr=.75*L, yr=ht(xr,0)+.7, q=P([xr,Y(yr),0]), rr=Math.min(1.3,L*.12)*VS*k*.25*4; x.strokeStyle="#ff6b6b"; x.lineWidth=2.4*d; const a0=-ts*2.5; x.beginPath(); x.arc(q[0],q[1],rr,a0,a0+4.6); x.stroke(); const ae=a0+4.6; x.fillStyle="#ff6b6b"; x.beginPath(); x.moveTo(q[0]+rr*Math.cos(ae),q[1]+rr*Math.sin(ae)); x.lineTo(q[0]+(rr-7*d)*Math.cos(ae-.35),q[1]+(rr-7*d)*Math.sin(ae-.35)); x.lineTo(q[0]+(rr+7*d)*Math.cos(ae-.35),q[1]+(rr+7*d)*Math.sin(ae-.35)); x.fill();
      if(hu){ const qc=P([xr,Y(yr+.75),0]); x.fillStyle="rgba(240,244,248,.85)"; x.beginPath(); x.ellipse(qc[0],qc[1],rr*1.1,rr*.35,0,0,7); x.fill(); }
      tag(x,q[0],q[1]+rr+12*d,"Rotor: turbulencia severa",{dp:d,fs:10.5,al:"c",c:"#ffb3ad",w:700}); }
    // descendencia y avisos
    if(A>.25){ let mx=0; for(let xx=0;xx<L;xx+=.2){ const s1=(sy(xx+.1,4)-sy(xx-.1,4))/.2; if(-s1>mx) mx=-s1; } const fpm=Math.round(mx*Up()*101.3/100)*100, q=P([L*.28,Y(sy(L*.28,6))+2,0]);
      tag(x,q[0],q[1],"Descendencia ≈ "+f0(fpm)+" ft/min",{dp:d,fs:10.5,al:"c",c:"#ffe7a0",w:700}); if(!nar){ const q2=P([L*.28,Y(sy(L*.28,6))+5.5,0]); tag(x,q2[0],q2[1],"altímetro: puede sobreindicar ≈ 1 000 ft",{dp:d,fs:9.5,al:"c",c:"#ffe7a0"}); } }
    // temperaturas (Föhn)
    const tt=(xx,txt,c,dy)=>{ const q=P([xx,Y(ht(xx,0))+(dy||0),0]); tag(x,q[0],q[1],txt,{dp:d,fs:10,al:"c",c:c||"#12202f",bg:"rgba(255,255,255,.85)",w:700}); };
    tt(-34,f0(T)+" °C",null,2); tt(0,f1(F.tc)+" °C",null,3); tt(34,f1(F.tl)+" °C"+(F.tl-T>=1?" · Föhn":""),F.tl-T>=1?"#b3261e":null,2);
    if(F.sat){ const xb=-9*Math.sqrt(Math.max(.01,-Math.log(Math.min(.999,F.hb/HR)))), q=P([xb,Y(BASE+F.hb),0]); tag(x,q[0]-6*d,q[1],"base "+f0(F.hb*1000)+" m",{dp:d,fs:9.5,al:"r",c:"#12202f",bg:"rgba(255,255,255,.8)"}); }
    // flecha de viento
    { const b=[-38,Y(7.8),0], e=[-30,Y(7.8),0], qb=P(b), qe=P(e); x.strokeStyle="#12202f"; x.lineWidth=2.6*d; x.beginPath(); x.moveTo(qb[0],qb[1]); x.lineTo(qe[0],qe[1]); x.stroke(); x.fillStyle="#12202f"; x.beginPath(); x.moveTo(qe[0]+6*d,qe[1]); x.lineTo(qe[0]-4*d,qe[1]-6*d); x.lineTo(qe[0]-4*d,qe[1]+6*d); x.fill(); tag(x,qb[0],qb[1]-14*d,U+" kt"+(an?" · "+an+"° fuera de la perpendicular":""),{dp:d,fs:10,c:"#12202f",bg:"rgba(255,255,255,.8)"}); }
    g5leg(x,[["#ffffff","Barlovento ← · → sotavento"]],d);
    return true; }
  const say=()=>{ if(qm) return; const A=Af(), F=foehn(), w=[]; if(!st) w.push("aire <b>inestable</b>"); if(an>30) w.push("viento a más de 30° de la perpendicular"); if(Up()<15) w.push("viento efectivo flojo ("+f0(Up())+" kt)");
    u.out.innerHTML=(A>.25?`<b>Onda activa</b> (λ ≈ ${f0(lam())} km)${A>.5?": rotor bajo la primera cresta y descendencias fuertes a sotavento":""}. `:`<b>Sin onda organizada</b>${w.length?": "+w.join(", "):""}. `)
     +(F.sat?`Föhn: base de nube a ${f0(F.hb*1000)} m sobre el valle; en la cima ${f1(F.tc)} °C; a sotavento <b>${f1(F.tl)} °C</b> (${F.tl-T>=0?"+":""}${f1(F.tl-T)} °C respecto a barlovento): sube saturado (0,6 °C/100 m) y baja seco (1 °C/100 m).`:`El aire no llega a saturarse: sube y baja en seco y llega a sotavento a la misma temperatura (${f0(T)} °C), sin Föhn.`); };
  const SL={u:v=>v+" kt",an:v=>v+"°",t:v=>v+" °C",td:v=>v+" °C"};
  const sv=(key,v)=>{ u.q(`[data-k="${key}"]`).value=v; u.q(`[data-o="${key}"]`).textContent=SL[key](+v); };
  Object.keys(SL).forEach(key=>u.q(`[data-k="${key}"]`).addEventListener("input",e=>{ const v=+e.target.value; if(key==="u") U=v; else if(key==="an") an=v; else if(key==="t"){ T=v; if(Td>T){ Td=T; sv("td",Td); } } else { Td=Math.min(v,T); } sv(key,key==="td"?Td:v); say(); S.kick(); }));
  const tg=(a,set)=>u.q(`[data-${a}]`).addEventListener("click",e=>{ const v=set(); e.currentTarget.setAttribute("aria-pressed",v?"true":"false"); say(); S.kick(); });
  tg("st",()=>st=st?0:1); tg("inc",()=>inc=inc?0:1); tg("hu",()=>hu=hu?0:1);
  const Q=quiz(u,QZ,c=>{ const s=c.s; U=s.u; an=s.an; st=s.st; inc=s.inc; if(s.hu!=null) hu=s.hu; if(s.t!=null){ T=s.t; Td=s.td; } ["u","an","t","td"].forEach(key=>sv(key,{u:U,an,t:T,td:Td}[key])); [["st",st],["inc",inc],["hu",hu]].forEach(([a,v])=>u.q(`[data-${a}]`).setAttribute("aria-pressed",v?"true":"false")); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["u","an","t","td"].forEach(key=>sv(key,{u:U,an,t:T,td:Td}[key])); say();
}};
})();

/* =====================================================================
   34 · PRESURIZACIÓN EN 3D (021.06): fuselaje en corte con packs, válvula de salida (outflow), válvulas de seguridad y de alivio negativo.
   Simulación: altitud del avión, altitud y régimen de cabina, ΔP; fallos (outflow cerrada, packs OFF) y descompresión rápida.
   ISA; ΔP máxima 8,35 psi; ley de cabina ≈ 8 000 ft a FL410; seguridad a 9,0 psi; alivio negativo a −0,5 psi. Tiempo de simulación ×30.
   ===================================================================== */
V.press3d=(()=>{
const HPA=1/0.0145038, DPM=8.35*HPA, DPS=9.0*HPA, DPN=.5*HPA, SP=30;
const pI=h=>h<=36089?1013.25*Math.pow(1-6.8756e-6*h,5.2559):226.32*Math.exp(-(h-36089)/20806);
const aP=p=>p>=226.32?(1-Math.pow(p/1013.25,1/5.2559))/6.8756e-6:36089-20806*Math.log(p/226.32);
const FLt=h=>h>=10000?"FL"+String(Math.round(h/100)).padStart(3,"0"):f0(Math.round(h/10)*10)+" ft";
const TUC=[[18000,"20–30 min"],[22000,"≈ 10 min"],[25000,"3–5 min"],[28000,"2,5–3 min"],[30000,"1–2 min"],[35000,"30–60 s"],[40000,"15–20 s"],[43000,"9–12 s"]];
const QZ=[
 {q:"¿Qué controla la <b>altitud de cabina</b>?",o:["La válvula de salida (outflow valve)","El caudal de los packs","La válvula de seguridad"],a:0,e:"Entra un caudal casi constante de los packs; la <b>outflow valve</b> regula cuánto sale y con ello la presión de cabina.",s:{h:35000}},
 {q:"La presión diferencial (<b>ΔP</b>) es…",o:["Presión de cabina − presión exterior","Presión exterior − presión de cabina","Presión de cabina − presión al nivel del mar"],a:0,e:"<b>ΔP = cabina − exterior</b>. Es positiva en crucero y la estructura está diseñada para una ΔP máxima.",s:{h:35000}},
 {q:"Altitud de cabina máxima en operación normal:",o:["8 000 ft","10 000 ft","14 000 ft"],a:0,e:"CS 25: <b>8 000 ft</b> como máximo a la altitud operativa máxima del avión.",s:{h:41000}},
 {q:"El aviso de <b>altitud de cabina</b> salta a…",o:["10 000 ft","8 000 ft","14 000 ft"],a:0,e:"Aviso (CABIN ALTITUDE) a <b>10 000 ft</b> de cabina. A unos 14 000 ft caen las máscaras de los pasajeros.",s:{h:35000,m:"ofc0"}},
 {q:"Las máscaras de los pasajeros caen solas con una altitud de cabina de unos…",o:["14 000 ft","10 000 ft","25 000 ft"],a:0,e:"Despliegue automático hacia <b>14 000 ft</b> de cabina.",s:{h:37000,m:"dec"}},
 {q:"La <b>válvula de seguridad</b> (alivio de presión positiva) se abre cuando…",o:["La ΔP supera el máximo: protege la estructura","La cabina baja del nivel del mar","Hay una descompresión"],a:0,e:"Limita la ΔP (aquí a 9,0 psi) si la outflow falla cerrada.",s:{h:35000,m:"ofc"}},
 {q:"La válvula de <b>alivio de presión negativa</b> se abre cuando…",o:["La presión exterior supera a la de cabina","La ΔP supera el máximo","Se apagan los packs en crucero"],a:0,e:"Evita una ΔP <b>negativa</b> (exterior mayor que cabina), por ejemplo en un descenso rápido con la cabina estanca.",s:{h:20000,m:"neg"}},
 {q:"Signos de una <b>descompresión rápida</b>:",o:["Niebla, frío, ruido, polvo y altitud de cabina que sube hasta la del avión","Solo un aviso luminoso","La cabina se calienta"],a:0,e:"Expansión brusca: <b>niebla</b> por condensación, caída de temperatura, objetos sueltos. Máscaras, oxígeno y <b>descenso de emergencia</b>.",s:{h:37000,m:"dec"}},
 {q:"Régimen de cabina típico de confort:",o:["≈ 500 ft/min subiendo y ≈ 300 ft/min bajando","≈ 2 000 ft/min subiendo","El mismo que el del avión"],a:0,e:"La cabina sube y baja mucho más despacio que el avión: unos <b>500 ft/min</b> en subida y <b>300 ft/min</b> en bajada.",s:{h:15000}},
 {q:"Avión nivelado; la <b>altitud de cabina baja</b>. La ΔP…",o:["Aumenta","Disminuye","No cambia"],a:0,e:"Si la cabina baja, su presión sube; con la exterior constante, <b>ΔP aumenta</b>.",s:{h:35000}}];
return {t:"3D · Presurización: altitud de cabina, ΔP y válvulas (outflow, seguridad y alivio negativo)",
cap:"Avión de reacción esquemático. Ley de cabina simplificada (≈ 8 000 ft de cabina a FL410, ΔP máxima 8,35 psi); régimen de cabina limitado a 500 ft/min subiendo y 750 ft/min bajando. Tiempo de simulación ×30, salvo la descompresión. TUC orientativos (en reposo).",
init(el){
  const ctl=row("Vuelo",bt("data-a","up","Subir a FL410")+bt("data-a","down","Bajar y aterrizar")+bt("data-a","em","Descenso de emergencia (10 000 ft)")+bt("data-a","reset","Reiniciar en tierra"))
   +row("Fallos",bt("data-f","ofc","Outflow atascada cerrada")+bt("data-f","neg","Packs OFF + outflow cerrada")+bt("data-f","dec","Descompresión rápida")+bt("data-m","quiz","Ponme a prueba"))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Fuselaje en corte con la entrada de aire de los packs, la válvula de salida y las válvulas de seguridad y de alivio negativo; indicadores de altitud de cabina y presión diferencial",ctl,this.cap);
  let h=0, ht=0, em=false, pc=1013.25, fl="", masks=false, fog=0, sv=false, nr=false, cvs=0, hist=[], ht0=0, qm=false, op=100, parts=[];
  for(let i=0;i<34;i++) parts.push({t:Math.random(),z:(Math.random()-.5)*2.6,y:(Math.random()-.2)*1.4,j:Math.random()});
  const S=orbit(u.c,{yaw:-28,pit:16,ar:w=>w<620?1:.56,hmin:320,hmax:500,pmin:-25,pmax:70,draw}); S.anim=true;
  const ca=()=>aP(pc), dP=()=>(pc-pI(h))*0.0145038;
  function step(dt){ const ds=dt*SP, po0=pI(h), c0=ca();
    // avión
    const rate=h<ht?2500:em?6000:3000; if(Math.abs(ht-h)>1){ const dh=Math.sign(ht-h)*Math.min(Math.abs(ht-h),rate*ds/60); h+=dh; } else { h=ht; if(em&&h<=10000) em=false; }
    const po=pI(h); sv=false; nr=false;
    if(fl==="dec"){ pc+=(po-pc)*(1-Math.exp(-dt/.7)); fog=Math.max(0,fog-dt*.12); }
    else if(fl==="ofc"){ pc+=1.2*ds; }
    else if(fl==="neg"){ }
    else { const tgt=h<60?h:Math.max(h*8000/41000,aP(po+DPM)); let cn=c0; const up=500*ds/60, dn=750*ds/60; cn=tgt>c0?Math.min(tgt,c0+up):Math.max(tgt,c0-dn); pc=pI(cn); }
    if(fl!=="dec"){ if(pc-po>DPS){ pc=po+DPS; sv=true; } if(po-pc>DPN){ pc=po-DPN; nr=true; } }
    if(fl==="neg"&&po-pc>=DPN-.01) nr=true;
    const c1=ca(); cvs=cvs*.8+.2*((c1-c0)/ds*60||0);
    op=fl==="ofc"||fl==="neg"?0:fl==="dec"?op:cl(100-dP()/8.35*88,8,100);
    if(c1>14000) masks=true;
    ht0+=dt; if(ht0>.2){ ht0=0; hist.push([h,c1]); if(hist.length>220) hist.shift(); } }
  // geometría del fuselaje
  const RX=[[24,.05,0],[23.4,.9,.05],[22.4,1.45,.08],[21,1.85,.1],[19,2,.1],[17,2,0],[10,2,0],[3,2,0],[-4,2,0],[-11,2,0],[-18,2,0],[-21,1.75,.25],[-24,1.2,.7],[-27,.6,1.1],[-28.5,.2,1.3]], NS=18;
  const ringPt=(i,j)=>{ const r=RX[i], a=j/NS*2*Math.PI; return [r[0],r[2]+r[1]*Math.sin(a),r[1]*Math.cos(a)]; };
  let lsay=0;
  function draw(S,dt,ts){ step(Math.min(.05,dt||.016)); if(!qm&&ts-lsay>.6){ lsay=ts; say(); }
    const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620, c1=ca(), dp=dP();
    const k=Math.min(W/(nar?60:68),H/(nar?38:31)); S.cam(k,W*(nar?.5:.56),H*(nar?.48:.55),[-2,1,0],300); const P=S.P, E=S.eye;
    const sky=h/41000; g5bg(x,W,H,`rgb(${(70-40*sky)|0},${(130-80*sky)|0},${(200-110*sky)|0})`,`rgb(${(170-110*sky)|0},${(205-110*sky)|0},${(235-90*sky)|0})`);
    const cc=c1>10000?[255,90,77]:c1>8000?[255,201,77]:[63,167,255];
    // caras
    const F=[]; for(let i=0;i<RX.length-1;i++) for(let j=0;j<NS;j++){ const p=[ringPt(i,j),ringPt(i+1,j),ringPt(i+1,j+1),ringPt(i,j+1)], am=(j+.5)/NS*2*Math.PI, n=[0,Math.sin(am),Math.cos(am)], fc=vdot(n,E)>0, cz=P([(p[0][0]+p[1][0])/2,(p[0][1]+p[2][1])/2,(p[0][2]+p[2][2])/2])[2]; F.push({p,fc,z:cz,n}); }
    const wing=s=>[[8,-1,s*2],[1,-1,s*2],[-6,-1,s*16.5],[-3.2,-1,s*16.5]], wz=s=>P([0,-1,s*9])[2];
    const tail=[[-20,1.2,0],[-26.5,6.8,0],[-28.6,6.8,0],[-28,.9,0]], hst=s=>[[-23.5,.9,s*.5],[-27,.9,s*5.6],[-28.4,.9,s*5.6],[-27.8,.9,s*.5]];
    const wn=wz(1)<wz(-1)?[1,-1]:[-1,1];
    g5pg(x,P,wing(wn[0]),"#aeb8c3",1,"#6c7682",1,d); g5pg(x,P,hst(wn[0]),"#aeb8c3",1);
    F.filter(f=>!f.fc).sort((a,b)=>a.z-b.z).forEach(f=>{ const sh=.55+.45*Math.max(0,-f.n[1]*.3+.7); g5pg(x,P,f.p,`rgb(${(110*sh+cc[0]*.35)|0},${(118*sh+cc[1]*.35)|0},${(128*sh+cc[2]*.35)|0})`,1); });
    // suelo de cabina y máscaras
    g5pg(x,P,[[-18,-.9,-1.75],[17,-.9,-1.75],[17,-.9,1.75],[-18,-.9,1.75]],"#3a3f47",1);
    for(let a=-16;a<=15;a+=2.2) for(const z of [-1.1,1.1]){ g5pg(x,P,[[a-.35,-.9,z-.45],[a+.35,-.9,z-.45],[a+.35,-.1,z-.45],[a-.35,-.1,z-.45]],"#55606d",1); if(masks){ const t=P([a,1.6,z]), m=P([a,.6+Math.sin(ts*3+a)*.05,z]); x.strokeStyle="#ddd"; x.lineWidth=d; x.beginPath(); x.moveTo(t[0],t[1]); x.lineTo(m[0],m[1]); x.stroke(); g5dot(x,m,2.6*d,"#ffd24d",0,1); } }
    // aire: packs → cabina → outflow (o seguridad / brecha)
    const IN=[3,-1.8,0], OUT=[-17,-1.95,0], HOLE=[6,.6,1.95], SVP=[-15,1.6,1.05];
    parts.forEach(pp=>{ pp.t+=(fl==="dec"?.9:(op>2?.12:.05))*(dt||.016); if(pp.t>1) pp.t-=1; const t=pp.t, mid=[3-21*pp.j,pp.y,pp.z*.6];
      let q; if(fl==="dec"){ const a=[-14+28*pp.j,pp.y,pp.z*.6]; q=t<.7?vadd(a,vmul(vsub(HOLE,a),t/.7)):vadd(HOLE,vmul([2,.6,4],(t-.7)/.3*1.6)); }
      else if(t<.25) q=vadd(IN,vmul(vsub([3,pp.y,pp.z*.6],IN),t/.25));
      else if(t<.75||op<2) q=vadd([3,pp.y,pp.z*.6],vmul(vsub(mid,[3,pp.y,pp.z*.6]),cl((t-.25)/.5,0,1)));
      else if(sv&&pp.j>.6) q=vadd(mid,vmul(vsub(vadd(SVP,[0,1.6,.8]),mid),(t-.75)/.25));
      else q=vadd(mid,vmul(vsub(vadd(OUT,[-1.5,-1.4,0]),mid),(t-.75)/.25));
      g5dot(x,P(q),1.8*d,fl==="dec"?"#ffffff":"#9fe0ff",0,.85); });
    // válvulas
    const LB=[], lab=(p,t,c,dy,al)=>LB.push(()=>{ const q=P(p); tag(x,q[0],q[1]+(dy||0)*d,t,{dp:d,fs:nar?9:10,al:al||"c",c:c||"#12202f",bg:"rgba(255,255,255,.88)",w:700}); });
    { const a=op/100*50*R, hx=-16.4, L=1.2; g5pg(x,P,[[-17.6,-2.01,-.5],[hx,-2.01,-.5],[hx,-2.01,.5],[-17.6,-2.01,.5]],"#1c2128",1); g5pg(x,P,[[hx,-2.02,-.5],[hx-L*Math.cos(a),-2.02-L*Math.sin(a),-.5],[hx-L*Math.cos(a),-2.02-L*Math.sin(a),.5],[hx,-2.02,.5]],"#ffd24d",1,"#7a5d00",1,d); lab([-17,-3.2,0],"Outflow "+f0(op)+" %",null,6,"r"); }
    for(const zs of [1,-1]){ const p=[-15,1.6,1.05*zs]; g5dot(x,P(p),3.4*d,sv?"#ff3b30":"#6c7682",sv?4:0,1); } lab([-15,2.3,1.05],"Seguridad ×2"+(sv?" · ABIERTA":""),sv?"#b3261e":null,-8);
    { const p=[-12.5,-.9,1.82]; g5dot(x,P(p),3.2*d,nr?"#2ecc71":"#6c7682",nr?4:0,1); if(nr){ const q0=P([-12.5,-.9,3.4]), q1=P(p); x.strokeStyle="#2ecc71"; x.lineWidth=2*d; x.beginPath(); x.moveTo(q0[0],q0[1]); x.lineTo(q1[0],q1[1]); x.stroke(); } lab([-12.5,-1.7,2.2],"Alivio negativo"+(nr?" · ABIERTA":""),nr?"#146c2e":null,10,"l"); }
    { const q0=P([3,-3.3,0]), q1=P(IN); x.strokeStyle="#2b7bd9"; x.lineWidth=3*d; x.beginPath(); x.moveTo(q0[0],q0[1]); x.lineTo(q1[0],q1[1]); x.stroke(); lab([3,-3.6,0],fl==="neg"?"Packs OFF":"Packs (entrada)",fl==="neg"?"#b3261e":null,4); }
    if(fl==="dec"){ const q=P(HOLE); x.fillStyle="#12202f"; x.beginPath(); for(let i=0;i<9;i++){ const a=i/9*2*Math.PI, r=(i%2?5:9)*d; i?x.lineTo(q[0]+r*Math.cos(a),q[1]+r*Math.sin(a)):x.moveTo(q[0]+r*Math.cos(a),q[1]+r*Math.sin(a)); } x.closePath(); x.fill(); }
    // caras delanteras translúcidas, deriva y ala cercana
    g5pg(x,P,tail,"#c3ccd6",1,"#6c7682",1,d);
    F.filter(f=>f.fc).sort((a,b)=>a.z-b.z).forEach(f=>g5pg(x,P,f.p,"#e3e8ee",.16));
    g5pg(x,P,wing(wn[1]),"#c3ccd6",1,"#6c7682",1,d); g5pg(x,P,hst(wn[1]),"#c3ccd6",1);
    LB.forEach(f=>f());
    if(fog>0){ x.fillStyle=`rgba(240,244,248,${fog*.55})`; x.fillRect(0,0,W,H); }
    // panel de indicadores
    const L=[["AVIÓN",FLt(h)+(Math.abs(ht-h)>1?(ht>h?" ↑":" ↓"):"")],["CABINA",f0(Math.round(c1/10)*10)+" ft"],["V/S CABINA",(cvs>=0?"+":"")+f0(Math.round(cvs/10)*10)+" ft/min"],["ΔP",f1(dp)+" psi"]];
    const fs=(nar?11.5:12)*d; x.font=`700 ${fs}px ui-monospace,Menlo,Consolas,monospace`; x.textBaseline="middle"; const bw=fs*14.6, bh=fs*1.5*L.length+fs*.8;
    x.fillStyle="rgba(8,16,28,.84)"; x.fillRect(8*d,8*d,bw,bh); L.forEach(([a,b],i)=>{ const yy=8*d+fs*.9+i*fs*1.5; x.fillStyle="#8fa3b8"; x.fillText(a,14*d,yy); x.fillStyle=i===1?`rgb(${cc})`:"#e9f0f7"; x.textAlign="right"; x.fillText(b,8*d+bw-6*d,yy); x.textAlign="left"; });
    let wy=8*d+bh+6*d; const warn=(t,c)=>{ x.font=`800 ${fs}px system-ui,sans-serif`; const w=x.measureText(t).width+14*d; x.fillStyle=c; x.fillRect(8*d,wy,w,fs*1.6); x.fillStyle="#fff"; x.fillText(t,15*d,wy+fs*.8); wy+=fs*1.9; };
    if(c1>10000) warn("CABIN ALTITUDE","#c0251c"); if(masks) warn("MÁSCARAS FUERA","#b36b00"); if(sv) warn("SEGURIDAD ABIERTA","#c0251c"); if(nr) warn("ALIVIO NEGATIVO","#146c2e");
    // gráfica altitud del avión / cabina
    const gw=Math.min(250*d,W*.42), gh=66*d, gx=W-gw-8*d, gy=H-gh-8*d; x.fillStyle="rgba(8,16,28,.78)"; x.fillRect(gx,gy,gw,gh);
    const pl=(idx,col)=>{ x.strokeStyle=col; x.lineWidth=1.6*d; x.beginPath(); hist.forEach((v,i)=>{ const px=gx+4*d+(gw-8*d)*i/219, py=gy+gh-5*d-(gh-12*d)*v[idx]/42000; i?x.lineTo(px,py):x.moveTo(px,py); }); x.stroke(); };
    pl(0,"#e9f0f7"); pl(1,`rgb(${cc})`); x.font=`600 ${9*d}px system-ui,sans-serif`; x.fillStyle="#e9f0f7"; x.fillText("avión",gx+6*d,gy+8*d); x.fillStyle=`rgb(${cc})`; x.fillText("cabina",gx+14*d+x.measureText("avión").width,gy+8*d);
    return true; }
  const say=()=>{ if(qm) return; const c1=ca(), tu=TUC.filter(t=>c1>=t[0]).pop();
    u.out.innerHTML=fl==="dec"?`<b class="bad">Descompresión rápida</b>: la cabina sube hasta la altitud del avión; niebla y frío. Máscaras de oxígeno, ${h>10000?"<b>descenso de emergencia</b> a 10 000 ft o la altitud mínima de seguridad":"ya por debajo de 10 000 ft"}. TUC ${tu?"≈ <b>"+tu[1]+"</b> a esta altitud de cabina (con descompresión rápida, puede reducirse a la mitad)":"sin riesgo inmediato"}.`
     :fl==="ofc"?`Outflow <b>atascada cerrada</b>: los packs siguen metiendo aire y la ΔP sube hasta que se abre la <b>válvula de seguridad</b> (aquí 9,0 psi), que protege la estructura.`
     :fl==="neg"?`Packs OFF y outflow cerrada: la cabina queda estanca. Al bajar, la presión exterior supera a la de cabina y se abre la válvula de <b>alivio negativo</b> (−0,5 psi).`
     :`Packs: entrada de aire casi constante. La <b>outflow</b> regula la salida: al subir se va cerrando (ΔP crece) y al bajar se abre. Altitud de cabina ≤ 8 000 ft; aviso a 10 000 ft; máscaras ≈ 14 000 ft. Pulsa «Subir a FL410».`; };
  const setH=v=>{ ht=v; em=false; };
  const reset=()=>{ h=ht=0; pc=1013.25; fl=""; masks=false; fog=0; em=false; hist=[]; op=100; press(u,"data-f","none"); };
  u.qa("[data-a]").forEach(b=>b.addEventListener("click",()=>{ const a=b.dataset.a; if(a==="up") setH(41000); else if(a==="down") setH(0); else if(a==="em"){ ht=10000; em=true; } else reset(); say(); S.kick(); }));
  u.qa("[data-f]").forEach(b=>b.addEventListener("click",()=>{ const f=b.dataset.f; if(fl===f){ fl=""; } else { fl=f; if(f==="dec"){ fog=1; } if(f==="neg"&&ht>=h) setH(Math.max(0,h-15000)); } press(u,"data-f",fl||"none"); say(); S.kick(); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; reset(); h=ht=s.h; pc=pI(Math.max(s.h*8000/41000,aP(pI(s.h)+DPM))); if(s.m==="dec"){ fl="dec"; fog=1; } else if(s.m==="ofc"){ fl="ofc"; } else if(s.m==="ofc0"){ pc=pI(11000); } else if(s.m==="neg"){ fl="neg"; pc=pI(26000); ht=8000; em=true; } press(u,"data-f",fl||"none"); hist=[]; S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  say();
}};
})();
}

/* =====================================================================
   SERIE 6 · utilidades (copia local de las de la serie 5)
   ===================================================================== */
{
const g6bg=(x,W,H,a,b)=>{ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; x.fillRect(0,0,W,H); };
const g6ln=(x,P,pts,col,w,d,dash,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
const g6pg=(x,P,pts,col,a,sc,sw,d)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(sc){ x.globalAlpha=1; x.strokeStyle=sc; x.lineWidth=(sw||1)*(d||1); x.stroke(); } x.globalAlpha=1; };
const g6dot=(x,q,r,col,a)=>{ if(!q) return; x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],r,0,7); x.fill(); x.globalAlpha=1; };
const g6arr=(x,a,b,col,w,d)=>{ x.strokeStyle=col; x.fillStyle=col; x.lineWidth=w*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); const an=Math.atan2(b[1]-a[1],b[0]-a[0]), L=(5+2*w)*d; x.beginPath(); x.moveTo(b[0],b[1]); x.lineTo(b[0]-L*Math.cos(an-.42),b[1]-L*Math.sin(an-.42)); x.lineTo(b[0]-L*Math.cos(an+.42),b[1]-L*Math.sin(an+.42)); x.closePath(); x.fill(); };
const ip6=(X,Y,v)=>{ if(v<=X[0]) return Y[0]; for(let i=1;i<X.length;i++) if(v<=X[i]){ const t=(v-X[i-1])/(X[i]-X[i-1]); return Y[i-1]+(Y[i]-Y[i-1])*t; } return Y[Y.length-1]; };
const f2=x=>(Math.round(x*100)/100).toFixed(2).replace(".",",");
const mixc=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const isa6=h=>{ const T=h<=36089?288.15-.0019812*h:216.65, P=h<=36089?101.325*Math.pow(T/288.15,5.2559):22.632*Math.exp(-(h-36089)/20806); return {T,P,rho:P*1000/(287.05*T)}; };

/* =====================================================================
   35 · TURBOFÁN DE DOBLE EJE EN 3D (021.11): corte longitudinal con fan, compresor de baja (booster) y de alta, cámara, turbinas de alta y de baja y toberas;
   flujo frío (bypass) y caliente (núcleo); curvas de presión, temperatura y velocidad estación a estación (ciclo Brayton); N1, N2, EGT y empuje.
   Modelo de ciclo didáctico: rendimientos 0,88 (compresión) y 0,90 (expansión), cp 1 005/1 150 J/kg K, TIT 950–1 600 K. Valores orientativos.
   ===================================================================== */
V.fan3d=(()=>{
const NAC_O=[[-6,2.15],[-5,2.32],[-2,2.38],[1,2.22],[1.8,2.0]], NAC_I=[[-6,1.95],[-5,2.0],[0,2.0],[1.8,1.86]];
const CC_O=[[-3.9,1.0],[-2.5,1.12],[.5,1.16],[2.5,1.06],[4,.88],[5.8,.66]], CC_I=[[-3.9,.95],[-2.6,.95],[.2,.72],[.3,.86],[1.5,.86],[1.6,.8],[2,.86],[3.4,1],[4,.84],[5.8,.62]];
const HUB=[[-5.6,0],[-5.1,.32],[-4.5,.45],[-3.8,.5],[-2.6,.5],[.2,.55],[.3,.45],[1.5,.45],[1.6,.5],[3.4,.5],[4.4,.36],[6.6,0]];
const SX=[-6,-4.2,-2.6,.2,1.5,2,3.4,6], SN=["Entrada","Fan","LPC","HPC","Cámara","HPT","LPT","Tobera"];
const STG={fan:[-4.5],lpc:[-3.6,-3.2,-2.8],hpc:[-2.3,-1.98,-1.66,-1.34,-1.02,-.7,-.38,-.06],hpt:[1.68,1.88],lpt:[2.2,2.5,2.8,3.1]};
const QZ=[
 {q:"¿Dónde es <b>máxima la presión</b> en un turborreactor?",o:["A la salida del compresor de alta (entrada a la cámara)","En la cámara de combustión","En la tobera"],a:0,e:"La presión sube en cada etapa del compresor y es máxima a su salida. En la cámara baja un poco (≈ 3-6 %) y luego cae en las turbinas y la tobera.",s:{n1:95}},
 {q:"¿Dónde es <b>máxima la temperatura</b>?",o:["En la cámara de combustión / entrada de la turbina","A la salida del compresor","En la tobera"],a:0,e:"La temperatura de entrada a la turbina (TIT) es el límite del motor; se vigila indirectamente con la EGT.",s:{n1:95}},
 {q:"¿Dónde es <b>máxima la velocidad</b> del gas?",o:["En la tobera de escape","En el compresor","En la cámara de combustión"],a:0,e:"La tobera convierte presión y temperatura en velocidad: ahí es máxima. En el difusor antes de la cámara la velocidad baja para que la llama sea estable.",s:{n1:95}},
 {q:"La <b>relación de derivación</b> (bypass ratio) es…",o:["Masa de aire del flujo frío / masa del flujo caliente","Presión del fan / presión de entrada","Empuje del fan / empuje total"],a:0,e:"BPR = caudal másico secundario (frío) / primario (caliente). Los turbofanes modernos: 5 a 12.",s:{n1:90,bpr:6}},
 {q:"En un motor de doble eje, <b>N1</b> es la velocidad de…",o:["El eje de baja: fan, compresor de baja y turbina de baja","El eje de alta: compresor y turbina de alta","Solo el fan"],a:0,e:"N1 = eje de baja (LP): fan + booster + turbina de baja. N2 = eje de alta (HP): compresor y turbina de alta, el que mueve el arranque y la caja de accesorios.",s:{n1:80}},
 {q:"¿Qué turbina mueve el <b>fan</b>?",o:["La de baja presión (LPT)","La de alta presión (HPT)","Ninguna: lo mueve el motor de arranque"],a:0,e:"El fan va en el eje de baja, movido por la LPT, la última turbina.",s:{n1:80}},
 {q:"¿Por qué un BPR alto es más <b>eficiente</b>?",o:["Acelera mucha masa de aire un poco: más rendimiento propulsivo y menos ruido","Porque quema más deprisa","Porque la tobera es más pequeña"],a:0,e:"El rendimiento propulsivo mejora cuanto más se acerca la velocidad de salida a la de vuelo: mejor mucha masa despacio que poca masa muy rápida.",s:{n1:85,bpr:10}},
 {q:"Con N1 constante, al <b>subir</b>, el empuje…",o:["Disminuye: el aire es menos denso","Aumenta","No cambia"],a:0,e:"El empuje depende del caudal másico, que baja con la densidad. Compénsalo solo en parte el frío de altura.",s:{n1:90,alt:35000,m:.78}},
 {q:"En el ciclo de <b>Brayton</b> ideal, la combustión se hace a…",o:["Presión constante","Volumen constante","Temperatura constante"],a:0,e:"Compresión adiabática → combustión a <b>presión constante</b> → expansión adiabática → cesión de calor a presión constante.",s:{n1:95}},
 {q:"En el difusor entre el compresor y la cámara…",o:["La velocidad baja y la presión sube un poco","La velocidad sube y la presión baja","La temperatura sube mucho"],a:0,e:"El difusor frena el aire para que la llama no se apague (flame-out) y recupera algo de presión.",s:{n1:95}}];
return {t:"3D · Turbofán de doble eje: flujo frío y caliente, N1/N2 y ciclo de Brayton",
cap:"Corte longitudinal esquemático de un turbofán de dos ejes. Ciclo calculado con un modelo didáctico (rendimientos y caudales aproximados); la velocidad entre estaciones es la axial típica. Úsalo para comparar, no como datos de un motor real.",
init(el){
  const ctl=row("Motor",sl("n1","N1 (%)",20,100,90,1)+sl("bpr","Relación de derivación (BPR)",0,12,6,.5))
   +row("Vuelo",sl("alt","Altitud (ft)",0,41000,0,1000)+sl("m","Mach",0,.85,0,.01)+bt("data-m","quiz","Ponme a prueba"))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Turbofán en corte: fan, compresores, cámara de combustión, turbinas y toberas con el aire frío y caliente y las curvas de presión, temperatura y velocidad",ctl,this.cap);
  let n1=90, bpr=6, alt=0, M=0, qm=false, a1=0, a2=0, CY=null;
  const S=orbit(u.c,{yaw:-22,pit:14,ar:w=>w<620?1.15:.66,hmin:340,hmax:560,pmin:-40,pmax:70,draw}); S.anim=true;
  const parts=[]; for(let i=0;i<90;i++) parts.push({c:i<50?1:0,f:Math.random(),a:Math.PI+Math.random()*Math.PI,r:Math.random(),s:.7+Math.random()*.6});
  function cycle(){ const A=isa6(alt), th=cl((n1-20)/80,0,1), a0=Math.sqrt(1.4*287*A.T), V0=M*a0, T2=A.T*(1+.2*M*M), P2=A.P*Math.pow(1+.2*M*M,3.5);
    const cmp=(T,pr)=>T*(1+(Math.pow(pr,.2857)-1)/.88), FPR=1+.65*Math.pow(th,1.3), LPR=1+.8*th, OPR=Math.max(FPR*LPR*1.2,4+28*Math.pow(th,1.2)), HPR=OPR/(FPR*LPR);
    const T21=cmp(T2,FPR), T25=cmp(T21,LPR), T3=cmp(T25,HPR), P21=P2*FPR, P25=P21*LPR, P3=P2*OPR, T4=950+650*th, P4=P3*.95;
    const T45=T4-(T3-T25)/1.07, T5=Math.max(T45*.55,T45-((T25-T21)+(1+bpr)*(T21-T2))/1.07);
    const ex=(r)=>Math.pow(Math.max(.05,1-(1-r)/.9),4), P45=P4*ex(T45/T4), P5=Math.max(A.P*1.02,P45*ex(T5/T45));
    const V9=Math.sqrt(2*1150*T5*Math.max(0,1-Math.pow(A.P/P5,.25))), T9=T5*Math.pow(A.P/P5,.25), V19=Math.sqrt(2*1005*T21*Math.max(0,1-Math.pow(A.P/P21,.2857)));
    const md=420*(A.rho/1.225)*(.25+.75*th)*(1+.25*M), mc=md/(1+bpr), mb=md-mc, Fc=Math.max(0,mc*(V9-V0)), Fb=Math.max(0,mb*(V19-V0));
    const Vax=[Math.max(V0,130),170+30*th,160,140,70+40*th,250+60*th,230+50*th,V9];
    return {th,V0,A,P:[P2,P21,P25,P3,P4,P45,P5,A.P],T:[T2,T21,T25,T3,T4,T45,T5,T9],V:Vax,V19,F:(Fc+Fb)/1000,fb:Fb/Math.max(1,Fc+Fb),n2:58+42*Math.pow(th,.75),egt:T5-273.15,OPR,FPR}; }
  function rev(x,S,prof,col,alp,lit){ const P=S.P, E=S.eye, n=22; for(let i=0;i<prof.length-1;i++){ const a=prof[i], b=prof[i+1]; for(let j=0;j<n;j++){ const t0=Math.PI+j/n*Math.PI, t1=Math.PI+(j+1)/n*Math.PI, tm=(t0+t1)/2;
      const q=[[a[0],a[1]*Math.cos(t0),a[1]*Math.sin(t0)],[b[0],b[1]*Math.cos(t0),b[1]*Math.sin(t0)],[b[0],b[1]*Math.cos(t1),b[1]*Math.sin(t1)],[a[0],a[1]*Math.cos(t1),a[1]*Math.sin(t1)]];
      const nn=[0,Math.cos(tm),Math.sin(tm)], sh=lit?.55+.45*Math.max(0,vdot(nn,vnorm([.2,.8,.5]))):1; g6pg(x,P,q,`rgb(${col.map(v=>v*sh|0)})`,alp); } } }
  const sect=(x,P,o,i,col)=>{ for(const s of [1,-1]){ const pts=o.map(p=>[p[0],s*p[1],0]).concat(i.slice().reverse().map(p=>[p[0],s*p[1],0])); g6pg(x,P,pts,col,1,"rgba(20,30,40,.6)",.8,S.dp); } };
  function draw(S,dt,ts){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620, C=CY||(CY=cycle());
    const k=Math.min(W/(nar?15.5:17.5),H/(nar?11:8.8)); S.cam(k,W*.5,H*(nar?.36:.38),[.3,0,0],60); const P=S.P;
    g6bg(x,W,H,"#0d1b2a","#1d3247");
    // mitad trasera (corte por el plano z = 0)
    rev(x,S,NAC_O,[150,160,172],1,1); rev(x,S,NAC_I,[110,120,132],1,1); rev(x,S,CC_O,[128,136,146],1,1); rev(x,S,CC_I,[86,92,100],1,1); rev(x,S,HUB,[160,166,176],1,1);
    // cámara de combustión (brillo según TIT)
    { const g=cl((C.T[4]-900)/700,0,1); for(const s of [1,-1]) g6pg(x,P,[[.3,s*.47,0],[1.5,s*.47,0],[1.5,s*.84,0],[.3,s*.84,0]],`rgb(${mixc([120,60,30],[255,170,60],g)})`,.85); }
    // ejes: N2 (tubo naranja) y N1 (eje azul)
    g6ln(x,P,[[-2.3,.27,0],[2,.27,0]],"#ff9f43",3,d); g6ln(x,P,[[-2.3,-.27,0],[2,-.27,0]],"#ff9f43",3,d); g6ln(x,P,[[-4.5,0,0],[3.2,0,0]],"#55a8ff",4,d);
    // etapas (álabes girando)
    a1+=(dt||.016)*n1*.18; a2+=(dt||.016)*C.n2*.26;
    const rotor=(xx,r0,r1,nb,ang,col,w)=>{ for(let b=0;b<nb;b++){ const t=ang+b/nb*2*Math.PI; if(Math.sin(t)>.15) continue; g6ln(x,P,[[xx,r0*Math.cos(t),r0*Math.sin(t)],[xx+.06,r1*Math.cos(t),r1*Math.sin(t)]],col,w,d); } };
    STG.fan.forEach(xx=>rotor(xx,.45,1.96,22,a1,"#dfe6ee",2.2)); STG.lpc.forEach(xx=>rotor(xx,.5,ip6(CC_I.map(p=>p[0]),CC_I.map(p=>p[1]),xx),16,a1,"#9fd0ff",1.4));
    STG.hpc.forEach(xx=>rotor(xx,ip6(HUB.map(p=>p[0]),HUB.map(p=>p[1]),xx),ip6(CC_I.map(p=>p[0]),CC_I.map(p=>p[1]),xx),16,a2,"#ffc78a",1.2));
    STG.hpt.forEach(xx=>rotor(xx,.5,.82,16,a2,"#ff9f43",1.6)); STG.lpt.forEach(xx=>rotor(xx,.5,ip6(CC_I.map(p=>p[0]),CC_I.map(p=>p[1]),xx),16,a1,"#55a8ff",1.6));
    // partículas: núcleo (color por temperatura) y bypass (azul)
    const sp=(dt||.016)*(.25+.75*C.th);
    parts.forEach(p=>{ const xx=-6+p.f*12.5; let r, col;
      if(p.c){ const ri=ip6(HUB.map(q=>q[0]),HUB.map(q=>q[1]),xx), ro=ip6(CC_I.map(q=>q[0]),CC_I.map(q=>q[1]),xx); r=xx<-3.9?.55+p.r*1.3*(xx<-4.6?1:.7):ri+(ro-ri)*(.2+.6*p.r); if(xx>5.8) r=.62*(1-(xx-5.8)/2)*(.2+.6*p.r)+.05;
        const T=ip6(SX,C.T,xx), g=cl((T-280)/1300,0,1); col=`rgb(${mixc(g<.35?[120,200,255]:[255,210,90],g<.35?[255,230,140]:[255,70,40],g<.35?g/.35:(g-.35)/.65)})`;
        p.f+=sp*ip6(SX,C.V,xx)/2600*p.s; }
      else{ r=xx<-4.5?.6+p.r*1.3:1.2+p.r*.7; if(xx>1.8) r=1.15+p.r*.6+(xx-1.8)*.02; col="#7cc4ff"; p.f+=sp*(C.V19+60)/2600*p.s; if(xx>4){ p.f=0; } }
      if(p.f>1) p.f=0; g6dot(x,P([xx,r*Math.cos(p.a),r*Math.sin(p.a)]),(p.c?1.9:1.6)*d,col,.9); });
    // secciones cortadas (paredes)
    sect(x,P,NAC_O,NAC_I,"#c9d1da"); sect(x,P,CC_O,CC_I,"#aab4bf");
    { const hp=HUB.map(p=>[p[0],p[1],0]).concat(HUB.slice().reverse().map(p=>[p[0],-p[1],0])); g6pg(x,P,hp,"#d7dde4",1,"rgba(20,30,40,.6)",.8,d); }
    // rótulos
    const lb=(p,t,c,al)=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:nar?9:10,al:al||"c",c:c||"#e9f0f7",bg:"rgba(8,16,28,.82)",w:700}); };
    lb(nar?[-5.4,-2.75,0]:[-4.5,2.75,0],"Fan · N1 "+f0(n1)+" %","#dfe6ee"); if(!nar) lb([-3.2,-1.35,0],"LPC (booster)","#9fd0ff"); lb([-1.2,1.45,0],"HPC · N2 "+f0(C.n2)+" %","#ffc78a"); lb([.9,-1.3,0],"Cámara","#ffb070"); lb([1.8,1.45,0],"HPT","#ff9f43"); lb([2.7,-1.45,0],"LPT","#55a8ff");
    lb([-.8,2.65,0],"Flujo frío (bypass) · "+f0(C.V19)+" m/s","#7cc4ff"); lb([5.2,-1.1,0],"Flujo caliente · "+f0(C.V[7])+" m/s","#ffb070");
    // gráfica P, T, V por estaciones
    const gx=10*d, gw=W-20*d, gy=H*(nar?.66:.7), gh=H-gy-24*d; x.fillStyle="rgba(8,16,28,.82)"; x.fillRect(gx,gy,gw,gh+18*d);
    const px=i=>gx+22*d+(gw-44*d)*i/7; x.font=`600 ${(nar?8.5:10)*d}px system-ui,sans-serif`; x.textAlign="center"; x.fillStyle="#8fa3b8"; SN.forEach((n,i)=>{ if(nar&&i%2&&i!==7) return; x.fillText(n,px(i),gy+gh+10*d); }); x.textAlign="left";
    const curve=(arr,col,lab,unit,fmt)=>{ const mx=Math.max(...arr); x.strokeStyle=col; x.lineWidth=2.2*d; x.beginPath(); arr.forEach((v,i)=>{ const yy=gy+gh-(gh-14*d)*v/mx; i?x.lineTo(px(i),yy):x.moveTo(px(i),yy); }); x.stroke(); arr.forEach((v,i)=>{ const yy=gy+gh-(gh-14*d)*v/mx; x.fillStyle=col; x.beginPath(); x.arc(px(i),yy,2.6*d,0,7); x.fill(); }); const im=arr.indexOf(mx); return lab+" máx. "+fmt(mx)+unit+" ("+SN[im]+")"; };
    const l1=curve(C.P,"#55a8ff","P",""+" kPa",v=>f0(v)), l2=curve(C.T,"#ff6b6b","T"," K",v=>f0(v)), l3=curve(C.V,"#6ee7a0","V"," m/s",v=>f0(v));
    x.font=`700 ${(nar?8.5:10)*d}px system-ui,sans-serif`; [[l1,"#55a8ff"],[l2,"#ff6b6b"],[l3,"#6ee7a0"]].forEach(([t,c],i)=>{ x.fillStyle=c; x.fillText(t,gx+8*d+(nar?0:i*gw/3),gy+12*d+(nar?i*11*d:0)); });
    return true; }
  const say=()=>{ if(qm) return; const C=CY=cycle();
    u.out.innerHTML=`N1 <b>${f0(n1)} %</b> · N2 <b>${f0(C.n2)} %</b> · EGT ≈ <b>${f0(C.egt)} °C</b> · relación de compresión total ${f1(C.OPR)} · empuje ≈ <b>${f0(C.F)} kN</b>, el <b>${f0(C.fb*100)} %</b> del flujo frío${bpr<.5?" (turborreactor puro: todo del núcleo)":""}. `
     +`${alt>0?`A ${f0(alt)} ft el aire tiene el ${f0(C.A.rho/1.225*100)} % de la densidad al nivel del mar: menos caudal, menos empuje. `:""}P máxima a la salida del compresor, T máxima en la cámara/entrada de turbina, V máxima en la tobera.`; };
  const SL={n1:v=>f0(v)+" %",bpr:v=>f1(v),alt:v=>f0(v)+" ft",m:v=>"M"+f2(v)};
  const sv=(key,v)=>{ u.q(`[data-k="${key}"]`).value=v; u.q(`[data-o="${key}"]`).textContent=SL[key](+v); };
  Object.keys(SL).forEach(key=>u.q(`[data-k="${key}"]`).addEventListener("input",e=>{ const v=+e.target.value; if(key==="n1") n1=v; else if(key==="bpr") bpr=v; else if(key==="alt") alt=v; else M=v; sv(key,v); say(); S.kick(); }));
  const Q=quiz(u,QZ,c=>{ const s=c.s; n1=s.n1; if(s.bpr!=null) bpr=s.bpr; alt=s.alt||0; M=s.m||0; ["n1","bpr","alt","m"].forEach(key=>sv(key,{n1,bpr,alt,m:M}[key])); CY=cycle(); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["n1","bpr","alt","m"].forEach(key=>sv(key,{n1,bpr,alt,m:M}[key])); say();
}};
})();

/* =====================================================================
   36 · TREN DE ATERRIZAJE, HIDRÁULICO E HIDROPLANEO (021.03 y 021.04)
   Tren principal articulado en 3D (amortiguador oleoneumático, tijeras de torsión, contrafuerte, actuador, blocajes arriba y abajo, extensión por gravedad),
   circuito hidráulico (depósito, bomba, filtro, antirretorno, acumulador, alivio, selectora, actuador) e hidroplaneo dinámico, viscoso y por goma revertida.
   Vp = 9 √P (kt, P en psi) con la rueda girando; 7,7 √P sin girar (toma de contacto). Valores orientativos.
   ===================================================================== */
V.gear3d=(()=>{
const LG=2.5, TH=88*R;
const QZ=[
 {q:"El amortiguador <b>oleoneumático</b> contiene…",o:["Nitrógeno (muelle) y aceite hidráulico (amortigua al pasar por un orificio)","Solo aceite","Aire comprimido y agua"],a:0,e:"El <b>gas</b> hace de muelle y el <b>aceite</b>, al pasar por el orificio, disipa la energía: sin aceite el avión rebotaría.",s:{m:"tren"}},
 {q:"Las <b>tijeras de torsión</b> (torque links)…",o:["Impiden que el pistón gire dentro del cilindro y limitan su extensión","Bloquean el tren abajo","Frenan la rueda"],a:0,e:"Unen cilindro y pistón: mantienen la rueda alineada con el eje del amortiguador y limitan la extensión total.",s:{m:"tren"}},
 {q:"Función principal del <b>acumulador</b> hidráulico:",o:["Almacenar fluido a presión, absorber picos y dar presión de emergencia","Enfriar el fluido","Filtrar el fluido"],a:0,e:"Con precarga de nitrógeno: guarda energía, amortigua golpes de ariete y da presión si falla la bomba (por ejemplo, para frenos).",s:{m:"hidr"}},
 {q:"La <b>válvula de alivio</b> (pressure relief)…",o:["Protege el sistema contra sobrepresiones devolviendo fluido al depósito","Envía fluido al lado de subir o bajar del actuador","Impide que el fluido vuelva a la bomba"],a:0,e:"Alivio = protección por sobrepresión. La <b>selectora</b> dirige el fluido; la <b>antirretorno</b> deja pasar en un solo sentido.",s:{m:"hidr"}},
 {q:"En la <b>extensión por gravedad</b>…",o:["Se liberan los blocajes de arriba y el tren cae por su peso y el aire hasta blocarse abajo","Una bomba eléctrica baja el tren","El tren no se puede bloquear abajo"],a:0,e:"Se sueltan los uplocks (mecánicamente o con otro sistema) y el tren baja por <b>gravedad</b> y la resistencia del aire; los downlocks lo bloquean.",s:{m:"tren",grav:1}},
 {q:"Hidroplaneo <b>dinámico</b> con neumáticos a 200 psi (rueda girando): velocidad aproximada…",o:["≈ 127 kt","≈ 109 kt","≈ 180 kt"],a:0,e:"Vp = 9 √P = 9 × √200 ≈ <b>127 kt</b>. Sin girar (toma de contacto): 7,7 √P ≈ 109 kt.",s:{m:"hidro",v:130,p:200,dep:5,wh:"roll",sf:"n"}},
 {q:"El hidroplaneo por <b>goma revertida</b> se produce…",o:["Con la rueda bloqueada: el calor genera vapor y la goma vuelve a su estado sin vulcanizar","Con mucha agua y velocidad alta","Solo en pistas con goma depositada"],a:0,e:"Rueda <b>bloqueada</b> patinando (sin antiskid): vapor bajo el neumático y marcas blancas en la pista.",s:{m:"hidro",v:90,p:200,dep:2,wh:"lock",sf:"n"}},
 {q:"El hidroplaneo <b>viscoso</b>…",o:["Se da con una película muy fina sobre superficies lisas o con goma, incluso a velocidades bajas","Necesita más de 3 mm de agua","Solo ocurre con la rueda bloqueada"],a:0,e:"Basta una película fina en una superficie lisa (zona de toma con goma, pintura): puede aparecer muy por debajo de la Vp dinámica.",s:{m:"hidro",v:70,p:200,dep:.3,wh:"roll",sf:"g"}},
 {q:"¿Desde qué profundidad de agua se considera posible el hidroplaneo <b>dinámico</b>?",o:["Unos 3 mm","0,1 mm","15 mm"],a:0,e:"Hace falta agua suficiente para formar la cuña: del orden de <b>3 mm</b> (pista inundada o charcos).",s:{m:"hidro",v:140,p:200,dep:3,wh:"roll",sf:"n"}},
 {q:"Una rueda que <b>no gira</b> (justo al tocar) hidroplanea a…",o:["Menos velocidad que una que gira: 7,7 √P","La misma: 9 √P","Más velocidad: 12 √P"],a:0,e:"Rueda sin girar: <b>7,7 √P</b>. Por eso el riesgo es mayor en la toma que en el despegue.",s:{m:"hidro",v:115,p:200,dep:5,wh:"td",sf:"n"}},
 {q:"Indicación del tren <b>abajo y blocado</b>:",o:["Tres luces verdes","Una luz roja","Luces apagadas"],a:0,e:"Verde = abajo y blocado; rojo = en tránsito o sin blocar (o en desacuerdo con la palanca); apagado = arriba y blocado.",s:{m:"tren"}}];
return {t:"3D · Tren de aterrizaje, sistema hidráulico e hidroplaneo",
cap:"Tren principal esquemático de avión de transporte con escala vertical real. Circuito hidráulico a 3 000 psi con acumulador; el hidroplaneo sigue las fórmulas de examen (Vp = 9 √P y 7,7 √P) y umbrales orientativos.",
init(el){
  const m0=el.dataset.mode||"tren";
  const ctl=row("Ver",bt("data-md","tren","Tren 3D",m0==="tren")+bt("data-md","hidr","Circuito hidráulico",m0==="hidr")+bt("data-md","hidro","Hidroplaneo",m0==="hidro")+bt("data-m","quiz","Ponme a prueba"))
   +`<div data-pt>`+row("Tren",bt("data-a","up","Palanca arriba")+bt("data-a","down","Palanca abajo")+bt("data-a","grav","Extensión por gravedad")+bt("data-a","td","Toma de contacto")+bt("data-a","pump","Falla la bomba")+bt("data-a","oil","Sin aceite (solo gas)"))+`</div>`
   +`<div data-ph hidden>`+row("Rueda",sl("v","Velocidad (kt)",0,200,120,1)+sl("p","Presión del neumático (psi)",50,250,200,5)+sl("dep","Agua (mm)",0,10,4,.1))
     +row("",bt("data-wh","roll","Girando",1)+bt("data-wh","td","Sin girar (toma)")+bt("data-wh","lock","Bloqueada (sin antiskid)")+bt("data-sf","n","Pista normal",1)+bt("data-sf","g","Lisa o con goma"))+`</div>`
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Tren de aterrizaje en 3D con amortiguador, tijeras, contrafuerte y actuador; esquema hidráulico; neumático sobre pista mojada",ctl,this.cap);
  let md=m0, g=1, gT=1, gv=0, grav=false, upl=false, c=.45, ct=0, oil=true, pump=true, acc=3000, P=3000, sel="down", moving=false, qm=false;
  let V0=120, PS=200, DEP=4, WH="roll", SF="n", rot=0, flow=0;
  const S=orbit(u.c,{yaw:-38,pit:12,ar:w=>w<620?1.1:.6,hmin:340,hmax:540,pmin:-20,pmax:80,draw}); S.anim=true;
  const vp=()=>(WH==="roll"?9:7.7)*Math.sqrt(PS);
  const hstate=()=>{ if(DEP<.05) return {k:"dry",n:"Pista seca: sin hidroplaneo",mu:.7,lift:0}; const Vp=vp();
    if(WH==="lock"&&V0>25) return {k:"rev",n:"Hidroplaneo por goma revertida",mu:.12,lift:.15};
    if(DEP>=3&&V0>=Vp) return {k:"dyn",n:"Hidroplaneo dinámico total",mu:.04,lift:1};
    if(DEP>=3&&V0>=.85*Vp) return {k:"part",n:"Hidroplaneo dinámico parcial",mu:.15,lift:.5};
    if(SF==="g"&&V0>=.45*Vp) return {k:"visc",n:"Hidroplaneo viscoso",mu:.1,lift:.3};
    return {k:"wet",n:"Pista mojada: adherencia reducida",mu:.4,lift:0}; };
  const L=(p,th)=>[p[0],p[1]*Math.cos(th)-p[2]*Math.sin(th),p[1]*Math.sin(th)+p[2]*Math.cos(th)];   // local → mundo (giro sobre el eje x; el tren se recoge hacia z negativo)
  const cyl=(x,P,a,b,r,col,d,lw)=>{ g6ln(x,P,[a,b],col,lw||r*2*S.k/d,d); };
  function step(dt){ // tren
    if(grav){ if(!upl){ upl=true; } gv+=dt*1.3; g=Math.min(1,g+gv*dt); if(g>=1){ g=1; grav=false; gv=0; } moving=g<1; }
    else if(g!==gT){ const can=pump||acc>1200; if(can){ const s=dt*.3; g=gT>g?Math.min(gT,g+s):Math.max(gT,g-s); moving=true; if(!pump) acc=Math.max(1000,acc-dt*500); } else moving=false; if(g===gT) moving=false; }
    else moving=false;
    P=pump?3000:acc; flow=(flow+dt*(moving?1:0))%1e3;
    // amortiguador
    ct+=dt; const W=g>=1?1:0, base=.45*W, im=ct<3?(oil?.42*Math.exp(-ct/.28)*(1-Math.exp(-ct/.04)):.42*Math.exp(-ct/1.6)*Math.abs(Math.sin(ct*6.5))):0; c=clamp(base+im,0,1);
    rot+=dt*(WH==="roll"&&hstate().k!=="dyn"?V0*.05:WH==="roll"?V0*.012:0); }
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  function drawGear(x,S,d,nar){ const k=Math.min(S.W/(nar?8.6:12),S.H/(nar?6.6:5.8)); S.cam(k,S.W*(nar?.46:.44),S.H*(nar?.36:.34),[0,-1.2,-1.1],30); const P=S.P, th=(1-g)*TH;
    g6bg(x,S.W,S.H,"#2a4058","#7fa2c4");
    // ala/barquilla y pozo del tren
    g6pg(x,P,[[-1.6,.1,1.2],[1.6,.1,1.2],[1.6,.1,-3.2],[-1.6,.1,-3.2]],"#8d98a5",1); g6pg(x,P,[[-.8,.1,-.2],[.8,.1,-.2],[.8,.1,-3],[-.8,.1,-3]],"#2b3138",1);
    g6pg(x,P,[[-1.6,.1,1.2],[1.6,.1,1.2],[1.6,.55,1.2],[-1.6,.55,1.2]],"#a7b1bc",1);
    const sA=1.5, ax=LG-.32*c, pt=(xx,s,zz)=>P(L([xx,-s,zz||0],-th)), W3=(xx,s,zz)=>L([xx,-s,zz||0],-th);
    // ruedas (la lejana primero)
    const wheel=zc=>{ const pts=f=>{ const o=[]; for(let i=0;i<20;i++){ const a=i/20*2*Math.PI+rot*.2; o.push(W3(.55*Math.cos(a),ax+.55*Math.sin(a),zc+f)); } return o; };
      const A=pts(-.15), B=pts(.15); for(let i=0;i<20;i++){ const j=(i+1)%20; g6pg(x,P,[A[i],A[j],B[j],B[i]],i%2?"#1b1d21":"#26292e",1); } g6pg(x,P,A,"#202327",1); g6pg(x,P,B,"#2a2e33",1);
      const hub=[]; for(let i=0;i<14;i++){ const a=i/14*2*Math.PI; hub.push(W3(.3*Math.cos(a),ax+.3*Math.sin(a),zc+.16)); } g6pg(x,P,hub,"#b7c0ca",1,"#6c7682",1,d);
      const br=[]; for(let i=0;i<14;i++){ const a=i/14*2*Math.PI; br.push(W3(.2*Math.cos(a),ax+.2*Math.sin(a),zc+.17)); } g6pg(x,P,br,"#c0504d",.9); };
    const zs=[.38,-.38].sort((a,b)=>P(W3(0,ax,a))[2]-P(W3(0,ax,b))[2]); wheel(zs[0]);
    // actuador de retracción y contrafuerte plegable
    { const s0=[0,.25,.9], e=W3(0,.5,0), mid=vadd(s0,vmul(vsub(e,s0),.55)); g6ln(x,P,[s0,mid],"#5b6573",6,d); g6ln(x,P,[mid,e],"#d9dfe6",3,d); }
    { const sb=[0,.1,-1.7], e=W3(0,1.05,0), dd=vsub(e,sb), Ld=Math.hypot(dd[1],dd[2]), L0=Math.hypot(1.15,1.7)+.005, h=Math.sqrt(Math.max(0,L0*L0/4*1.0-Ld*Ld/4)), m=vadd(sb,vmul(dd,.5)), n=vnorm([0,-dd[2],dd[1]]), kn=vadd(m,vmul(n,h*(n[1]>0?1:-1)));
      g6ln(x,P,[sb,kn,e],"#7a8696",4.5,d); g6dot(x,P(kn),3.4*d,g>=1?"#2ecc71":"#ffd24d"); }
    // amortiguador: cilindro (nitrógeno arriba, aceite abajo) y pistón
    { const top=W3(0,.15), bot=W3(0,1.55); g6ln(x,P,[top,bot],"#9aa6b4",13,d); const oilT=.95-.3*c; g6ln(x,P,[W3(0,.22),W3(0,oilT)],oil?"#7cb8ff":"#7cb8ff",7,d,null,.9); if(oil) g6ln(x,P,[W3(0,oilT),W3(0,1.5)],"#d9534f",7,d,null,.9); g6ln(x,P,[W3(-.09,oilT+.2),W3(.09,oilT+.2)],"#222",2,d);
      g6ln(x,P,[W3(0,1.35),W3(0,ax)],"#e6ebf0",8,d); }
    // tijeras de torsión
    { const sB=ax-.12, h=(sB-sA)/2, kx=.12+Math.sqrt(Math.max(0,.25-h*h)); g6ln(x,P,[W3(.12,sA),W3(kx,(sA+sB)/2),W3(.12,sB)],"#ffd24d",3.2,d); g6dot(x,pt(kx,(sA+sB)/2),3*d,"#ffd24d"); }
    // eje y rueda cercana
    g6ln(x,P,[W3(0,ax,-.42),W3(0,ax,.42)],"#c9d1da",4,d); wheel(zs[1]);
    // blocaje arriba
    { const q=P([0,.1,-2.45]); x.fillStyle=g<=0.001?"#2ecc71":upl?"#ff9f43":"#9aa6b4"; x.fillRect(q[0]-5*d,q[1]-3*d,10*d,6*d); }
    const lb=(p,t,c,al)=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:nar?9:10,al:al||"l",c:c||"#12202f",bg:"rgba(255,255,255,.88)",w:700}); };
    if(g>.6){ lb(vadd(W3(0,.55),[0,0,.2]),"Nitrógeno",null,"l"); if(oil) lb(vadd(W3(0,1.25),[0,0,.25]),"Aceite + orificio",null,"l"); lb(vadd(W3(.6,1.85),[0,0,.2]),"Tijeras de torsión",null,"l"); lb([0,.6,-1.9],"Contrafuerte "+(g>=1?"(blocado abajo)":""),null,"r"); lb([0,.55,.9],"Actuador",null,"l"); }
    if(g<.4) lb([0,.4,-2.5],"Blocaje arriba"+(g<=0.001?" (cerrado)":upl?" (liberado)":""),null,"l");
    // indicador del tren
    const s=nar?.85:1, ix=S.W-150*d*s, iy=12*d; x.fillStyle="rgba(8,16,28,.86)"; x.fillRect(ix,iy,140*d*s,60*d*s); x.font=`700 ${9.5*d*s}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.fillText("TREN · palanca "+(sel==="up"?"ARRIBA":"ABAJO"),ix+6*d,iy+11*d*s);
    for(let i=0;i<3;i++){ const on=g>=.999?"#2ecc71":g>.001?"#ff3b30":"#1f262e"; x.fillStyle=on; x.beginPath(); x.arc(ix+20*d*s+i*30*d*s,iy+34*d*s,9*d*s,0,7); x.fill(); }
    x.fillStyle="#9fb0c2"; x.fillText(g>=.999?"ABAJO Y BLOCADO":g>.001?"EN TRÁNSITO":"ARRIBA",ix+6*d,iy+54*d*s); }
  function drawHyd(x,S,d,nar){ const W=S.W, H=S.H; g6bg(x,W,H,"#0f1c2b","#18293b"); const X=f=>W*f, Y=f=>H*f, fs=(nar?9:11)*d;
    x.font=`700 ${fs}px system-ui,sans-serif`; x.textBaseline="middle";
    const box=(cx,cy,w,h,t,col,sub)=>{ x.fillStyle=col||"#24384d"; x.strokeStyle="#7fa2c4"; x.lineWidth=1.4*d; x.fillRect(X(cx)-w*d/2,Y(cy)-h*d/2,w*d,h*d); x.strokeRect(X(cx)-w*d/2,Y(cy)-h*d/2,w*d,h*d); x.fillStyle="#e9f0f7"; x.textAlign="center"; x.fillText(t,X(cx),Y(cy)-(sub?6*d:0)); if(sub){ x.font=`600 ${fs*.85}px system-ui,sans-serif`; x.fillStyle="#9fb0c2"; x.fillText(sub,X(cx),Y(cy)+8*d); x.font=`700 ${fs}px system-ui,sans-serif`; } x.textAlign="left"; };
    const line=(pts,col,on)=>{ x.strokeStyle=col; x.lineWidth=3*d; x.setLineDash(on?[8*d,6*d]:[]); x.lineDashOffset=on?-flow*60*d:0; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(X(p[0]),Y(p[1])):x.moveTo(X(p[0]),Y(p[1]))); x.stroke(); x.setLineDash([]); };
    const pr="#ff5a4d", rt="#55a8ff", on=moving&&!grav, up=sel==="up";
    line([[.13,.2],[.13,.55]],rt,on&&pump);                                   // aspiración: depósito → bomba
    line([[.13,.55],[.46,.55],[.62,.55]],pr,on);                              // presión: bomba → filtro → selectora
    line([[.46,.55],[.46,.8]],pr,false); line([[.46,.55],[.46,.32]],pr,false); line([[.46,.32],[.46,.12],[.13,.12],[.13,.2]],rt,false);   // acumulador y alivio (vuelve al depósito)
    line([[.62,.5],[.76,.5],[.76,.36],[.85,.36]],up?pr:rt,on); line([[.62,.6],[.78,.6],[.78,.7],[.85,.7]],up?rt:pr,on);   // dos lados del actuador
    line([[.62,.55],[.62,.9],[.05,.9],[.05,.2],[.13,.2]],rt,on);                // retorno al depósito
    box(.13,.2,nar?74:96,40,"Depósito","#1e3a55","presurizado"); box(.13,.55,nar?66:86,38,"Bomba",pump?"#24384d":"#5a2420",pump?"EDP · 3 000 psi":"FALLO");
    box(.3,.55,nar?50:64,26,"Filtro"); box(.46,.8,nar?74:94,40,"Acumulador","#2b3550",f0(acc)+" psi"); box(.46,.32,nar?60:80,34,"Alivio","#24384d","≈ 3 500 psi");
    box(.62,.55,nar?66:90,44,"Selectora",null,up?"SUBIR":"BAJAR");
    { const ax=.85*W, y0=.32*H, y1=.74*H, cw=(nar?40:54)*d; x.fillStyle="#24384d"; x.strokeStyle="#7fa2c4"; x.lineWidth=1.4*d; x.fillRect(ax-cw/2,y0,cw,y1-y0); x.strokeRect(ax-cw/2,y0,cw,y1-y0);
      const py=y0+(y1-y0)*(.15+.7*g); x.fillStyle="#d9dfe6"; x.fillRect(ax-cw/2,py-3*d,cw,6*d); x.fillRect(ax-2*d,py,4*d,y1-py+30*d); x.fillStyle="#e9f0f7"; x.textAlign="center"; x.fillText("Actuador",ax,y0-10*d); x.font=`600 ${fs*.85}px system-ui,sans-serif`; x.fillStyle="#9fb0c2"; x.fillText(g>=1?"tren abajo":g<=0?"tren arriba":"moviéndose",ax,y1+42*d); x.font=`700 ${fs}px system-ui,sans-serif`; x.textAlign="left"; }
    box(.33,.9,nar?62:80,26,"Retorno","#1e3a55");
    x.fillStyle="#e9f0f7"; x.textAlign="left"; x.font=`800 ${fs*1.15}px system-ui,sans-serif`; x.fillText("Presión del sistema: "+f0(P)+" psi",X(.03),Y(.94)); x.textAlign="left";
    x.font=`600 ${fs*.9}px system-ui,sans-serif`; x.fillStyle="#ff8a80"; x.fillText("— presión",X(.62),Y(.94)); x.fillStyle="#8cc4ff"; x.fillText("— retorno",X(.79),Y(.94));
    if(grav){ x.fillStyle="#ffd24d"; x.fillText("Extensión por gravedad: uplocks liberados, el tren cae solo",X(.03),Y(.06)); } }
  function drawHydro(x,S,d,nar,dt){ const k=Math.min(S.W/(nar?4.4:6.5),S.H/(nar?3.6:3)); S.cam(k,S.W*.5,S.H*.62,[0,.55,0],30); const P=S.P, st=hstate(), Rw=.55, lift=st.lift*Math.min(.12,DEP*.012+.03);
    g6bg(x,S.W,S.H,"#5d7894","#b9cddf");
    g6pg(x,P,[[-4,0,-1.2],[4,0,-1.2],[4,0,1.2],[-4,0,1.2]],SF==="g"?"#4a4d52":"#3b3f45",1); if(SF==="g") for(let i=-3;i<3;i+=.7) g6pg(x,P,[[i,.001,-.35],[i+.4,.001,-.35],[i+.4,.001,.35],[i,.001,.35]],"#1d1e20",.8);
    if(DEP>.05){ const hw=Math.min(.18,DEP*.018); g6pg(x,P,[[-4,hw,-1.2],[4,hw,-1.2],[4,hw,1.2],[-4,hw,1.2]],"#3f8ed8",.35); }
    // neumático (el avión avanza hacia +x)
    const cy=Rw+lift, rim=f=>{ const o=[]; for(let i=0;i<24;i++){ const a=i/24*2*Math.PI; o.push([Rw*Math.cos(a),cy+Rw*Math.sin(a),f]); } return o; };
    const A=rim(-.2), B=rim(.2); for(let i=0;i<24;i++){ const j=(i+1)%24, sh=(i+Math.floor(rot*4))%2; g6pg(x,P,[A[i],A[j],B[j],B[i]],sh?"#1c1e22":"#2a2d33",1); } g6pg(x,P,B,"#2a2d33",1);
    { const hb=[]; for(let i=0;i<14;i++){ const a=i/14*2*Math.PI-rot; hb.push([.3*Math.cos(a),cy+.3*Math.sin(a),.21]); } g6pg(x,P,hb,"#b7c0ca",1,"#6c7682",1,d); g6ln(x,P,[[0,cy,.22],[.28*Math.cos(-rot),cy+.28*Math.sin(-rot),.22]],"#6c7682",2,d); }
    // cuña de agua, rociones y vapor
    if(DEP>.05&&V0>20){ const wl=.25+st.lift*.6; g6pg(x,P,[[Rw*.2,0,0],[Rw*.2+wl,0,0],[Rw*.2,Math.min(.2,DEP*.02)+lift*.9,0]],"#2f7fcf",.8); for(let i=0;i<14;i++){ const t=((performance.now()/1000*1.6+i/14)%1), a=[.4+t*1.6,.05+Math.sin(t*Math.PI)*.5*Math.min(1,V0/120),(i%2?1:-1)*(.25+t*.6)]; g6dot(x,P(a),2.2*d*(1-t*.6),"rgba(220,236,255,.85)"); } }
    if(st.k==="rev"){ for(let i=0;i<10;i++){ const t=((performance.now()/1000+i/10)%1); g6dot(x,P([-.2-t*1.4,.05+t*.6,(i%3-1)*.2]),(4+8*t)*d,"rgba(245,245,245,"+(.5*(1-t))+")"); } g6pg(x,P,[[-3.5,.002,-.12],[0,.002,-.12],[0,.002,.12],[-3.5,.002,.12]],"#d9dde2",.8); }
    if(st.lift>0){ const q=P([.05,lift*.5,0]); for(let i=0;i<3;i++){ g6arr(x,[q[0]+(i-1)*14*d,q[1]+8*d],[q[0]+(i-1)*14*d,q[1]-16*d],"#ffd24d",2,d); } }
    const lb=(p,t,c,bg)=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:nar?10:11.5,al:"c",c:c||"#12202f",bg:bg||"rgba(255,255,255,.9)",w:800}); };
    lb([0,cy+Rw+.35,0],st.n,st.k==="dry"||st.k==="wet"?"#12202f":"#fff",st.k==="dry"||st.k==="wet"?null:"#c0251c");
    lb([0,cy+Rw+.7,0],"Vp = "+(WH==="roll"?"9":"7,7")+" × √"+PS+" = "+f0(vp())+" kt · vas a "+V0+" kt");
    g6arr(x,P([-2.2,1.6,0]),P([-1.2,1.6,0]),"#12202f",2.4,d); }
  function draw(S,dt){ step(Math.min(.05,dt||.016)); const x=S.x, d=S.dp, nar=S.W/d<620; if(md==="tren") drawGear(x,S,d,nar); else if(md==="hidr") drawHyd(x,S,d,nar); else drawHydro(x,S,d,nar,dt); return true; }
  const say=()=>{ if(qm) return; const st=hstate();
    u.out.innerHTML=md==="tren"?`Amortiguador: el <b>nitrógeno</b> hace de muelle y el <b>aceite</b> frena el movimiento al pasar por el orificio${oil?"":" — <b>sin aceite el tren rebota</b>"}. Tijeras: mantienen la rueda alineada. Contrafuerte y blocaje abajo: el tren no se pliega en tierra. ${pump?"":"<b>Bomba fallada</b>: queda el acumulador ("+f0(acc)+" psi); si no basta, extensión por gravedad."}`
     :md==="hidr"?`La bomba (3 000 psi) envía fluido por el filtro y la antirretorno al acumulador y a la <b>selectora</b>, que lo dirige al lado de subir o bajar del actuador; el otro lado vuelve al depósito. El <b>alivio</b> protege contra sobrepresión y el <b>acumulador</b> absorbe picos y da presión de reserva.`
     :`${st.n}. Vp ${WH==="roll"?"(rueda girando) = 9":"(rueda sin girar) = 7,7"} √${PS} ≈ <b>${f0(vp())} kt</b>. Dinámico: agua ≥ ≈ 3 mm y V ≥ Vp. Viscoso: película fina en superficie lisa o con goma, a menos velocidad. Goma revertida: rueda bloqueada, vapor y marcas blancas.`; };
  const setMd=m=>{ md=m; press(u,"data-md",m); u.q("[data-pt]").hidden=m==="hidro"; u.q("[data-ph]").hidden=m!=="hidro"; if(m==="tren") S.go(-38,12); if(m==="hidro") S.go(-20,10); say(); S.kick(); };
  u.qa("[data-md]").forEach(b=>b.addEventListener("click",()=>setMd(b.dataset.md)));
  u.qa("[data-a]").forEach(b=>b.addEventListener("click",()=>{ const a=b.dataset.a;
    if(a==="up"){ sel="up"; gT=0; grav=false; upl=false; } else if(a==="down"){ sel="down"; gT=1; } else if(a==="grav"){ if(g<1){ grav=true; gv=0; sel="down"; gT=1; } }
    else if(a==="td"){ if(g>=1) ct=0; } else if(a==="pump"){ pump=!pump; if(pump) acc=3000; b.setAttribute("aria-pressed",!pump); } else if(a==="oil"){ oil=!oil; b.setAttribute("aria-pressed",!oil); ct=0; }
    say(); S.kick(); }));
  const SL={v:v=>v+" kt",p:v=>v+" psi",dep:v=>f1(v)+" mm"};
  const sv=(key,v)=>{ u.q(`[data-k="${key}"]`).value=v; u.q(`[data-o="${key}"]`).textContent=SL[key](+v); };
  Object.keys(SL).forEach(key=>u.q(`[data-k="${key}"]`).addEventListener("input",e=>{ const v=+e.target.value; if(key==="v") V0=v; else if(key==="p") PS=v; else DEP=v; sv(key,v); say(); S.kick(); }));
  u.qa("[data-wh]").forEach(b=>b.addEventListener("click",()=>{ WH=b.dataset.wh; press(u,"data-wh",WH); say(); }));
  u.qa("[data-sf]").forEach(b=>b.addEventListener("click",()=>{ SF=b.dataset.sf; press(u,"data-sf",SF); say(); }));
  const Q=quiz(u,QZ,q=>{ const s=q.s; setMd(s.m); if(s.m==="hidro"){ V0=s.v; PS=s.p; DEP=s.dep; WH=s.wh; SF=s.sf; ["v","p","dep"].forEach(key=>sv(key,{v:V0,p:PS,dep:DEP}[key])); press(u,"data-wh",WH); press(u,"data-sf",SF); }
    if(s.grav){ g=0; gT=0; sel="up"; pump=false; acc=1000; grav=true; gv=0; gT=1; sel="down"; } S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["v","p","dep"].forEach(key=>sv(key,{v:V0,p:PS,dep:DEP}[key])); setMd(md);
}};
})();

/* =====================================================================
   37 · ENGELAMIENTO EN 3D (050.09.01 y 021.07): gotas sobreenfriadas contra el borde de ataque; hielo claro, opaco (rime), mixto y escarcha;
   efecto en CL y CD; botas neumáticas (deshielo) y calefacción térmica (antihielo) con hielo de retroceso (runback).
   Rangos de examen: claro 0 a −10 °C (gotas grandes, cumuliformes, lluvia engelante); mixto −10 a −15 °C; opaco −10 a −40 °C (gotas pequeñas, estratiformes);
   por debajo de −40 °C no hay agua sobreenfriada. Formas y pérdidas aerodinámicas orientativas.
   ===================================================================== */
V.ice3d=(()=>{
const AF=(()=>{ const up=[], lo=[], t=.13, m=.02, n=34; for(let i=0;i<=n;i++){ const b=i/n*Math.PI, xi=(1-Math.cos(b))/2, yt=5*t*(.2969*Math.sqrt(xi)-.126*xi-.3516*xi*xi+.2843*xi*xi*xi-.1015*xi*xi*xi*xi), yc=xi<.4?m/.16*(.8*xi-xi*xi):m/.36*(.2+.8*xi-xi*xi); up.push([xi*2,(yc+yt)*2]); lo.push([xi*2,(yc-yt)*2]); } return {up,lo}; })();
const TYP={clear:{n:"Hielo claro (glaze)",c:"rgba(190,225,255,.72)",loss:.3,cd:1.0},mixed:{n:"Hielo mixto",c:"rgba(225,238,250,.86)",loss:.22,cd:.7},rime:{n:"Hielo opaco (rime)",c:"rgba(246,249,252,.97)",loss:.15,cd:.45},hoar:{n:"Escarcha (hoar frost)",c:"rgba(255,255,255,.9)",loss:.1,cd:.15},warm:{n:"Sin hielo: temperatura positiva",loss:0,cd:0},cold:{n:"Sin hielo: por debajo de −40 °C no hay gotas sobreenfriadas",loss:0,cd:0}};
const QZ=[
 {q:"El <b>hielo claro</b> (glaze) se forma sobre todo…",o:["Entre 0 y −10 °C con gotas grandes (cúmulos, lluvia engelante)","Entre −20 y −40 °C con gotas pequeñas","Por debajo de −40 °C"],a:0,e:"Las gotas grandes no se congelan del todo al chocar: el agua corre hacia atrás antes de helarse y forma un hielo transparente, duro y pesado.",s:{t:-5,sz:"large"}},
 {q:"El hielo <b>opaco</b> (rime) es blanco porque…",o:["Las gotas pequeñas se congelan al instante y atrapan aire","Lleva polvo","Se forma por encima de 0 °C"],a:0,e:"Gotas pequeñas que se hielan al momento en el borde de ataque: hielo poroso, quebradizo y blanco. Típico de nubes estratiformes, de −10 a −40 °C.",s:{t:-20,sz:"small"}},
 {q:"¿Por qué no hay engelamiento en nube por debajo de unos <b>−40 °C</b>?",o:["No quedan gotas sobreenfriadas: todo son cristales de hielo","Porque el aire es demasiado seco","Porque el avión va más rápido"],a:0,e:"Por debajo de ≈ −40 °C el agua se congela espontáneamente: los cristales rebotan y no se adhieren.",s:{t:-42,sz:"small"}},
 {q:"La <b>escarcha</b> (hoar frost) se forma…",o:["Por deposición del vapor sobre una superficie por debajo de 0 °C, en aire claro y húmedo","Por gotas sobreenfriadas grandes","Solo dentro de cumulonimbos"],a:0,e:"Vapor → hielo directamente (deposición): avión aparcado de noche o que baja frío desde altura a aire húmedo. Hay que quitarla antes de despegar.",s:{hoar:1}},
 {q:"Efecto aerodinámico del hielo en el ala:",o:["Baja el CL máximo, entra en pérdida a menos ángulo y sube la resistencia","Sube el CL máximo","Solo aumenta el peso"],a:0,e:"La forma y la rugosidad del hielo rompen el flujo: <b>CLmáx ↓</b>, ángulo de pérdida ↓, <b>CD ↑</b> y además más peso.",s:{t:-5,sz:"large"}},
 {q:"Las <b>botas neumáticas</b> son un sistema de…",o:["Deshielo: rompen el hielo ya formado al inflarse","Antihielo: impiden que se forme","Detección de hielo"],a:0,e:"Deshielo (de-icing): se inflan por ciclos y quiebran el hielo. Los sistemas térmicos suelen usarse como antihielo (anti-icing).",s:{t:-15,sz:"small",prot:"boot"}},
 {q:"El hielo de <b>retroceso</b> (runback) aparece…",o:["Detrás de la zona calentada, cuando el agua fundida vuelve a helarse","En el borde de ataque sin calefacción","Solo con botas neumáticas"],a:0,e:"El agua no evaporada corre hacia atrás y se congela fuera de la zona protegida: típico con antihielo térmico y gotas grandes cerca de 0 °C.",s:{t:-4,sz:"large",prot:"heat"}},
 {q:"La <b>lluvia engelante</b> se produce cuando…",o:["La lluvia de una capa cálida cae a través de una capa bajo cero (inversión)","Hay cristales de hielo a −30 °C","Hay niebla a +5 °C"],a:0,e:"Gotas grandes sobreenfriadas bajo una inversión: hielo claro <b>severo</b> que se acumula muy deprisa. Sal de ella (normalmente subiendo a la capa cálida si es posible).",s:{t:-3,sz:"sld"}},
 {q:"Comparadas con gotas pequeñas, las gotas <b>grandes</b> (SLD)…",o:["Impactan más atrás en el perfil, incluso fuera de la zona protegida","Impactan solo en el punto de remanso","No se congelan nunca"],a:0,e:"Tienen más inercia: no siguen las líneas de corriente y chocan más atrás, donde no hay protección.",s:{t:-6,sz:"sld"}},
 {q:"Rango típico del hielo <b>mixto</b>:",o:["−10 a −15 °C","0 a −5 °C","−30 a −40 °C"],a:0,e:"Entre −10 y −15 °C conviven gotas grandes y pequeñas: mezcla de claro y opaco.",s:{t:-12,sz:"large"}}];
return {t:"3D · Engelamiento: hielo claro, opaco y escarcha, efecto en CL/CD y protección",
cap:"Perfil alar esquemático con gotas sobreenfriadas. El tipo de hielo depende de la temperatura y del tamaño de las gotas (rangos de examen); la forma, el ritmo de acumulación y la pérdida de CL son orientativos.",
init(el){
  const ctl=row("Nube",sl("t","Temperatura (°C)",-45,5,-5,1)+bt("data-sz","small","Gotas pequeñas (estratos)")+bt("data-sz","large","Gotas grandes (cúmulos)",1)+bt("data-sz","sld","Lluvia engelante / SLD"))
   +row("",bt("data-hoar","1","Escarcha (aire claro)")+bt("data-pr","boot","Botas neumáticas")+bt("data-pr","heat","Antihielo térmico")+bt("data-a","clean","Quitar hielo")+bt("data-m","quiz","Ponme a prueba"))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Perfil de ala en 3D con gotas que impactan y forman hielo claro, opaco o escarcha, con botas neumáticas y antihielo térmico",ctl,this.cap);
  let cl0=0, T=-5, sz="large", hoar=false, prot="", ice=0, rb=0, boot=0, qm=false, frag=[];
  const drops=[]; for(let i=0;i<70;i++) drops.push({x:-4+Math.random()*4,y:(Math.random()-.5)*1.4,z:(Math.random()-.5)*2.2,s:.8+Math.random()*.5});
  const S=orbit(u.c,{yaw:-20,pit:9,ar:w=>w<620?1.05:.58,hmin:330,hmax:520,pmin:-30,pmax:70,draw,hd:"ice",ex:{AF,typ:()=>typ(),rate:()=>rate(),sev:()=>sev(),TYP},st:()=>({T,sz,hoar:hoar?1:0,prot,cl0})}); S.anim=true;
  const typ=()=>hoar?"hoar":T>0?"warm":T<=-40?"cold":sz==="sld"?(T>-15?"clear":"mixed"):sz==="large"?(T>-10?"clear":T>-15?"mixed":"rime"):(T>-5?"mixed":"rime");
  const rate=()=>{ const ty=typ(); if(ty==="warm"||ty==="cold") return 0; if(ty==="hoar") return .05; return {small:.035,large:.07,sld:.12}[sz]*(1-Math.abs(T+8)/60); };
  const sev=()=>{ const r=rate(); return r>.09?"severo":r>.05?"moderado":r>0?"ligero":"—"; };
  const ALPHA=4*R, rotA=p=>[p[0]*Math.cos(ALPHA)+p[1]*Math.sin(ALPHA)-1,-p[0]*Math.sin(ALPHA)+p[1]*Math.cos(ALPHA)];
  const iceShape=(ty,th)=>{ if(th<.01) return null; const U=AF.up, Lo=AF.lo, h=th;
    if(ty==="hoar"){ const pts=U.slice(2,30).map(p=>[p[0],p[1]+.025*h]); return pts.concat(U.slice(2,30).reverse()); }
    if(ty==="rime") return [U[5],[U[2][0]-.05*h,U[2][1]+.02*h],[-.34*h,-.01],[Lo[2][0]-.05*h,Lo[2][1]-.02*h],Lo[5],Lo[2],Lo[0],U[2]];
    if(ty==="clear") return [U[7],[U[4][0]-.1*h,U[4][1]+.26*h],[U[2][0]-.16*h,U[2][1]+.18*h],[-.07*h,0],[Lo[2][0]-.14*h,Lo[2][1]-.16*h],[Lo[4][0]-.08*h,Lo[4][1]-.22*h],Lo[7],Lo[2],Lo[0],U[2]];
    return [U[6],[U[3][0]-.08*h,U[3][1]+.15*h],[-.2*h,.03],[Lo[3][0]-.08*h,Lo[3][1]-.13*h],Lo[6],Lo[2],Lo[0],U[2]]; };
  function draw(S,dt){ dt=Math.min(.05,dt||.016); const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620, ty=typ();
    const k=Math.min(W/(nar?3.6:4.6),H/(nar?3:2.5)); S.cam(k,W*(nar?.5:.42),H*.44,[-.2,0,0],30); const P=S.P;
    g6bg(x,W,H,ty==="warm"?"#6f8aa6":"#56708c","#c3d2e0");
    // acumulación y protección
    if(prot==="heat"){ ice=Math.max(0,ice-dt*.5); if(rate()>0&&ty!=="hoar"&&T>-10) rb=Math.min(1,rb+dt*.04); }
    else ice=Math.min(1,ice+dt*rate());
    if(prot==="boot"){ boot+=dt; const ph=boot%3; if(ph<.6&&ice>.25){ for(let i=0;i<6;i++) frag.push({x:-.2,y:(Math.random()-.5)*.3,z:(Math.random()-.5)*2,vx:1.5+Math.random()*2,vy:(Math.random()-.5)*.8,t:0}); ice=.12; } }
    // perfil extruido (tramo z −2,2 … 2,2)
    const Z0=-1.1, Z1=1.1, prof=AF.up.slice().reverse().concat(AF.lo.slice(1)).map(rotA), sec=z=>prof.map(p=>[p[0],p[1],z]);
    const near=P([0,0,Z1])[2]>P([0,0,Z0])[2]?Z1:Z0, far=near===Z1?Z0:Z1;
    g6pg(x,P,sec(far),"#7f8a96",1);
    const Q=[]; for(let i=0;i<prof.length-1;i++){ const a=prof[i], b=prof[i+1], q=[[a[0],a[1],Z0],[b[0],b[1],Z0],[b[0],b[1],Z1],[a[0],a[1],Z1]], n=vnorm([b[1]-a[1],-(b[0]-a[0]),0]); Q.push({q,z:P([(a[0]+b[0])/2,(a[1]+b[1])/2,0])[2],sh:.55+.45*Math.max(0,vdot(n,vnorm([.3,.9,.3]))),le:Math.min(a[0],b[0])<-.85}); }
    Q.sort((a,b)=>a.z-b.z).forEach(f=>{ const hot=prot==="heat"&&f.le; g6pg(x,P,f.q,hot?`rgb(${230*f.sh|0},${120*f.sh|0},${70*f.sh|0})`:`rgb(${180*f.sh|0},${188*f.sh|0},${198*f.sh|0})`,1); });
    // botas neumáticas (inflándose)
    if(prot==="boot"){ const inf=(boot%3)<.6?Math.sin((boot%3)/.6*Math.PI):0; for(const zz of [-.6,.5]) g6ln(x,P,[[-1.02-.03*inf,-.05,zz-.5],[-1.02-.03*inf,-.05,zz+.5]],"#2a2e33",7+6*inf,d); }
    // hielo
    const sh=iceShape(ty,ice); if(sh){ const s2=sh.map(rotA), cap=z=>s2.map(p=>[p[0],p[1],z]); g6pg(x,P,cap(far),TYP[ty].c,1); for(let i=0;i<s2.length-1;i++){ const a=s2[i], b=s2[i+1]; g6pg(x,P,[[a[0],a[1],Z0],[b[0],b[1],Z0],[b[0],b[1],Z1],[a[0],a[1],Z1]],TYP[ty].c,.55); } g6pg(x,P,cap(near),TYP[ty].c,1,"rgba(120,150,180,.6)",1,d); }
    if(rb>.02){ const p=rotA(AF.up[9]); g6ln(x,P,[[p[0],p[1]+.02*rb,Z0],[p[0],p[1]+.02*rb,Z1]],"rgba(200,230,255,.9)",3+5*rb,d); }
    g6pg(x,P,sec(near),"#a9b3bf",1,"#59636f",1,d);
    // gotas sobreenfriadas
    if(ty!=="warm"&&ty!=="cold"&&ty!=="hoar"){ const lim={small:.06,large:.2,sld:.38}[sz], rad={small:1.2,large:2,sld:2.8}[sz];
      drops.forEach(p=>{ p.x+=dt*2.6*p.s; let y=p.y; const hit=Math.abs(p.y)<lim; if(p.x>-1.6&&!hit){ const f=cl((p.x+1.6)/.6,0,1); y=p.y+Math.sign(p.y||1)*.35*f*(sz==="small"?1.4:sz==="large"?.8:.4)*(1-Math.abs(p.y)/1); }
        if(hit&&p.x>-1.05){ p.x=-4; p.y=(Math.random()-.5)*1.4; } if(p.x>1.4){ p.x=-4; p.y=(Math.random()-.5)*1.4; } g6dot(x,P([p.x,y,p.z]),rad*d,"#2f7fcf",.85); }); }
    if(ty==="hoar"){ for(let i=0;i<30;i++){ const p=rotA(AF.up[3+i%26]); g6dot(x,P([p[0],p[1]+.03,-1+i*.07]),1.4*d,"#fff",.9); } }
    frag=frag.filter(f=>{ f.t+=dt; f.x+=f.vx*dt; f.y+=f.vy*dt; const q=P(rotA([f.x+1,f.y]).concat([f.z])); g6pg(x,p=>p,[[q[0],q[1]],[q[0]+5*d,q[1]+2*d],[q[0]+2*d,q[1]+5*d]],"#f4f8fb",1-f.t); return f.t<1; });
    const lb=(p,t,c,bg,al)=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:nar?10:11,al:al||"c",c:c||"#12202f",bg:bg||"rgba(255,255,255,.9)",w:800}); };
    lb([-1,.62,Z1],TYP[ty].n+(rate()>0&&ty!=="hoar"?" · "+sev():""),"#12202f");
    if(prot==="heat") lb([-.6,-.45,Z1],"Borde calentado (antihielo)"+(rb>.05?" · hielo de retroceso detrás":""),"#fff","#b3261e");
    if(prot==="boot") lb([-.6,-.45,Z1],"Botas: se inflan por ciclos y rompen el hielo (deshielo)","#fff","#24384d");
    // gráfica CL–α: limpio y con hielo
    const loss=(TYP[ty].loss||0)*ice, gw=Math.min(210*d,W*.4), gh=Math.min(120*d,H*.32), gx=W-gw-10*d, gy=H-gh-10*d; x.fillStyle="rgba(8,16,28,.84)"; x.fillRect(gx,gy,gw,gh);
    const cx=a=>gx+16*d+(gw-26*d)*a/22, cy=c=>gy+gh-16*d-(gh-30*d)*c/1.7, curv=(cm,as,col)=>{ x.strokeStyle=col; x.lineWidth=2*d; x.beginPath(); for(let a=0;a<=22;a+=.5){ const c=a<=as?cm*a/as:cm*Math.max(.55,1-.09*(a-as)); a?x.lineTo(cx(a),cy(c)):x.moveTo(cx(a),cy(c)); } x.stroke(); };
    curv(1.55,16,"#9fb0c2"); if(loss>.005) curv(1.55*(1-loss),16-14*loss,"#55d0ff");
    x.font=`700 ${9*d}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.fillText("CL–α  · limpio",gx+6*d,gy+11*d); if(loss>.005){ x.fillStyle="#55d0ff"; x.fillText("con hielo: CLmáx −"+f0(loss*100)+" % · CD +"+f0((TYP[ty].cd||0)*ice*100)+" %",gx+6*d,gy+23*d); }
    return true; }
  const say=()=>{ if(qm) return; const ty=typ();
    u.out.innerHTML=ty==="warm"?"Temperatura positiva: las gotas no se congelan en el ala (salvo que el avión venga muy frío de altura)."
     :ty==="cold"?"A −40 °C o menos la nube es de <b>cristales de hielo</b>: rebotan y no se adhieren. No hay engelamiento estructural."
     :ty==="hoar"?"<b>Escarcha</b>: el vapor se deposita directamente como hielo sobre una superficie bajo 0 °C, en aire claro y húmedo. Fina pero rugosa: reduce el CLmáx. Quítala antes del despegue."
     :`<b>${TYP[ty].n}</b> a ${T} °C con ${sz==="small"?"gotas pequeñas":sz==="large"?"gotas grandes":"gotas muy grandes (SLD / lluvia engelante)"}: engelamiento ${sev()}. `
      +(ty==="clear"?"Las gotas tardan en congelarse y el agua corre hacia atrás: hielo transparente, duro, pesado, con <b>cuernos</b> que destrozan el flujo.":ty==="rime"?"Las gotas se hielan al momento y atrapan aire: hielo blanco, quebradizo, en punta en el borde de ataque.":"Mezcla de claro y opaco.")
      +(sz==="sld"?" Las gotas grandes impactan <b>más atrás</b>, incluso fuera de la zona protegida.":""); };
  const sv=v=>{ u.q('[data-k="t"]').value=v; u.q('[data-o="t"]').textContent=v+" °C"; };
  u.q('[data-k="t"]').addEventListener("input",e=>{ T=+e.target.value; sv(T); say(); });
  u.qa("[data-sz]").forEach(b=>b.addEventListener("click",()=>{ sz=b.dataset.sz; hoar=false; u.q("[data-hoar]").setAttribute("aria-pressed","false"); press(u,"data-sz",sz); say(); }));
  u.q("[data-hoar]").addEventListener("click",e=>{ hoar=!hoar; e.currentTarget.setAttribute("aria-pressed",hoar); ice=0; say(); });
  u.qa("[data-pr]").forEach(b=>b.addEventListener("click",()=>{ prot=prot===b.dataset.pr?"":b.dataset.pr; press(u,"data-pr",prot||"none"); rb=0; boot=0; say(); }));
  u.q('[data-a="clean"]').addEventListener("click",()=>{ cl0++; ice=0; rb=0; frag=[]; });
  const Q=quiz(u,QZ,q=>{ const s=q.s; hoar=!!s.hoar; if(s.t!=null){ T=s.t; sv(T); } if(s.sz){ sz=s.sz; press(u,"data-sz",sz); } u.q("[data-hoar]").setAttribute("aria-pressed",hoar); prot=s.prot||""; press(u,"data-pr",prot||"none"); ice=s.prot==="heat"?0:.7; rb=s.prot==="heat"?.8:0; boot=0; });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  sv(T); say();
}};
})();

/* =====================================================================
   38 · MAGNETISMO TERRESTRE EN 3D (061 y 022.03): globo con el dipolo inclinado, líneas de campo, ecuador magnético (aclínica) y agónica;
   en el punto elegido: campo total, componentes H y Z, inclinación (dip) y variación, con la aguja suspendida. Modelo de dipolo:
   polo geomagnético norte ≈ 80,8° N 72,7° W; tan(dip) = 2·tan(latitud magnética). Variaciones reales distintas (el campo no es un dipolo puro).
   ===================================================================== */
V.mag3d=(()=>{
const PLA=80.8*R, PLO=-72.7*R;
const sph=(la,lo)=>[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)];
const M3=sph(PLA,PLO), E1=vnorm(vcross([0,1,0],M3)), E2=vcross(M3,E1);
const mag=(lm,pm,r)=>vadd(vadd(vmul(E1,r*Math.cos(lm)*Math.cos(pm)),vmul(E2,r*Math.cos(lm)*Math.sin(pm))),vmul(M3,r*Math.sin(lm)));
const LINES=(()=>{ const o=[]; for(const L of [1.35,1.8,2.6]) for(let k=0;k<8;k++){ const pm=k/8*2*Math.PI, l0=Math.acos(Math.sqrt(1/L)), pts=[]; for(let i=0;i<=40;i++){ const lm=-l0+2*l0*i/40; pts.push(mag(lm,pm,L*Math.cos(lm)*Math.cos(lm))); } o.push(pts); } return o; })();
const CITIES=[["Madrid",40.4,-3.7],["Ecuador magnético (Perú)",-11,-75],["Oslo",59.9,10.7],["Resolute (Canadá)",74.7,-95],["Sídney",-33.9,151.2],["Singapur",1.3,103.8]];
const QZ=[
 {q:"En el <b>ecuador magnético</b> la inclinación (dip) es…",o:["0°","45°","90°"],a:0,e:"Ecuador magnético = línea <b>aclínica</b>: dip 0°, la aguja queda horizontal y H es máxima.",s:{la:-11,lo:-75}},
 {q:"La componente horizontal <b>H</b> del campo es máxima…",o:["En el ecuador magnético","En los polos magnéticos","A 45° de latitud"],a:0,e:"H = T·cos(dip): máxima con dip 0° (ecuador magnético) y nula en los polos magnéticos.",s:{la:-11,lo:-75}},
 {q:"Las líneas que unen puntos de igual <b>variación</b> se llaman…",o:["Isogónicas (la de variación 0: agónica)","Isoclinas","Isodinámicas"],a:0,e:"Isogónicas = igual variación; agónica = variación 0. Isoclinas = igual inclinación; aclínica = dip 0.",s:{la:40.4,lo:-3.7}},
 {q:"Cerca de los polos magnéticos la brújula es poco fiable porque…",o:["La componente horizontal H es muy pequeña","La componente vertical Z es nula","La variación es siempre 0"],a:0,e:"Con dip grande casi todo el campo es vertical: la fuerza que orienta la aguja (H) es muy débil y los errores crecen.",s:{la:74.7,lo:-95}},
 {q:"Con un campo dipolar, la inclinación se relaciona con la latitud magnética así:",o:["tan(dip) = 2·tan(latitud magnética)","dip = latitud magnética","sen(dip) = 2·sen(latitud)"],a:0,e:"Por eso el dip crece deprisa: a 45° de latitud magnética ya es ≈ 63°.",s:{la:45,lo:-73}},
 {q:"La <b>variación</b> (declinación) es…",o:["El ángulo entre el norte verdadero y el magnético en un lugar","El ángulo entre el norte magnético y el de la brújula","El ángulo de la aguja con la horizontal"],a:0,e:"Variación: verdadero ↔ magnético (depende del lugar y cambia con los años). Desvío: magnético ↔ brújula (lo causa el propio avión). Dip: con la horizontal.",s:{la:40.4,lo:-3.7}},
 {q:"En el hemisferio <b>norte</b>, el extremo norte de una aguja libre…",o:["Apunta hacia abajo (dip positivo)","Apunta hacia arriba","Queda horizontal"],a:0,e:"En el norte el campo entra en la Tierra: el extremo norte de la aguja baja. Por eso la brújula de avión es pendular, con el centro de gravedad desplazado.",s:{la:59.9,lo:10.7}},
 {q:"El <b>desvío</b> (deviation) de la brújula…",o:["Lo producen los campos magnéticos del propio avión y cambia con el rumbo","Es igual en todos los rumbos","Es la diferencia entre norte verdadero y magnético"],a:0,e:"Se compensa en la compensación de la brújula (compass swing) y lo residual va en la tablilla de desvíos.",s:{la:40.4,lo:-3.7}},
 {q:"¿Coinciden los polos magnéticos con los geográficos?",o:["No, y además se desplazan con el tiempo","Sí, siempre","Solo el polo sur"],a:0,e:"El eje magnético está inclinado ≈ 10° respecto al de giro y los polos se mueven cada año: por eso las cartas indican la variación y su cambio anual.",s:{la:80.8,lo:-72.7}},
 {q:"En el ecuador magnético, los errores de aceleración y viraje de la brújula…",o:["Son nulos (no hay componente Z)","Son máximos","Solo hay error de viraje"],a:0,e:"Los errores ANDS y UNOS nacen de la componente vertical Z, que es nula en el ecuador magnético. Practícalos en el visor de la brújula.",s:{la:-11,lo:-75}}];
return {t:"3D · Magnetismo terrestre: líneas de campo, inclinación (dip), H y Z, y variación",
cap:"Modelo de dipolo inclinado (polo geomagnético norte ≈ 80,8° N 72,7° W). Sirve para entender el dip, H/Z y la idea de variación; la variación real del modelo mundial (WMM) es distinta. Errores ANDS/UNOS: visor de la brújula.",
init(el){
  const ctl=row("Lugar",sl("la","Latitud (°)",-85,85,40.4,.1)+sl("lo","Longitud (°)",-180,180,-3.7,.1))
   +row("",`<select data-sel aria-label="Lugar">${CITIES.map((c,i)=>`<option value="${i}">${c[0]}</option>`).join("")}</select>`+bt("data-ly","1","Líneas de campo",1)+bt("data-m","quiz","Ponme a prueba"))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Globo terrestre en 3D con el dipolo magnético inclinado, líneas de campo y la aguja de una brújula en el lugar elegido",ctl,this.cap);
  let la=40.4, lo=-3.7, fl=true, qm=false;
  const S=orbit(u.c,{yaw:10,pit:18,ar:w=>w<620?1.05:.6,hmin:340,hmax:540,pmin:-80,pmax:80,draw});
  const field=()=>{ const r=sph(la*R,lo*R), md=vdot(M3,r), B=vmul(vsub(vmul(r,3*md),M3),-1), Zd=-vdot(B,r), Hv=vsub(B,vmul(r,vdot(B,r))), Hm=Math.hypot(...Hv), nn=[-Math.sin(la*R)*Math.sin(lo*R),Math.cos(la*R),-Math.sin(la*R)*Math.cos(lo*R)], ee=[Math.cos(lo*R),0,-Math.sin(lo*R)];
    return {r,B,Hv,Hm,Zd,T:Math.hypot(...B),lm:Math.asin(md)/R,dip:Math.atan2(Zd,Hm)/R,vr:Math.atan2(vdot(Hv,ee),vdot(Hv,nn))/R,nn,ee}; };
  function draw(S){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620, F=field();
    const k=Math.min(W,H)/(nar?6.8:6.2); S.cam(k,W*(nar?.6:.56),H*.54,[0,0,0],40); const P=S.P, E=S.eye;
    g6bg(x,W,H,"#050b16","#0f1d30");
    const fr=p=>vdot(p,E)>0;   // cara visible
    const vis=p=>{ const dd=vdot(p,E); if(Math.hypot(...p)<=1.001) return dd>0; return !(dd<0&&Math.hypot(...vsub(p,vmul(E,dd)))<1); };
    const seg=(pts,col,w,front,dash)=>{ let cur=[]; const flush=()=>{ if(cur.length>1) g6ln(x,P,cur,col,w,d,dash); cur=[]; }; pts.forEach(p=>{ const v=vis(p); if(v===front) cur.push(p); else flush(); }); flush(); };
    // líneas de campo (detrás del globo)
    if(fl) LINES.forEach(L=>{ seg(L,"rgba(255,140,90,.25)",1.2,false); });
    // globo
    { const c=P([0,0,0]), r=k*1; const g=x.createRadialGradient(c[0]-r*.35,c[1]-r*.35,r*.1,c[0],c[1],r); g.addColorStop(0,"#3c7fbf"); g.addColorStop(1,"#0d2b4d"); x.fillStyle=g; x.beginPath(); x.arc(c[0],c[1],r,0,7); x.fill(); }
    for(let a=-60;a<=60;a+=30){ const pts=[]; for(let o=-180;o<=180;o+=6) pts.push(sph(a*R,o*R)); seg(pts,"rgba(200,220,240,.28)",1,true); }
    for(let o=-180;o<180;o+=30){ const pts=[]; for(let a=-90;a<=90;a+=6) pts.push(sph(a*R,o*R)); seg(pts,"rgba(200,220,240,.22)",1,true); }
    // ecuador magnético (aclínica) y agónica (dipolo: meridiano que pasa por ambos polos)
    { const pts=[]; for(let i=0;i<=72;i++) pts.push(mag(0,i/72*2*Math.PI,1.003)); seg(pts,"#ffd24d",2.2,true); }
    { const pts=[]; for(let a=-90;a<=90;a+=4) pts.push(sph(a*R,PLO)); for(let a=90;a>=-90;a-=4) pts.push(sph(a*R,PLO+Math.PI)); seg(pts,"#6ee7a0",1.8,true,[5,4]); }
    // ejes
    g6ln(x,P,[[0,-1.35,0],[0,1.35,0]],"#e9f0f7",1.5,d,[4,3]); g6ln(x,P,[vmul(M3,-1.35),vmul(M3,1.35)],"#ff6b6b",2,d);
    const lb=(p,t,c,al,bg)=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:nar?9:10,al:al||"c",c:c||"#e9f0f7",bg:bg||"rgba(8,16,28,.82)",w:700}); };
    lb([0,1.48,0],"N geográfico"); lb(vmul(M3,1.5),"N magnético","#ff8a80"); if(!nar){ const q=mag(0,1.2,1.08); lb(q,"Ecuador magnético (dip 0°)","#ffd24d"); lb(sph(-30*R,PLO),"Agónica (variación 0)","#6ee7a0"); }
    // líneas de campo (delante)
    if(fl) LINES.forEach(L=>{ seg(L,"rgba(255,140,90,.75)",1.4,true); const m=L[20], n=L[22]; if(vis(m)){ const a=P(L[19]), b=P(n); g6arr(x,a,b,"rgba(255,160,110,.9)",1.2,d); } });
    // lugar elegido: vectores
    { const r=F.r, s=.5/Math.max(.6,F.T), p0=vmul(r,1.0), q0=P(p0), vis=fr(r);
      g6dot(x,q0,4.2*d,vis?"#ffffff":"rgba(255,255,255,.4)");
      if(vis){ const pH=vadd(p0,vmul(F.Hv,s)), pZ=vadd(p0,vmul(r,-F.Zd*s)), pB=vadd(p0,vmul(F.B,s)), pN=vadd(p0,vmul(F.nn,.4));
        g6arr(x,q0,P(pN),"#ffd24d",1.6,d); g6arr(x,q0,P(pH),"#6ee7a0",2.4,d); g6arr(x,q0,P(pZ),"#ff6b6b",2.4,d); g6arr(x,q0,P(pB),"#ffffff",2.8,d);
        if(!nar){ lb(vadd(pH,vmul(F.Hv,.12)),"H","#6ee7a0"); lb(vadd(pZ,vmul(r,-.08)),"Z","#ff6b6b"); lb(vadd(pN,vmul(F.nn,.1)),"N verdadero","#ffd24d"); } } }
    // recuadro: aguja suspendida (vista lateral) y brújula (vista desde arriba)
    { const s=nar?.68:1, bw=150*d*s, bh=118*d*s, bx=8*d, by=8*d; x.fillStyle="rgba(8,16,28,.86)"; x.fillRect(bx,by,bw,bh*2+8*d);
      x.font=`700 ${9.5*d*s}px system-ui,sans-serif`; x.fillStyle="#cfd8e3"; x.fillText("Aguja libre (de lado)",bx+8*d,by+12*d*s); x.fillText("Brújula (desde arriba)",bx+8*d,by+bh+20*d*s);
      const cx=bx+bw/2, cy=by+bh*.58, L=bw*.36, I=F.dip*R; x.strokeStyle="rgba(200,220,240,.4)"; x.lineWidth=d; x.beginPath(); x.moveTo(cx-L*1.1,cy); x.lineTo(cx+L*1.1,cy); x.stroke();
      x.lineWidth=4*d; x.strokeStyle="#ff6b6b"; x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx+L*Math.cos(I),cy+L*Math.sin(I)); x.stroke(); x.strokeStyle="#cfd8e3"; x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx-L*Math.cos(I),cy-L*Math.sin(I)); x.stroke();
      g6dot(x,[cx,cy],3*d,"#fff"); x.fillStyle="#ffd24d"; x.font=`800 ${11*d*s}px system-ui,sans-serif`; x.fillText("dip "+f1(F.dip)+"°",bx+8*d,by+bh-6*d);
      const c2=[bx+bw/2,by+bh+8*d+bh*.56], r2=bw*.3, vr=F.vr*R; x.strokeStyle="rgba(200,220,240,.5)"; x.lineWidth=1.2*d; x.beginPath(); x.arc(c2[0],c2[1],r2,0,7); x.stroke();
      g6arr(x,c2,[c2[0],c2[1]-r2],"#ffd24d",1.6,d); g6arr(x,c2,[c2[0]+r2*Math.sin(vr),c2[1]-r2*Math.cos(vr)],"#6ee7a0",2.4,d);
      x.font=`800 ${11*d*s}px system-ui,sans-serif`; x.fillStyle="#6ee7a0"; x.fillText("var. "+f1(Math.abs(F.vr))+"° "+(F.vr>=0?"E":"W"),bx+8*d,by+bh*2+2*d); }
    return false; }
  const say=()=>{ if(qm) return; const F=field(), hr=Math.cos(F.lm*R), use=Math.abs(F.dip)>80?"<b>brújula inutilizable</b>":Math.abs(F.dip)>70?"<b>brújula lenta y poco fiable</b>":"brújula utilizable";
    u.out.innerHTML=`Latitud magnética ${f1(F.lm)}° → <b>dip ${f1(F.dip)}°</b> (tan dip = 2·tan ${f1(F.lm)}°), extremo norte de la aguja ${F.dip>=0?"hacia abajo":"hacia arriba"}. H = ${f0(hr*100)} % de la del ecuador; Z ${Math.abs(F.dip)<1?"≈ 0":F.dip>0?"hacia abajo":"hacia arriba"}: ${use}. Variación del modelo dipolar: <b>${f1(Math.abs(F.vr))}° ${F.vr>=0?"E":"W"}</b> (la real, del modelo mundial WMM, es distinta: en Madrid hoy está muy cerca de 0°). Los errores de aceleración (ANDS) y de viraje (UNOS) dependen de Z: practícalos en el visor de la brújula.`; };
  const sv=(key,v)=>{ u.q(`[data-k="${key}"]`).value=v; u.q(`[data-o="${key}"]`).textContent=f1(Math.abs(v))+"° "+(key==="la"?(v>=0?"N":"S"):(v>=0?"E":"W")); };
  u.q('[data-k="la"]').addEventListener("input",e=>{ la=+e.target.value; sv("la",la); say(); S.kick(); });
  u.q('[data-k="lo"]').addEventListener("input",e=>{ lo=+e.target.value; sv("lo",lo); say(); S.kick(); });
  const goTo=(a,o)=>{ la=a; lo=o; sv("la",la); sv("lo",lo); S.go(o,Math.max(-60,Math.min(60,a*.6))); say(); S.kick(); };
  u.q("[data-sel]").addEventListener("change",e=>{ const c=CITIES[+e.target.value]; goTo(c[1],c[2]); });
  u.q("[data-ly]").addEventListener("click",e=>{ fl=!fl; e.currentTarget.setAttribute("aria-pressed",fl); S.kick(); });
  const Q=quiz(u,QZ,q=>goTo(q.s.la,q.s.lo));
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  goTo(la,lo);
}};
})();
}


/* =====================================================================
   SERIE 7 · 081 estabilidad lateral, flecha y vuelo transónico · 033 ETP/PNR con alternativos ETOPS · 022 machmetro y perfil IAS/Mach
   ===================================================================== */
{
const g7bg=(x,W,H,a,b)=>{ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; x.fillRect(0,0,W,H); };
const g7ln=(x,P,pts,col,w,d,dash,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
const g7pg=(x,P,pts,col,a,sc,sw,d)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(sc){ x.globalAlpha=1; x.strokeStyle=sc; x.lineWidth=(sw||1)*(d||1); x.stroke(); } x.globalAlpha=1; };
const g7dot=(x,q,r,col,a)=>{ if(!q) return; x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],r,0,7); x.fill(); x.globalAlpha=1; };
const g7arr=(x,a,b,col,w,d)=>{ x.strokeStyle=col; x.fillStyle=col; x.lineWidth=w*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); const an=Math.atan2(b[1]-a[1],b[0]-a[0]), L=(5+2*w)*d; x.beginPath(); x.moveTo(b[0],b[1]); x.lineTo(b[0]-L*Math.cos(an-.42),b[1]-L*Math.sin(an-.42)); x.lineTo(b[0]-L*Math.cos(an+.42),b[1]-L*Math.sin(an+.42)); x.closePath(); x.fill(); };
const f2=v=>(Math.round(v*100)/100).toFixed(2).replace(".",",");
const f3=v=>(Math.round(v*1000)/1000).toFixed(3).replace(".",",");
/* rota un punto: alabeo (eje x), cabeceo (eje z) y guiñada (eje y) */
const rot=(p,yaw,pit,rol)=>{ let [X,Y,Z]=p; const cr=Math.cos(rol), sr=Math.sin(rol); let y1=Y*cr-Z*sr, z1=Y*sr+Z*cr; const cp=Math.cos(pit), sp=Math.sin(pit); let x2=X*cp-y1*sp, y2=X*sp+y1*cp; const cy=Math.cos(yaw), sy=Math.sin(yaw); return [x2*cy+z1*sy,y2,-x2*sy+z1*cy]; };
/* caras con profundidad: se ordenan y se pintan con luz plana */
const LGT=vnorm([.35,.9,.45]);
function faces(x,P,F,d,edge){ const L=F.map(f=>{ const q=f.p.map(P); let z=0; q.forEach(v=>z+=v[2]); const a=vsub(f.p[1],f.p[0]), b=vsub(f.p[2],f.p[0]); let n=vnorm(vcross(a,b)); const sh=.5+.5*Math.abs(vdot(n,LGT)); return {q,z:z/q.length,c:f.c,sh,a:f.a}; }).sort((a,b)=>a.z-b.z);
  L.forEach(f=>{ const c=f.c; x.globalAlpha=f.a==null?1:f.a; x.fillStyle=typeof c==="string"?c:`rgb(${c[0]*f.sh|0},${c[1]*f.sh|0},${c[2]*f.sh|0})`; x.beginPath(); f.q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(edge){ x.strokeStyle=edge; x.lineWidth=.6*d; x.stroke(); } }); x.globalAlpha=1; }

/* =====================================================================
   39 · 081 · ESTABILIDAD LATERAL, FLECHA Y VUELO TRANSÓNICO EN 3D
   Pestaña A: reactor con diedro, flecha y resbalamiento β → momento de alabeo recuperador (efecto diedro), Dutch roll con y sin amortiguador
   de guiñada y pérdida en punta de plano. Pestaña B: perfil supercrítico de M 0,70 a 1,05 → bolsa supersónica, onda normal, separación
   (shock stall), retroceso del centro de presiones (Mach tuck) y Mach trim. Modelo cualitativo con números de examen.
   ===================================================================== */
V.swp3d=(()=>{
const QA=[
 {q:"Con <b>resbalamiento</b> hacia la derecha, el diedro hace que…",o:["El plano derecho (de barlovento) tenga más ángulo de ataque y el avión alabee a la izquierda","El plano izquierdo tenga más sustentación","No haya momento de alabeo"],a:0,e:"El viento llega por la derecha: con diedro, el plano de ese lado ve más ángulo de ataque, sustenta más y <b>levanta</b> el ala: momento de alabeo que corrige la inclinación (efecto diedro).",s:{tab:"a",dih:6,sw:0,b:10}},
 {q:"La <b>flecha</b> (sweepback) contribuye a la estabilidad lateral porque…",o:["El plano adelantado por el resbalamiento ve más componente normal del viento y sustenta más","Reduce la superficie alar","Aumenta la resistencia inducida"],a:0,e:"Al resbalar, el plano de barlovento queda «menos en flecha» frente al viento: más velocidad normal al borde de ataque y más sustentación. Efecto diedro: <b>≈ 10° de flecha equivalen a 1° de diedro</b> (más a baja velocidad, con CL alto).",s:{tab:"a",dih:0,sw:35,b:10}},
 {q:"El <b>Dutch roll</b> aparece cuando…",o:["La estabilidad lateral (efecto diedro) es grande frente a la direccional (deriva)","La estabilidad direccional es mucho mayor que la lateral","El avión no tiene diedro"],a:0,e:"Mucho efecto diedro (flecha + diedro) y poca deriva: el alabeo y la guiñada oscilan acoplados. Al revés (mucha deriva) aparece la <b>inestabilidad espiral</b>.",s:{tab:"a",dih:5,sw:35,dr:1}},
 {q:"El <b>amortiguador de guiñada</b> (yaw damper) actúa sobre…",o:["El timón de dirección, frenando la velocidad de guiñada","Los alerones","El estabilizador horizontal"],a:0,e:"Detecta la velocidad de guiñada (giróscopo) y mueve el <b>timón</b> para amortiguar la oscilación. En muchos reactores es obligatorio por encima de cierto nivel.",s:{tab:"a",dih:5,sw:35,dr:1,yd:1}},
 {q:"En un ala en <b>flecha</b>, a gran ángulo de ataque la pérdida empieza…",o:["En las puntas, y el avión tiende a encabritarse (pitch-up)","En la raíz, con buen aviso","En todo el ala a la vez"],a:0,e:"Flujo en envergadura hacia las puntas y capa límite gruesa allí: entran antes en pérdida. Como están detrás del CG, el <b>CP avanza</b> y el morro sube (pitch-up). Remedios: torsión (washout), wing fences, generadores de torbellinos, sierras en el borde de ataque.",s:{tab:"a",sw:35,ts:1}},
 {q:"¿Qué ala entra en pérdida primero por la <b>raíz</b>?",o:["Un ala recta (rectangular)","Un ala en flecha muy afilada","Un ala en delta"],a:0,e:"El ala rectangular tiene más ángulo de ataque efectivo en la raíz: avisa con buffet en la cola y los alerones siguen funcionando.",s:{tab:"a",sw:0,ts:1}},
 {q:"Para reducir el <b>Dutch roll</b> en el diseño se puede…",o:["Poner algo de anhedro en un ala alta en flecha","Aumentar el diedro","Reducir la deriva"],a:0,e:"Si sobra efecto diedro (ala alta + flecha), el <b>anhedro</b> lo reduce. Ejemplo típico: los cargueros de ala alta en flecha.",s:{tab:"a",dih:-3,sw:30}},
 {q:"El momento de alabeo debido al resbalamiento (efecto diedro) con flecha <b>aumenta</b> con…",o:["El coeficiente de sustentación (vuelo lento)","La velocidad","La altitud solamente"],a:0,e:"El efecto diedro de la flecha es proporcional al CL: en aproximación (CL alto) es grande y en crucero rápido pequeño.",s:{tab:"a",sw:35,dih:2,b:8}}];
const QB=[
 {q:"Por encima del <b>Mach crítico</b>, en el extradós aparece…",o:["Una zona supersónica que termina en una onda de choque normal","Una zona subsónica que termina en una onda oblicua","Separación en el borde de ataque"],a:0,e:"El aire acelera sobre el extradós y supera M = 1 en una bolsa; la recompresión brusca al final de la bolsa es la <b>onda de choque normal</b>.",s:{tab:"b",m:.8}},
 {q:"Al <b>aumentar el Mach</b>, la onda del extradós…",o:["Retrocede hacia el borde de salida y se hace más fuerte","Avanza hacia el borde de ataque","Desaparece"],a:0,e:"La bolsa supersónica crece y la onda se desplaza hacia atrás. Hacia M ≈ 1 llega al borde de salida (y aparece también en el intradós).",s:{tab:"b",m:.9}},
 {q:"El <b>shock stall</b> se debe a…",o:["La separación de la capa límite detrás de la onda de choque","Un ángulo de ataque excesivo a baja velocidad","El hielo"],a:0,e:"La subida brusca de presión tras la onda desprende la capa límite: cae la sustentación, sube mucho la resistencia y aparece buffet (high-speed buffet).",s:{tab:"b",m:.87}},
 {q:"El <b>Mach tuck</b> (picado) se produce porque…",o:["El centro de presiones retrocede y la cola recibe menos downwash","El CG retrocede","El empuje aumenta"],a:0,e:"La onda desplaza la sustentación hacia atrás (<b>CP hacia el 50 % de la cuerda</b>) y, en alas en flecha, la raíz pierde sustentación: momento de picado.",s:{tab:"b",m:.92,mt:0}},
 {q:"El <b>Mach trim</b>…",o:["Ajusta automáticamente el estabilizador/elevador para compensar el picado con el Mach","Limita el Mach máximo","Aumenta el empuje"],a:0,e:"Un sistema automático que, según el Mach, aplica compensación de morro arriba (encabritado) y mantiene el gradiente de fuerzas en la palanca.",s:{tab:"b",m:.92,mt:1}},
 {q:"Un <b>perfil supercrítico</b> se caracteriza por…",o:["Extradós plano y curvatura en la parte trasera: retrasa y debilita la onda","Borde de ataque muy afilado y gran curvatura delantera","Más espesor en el borde de ataque para subir el Mcrit"],a:0,e:"El extradós plano limita la aceleración local: Mcrit más alto y la onda es más débil. La curvatura trasera (aft loading) recupera la sustentación.",s:{tab:"b",m:.78}},
 {q:"El <b>Mach de divergencia de la resistencia</b> (MDD) es…",o:["Algo mayor que el Mcrit: la resistencia de onda sube de golpe","Menor que el Mcrit","Igual a Mach 1"],a:0,e:"Entre Mcrit y MDD la resistencia apenas cambia; a partir de MDD (≈ Mcrit + 0,02-0,05) se dispara la resistencia de onda.",s:{tab:"b",m:.82}},
 {q:"Detrás de una onda de choque <b>normal</b>…",o:["El flujo es subsónico y suben presión, temperatura y densidad","El flujo es supersónico","Baja la temperatura"],a:0,e:"La onda normal pasa el flujo a subsónico con subida de presión estática, temperatura y densidad, y pérdida de presión total.",s:{tab:"b",m:.85}},
 {q:"Volando a <b>M 1,05</b> aparece delante del perfil…",o:["Una onda de proa (bow wave) separada","Nada","Una zona de baja presión"],a:0,e:"Por encima de M 1 el aire no «se entera» antes de llegar: se forma una onda de proa delante del borde de ataque, y las ondas del perfil están ya en el borde de salida.",s:{tab:"b",m:1.04}}];
const QZ=QA.concat(QB);
return {t:"3D · Estabilidad lateral, flecha y vuelo transónico",
cap:"Modelo cualitativo para entender tendencias, no datos de un avión real. Pestaña A: efecto diedro efectivo ≈ diedro + flecha ÷ 10 (más con CL alto); el Dutch roll es una oscilación acoplada de guiñada y alabeo. Pestaña B: perfil supercrítico esquemático con Mcrit ≈ 0,76; posiciones de la onda y del centro de presiones aproximadas.",
init(el){
  const t0=el.dataset.tab==="b"?"b":"a";
  const ctl=row("Lámina",bt("data-tab","a","A · Estabilidad y flecha",t0==="a")+bt("data-tab","b","B · Régimen transónico",t0==="b")+bt("data-m","quiz","Ponme a prueba"))
   +row("Ala",sl("dih","Diedro Γ (°)",-5,10,5,1)+sl("sw","Flecha Λ (°)",0,40,30,1),'data-pa')
   +row("",sl("b","Resbalamiento β (°) · + = viento por la derecha",-15,15,8,1),'data-pa')
   +row("",bt("data-a","dr","Ráfaga: Dutch roll")+bt("data-a","yd","Amortiguador de guiñada")+bt("data-a","ts","α alto: ¿dónde entra en pérdida?"),'data-pa')
   +row("Vuelo",sl("m","Mach",.70,1.05,.80,.01),'data-pb hidden')
   +row("",bt("data-a","mt","Mach trim")+bt("data-a","run","Acelerar de M 0,70 a 1,05"),'data-pb hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Avión en 3D con diedro, flecha y resbalamiento, y perfil supercrítico con onda de choque a distintos Mach",ctl,this.cap);
  let tab=t0, dih=5, sw=30, beta=8, yd=false, ts=false, drT=-1, M=.80, mt=false, run=false, qm=false, trail=[];
  const S=orbit(u.c,{yaw:tab==="a"?-35:-8,pit:tab==="a"?24:10,ar:w=>w<620?1.0:.56,hmin:320,hmax:520,pmin:-20,pmax:80,draw});
  const Eeff=()=>dih+sw/10;                                  // efecto diedro efectivo (grados equivalentes)
  const drp=()=>{ const r=Eeff()/3.5; return r>1.6?"marcada tendencia al Dutch roll":r<.6?"tendencia a la inestabilidad espiral":"equilibrio razonable"; };
  // ---------- avión (pestaña A) ----------
  function jet(){ const F=[], W=[205,212,222], B=[60,110,170], G=[40,52,66];
    const rs=[[8.5,0,0],[7,.55,.55],[4,.95,.95],[-6,.95,.95],[-10,.6,.55],[-12.5,.25,.2]], N=8;
    const ring=(r)=>Array.from({length:N},(_,k)=>{ const a=k*2*Math.PI/N; return [r[0],1.2+r[1]*Math.sin(a),r[2]*Math.cos(a)]; });
    for(let i=0;i<rs.length-1;i++){ const A=ring(rs[i]), Bq=ring(rs[i+1]); for(let k=0;k<N;k++){ const k1=(k+1)%N; F.push({p:[A[k],A[k1],Bq[k1],Bq[k]],c:(i===1&&k>=2&&k<=3)?G:W}); } }
    const semi=11, cr=5, ct=1.7, xr=1.6, ta=Math.tan(sw*R), tg=Math.tan(dih*R);
    for(const s of [-1,1]){ const le0=[xr,1.0,s*.9], te0=[xr-cr,1.0,s*.9], leT=[xr-(semi-.9)*ta+(cr-ct)*.25-(cr-ct)*.25,1.0+(semi-.9)*tg,s*semi], teT=[leT[0]-ct,leT[1],s*semi];
      F.push({p:[le0,leT,teT,te0],c:W}); F.push({p:[[le0[0],le0[1]-.12,le0[2]],[leT[0],leT[1]-.08,leT[2]],[teT[0],teT[1]-.08,teT[2]],[te0[0],te0[1]-.12,te0[2]]],c:[170,178,190]}); }
    // cola: estabilizador y deriva en flecha
    for(const s of [-1,1]) F.push({p:[[-8.6,1.5,s*.4],[-11.6,1.7,s*4.3],[-12.8,1.7,s*4.3],[-11.6,1.5,s*.4]],c:W});
    F.push({p:[[-8.2,1.9,0],[-11.3,6.2,0],[-12.8,6.2,0],[-12.3,1.9,0]],c:B});
    // motores bajo el ala
    for(const s of [-1,1]){ const z=s*4.2, x0=xr-3.3*ta+1.6, y=.35; const rr=Array.from({length:8},(_,k)=>{ const a=k*Math.PI/4; return [0,y+.55*Math.sin(a),z+.55*Math.cos(a)]; });
      for(let k=0;k<8;k++){ const a=rr[k], b=rr[(k+1)%8]; F.push({p:[[x0,a[1],a[2]],[x0,b[1],b[2]],[x0-3.2,b[1],b[2]],[x0-3.2,a[1],a[2]]],c:[150,158,170]}); } }
    return {F,semi,xr,cr,ct,ta,tg}; }
  // ---------- perfil supercrítico (pestaña B) ----------
  const AF=(()=>{ const up=[], lo=[], n=40, t=.11; for(let i=0;i<=n;i++){ const b=i/n*Math.PI, xi=(1-Math.cos(b))/2, yt=5*t*(.2969*Math.sqrt(xi)-.126*xi-.3516*xi*xi+.2843*xi*xi*xi-.1015*xi*xi*xi*xi), yc=.032*xi*xi*(1-xi)*3.4;
    up.push([xi,yc+yt*(.92-.2*Math.max(0,xi-.15)*(1-xi))]); lo.push([xi,yc-yt*(1.02-.25*xi)]); } return {up,lo}; })();
  const yU=xx=>{ for(let i=1;i<AF.up.length;i++) if(AF.up[i][0]>=xx){ const a=AF.up[i-1], b=AF.up[i], k=(xx-a[0])/((b[0]-a[0])||1); return a[1]+(b[1]-a[1])*k; } return 0; };
  const yL=xx=>{ for(let i=1;i<AF.lo.length;i++) if(AF.lo[i][0]>=xx){ const a=AF.lo[i-1], b=AF.lo[i], k=(xx-a[0])/((b[0]-a[0])||1); return a[1]+(b[1]-a[1])*k; } return 0; };
  const MC=.76, MDD=.80, MSS=.85;
  const shockU=m=>m<MC+.005?null:Math.min(.97,.32+.65*sst(MC,1.0,m));
  const shockL=m=>m<.86?null:Math.min(.97,.45+.52*sst(.86,1.0,m));
  const cpx=m=>m<MC?.25-.02*sst(.7,MC,m):m<1?.23+.24*sst(MC,1,m):.47+.06*sst(1,1.05,m);
  const clm=m=>{ const pg=.5/Math.sqrt(1-Math.min(m,.86)**2); return m<MSS?pg:pg*(1-.35*sst(MSS,.96,m))+.06*sst(.97,1.05,m); };
  const cdm=m=>.012+.075*sst(MDD,1.0,m)*(m<1?1:1-.15*sst(1,1.05,m))+.004*sst(MC,MDD,m);
  const sepA=m=>m<MSS?0:m<.97?sst(MSS,.92,m)*(1-.6*sst(.94,.99,m)):.25;
  function draw(S,dt,now){ dt=Math.min(.05,dt||.016); const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620;
    if(tab==="a") return drawA(S,dt,now,x,W,H,d,nar); return drawB(S,dt,now,x,W,H,d,nar); }
  function drawA(S,dt,now,x,W,H,d,nar){
    const k=Math.min(W/(nar?30:44),H/(nar?24:20)); S.cam(k,W*(nar?.5:.44),H*.52,[-2,2,0],90); const P=S.P;
    g7bg(x,W,H,"#5d86ad","#c9d8e6");
    // oscilación de Dutch roll (guiñada y alabeo acoplados)
    let yaw=-beta*R, roll=0, live=false;
    if(drT>=0){ drT+=dt; const z=yd?.42:.07, w=2.3, A=9*R*Math.exp(-z*w*drT), rk=cl(Eeff()/3.5,.35,2.4); yaw+=A*Math.sin(w*drT); roll=rk*A*Math.sin(w*drT-1.25); live=drT<(yd?5:16); if(!live) drT=-1; }
    const J=jet(), T=p=>rot(p,yaw,0,roll), F=J.F.map(f=>({p:f.p.map(T),c:f.c}));
    // pérdida en punta / raíz: tiras de envergadura coloreadas
    if(ts){ const tip=sw>=10; for(const s of [-1,1]) for(let i=0;i<6;i++){ const f0=i/6, f1=(i+1)/6, st=tip?sst(.45,.95,(f0+f1)/2):1-sst(.05,.55,(f0+f1)/2);
        if(st<.08) continue; const za=s*(.9+(J.semi-.9)*f0), zb=s*(.9+(J.semi-.9)*f1), le=z=>J.xr-(Math.abs(z)-.9)*J.ta, yy=z=>1.02+(Math.abs(z)-.9)*J.tg, cz=z=>J.cr+(J.ct-J.cr)*(Math.abs(z)-.9)/(J.semi-.9);
        F.push({p:[[le(za),yy(za)+.03,za],[le(zb),yy(zb)+.03,zb],[le(zb)-cz(zb),yy(zb)+.03,zb],[le(za)-cz(za),yy(za)+.03,za]].map(T),c:`rgba(220,40,40,${(.25+.55*st).toFixed(2)})`}); } }
    faces(x,P,F,d,"rgba(30,40,55,.35)");
    // viento relativo
    const wd=[-Math.cos(0),0,0];
    for(let i=0;i<7;i++){ const z=-12+i*4, y=-1+((i*37)%5); const a=P([20,y,z]), b=P([14,y,z]); g7arr(x,a,b,"rgba(255,255,255,.75)",1.6,d); }
    // sustentación de cada plano (resbalamiento → más en el de barlovento)
    const kL=1+cl(beta*Eeff()*.012,-.7,.7);
    for(const s of [-1,1]){ const z=s*6, base=T([J.xr-(5.1)*J.ta-1.8,1.05+5.1*J.tg,z]), Lh=s>0?kL:2-kL, top=vadd(base,vmul(T([0,1,0]),4*Lh)); g7arr(x,P(base),P(top),s>0?"#ffd34d":"#7fd3ff",2.4,d);
      const q=P(top); tag(x,q[0],q[1]-8*d,(s>0?"Plano derecho":"Plano izquierdo")+" · L "+(Lh>1.02?"↑":Lh<.98?"↓":"="),{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.8)"}); }
    // momento de alabeo resultante
    const Lr=beta*Eeff(); if(Math.abs(Lr)>4&&drT<0&&!ts){ const c=P(T([9.5,1.2,0])), r=26*d, dir=Lr>0?-1:1; x.strokeStyle="#ffc94d"; x.lineWidth=3*d; x.beginPath(); x.arc(c[0],c[1],r,-Math.PI*.9,-Math.PI*.1); x.stroke();
      const e=dir>0?[c[0]+r*Math.cos(-Math.PI*.1),c[1]+r*Math.sin(-Math.PI*.1)]:[c[0]+r*Math.cos(-Math.PI*.9),c[1]+r*Math.sin(-Math.PI*.9)]; g7arr(x,[e[0]-dir*2*d,e[1]-6*d],[e[0],e[1]+2*d],"#ffc94d",2,d);
      tag(x,c[0],c[1]-r-10*d,"Alabeo hacia "+(Lr>0?"la izquierda":"la derecha")+(dih+sw/10>0?" · recuperador":" · inestable"),{dp:d,fs:nar?10:11,al:"c",c:"#12202f",bg:"#ffc94d",w:800}); }
    // traza de la punta en el Dutch roll
    if(drT>=0){ const tp=P(T([J.xr-(J.semi-.9)*J.ta-J.ct,1+(J.semi-.9)*J.tg,J.semi])); trail.push(tp); if(trail.length>90) trail.shift(); x.strokeStyle="rgba(255,240,120,.8)"; x.lineWidth=1.6*d; x.beginPath(); trail.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); } else trail=[];
    if(ts){ const tip=sw>=10, q=P(T([J.xr-6*J.ta-2,1+6*J.tg+2.5,tip?J.semi*.85:2])); tag(x,q[0],q[1],tip?"Pérdida en las puntas → pitch-up":"Pérdida en la raíz: buen aviso",{dp:d,fs:nar?10:11,al:"c",bg:"#b3261e",w:800});
      if(tip){ const n=P(T([8,1.3,0])); g7arr(x,[n[0],n[1]],[n[0],n[1]-26*d],"#ff8a80",2.6,d); } }
    // indicador
    const bx=10*d, by=10*d; x.fillStyle="rgba(8,16,28,.82)"; x.fillRect(bx,by,(nar?150:190)*d,(drT>=0?58:44)*d); x.font=`700 ${10*d}px system-ui,sans-serif`; x.fillStyle="#ffc94d"; x.fillText("Efecto diedro efectivo ≈ "+f1(Eeff())+"°",bx+6*d,by+15*d);
    x.fillStyle="#cfd8e3"; x.fillText(drp(),bx+6*d,by+30*d); if(drT>=0){ x.fillStyle=yd?"#6ee7a0":"#ff8a80"; x.fillText(yd?"Yaw damper: amortiguado en ~2 ciclos":"Sin yaw damper: oscila mucho rato",bx+6*d,by+45*d); }
    return live; }
  function drawB(S,dt,now,x,W,H,d,nar){
    if(run){ M=Math.min(1.05,M+dt*.035); sv("m",M); if(M>=1.05) { run=false; press(u,"data-a",mt?"mt":"none"); } say(); }
    const k=Math.min(W/(nar?1.75:2.3),H/(nar?1.45:1.05)); S.cam(k,W*(nar?.5:.42),H*(nar?.4:.44),[.65,.05,0],8); const P=S.P;
    g7bg(x,W,H,"#26415f","#9fb6cc");
    const cp=cpx(M), tuck=(cp-.25), trim=mt?tuck:0, pitch=-(tuck-trim)*22*R, Z0=-.45, Z1=.45;
    const T=p=>{ const c=[.25,0,0], q=vsub(p,c), cp_=Math.cos(pitch), sp_=Math.sin(pitch); return [c[0]+q[0]*cp_-q[1]*sp_,c[1]+q[0]*sp_+q[1]*cp_,p[2]]; };
    // perfil extruido
    const prof=AF.up.slice().reverse().concat(AF.lo.slice(1));
    const Fc=[]; for(let i=0;i<prof.length-1;i++){ const a=prof[i], b=prof[i+1]; Fc.push({p:[[a[0],a[1],Z0],[b[0],b[1],Z0],[b[0],b[1],Z1],[a[0],a[1],Z1]].map(T),c:[176,186,198]}); }
    Fc.push({p:prof.map(p=>T([p[0],p[1],Z1])),c:[150,160,174]}); Fc.push({p:prof.map(p=>T([p[0],p[1],Z0])),c:[130,140,154]});
    // estabilizador con elevador (Mach trim)
    const el_=-trim*55*R, tx=1.42, tc=.26; const tl=[[tx,.04,Z0],[tx+tc*.6,.05,Z0],[tx+tc*.6,.05,Z1],[tx,.04,Z1]].map(T); Fc.push({p:tl,c:[176,186,198]});
    const hp=[tx+tc*.6,.05], ep=[[hp[0],hp[1]],[hp[0]+tc*.4*Math.cos(el_),hp[1]-tc*.4*Math.sin(el_)]]; Fc.push({p:[[ep[0][0],ep[0][1],Z0],[ep[1][0],ep[1][1],Z0],[ep[1][0],ep[1][1],Z1],[ep[0][0],ep[0][1],Z1]].map(T),c:mt&&trim>.01?[255,201,77]:[150,160,174]});
    faces(x,P,Fc,d,"rgba(30,40,55,.4)");
    // bolsa supersónica, ondas y separación (en el plano cercano y en el lejano)
    const xs=shockU(M), xl=shockL(M);
    for(const zz of [Z1]){ const al=1;
      if(xs){ const h=.05+.26*sst(MC,1.0,M), pts=[]; for(let i=0;i<=20;i++){ const xx=.06+(xs-.06)*i/20; pts.push(T([xx,yU(xx)+h*Math.sin(Math.PI*Math.pow((xx-.06)/(xs-.06),.7))*.9,zz])); } for(let i=20;i>=0;i--){ const xx=.06+(xs-.06)*i/20; pts.push(T([xx,yU(xx),zz])); }
        x.globalAlpha=.35*al; x.fillStyle="#ff6fb1"; x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.closePath(); x.fill(); x.globalAlpha=1;
        if(zz===Z1){ g7pg(x,P,[T([xs,yU(xs),Z0]),T([xs,yU(xs)+h*.95,Z0]),T([xs,yU(xs)+h*.95,Z1]),T([xs,yU(xs),Z1])],"rgba(255,255,255,.28)",1); g7ln(x,P,[T([xs,yU(xs),zz]),T([xs,yU(xs)+h*.95,zz])],"#ffffff",2+3*sst(MC,.95,M),d); } }
      if(xl&&zz===Z1){ const h=.04+.16*sst(.86,1.0,M); g7pg(x,P,[T([xl,yL(xl),Z0]),T([xl,yL(xl)-h,Z0]),T([xl,yL(xl)-h,Z1]),T([xl,yL(xl),Z1])],"rgba(255,255,255,.28)",1); g7ln(x,P,[T([xl,yL(xl),zz]),T([xl,yL(xl)-h,zz])],"#ffffff",2.2,d); }
      const sa=sepA(M); if(sa>.02&&xs){ const pts=[]; for(let i=0;i<=12;i++){ const xx=xs+(1.05-xs)*i/12; pts.push([xx,yU(Math.min(1,xx))+(.015+.1*sa)*Math.sin(Math.PI*Math.min(1,i/9))+.01]); }
        g7pg(x,P,pts.map(p=>T([p[0],p[1],zz])).concat([T([1,yU(1),zz]),T([xs,yU(xs),zz])]),"#ff8a80",.45*al); } }
    if(M>1.0){ const dx=Math.min(.42,.03/(M-1+.02)); const bw=[]; for(let i=-10;i<=10;i++){ const yy=i*.04; bw.push(T([-dx+yy*yy*2.2,yy,Z1])); } g7ln(x,P,bw,"#ffffff",2.4,d); const q=P(bw[3]); tag(x,q[0]-6*d,q[1],"Onda de proa",{dp:d,fs:nar?9:10,al:"r"}); }
    // líneas de corriente
    for(let i=0;i<6;i++){ const y0=-.5+i*.2, pts=[]; for(let xx=-.6;xx<=1.8;xx+=.05){ let yy=y0; if(xx>-.1&&xx<1.1){ const s=y0>0?1:-1, sur=s>0?yU(cl(xx,0,1)):yL(cl(xx,0,1)); yy=y0+sur*Math.exp(-Math.abs(y0)*3)*1.2; } pts.push(T([xx,yy,Z1+.02])); } g7ln(x,P,pts,"rgba(255,255,255,.35)",1,d); }
    // centro de presiones y fuerzas
    const cq=P(T([cp,yU(cp)+.02,Z1])), cg=P(T([.25,0,Z1])); g7arr(x,[cq[0],cq[1]],[cq[0],cq[1]-60*d*clm(M)/1.2],"#7fd3ff",3,d); tag(x,cq[0],cq[1]-66*d*clm(M)/1.2-6*d,"CP "+f0(cp*100)+" % cuerda",{dp:d,fs:nar?9:10,al:"c",bg:"#0e4f78"});
    g7dot(x,cg,4*d,"#ffc94d"); tag(x,cg[0],cg[1]+14*d,"25 %",{dp:d,fs:9,al:"c",c:"#12202f",bg:"#ffc94d"});
    if(tuck-trim>.03){ const n=P(T([-.05,0,Z1])); g7arr(x,[n[0],n[1]-6*d],[n[0]-4*d,n[1]+24*d],"#ff8a80",2.6,d); tag(x,n[0]-8*d,n[1]+30*d,"Mach tuck: morro abajo",{dp:d,fs:nar?9:10,al:"r",bg:"#b3261e",w:800}); }
    if(mt&&trim>.01){ const q=P(T([tx+tc,.05,Z1])); tag(x,q[0],q[1]+16*d,"Mach trim: morro arriba",{dp:d,fs:nar?9:10,al:"c",c:"#12202f",bg:"#ffc94d",w:800}); }
    if(xs){ const q=P(T([xs,yU(xs)+.1+.55*sst(MC,1,M),Z1])); tag(x,q[0],q[1]-8*d,M<1.0?"Onda normal":"Ondas en el borde de salida",{dp:d,fs:nar?9:10,al:"c"}); }
    // gráfica CL, CD y CP frente al Mach
    const gw=Math.min(230*d,W*(nar?.9:.36)), gh=Math.min(120*d,H*.3), gx=nar?(W-gw)/2:W-gw-10*d, gy=H-gh-8*d; x.fillStyle="rgba(8,16,28,.86)"; x.fillRect(gx,gy,gw,gh);
    const cx=m=>gx+22*d+(gw-30*d)*(m-.7)/.35, cy=(v,mx)=>gy+gh-14*d-(gh-28*d)*v/mx;
    const curve=(f,mx,col)=>{ x.strokeStyle=col; x.lineWidth=1.8*d; x.beginPath(); for(let m=.7;m<=1.0501;m+=.005){ const q=[cx(m),cy(f(m),mx)]; m>.7?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); } x.stroke(); };
    curve(clm,1.1,"#7fd3ff"); curve(m=>cdm(m),.1,"#ff8a80"); curve(m=>cpx(m)-.15,.4,"#ffc94d");
    x.strokeStyle="#fff"; x.lineWidth=1.2*d; x.beginPath(); x.moveTo(cx(M),gy+6*d); x.lineTo(cx(M),gy+gh-12*d); x.stroke();
    [[MC,"Mcrit"],[MDD,"MDD"]].forEach(([m,t])=>{ x.fillStyle="#8fa3b8"; x.font=`600 ${8*d}px system-ui`; x.fillText(t,cx(m)-8*d,gy+gh-3*d); x.fillRect(cx(m),gy+gh-12*d,1,4*d); });
    x.font=`700 ${9*d}px system-ui`; x.fillStyle="#7fd3ff"; x.fillText("CL",gx+5*d,gy+12*d); x.fillStyle="#ff8a80"; x.fillText("CD",gx+24*d,gy+12*d); x.fillStyle="#ffc94d"; x.fillText("CP",gx+44*d,gy+12*d); x.fillStyle="#fff"; x.fillText("M "+f2(M),gx+gw-46*d,gy+12*d);
    return run; }
  const sv=(k,v)=>{ const i=u.q(`[data-k="${k}"]`); if(!i) return; i.value=v; u.q(`[data-o="${k}"]`).textContent=k==="m"?f2(v):(k==="b"&&v>0?"+":"")+v+"°"; };
  function say(){ if(qm) return;
    if(tab==="a"){ const E=Eeff(); u.out.innerHTML=ts?(sw>=10?`<b>Pérdida en las puntas</b> (ala en flecha y afilada): el flujo en envergadura engorda la capa límite en las puntas. Están detrás del CG → el CP avanza y el avión <b>se encabrita</b> (pitch-up); además se pierde el mando de alabeo. Remedios: torsión (washout), wing fences, generadores de torbellinos, sierra en el borde de ataque.`:`<b>Ala recta</b>: la pérdida empieza en la <b>raíz</b>, da buffet en la cola como aviso y los alerones siguen funcionando.`)
      :drT>=0?`<b>Dutch roll</b>: la ráfaga desvía el morro; el plano adelantado sustenta más y el avión alabea, la deriva lo devuelve y se pasa… Oscilación acoplada de guiñada y alabeo. ${yd?"El <b>yaw damper</b> mueve el timón y la amortigua en pocos ciclos.":"Sin <b>yaw damper</b> se amortigua muy despacio (efecto diedro "+f1(E)+"° frente a la deriva)."}`
      :`Diedro ${dih}° + flecha ${sw}° ÷ 10 ≈ <b>${f1(E)}° de efecto diedro</b>. Con β ${beta>0?"+":""}${beta}° (viento ${beta>=0?"por la derecha":"por la izquierda"}), el plano de barlovento sustenta más y aparece un momento de alabeo ${E>0?"<b>recuperador</b>":"<b>desestabilizador</b> (anhedro)"}. Balance lateral-direccional: ${drp()}.`; }
    else{ const xs=shockU(M); u.out.innerHTML=M<MC?`M ${f2(M)}: todo subsónico. Por debajo del <b>Mcrit ≈ ${f2(MC)}</b> no hay onda; CP ≈ 25 % de la cuerda.`
      :M<1?`M ${f2(M)}: bolsa supersónica en el extradós y <b>onda normal al ${f0(xs*100)} %</b> de la cuerda${shockL(M)?" (y otra en el intradós)":""}. ${M>=MSS?"<b>Shock stall</b>: la capa límite se separa detrás de la onda → buffet, cae el CL. ":""}${M>=MDD?"Resistencia de onda disparada (M > MDD). ":""}CP al ${f0(cpx(M)*100)} % → <b>Mach tuck</b>${mt?"; el <b>Mach trim</b> lo compensa con morro arriba.":" (morro abajo)."}`
      :`M ${f2(M)}: <b>onda de proa</b> delante y ondas en el borde de salida. El CP está hacia el 50 %: momento de picado máximo${mt?", compensado por el Mach trim.":"."}`; } }
  const showTab=()=>{ press(u,"data-tab",tab); u.qa("[data-pa]").forEach(r=>r.hidden=tab!=="a"); u.qa("[data-pb]").forEach(r=>r.hidden=tab!=="b"); S.go(tab==="a"?-35:-8,tab==="a"?24:10); S.anim=false; say(); S.kick(); };
  u.qa("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; run=false; showTab(); }));
  [["dih",v=>dih=v],["sw",v=>sw=v],["b",v=>beta=v],["m",v=>M=v]].forEach(([k,f])=>u.q(`[data-k="${k}"]`).addEventListener("input",e=>{ f(+e.target.value); sv(k,+e.target.value); say(); S.kick(); }));
  const tg=(a,on)=>u.q(`[data-a="${a}"]`).setAttribute("aria-pressed",on?"true":"false");
  u.q('[data-a="dr"]').addEventListener("click",()=>{ drT=0; ts=false; tg("ts",0); say(); S.kick(); });
  u.q('[data-a="yd"]').addEventListener("click",()=>{ yd=!yd; tg("yd",yd); say(); S.kick(); });
  u.q('[data-a="ts"]').addEventListener("click",()=>{ ts=!ts; tg("ts",ts); drT=-1; if(ts) S.go(-20,58); say(); S.kick(); });
  u.q('[data-a="mt"]').addEventListener("click",()=>{ mt=!mt; tg("mt",mt); say(); S.kick(); });
  u.q('[data-a="run"]').addEventListener("click",()=>{ M=.70; run=true; tg("run",1); S.kick(); });
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.tab&&s.tab!==tab){ tab=s.tab; showTab(); } if(s.dih!=null){ dih=s.dih; sv("dih",dih); } if(s.sw!=null){ sw=s.sw; sv("sw",sw); } if(s.b!=null){ beta=s.b; sv("b",beta); }
    ts=!!s.ts; tg("ts",ts); yd=!!s.yd; tg("yd",yd); drT=s.dr?0:-1; if(s.m!=null){ M=s.m; sv("m",M); run=false; } mt=!!s.mt; tg("mt",mt); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  sv("dih",dih); sv("sw",sw); sv("b",beta); sv("m",M); showTab();
}};
})();

/* =====================================================================
   40 · 033 · ETP (PET) Y PNR EN UNA RUTA ETOPS EN 3D
   Ruta oceánica entre origen y destino con dos alternativos en ruta. ETP entre origen y destino o entre los alternativos, con TAS de un motor
   (o normal) y viento; PNR con la TAS normal, el combustible utilizable y el consumo. Círculos de la regla ETOPS (TAS OEI en aire en calma).
   ===================================================================== */
V.etp3d=(()=>{
const D=2400, E1=[650,-260], E2=[1750,300], SC=1/200;
const QZ=[
 {q:"Con <b>viento de cara</b> en la ida, el ETP se desplaza…",o:["Hacia el destino (hacia el viento)","Hacia el origen","No se mueve"],a:0,e:"Seguir es más lento y volver más rápido: hay que estar más cerca del destino para que tarde lo mismo. <b>El ETP se mueve hacia el viento.</b>",s:{w:-80,mode:"ab"}},
 {q:"Con <b>cualquier viento</b> (de cara o de cola), el PNR…",o:["Se acerca al origen","Se aleja del origen","No cambia"],a:0,e:"PNR = E · O · H / (O + H). El producto O·H/(O+H) es máximo en calma: lo que ganas a la ida lo pierdes con creces a la vuelta (o al revés). <b>Siempre se acerca.</b>",s:{w:60}},
 {q:"Fórmula del <b>ETP</b> (distancia desde el origen):",o:["D × H ÷ (O + H)","D × O ÷ (O + H)","E × O × H ÷ (O + H)"],a:0,e:"ETP = D · H / (O + H), con O = GS siguiendo y H = GS volviendo. La del PNR es E · O · H / (O + H).",s:{w:-40,mode:"ab"}},
 {q:"Para el ETP por <b>fallo de motor</b> se usa…",o:["La TAS con un motor inoperativo","La TAS de crucero normal","La velocidad de pérdida"],a:0,e:"El ETP responde a «si falla ahora, ¿qué aeródromo está más cerca en tiempo?»: con un motor la TAS es menor y el viento pesa más.",s:{w:-60,oei:340,cs:"oei"}},
 {q:"El <b>PNR</b> se calcula con…",o:["La TAS normal, el combustible utilizable y el consumo","La TAS de un motor","Solo la distancia de la ruta"],a:0,e:"PNR: hasta dónde puedo ir y aún volver con el combustible disponible (sin reservas), con todos los motores.",s:{w:0}},
 {q:"Si aumenta el <b>consumo horario</b> (más peso, más frío…), el PNR…",o:["Se acerca al origen","Se aleja","No cambia"],a:0,e:"Menos autonomía E = combustible ÷ consumo → PNR = E · O · H / (O + H) más pequeño.",s:{burn:8000}},
 {q:"Con viento en calma, el ETP entre origen y destino está…",o:["En el punto medio","Más cerca del origen","Más cerca del destino"],a:0,e:"Sin viento O = H y ETP = D / 2.",s:{w:0,mode:"ab"}},
 {q:"¿Cambia el ETP si cambia el <b>combustible</b> a bordo?",o:["No: depende solo de la distancia y de las velocidades","Sí, se acerca al origen","Sí, se aleja"],a:0,e:"El ETP es un punto de igual tiempo: el combustible no interviene (sí en el PNR).",s:{fuel:20000,mode:"ab"}},
 {q:"En ETOPS, el ETP entre dos alternativos en ruta sirve para…",o:["Decidir a cuál desviar si hay un fallo en el tramo entre ambos","Calcular el combustible de rodaje","Elegir el nivel de crucero"],a:0,e:"Pasado el ETP entre E1 y E2, el más cercano en tiempo es E2: se desvía hacia delante. Antes, hacia E1.",s:{mode:"ee",w:-50}},
 {q:"La distancia de la <b>regla ETOPS</b> (p. ej. 120 min) se calcula…",o:["Con la velocidad de un motor elegida, en aire en calma","Con la TAS de crucero y el viento del día","Con la velocidad máxima de operación"],a:0,e:"El área de operación se dibuja con la velocidad OEI aprobada en aire en calma (ISA); el viento real entra después en el cálculo de combustible crítico.",s:{rule:120}}];
return {t:"3D · ETP y PNR en una ruta ETOPS: viento, motor parado y combustible",
cap:"Ruta de ejemplo de 2 400 NM con dos alternativos en ruta. Viento paralelo a la ruta (positivo = de cola en la ida). ETP: tiempos iguales hasta los dos aeródromos (velocidad sobre el suelo con el triángulo de vientos). PNR = E · O · H ÷ (O + H) con la TAS normal y el combustible utilizable sin reservas. Cifras didácticas.",
init(el){
  const ctl=row("ETP",bt("data-mode","ab","Origen ↔ destino",1)+bt("data-mode","ee","Alternativos E1 ↔ E2")+bt("data-cs","oei","Fallo de motor (TAS OEI)",1)+bt("data-cs","norm","Despresurización/médico (TAS normal)"))
   +row("Aire",sl("w","Viento (kt) · − cara / + cola",-120,120,-60,5)+sl("tas","TAS normal (kt)",380,500,470,5)+sl("oei","TAS con un motor (kt)",300,460,380,5))
   +row("Fuel",sl("fuel","Combustible utilizable (kg)",10000,60000,36000,500)+sl("burn","Consumo (kg/h)",3000,9000,6000,100))
   +row("ETOPS",bt("data-rule","60","60 min")+bt("data-rule","120","120 min",1)+bt("data-rule","180","180 min")+bt("data-m","quiz","Ponme a prueba"))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Ruta oceánica en 3D con origen, destino, dos alternativos ETOPS, punto de igual tiempo y punto de no retorno",ctl,this.cap);
  let mode="ab", cs="oei", w=-60, tas=470, oei=380, fuel=36000, burn=6000, rule=120, qm=false, ph=0;
  const S=orbit(u.c,{yaw:-18,pit:38,ar:w=>w<620?1.05:.56,hmin:330,hmax:520,pmin:12,pmax:85,draw}); S.anim=true;
  const gs=(T,ux,uz)=>Math.sqrt(Math.max(1,T*T-(w*uz)**2))+w*ux;   // viento paralelo a la ruta (eje x)
  const tTo=(p,q,T)=>{ const dx=q[0]-p[0], dz=q[1]-p[1], L=Math.hypot(dx,dz)||1; return L/gs(T,dx/L,dz/L); };
  const etp=()=>{ const T=cs==="oei"?oei:tas, A=[0,0], B=[D,0], P1=mode==="ab"?A:E1, P2=mode==="ab"?B:E2; let lo=0, hi=D; const f=s=>tTo([s,0],P1,T)-tTo([s,0],P2,T);
    for(let i=0;i<50;i++){ const m=(lo+hi)/2; if(f(m)<0) lo=m; else hi=m; } return (lo+hi)/2; };
  const pnr=()=>{ const O=tas+w, H=tas-w, E=fuel/burn; return E*O*H/(O+H); };
  function draw(S,dt,now){ dt=Math.min(.05,dt||.016); const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620;
    const k=Math.min(W/(nar?16:22),H/(nar?13:11)); S.cam(k,W*.5,H*(nar?.48:.5),[D*SC/2,0,0],60); const P=S.P, G=(nm,z,y)=>[nm*SC,y||0,z*SC];
    g7bg(x,W,H,"#0d1f33","#1d3550");
    // océano y tierra
    g7pg(x,P,[G(-300,-700),G(D+300,-700),G(D+300,700),G(-300,700)],"#1f5785",1);
    for(let i=-300;i<=D+300;i+=300) g7ln(x,P,[G(i,-700),G(i,700)],"rgba(255,255,255,.08)",1,d);
    for(let j=-600;j<=600;j+=300) g7ln(x,P,[G(-300,j),G(D+300,j)],"rgba(255,255,255,.08)",1,d);
    g7pg(x,P,[G(-300,-700),G(80,-700),G(140,-200),G(60,300),G(120,700),G(-300,700)],"#6f8f5c",1);
    g7pg(x,P,[G(D+300,-700),G(D-60,-700),G(D-120,-100),G(D-80,700),G(D+300,700)],"#6f8f5c",1);
    for(const e of [E1,E2]){ g7pg(x,P,Array.from({length:10},(_,i)=>{ const a=i/10*2*Math.PI; return G(e[0]+90*Math.cos(a),e[1]+60*Math.sin(a)*(1+.3*Math.sin(3*a))); }),"#7d9a64",1); }
    // círculos de la regla ETOPS (TAS OEI en calma)
    const rr=rule/60*oei; for(const c of [[0,0],[D,0],E1,E2]){ const pts=Array.from({length:61},(_,i)=>{ const a=i/60*2*Math.PI; return G(c[0]+rr*Math.cos(a),c[1]+rr*Math.sin(a),.02); }); g7ln(x,P,pts,"rgba(127,211,255,.55)",1.4,d,[5,4]); }
    // viento
    for(let i=0;i<6;i++) for(let j=0;j<2;j++){ const z=(j?-1:1)*520, xx=((i*450+now*Math.abs(w)*1.4*(w>=0?1:-1))%2700+2700)%2700-150; if(Math.abs(w)<5) break; const a=P(G(xx,z,.05)), b=P(G(xx+(w>0?1:-1)*(120+Math.abs(w)),z,.05)); g7arr(x,a,b,"rgba(255,255,255,.55)",1.4,d); }
    // ruta
    g7ln(x,P,[G(0,0,.03),G(D,0,.03)],"#ffffff",2.4,d);
    const pin=(nm,z,h,col,t,sub)=>{ const a=P(G(nm,z,0)), b=P(G(nm,z,h)); x.strokeStyle=col; x.lineWidth=2*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); g7dot(x,b,4.5*d,col); tag(x,b[0],b[1]-10*d,t,{dp:d,fs:nar?9.5:11,al:"c",bg:"rgba(10,18,28,.85)",c:col,w:800}); if(sub) tag(x,b[0],b[1]+10*d,sub,{dp:d,fs:nar?8.5:9.5,al:"c",bg:"rgba(10,18,28,.7)"}); };
    const e=etp(), pn=pnr(), mid=mode==="ab"?D/2:null;
    if(mid!=null){ const q=P(G(mid,0,.05)); g7dot(x,q,3*d,"#9fb0c2"); }
    pin(0,0,1.2,"#e9f0f7","A · origen"); pin(D,0,1.2,"#e9f0f7","B · destino"); pin(E1[0],E1[1],1,"#b8e986","E1"); pin(E2[0],E2[1],1,"#b8e986","E2");
    pin(e,0,2.2,"#ffc94d","ETP",f0(e)+" NM"); if(pn<D) pin(pn,0,Math.abs(pn-e)<260?3.8:2.9,"#ff6b6b","PNR",f0(pn)+" NM");
    // avión que recorre la ruta y a qué aeródromo iría si falla ahora
    ph=(ph+dt*.06)%1; const s=ph*D, ac=P(G(s,0,.6)), tgt=mode==="ab"?(s<e?[0,0]:[D,0]):(s<e?E1:E2);
    g7ln(x,P,[G(s,0,.6),G(tgt[0],tgt[1],.6)],s<e?"#7fd3ff":"#b8e986",1.6,d,[4,4]);
    const hd=P(G(s+60,0,.6)); const an=Math.atan2(hd[1]-ac[1],hd[0]-ac[0]); x.save(); x.translate(ac[0],ac[1]); x.rotate(an); x.fillStyle="#fff"; x.beginPath(); x.moveTo(9*d,0); x.lineTo(-6*d,-6*d); x.lineTo(-3*d,0); x.lineTo(-6*d,6*d); x.closePath(); x.fill(); x.restore();
    tag(x,ac[0],ac[1]+14*d,"si falla aquí → "+(mode==="ab"?(s<e?"vuelve a A":"sigue a B"):(s<e?"desvía a E1":"desvía a E2")),{dp:d,fs:nar?8.5:9.5,al:"c",bg:"rgba(10,18,28,.8)"});
    if(s>pn&&pn<D) tag(x,ac[0],ac[1]+28*d,"pasado el PNR: ya no puede volver",{dp:d,fs:nar?8.5:9.5,al:"c",bg:"#b3261e"});
    // barra resumen
    const bw=W-24*d, bx=12*d, by=H-32*d; x.fillStyle="rgba(8,16,28,.85)"; x.fillRect(bx-4*d,by-20*d,bw+8*d,44*d); x.fillStyle="#e9f0f7"; x.fillRect(bx,by,bw,2*d);
    const bp=v=>bx+bw*cl(v/D,0,1), mk=(v,c,t,al,dn)=>{ x.fillStyle=c; x.fillRect(bp(v)-1*d,by-6*d,2*d,14*d); x.font=`700 ${11*d}px system-ui`; x.textAlign=al; x.fillText(t,bp(v)+(al==="right"?-4:al==="left"?4:0)*d,by+(dn?16:-6)*d); x.textAlign="left"; };
    mk(D/2,"#9fb0c2","D/2","center",1); mk(e,"#ffc94d","ETP",pn<D&&pn<e?"left":"right"); if(pn<D) mk(pn,"#ff6b6b","PNR",pn<e?"right":"left");
    return true; }
  const sv=(k,v)=>{ const i=u.q(`[data-k="${k}"]`); if(!i) return; i.value=v; u.q(`[data-o="${k}"]`).textContent=k==="w"?(v>0?"+":"")+v+" kt "+(v<0?"cara":v>0?"cola":"calma"):k==="fuel"||k==="burn"?f0(v):v+" kt"; };
  function say(){ if(qm) return; const T=cs==="oei"?oei:tas, O=T+w, Hh=T-w, e=etp(), Ot=tas+w, Ht=tas-w, E=fuel/burn, pn=pnr();
    const et=mode==="ab"?`ETP = D·H/(O+H) = ${f0(D)} × ${f0(Hh)} ÷ ${f0(O+Hh)} = <b>${f0(e)} NM</b> (${e>D/2+5?"más allá de la mitad: el viento de cara lo empuja hacia el destino":e<D/2-5?"antes de la mitad: el viento de cola lo acerca al origen":"en la mitad: sin viento"})`
      :`ETP entre E1 y E2 a <b>${f0(e)} NM</b> del origen (tiempos iguales a los dos alternativos con ${cs==="oei"?"un motor":"todos los motores"})`;
    u.out.innerHTML=`${et}`+(mode==="ab"?`, con O = ${f0(O)} kt y H = ${f0(Hh)} kt (TAS ${cs==="oei"?"OEI":"normal"} ${T} kt). `:`. `)
      +`PNR = E·O·H/(O+H) = ${f1(E)} h × ${f0(Ot)} × ${f0(Ht)} ÷ ${f0(Ot+Ht)} = <b>${f0(pn)} NM</b>${pn>=D?" (más allá del destino: no limita)":""}${Math.abs(w)>=5?" — con viento siempre <b>más cerca</b> del origen que en calma ("+f0(E*tas/2)+" NM).":"."}`; }
  [["w",v=>w=v],["tas",v=>{ tas=v; if(oei>tas){ oei=tas; sv("oei",oei); } }],["oei",v=>oei=Math.min(v,tas)],["fuel",v=>fuel=v],["burn",v=>burn=v]].forEach(([k,f])=>u.q(`[data-k="${k}"]`).addEventListener("input",e=>{ f(+e.target.value); sv(k,+e.target.value); say(); }));
  u.qa("[data-mode]").forEach(b=>b.addEventListener("click",()=>{ mode=b.dataset.mode; press(u,"data-mode",mode); say(); }));
  u.qa("[data-cs]").forEach(b=>b.addEventListener("click",()=>{ cs=b.dataset.cs; press(u,"data-cs",cs); say(); }));
  u.qa("[data-rule]").forEach(b=>b.addEventListener("click",()=>{ rule=+b.dataset.rule; press(u,"data-rule",rule); }));
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.w!=null){ w=s.w; sv("w",w); } if(s.mode){ mode=s.mode; press(u,"data-mode",mode); } if(s.cs){ cs=s.cs; press(u,"data-cs",cs); } if(s.oei){ oei=s.oei; sv("oei",oei); } if(s.burn){ burn=s.burn; sv("burn",burn); } if(s.fuel){ fuel=s.fuel; sv("fuel",fuel); } if(s.rule){ rule=s.rule; press(u,"data-rule",rule); } });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["w","tas","oei","fuel","burn"].forEach(k=>sv(k,+u.q(`[data-k="${k}"]`).value)); say();
}};
})();

/* =====================================================================
   41 · 022 · MACHMETRO EN 3D: CÁPSULA ANEROIDE (Ps) + CÁPSULA DE VELOCIDAD (qc = Pt − Ps) → M = f(qc/Ps), sin temperatura.
   Perfil de ascenso/descenso a IAS constante y a Mach constante con el cruce, VMO/MMO, buffet de baja y alta (coffin corner)
   y errores por obstrucción de la toma estática o del pitot. Atmósfera ISA; avión de ejemplo (VMO 340 kt, MMO 0,82).
   ===================================================================== */
V.mmach3d=(()=>{
const P0=1013.25, A0=661.47, VMO=340, MMO=.82, IAS0=290, M0=.78;
const ps=h=>h<=36089?P0*Math.pow(1-6.8756e-6*h,5.2559):226.32*Math.exp(-(h-36089)/20806);
const tk=(h,dv)=>(h<=36089?288.15-.0019812*h:216.65)+(dv||0);
const qcV=v=>P0*(Math.pow(1+.2*(v/A0)**2,3.5)-1), vQc=q=>A0*Math.sqrt(5*(Math.pow(q/P0+1,2/7)-1));
const mR=r=>r<=0?0:Math.sqrt(5*(Math.pow(r+1,2/7)-1)), rM=m=>Math.pow(1+.2*m*m,3.5)-1;
const mIAS=(v,h)=>mR(qcV(v)/ps(h)), iasM=(m,h)=>vQc(rM(m)*ps(h));
const XO=(()=>{ let lo=0, hi=45000; for(let i=0;i<40;i++){ const mi=(lo+hi)/2; if(mIAS(IAS0,mi)<M0) lo=mi; else hi=mi; } return (lo+hi)/2; })();
const vls=h=>150+65*Math.pow(h/45000,2.5), mhs=h=>.88-.08*Math.pow(h/45000,2);
const CC=(()=>{ let lo=20000, hi=60000; for(let i=0;i<40;i++){ const mi=(lo+hi)/2; if(mIAS(vls(mi),mi)<mhs(mi)) lo=mi; else hi=mi; } return (lo+hi)/2; })();
const QZ=[
 {q:"El machmetro mide el Mach a partir de…",o:["La relación (Pt − Ps) / Ps","La temperatura total","La TAS y la temperatura"],a:0,e:"Una cápsula de velocidad (qc = Pt − Ps) y otra aneroide (Ps): el mecanismo de relación da M sin necesitar la temperatura.",s:{h:30000,mode:"perfil"}},
 {q:"¿Necesita el machmetro la <b>temperatura</b> del aire?",o:["No: M depende solo de qc/Ps","Sí, para calcular la velocidad del sonido","Solo por encima de FL250"],a:0,e:"M = f(qc/Ps). La temperatura hace falta para pasar de Mach a TAS (a = 38,94·√T), no para medir el Mach.",s:{h:25000,mode:"perfil"}},
 {q:"Ascenso a <b>IAS constante</b>: el Mach…",o:["Aumenta","Disminuye","No cambia"],a:0,e:"A igual qc, Ps baja con la altitud: qc/Ps sube → M sube. Por eso por encima del cruce se pasa a Mach constante, o se excede el MMO.",s:{h:36000,mode:"ias"}},
 {q:"Descenso a <b>Mach constante</b>: la IAS…",o:["Aumenta y puede alcanzar la VMO","Disminuye","No cambia"],a:0,e:"Al bajar sube Ps: para el mismo M hace falta más qc → más IAS. Bajo el cruce se cambia a IAS constante para no pasar la VMO.",s:{h:15000,mode:"mach"}},
 {q:"En la troposfera, ascenso a <b>Mach constante</b>: la TAS…",o:["Disminuye, porque baja la temperatura","Aumenta","No cambia"],a:0,e:"TAS = M · a y a depende de √T: al subir hace más frío y la TAS baja. En la estratosfera (T constante en ISA) se mantiene.",s:{h:33000,mode:"mach"}},
 {q:"La <b>altitud de cruce</b> (crossover) es donde…",o:["La IAS y el Mach elegidos para el ascenso coinciden","La VMO coincide con el MMO","Empieza la estratosfera"],a:0,e:"Con 290 kt / M 0,78, por debajo manda la IAS y por encima el Mach. Por eso el límite de velocidad es VMO abajo y MMO arriba.",s:{h:XO,mode:"perfil"}},
 {q:"El <b>coffin corner</b> es…",o:["La altitud donde casi coinciden el buffet de baja velocidad y el de alta","El punto de cruce IAS/Mach","El techo absoluto del motor"],a:0,e:"Al subir, la velocidad de buffet de baja (en Mach) sube y la de alta baja: el margen se cierra. Más peso o más factor de carga lo empeoran.",s:{h:CC-1500,mode:"mach"}},
 {q:"<b>Toma estática obstruida</b> en ascenso: el machmetro…",o:["Indica de menos (sub-lee)","Indica de más","Indica correctamente"],a:0,e:"La Ps atrapada es mayor que la real: qc indicada = Pt − Ps atrapada es menor y además se divide por una Ps mayor → <b>marca menos</b>. En descenso marcaría de más.",s:{h:25000,f:"st",hb:15000,mode:"perfil"}},
 {q:"<b>Pitot obstruido</b> (con el drenaje también) en ascenso: el machmetro…",o:["Indica de más","Indica de menos","Se queda fijo"],a:0,e:"Pt queda atrapada y Ps baja al subir: (Pt − Ps)/Ps crece → <b>marca de más</b>, como el anemómetro que se vuelve altímetro.",s:{h:30000,f:"pt",hb:20000,mode:"perfil"}},
 {q:"El machmetro y el <b>error de compresibilidad</b>:",o:["No lo tiene: su calibración ya usa la fórmula compresible","Es su error más grande","Solo lo tiene por encima de M 0,8"],a:0,e:"Al medir qc/Ps con la relación compresible, no hay corrección de compresibilidad que aplicar. Sí tiene error de posición (de la toma estática).",s:{h:35000,mode:"perfil"}}];
return {t:"3D · Machmetro: cápsulas, IAS frente a Mach y coffin corner",
cap:"Atmósfera ISA y un reactor de ejemplo: ascenso a 290 kt hasta el cruce y M 0,78 por encima; VMO 340 kt, MMO 0,82; buffet de baja y alta aproximados (en el avión real salen de las gráficas de buffet según el peso). IAS ≈ CAS (sin error de posición).",
init(el){
  const ctl=row("Perfil",bt("data-mode","perfil","290 kt → M 0,78 (normal)",1)+bt("data-mode","ias","Solo IAS 290 kt")+bt("data-mode","mach","Solo M 0,78"))
   +row("Altitud",sl("h","Altitud (ft)",0,45000,24000,500)+sl("dv","Temperatura ISA ± (°C)",-20,20,0,1))
   +row("Fallo",bt("data-f","","Sin fallo",1)+bt("data-f","st","Toma estática obstruida")+bt("data-f","pt","Pitot obstruido")+bt("data-m","quiz","Ponme a prueba"))
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Mecanismo del machmetro en 3D con la cápsula aneroide y la de velocidad, y gráfica de Mach frente a altitud con VMO, MMO y coffin corner",ctl,this.cap);
  let h=24000, dv=0, mode="perfil", fl="", hb=0, qm=false, nd=null;
  const S=orbit(u.c,{yaw:-28,pit:18,ar:w=>w<620?1.25:.56,hmin:380,hmax:520,pmin:-10,pmax:70,draw});
  const st=()=>{ let m, v; if(mode==="ias"||(mode==="perfil"&&h<XO)){ v=IAS0; m=mIAS(v,h); } else { m=M0; v=iasM(m,h); } return {m,v}; };
  const ind=()=>{ const {m}=st(), Ps=ps(h), Pt=Ps*(rM(m)+1); if(!fl) return m; if(fl==="st"){ const pb=ps(hb); return mR(Math.max(0,Pt-pb)/pb); } const {m:mb}=(()=>{ const hh=h; h=hb; const r=st(); h=hh; return r; })(), ptb=ps(hb)*(rM(mb)+1); return mR(Math.max(0,ptb-Ps)/Ps); };
  function capsule(x,P,c0,hgt,r,col,d){ const n=5, L=[]; for(let i=0;i<=n;i++){ const y=c0[1]+hgt*i/n, rr=r*(i%2?.82:1); L.push(Array.from({length:18},(_,k)=>{ const a=k/18*2*Math.PI; return [c0[0]+rr*Math.cos(a),y,c0[2]+rr*Math.sin(a)]; })); }
    const F=[]; for(let i=0;i<n;i++) for(let k=0;k<18;k++){ const k1=(k+1)%18; F.push({p:[L[i][k],L[i][k1],L[i+1][k1],L[i+1][k]],c:col}); } F.push({p:L[n],c:col}); faces(x,P,F,d,"rgba(40,30,10,.25)"); }
  function draw(S,dt){ dt=Math.min(.05,dt||.016); const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620;
    const mw=nar?W:W*.56, k=Math.min(mw/(nar?11:9.5),(nar?H*.5:H)/(nar?8.8:7.5)); S.cam(k,mw*.5,nar?H*.32:H*.52,[0,1.8,0],40); const P=S.P;
    g7bg(x,W,H,"#1a2636","#2c3e52");
    const {m,v}=st(), Ps=ps(h), qc=Ps*rM(m), mi=ind();
    // placa base y caja (a presión estática)
    g7pg(x,P,[[-4,0,-1.6],[4,0,-1.6],[4,0,1.6],[-4,0,1.6]],"#3b4b5e",1,"#22303e",1,d);
    const bx=[[-4,0,-1.6],[4,0,-1.6],[4,4.2,-1.6],[-4,4.2,-1.6]]; g7pg(x,P,bx,"rgba(127,211,255,.06)",1,"rgba(127,211,255,.35)",1,d);
    // cápsula aneroide (vacío; se expande al bajar Ps) y cápsula de velocidad (pitot dentro, estática fuera)
    const ea=.9+1.4*(1-Ps/P0), es=.6+2.2*Math.min(1,qc/400);
    capsule(x,P,[-2,.15,0],ea,.95,[214,170,80],d); capsule(x,P,[1.6,.15,0],es,1.05,[200,206,214],d);
    // conducto de pitot (verde) a la cápsula de velocidad; estática (azul) a la caja
    g7ln(x,P,[[5.8,.4,1.2],[4.4,.4,1.2],[2.4,.4,0],[1.6,.4,0]],"#6ee7a0",4,d); g7ln(x,P,[[-5.6,2.6,-1.2],[-4,2.6,-1.2]],"#7fd3ff",4,d);
    // mecanismo de relación: brazo desde la cápsula de velocidad, pivote desplazado por la aneroide → aguja
    const ta=[1.6,.15+es,0], tb=[-2,.15+ea,0], piv=[-.2,lerp(2.2,3.6,(ea-.9)/1.4),0];
    g7ln(x,P,[ta,[ta[0],piv[1]+.2,0],[piv[0],piv[1]+.2,0]],"#e9f0f7",3,d); g7ln(x,P,[tb,[tb[0],piv[1],0],[piv[0],piv[1],0]],"#ffc94d",3,d); g7dot(x,P(piv),4*d,"#ffc94d");
    // esfera del instrumento en el frente
    const DC=[3.2,3.1,1.65], DR=1.05, ang=v2=>(-225+270*cl((v2-.4)/.6,0,1))*R;
    g7pg(x,P,Array.from({length:30},(_,i)=>{ const a=i/30*2*Math.PI; return [DC[0]+DR*Math.cos(a),DC[1]+DR*Math.sin(a),DC[2]]; }),"#0b0f14",1,"#9fb0c2",2,d);
    for(let t=.4;t<=1.0001;t+=.05){ const a=ang(t), r1=DR*(t*100%10<1?.78:.86); g7ln(x,P,[[DC[0]+r1*Math.cos(a),DC[1]-r1*Math.sin(a),DC[2]],[DC[0]+.95*DR*Math.cos(a),DC[1]-.95*DR*Math.sin(a),DC[2]]],"#e9f0f7",1.4,d); }
    const amm=ang(MMO); g7ln(x,P,[[DC[0]+.7*DR*Math.cos(amm),DC[1]-.7*DR*Math.sin(amm),DC[2]],[DC[0]+.98*DR*Math.cos(amm),DC[1]-.98*DR*Math.sin(amm),DC[2]]],"#ff4d4d",3,d);
    nd=nd==null?mi:nd+(mi-nd)*Math.min(1,dt*5); const an=ang(nd); g7ln(x,P,[DC,[DC[0]+.9*DR*Math.cos(an),DC[1]-.9*DR*Math.sin(an),DC[2]]],"#ffffff",3,d);
    const dq=P(DC); tag(x,dq[0],dq[1]+DR*k*.5,"M "+f3(mi),{dp:d,fs:nar?11:12,al:"c",bg:"#0b0f14",c:fl?"#ffc94d":"#fff",w:800});
    const lb=(p,t,c)=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.85)",c:c||"#e9f0f7"}); };
    lb([-2,.15+ea+.55,0],(nar?"":"Aneroide · ")+"Ps "+f0(Ps)+(nar?"":" hPa"),"#ffd27a"); lb([1.6,.15+es+(nar?1.1:.55),0],(nar?"":"Velocidad · ")+"qc "+f0(qc)+(nar?"":" hPa")); lb([3.5,.95,1.4],"Pt (pitot)","#6ee7a0"); lb([-5,3.05,-1.2],"Ps (estática)","#7fd3ff");
    if(fl){ const q=P(fl==="st"?[-5.6,2.6,-1.2]:[5.8,.4,1.2]); x.strokeStyle="#ff4d4d"; x.lineWidth=3*d; x.beginPath(); x.moveTo(q[0]-6*d,q[1]-6*d); x.lineTo(q[0]+6*d,q[1]+6*d); x.moveTo(q[0]+6*d,q[1]-6*d); x.lineTo(q[0]-6*d,q[1]+6*d); x.stroke(); }
    // gráfica Mach–altitud
    const gx=nar?12*d:W*.58, gy=nar?H*.56:12*d, gw=nar?W-24*d:W*.42-14*d, gh=nar?H*.42:H-24*d; x.fillStyle="rgba(8,16,28,.88)"; x.fillRect(gx,gy,gw,gh);
    const X=mm=>gx+28*d+(gw-38*d)*(mm-.3)/.65, Y=hh=>gy+gh-16*d-(gh-30*d)*hh/45000;
    x.font=`600 ${8*d}px system-ui`; x.fillStyle="#8fa3b8"; for(let hh=0;hh<=45000;hh+=10000){ x.fillText("FL"+(hh/100),gx+2*d,Y(hh)+3*d); x.fillRect(gx+26*d,Y(hh),gw-34*d,.5*d); } for(let mm=.4;mm<=.91;mm+=.1){ x.fillText(f1(mm),X(mm)-6*d,gy+gh-4*d); }
    const line=(f,col,w2,dash)=>{ x.strokeStyle=col; x.lineWidth=w2*d; x.setLineDash(dash?dash.map(z=>z*d):[]); x.beginPath(); let st0=false; for(let hh=0;hh<=45000;hh+=500){ const mm=f(hh); if(mm==null||mm<.3||mm>.95){ st0=false; continue; } st0?x.lineTo(X(mm),Y(hh)):x.moveTo(X(mm),Y(hh)); st0=true; } x.stroke(); x.setLineDash([]); };
    // zona prohibida y límites
    line(hh=>Math.min(MMO,mIAS(VMO,hh)),"#ff4d4d",2.2); line(hh=>mhs(hh),"rgba(255,140,120,.9)",1.4,[4,3]); line(hh=>mIAS(vls(hh),hh),"rgba(255,200,90,.95)",1.6,[4,3]);
    line(hh=>mIAS(IAS0,hh),"rgba(127,211,255,.6)",1.2,[2,3]); x.strokeStyle="rgba(127,211,255,.6)"; x.setLineDash([2*d,3*d]); x.beginPath(); x.moveTo(X(M0),Y(0)); x.lineTo(X(M0),Y(45000)); x.stroke(); x.setLineDash([]);
    // perfil elegido
    line(hh=>mode==="ias"?mIAS(IAS0,hh):mode==="mach"?M0:(hh<XO?mIAS(IAS0,hh):M0),"#ffffff",2.6);
    g7dot(x,[X(m),Y(h)],5*d,"#ffc94d"); if(fl) g7dot(x,[X(mi),Y(h)],4*d,"#ff4d4d");
    x.fillStyle="#ff4d4d"; x.font=`700 ${8.5*d}px system-ui`; x.fillText("VMO/MMO",X(MMO)-40*d,Y(6000)); x.fillStyle="rgba(255,200,90,1)"; x.fillText("buffet baja",X(.42),Y(40000)); x.fillStyle="rgba(255,140,120,1)"; x.fillText("buffet alta",X(.84),Y(12000));
    x.fillStyle="#7fd3ff"; x.fillText("cruce "+f0(Math.round(XO/100)*100)+" ft",X(M0)+4*d,Y(XO)+3*d); x.fillStyle="#ffc94d"; x.fillText("coffin corner ≈ FL"+Math.round(CC/1000)*10,X(.62),Y(Math.min(44500,CC))+12*d);
    return Math.abs(nd-mi)>.0005; }
  const sv=(k2,v2)=>{ const i=u.q(`[data-k="${k2}"]`); i.value=v2; u.q(`[data-o="${k2}"]`).textContent=k2==="h"?f0(v2)+" ft":(v2>0?"+":"")+v2+" °C"; };
  function say(){ if(qm) return; const {m,v}=st(), T=tk(h,dv), tas=m*38.967*Math.sqrt(T), mi=ind(), lsv=vls(h), lsm=mIAS(lsv,h), lim=h<XO?"VMO "+VMO+" kt":"MMO "+f2(MMO);
    const warn=v>VMO+.5?" <b style='color:#ff8a80'>¡Por encima de la VMO!</b>":m>MMO+.002?" <b style='color:#ff8a80'>¡Por encima del MMO!</b>":"";
    u.out.innerHTML=`FL${Math.round(h/100)} · IAS <b>${f0(v)} kt</b> · <b>M ${f3(m)}</b> · TAS ${f0(tas)} kt · SAT ${f0(T-273.15)} °C.${warn} Límite que manda aquí: ${lim} (cruce a ${f0(XO)} ft). `
      +`Margen de buffet: M ${f2(lsm)} – ${f2(mhs(h))}${h>CC-4000?" → <b>coffin corner</b> muy cerca":""}. `
      +(fl?`<b>${fl==="st"?"Estática obstruida":"Pitot obstruido"}</b> desde ${f0(hb)} ft: indica <b>M ${f3(mi)}</b> (real ${f3(m)}) → ${mi<m-.002?"marca de menos":mi>m+.002?"marca de más":"igual"}.`:`qc/Ps = ${f3(rM(m))}: el mecanismo divide qc por Ps, por eso no necesita la temperatura.`); }
  u.q('[data-k="h"]').addEventListener("input",e=>{ h=+e.target.value; sv("h",h); say(); S.kick(); });
  u.q('[data-k="dv"]').addEventListener("input",e=>{ dv=+e.target.value; sv("dv",dv); say(); S.kick(); });
  u.qa("[data-mode]").forEach(b=>b.addEventListener("click",()=>{ mode=b.dataset.mode; press(u,"data-mode",mode); say(); S.kick(); }));
  u.qa("[data-f]").forEach(b=>b.addEventListener("click",()=>{ fl=b.dataset.f; hb=h; press(u,"data-f",fl); say(); S.kick(); }));
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.h!=null){ h=Math.round(s.h/500)*500; sv("h",h); } if(s.mode){ mode=s.mode; press(u,"data-mode",mode); } fl=s.f||""; hb=s.hb||h; press(u,"data-f",fl); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  sv("h",h); sv("dv",dv); say();
}};
})();
}

/* SERIE 8 · 040 visión e hipoxia · 090 propagación y fallo de radio · 070 baja visibilidad y pistas contaminadas */
{
const g7bg=(x,W,H,a,b)=>{ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; x.fillRect(0,0,W,H); };
const g7ln=(x,P,pts,col,w,d,dash,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
const g7pg=(x,P,pts,col,a,sc,sw,d)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(sc){ x.globalAlpha=1; x.strokeStyle=sc; x.lineWidth=(sw||1)*(d||1); x.stroke(); } x.globalAlpha=1; };
const g7dot=(x,q,r,col,a)=>{ if(!q) return; x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],r,0,7); x.fill(); x.globalAlpha=1; };
const g7arr=(x,a,b,col,w,d)=>{ x.strokeStyle=col; x.fillStyle=col; x.lineWidth=w*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); const an=Math.atan2(b[1]-a[1],b[0]-a[0]), L=(5+2*w)*d; x.beginPath(); x.moveTo(b[0],b[1]); x.lineTo(b[0]-L*Math.cos(an-.42),b[1]-L*Math.sin(an-.42)); x.lineTo(b[0]-L*Math.cos(an+.42),b[1]-L*Math.sin(an+.42)); x.closePath(); x.fill(); };
const f2=v=>(Math.round(v*100)/100).toFixed(2).replace(".",",");
const f3=v=>(Math.round(v*1000)/1000).toFixed(3).replace(".",",");
/* rota un punto: alabeo (eje x), cabeceo (eje z) y guiñada (eje y) */
const rot=(p,yaw,pit,rol)=>{ let [X,Y,Z]=p; const cr=Math.cos(rol), sr=Math.sin(rol); let y1=Y*cr-Z*sr, z1=Y*sr+Z*cr; const cp=Math.cos(pit), sp=Math.sin(pit); let x2=X*cp-y1*sp, y2=X*sp+y1*cp; const cy=Math.cos(yaw), sy=Math.sin(yaw); return [x2*cy+z1*sy,y2,-x2*sy+z1*cy]; };
/* caras con profundidad: se ordenan y se pintan con luz plana */
const LGT=vnorm([.35,.9,.45]);
function faces(x,P,F,d,edge){ const L=F.map(f=>{ const q=f.p.map(P); let z=0; q.forEach(v=>z+=v[2]); const a=vsub(f.p[1],f.p[0]), b=vsub(f.p[2],f.p[0]); let n=vnorm(vcross(a,b)); const sh=.5+.5*Math.abs(vdot(n,LGT)); return {q,z:z/q.length,c:f.c,sh,a:f.a}; }).sort((a,b)=>a.z-b.z);
  L.forEach(f=>{ const c=f.c; x.globalAlpha=f.a==null?1:f.a; x.fillStyle=typeof c==="string"?c:`rgb(${c[0]*f.sh|0},${c[1]*f.sh|0},${c[2]*f.sh|0})`; x.beginPath(); f.q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(edge){ x.strokeStyle=edge; x.lineWidth=.6*d; x.stroke(); } }); x.globalAlpha=1; }

/* =====================================================================
   42 · 040 · VISIÓN EN CABINA (ojo en corte 3D) · HIPOXIA, TUC Y YERKES–DODSON
   Pestaña A: conos (fóvea, visión fotópica) y bastones (periferia, escotópica), punto ciego, punto ciego nocturno central,
   acomodación, miopía nocturna / de campo vacío, adaptación a la oscuridad y efecto de la altitud de cabina y del CO (tabaco).
   Pestaña B: altitud de cabina 0–40.000 ft → SpO2, etapas de la hipoxia, TUC (×½ en descompresión rápida), oxígeno al 100 %
   y curva de Yerkes–Dodson (activación ↔ rendimiento). Cifras de manual ATPL, orientativas.
   ===================================================================== */
V.hfeye3d=(()=>{
const SPO=[[0,98],[5000,95],[8000,93],[10000,90],[12000,87],[14000,84],[15000,82],[18000,74],[20000,68],[22000,63],[25000,55],[30000,45],[35000,35],[40000,25]];
const TUC=[[18000,"20–30 min",1500],[20000,"5–12 min",540],[22000,"5–10 min",420],[25000,"3–5 min",240],[28000,"2,5–3 min",165],[30000,"1–2 min",90],[35000,"30–60 s",45],[40000,"15–20 s",18]];
const ip=(T,h)=>{ if(h<=T[0][0]) return T[0][1]; for(let i=1;i<T.length;i++) if(h<=T[i][0]){ const a=T[i-1], b=T[i]; return a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0]); } return T[T.length-1][1]; };
const pmm=h=>h<=36089?760*Math.pow(1-6.8756e-6*h,5.2559):170.4*Math.exp(-(h-36089)/20806);
const eqO2=h=>{ const pe=(pmm(h)-47)/.21+47; if(pe>=760) return 0; let lo=0, hi=60000; for(let i=0;i<40;i++){ const m=(lo+hi)/2; if(pmm(m)>pe) lo=m; else hi=m; } return (lo+hi)/2; };
const stg=h=>h<10000?["Indiferente","Solo empeora la visión nocturna (a partir de ≈ 5.000 ft). El piloto no nota nada.","#6ee7a0"]:h<15000?["Compensatoria","Aumentan la respiración y el pulso; somnolencia, peor juicio y coordinación.","#ffd34d"]:h<20000?["Alteración","Visión de túnel, cianosis, euforia o falsa confianza, errores de cálculo y memoria.","#ff9f43"]:["Crítica","Confusión y pérdida de consciencia en poco tiempo; convulsiones.","#ff5c5c"];
const QA=[
 {q:"Los <b>conos</b> son los responsables de…",o:["La visión de día, en color y con detalle (fóvea)","La visión nocturna en blanco y negro","Detectar solo el movimiento periférico"],a:0,e:"Conos: visión fotópica (luz intensa), color y agudeza máxima. Están concentrados en la <b>fóvea</b>.",s:{tab:"a",lz:"dia"}},
 {q:"De noche, un objeto mirado <b>de frente</b> puede desaparecer porque…",o:["La fóvea solo tiene conos: es un punto ciego nocturno central","El cristalino se endurece","Falta oxígeno en la córnea"],a:0,e:"Con poca luz trabajan los bastones, que no están en la fóvea: hay que mirar <b>10–20° de lado</b> (visión excéntrica).",s:{tab:"a",lz:"noche",off:0}},
 {q:"La adaptación completa a la oscuridad tarda unos…",o:["30 minutos (bastones); los conos en ≈ 7 min","2 minutos","2 horas"],a:0,e:"Los conos se adaptan en unos 7 min y los bastones en ≈ 30 min. Una luz blanca intensa la pierde en segundos: luz roja tenue en cabina.",s:{tab:"a",lz:"noche",dk:30}},
 {q:"La <b>miopía de campo vacío</b> aparece porque…",o:["Sin nada en que enfocar, el ojo se relaja a 1–2 m","El cristalino se aplana del todo","La retina se adapta a la luz"],a:0,e:"En un cielo sin referencias (bruma, noche, por encima de las nubes) el ojo enfoca a 1–2 m y no ve un tráfico lejano. Remedio: enfocar de vez en cuando objetos lejanos (punta de plano, nubes).",s:{tab:"a",efm:1}},
 {q:"Con <b>hipoxia</b> leve, lo primero que empeora es…",o:["La visión nocturna (desde ≈ 5.000 ft)","La audición","El equilibrio"],a:0,e:"La retina (bastones) es muy sensible a la falta de oxígeno: la visión nocturna se degrada ya a altitudes moderadas. Por eso se recomienda oxígeno desde el suelo en vuelos nocturnos.",s:{tab:"a",lz:"noche",alt:8000}},
 {q:"El <b>monóxido de carbono</b> del tabaco…",o:["Ocupa la hemoglobina: equivale a volar varios miles de pies más alto","Mejora la visión nocturna","Solo afecta a los no fumadores"],a:0,e:"La hemoglobina se une al CO unas 200 veces mejor que al O₂: un fumador tiene una «altitud fisiológica» de unos 3.000–5.000 ft más.",s:{tab:"a",lz:"noche",smk:1}},
 {q:"El <b>punto ciego</b> (disco óptico) se debe a…",o:["La salida del nervio óptico, sin receptores","La fóvea","El cristalino"],a:0,e:"Donde sale el nervio óptico no hay ni conos ni bastones. Con los dos ojos abiertos se compensa; con un ojo tapado, un tráfico puede quedar oculto.",s:{tab:"a",lz:"dia"}}];
const QB=[
 {q:"A <b>25.000 ft</b> el TUC aproximado es…",o:["3–5 min","20–30 min","10–15 s"],a:0,e:"TUC típicos: 18.000 ft 20–30 min · 25.000 ft 3–5 min · 30.000 ft 1–2 min · 35.000 ft 30–60 s · 40.000 ft 15–20 s.",s:{tab:"b",alt:25000}},
 {q:"En una <b>descompresión rápida</b> el TUC…",o:["Se reduce, hasta la mitad aproximadamente","Aumenta","No cambia"],a:0,e:"El oxígeno sale de los pulmones al bajar la presión de golpe y además el esfuerzo lo consume antes: el TUC baja hasta un 50 %.",s:{tab:"b",alt:35000,rd:1}},
 {q:"La etapa <b>compensatoria</b> de la hipoxia va de…",o:["10.000 a 15.000 ft","0 a 10.000 ft","20.000 a 25.000 ft"],a:0,e:"Indiferente 0–10.000 · compensatoria 10.000–15.000 · alteración 15.000–20.000 · crítica 20.000–23.000 ft (respirando aire).",s:{tab:"b",alt:12000}},
 {q:"Respirando <b>oxígeno al 100 %</b> a 34.000 ft, la presión de oxígeno en los alvéolos equivale a…",o:["Respirar aire al nivel del mar, más o menos","Respirar aire a 10.000 ft","Respirar aire a 20.000 ft"],a:0,e:"Con 100 % O₂ se mantiene el equivalente a nivel del mar hasta ≈ 33.700 ft y el de 10.000 ft hasta ≈ 40.000 ft. Más arriba hace falta oxígeno a presión.",s:{tab:"b",alt:34000,o2:1}},
 {q:"Según <b>Yerkes–Dodson</b>, el rendimiento…",o:["Es máximo con un nivel de activación intermedio","Crece siempre con el estrés","Es máximo con la mínima activación"],a:0,e:"Curva en U invertida: poca activación → hipovigilancia; demasiada → estrés, visión de túnel, errores. El óptimo es intermedio.",s:{tab:"b",ar:55}},
 {q:"En una tarea <b>compleja</b>, el óptimo de activación…",o:["Es más bajo que en una tarea sencilla","Es más alto","Es el mismo"],a:0,e:"Las tareas complejas se degradan antes con el estrés: el pico de la curva está más a la izquierda.",s:{tab:"b",ar:70,cx:1}},
 {q:"Un síntoma típico de la etapa de <b>alteración</b> (15.000–20.000 ft) es…",o:["Euforia y visión de túnel","Solo peor visión nocturna","Aumento de la agudeza visual"],a:0,e:"La euforia es peligrosa: el piloto no se da cuenta. Por eso se entrena en cámara hipobárica para reconocer los síntomas propios.",s:{tab:"b",alt:17000}}];
const QZ=QA.concat(QB);
return {t:"3D · Visión en cabina, hipoxia, TUC y Yerkes–Dodson",
cap:"Ojo esquemático en corte. Pérdida de visión nocturna orientativa (empieza hacia 5.000 ft de altitud fisiológica; un fumador suma ≈ 3.000–5.000 ft). SpO₂ y TUC son valores típicos de manual: varían mucho con la persona, el esfuerzo y la forma física.",
init(el){
  const t0=el.dataset.tab==="b"?"b":"a";
  const ctl=row("Lámina",bt("data-tab","a","A · Visión",t0==="a")+bt("data-tab","b","B · Hipoxia y rendimiento",t0==="b")+bt("data-m","quiz","Ponme a prueba"))
   +row("Luz",bt("data-lz","dia","Día · fotópica",1)+bt("data-lz","cre","Crepúsculo · mesópica")+bt("data-lz","noche","Noche · escotópica"),'data-pa')
   +row("Ojo",sl("foc","Enfoque",0,100,100,1)+sl("dk","Minutos en oscuridad",0,30,0,1),'data-pa')
   +row("",sl("alt","Altitud de cabina (ft)",0,15000,0,500)+bt("data-a","smk","Fumador (CO)")+bt("data-a","efm","Campo vacío")+bt("data-a","off","Mirar 10–20° de lado"),'data-pa')
   +row("Cabina",sl("hb","Altitud de cabina (ft)",0,40000,10000,500)+bt("data-a","rd","Descompresión rápida")+bt("data-a","o2","Oxígeno 100 %"),'data-pb hidden')
   +row("Mente",sl("ar","Activación / estrés",0,100,50,1)+bt("data-a","cx","Tarea compleja"),'data-pb hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Ojo humano en corte 3D con conos, bastones y cristalino, y simulador de hipoxia con saturación de oxígeno, TUC y curva de Yerkes–Dodson",ctl,this.cap);
  let tab=t0, lz="dia", foc=100, dk=0, alt=0, smk=false, efm=false, off=false, hb=10000, rd=false, o2=false, ar=50, cx=false, qm=false, acc=1;
  const S=orbit(u.c,{yaw:-18,pit:14,ar:w=>w<620?1.15:.56,hmin:340,hmax:520,pmin:-30,pmax:60,draw});
  const fdist=()=>efm?1.5:foc>=99?Infinity:.25*Math.pow(80,foc/100);
  const nightV=()=>{ const eq=alt+(smk?4000:0), loss=cl((eq-4000)/1000*4.5,0,60), ad=lz==="dia"?1:lz==="cre"?.6+.4*(1-Math.exp(-dk/5)):.08+.92*(1-Math.exp(-dk/9)); return {loss,ad,eq}; };
  function draw(S,dt,now){ dt=Math.min(.05,dt||.016); const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; if(tab==="b") return drawB(x,W,H,d,nar);
    const bg=lz==="dia"?["#6d93b8","#c9d9e8"]:lz==="cre"?["#2d3c5a","#7d6a7c"]:["#070b16","#121a2c"]; g7bg(x,W,H,bg[0],bg[1]);
    const k=Math.min((nar?W:W*.6)/3.4,(nar?H*.58:H)/3.1); S.cam(k,nar?W*.5:W*.33,nar?H*.31:H*.5,[0,0,0],12); const P=S.P, Re=1.2;
    // media esfera trasera (esclerótica) y plano de corte
    const F=[]; const NA=16, NB=8; for(let i=0;i<NA;i++) for(let j=0;j<NB;j++){ const a0=i/NA*2*Math.PI, a1=(i+1)/NA*2*Math.PI, b0=-j/NB*Math.PI/2, b1=-(j+1)/NB*Math.PI/2;
      const pt=(a,b)=>[Re*Math.cos(a)*Math.cos(b),Re*Math.sin(a)*Math.cos(b),Re*Math.sin(b)]; F.push({p:[pt(a0,b0),pt(a1,b0),pt(a1,b1),pt(a0,b1)],c:[236,226,222]}); }
    faces(x,P,F,d,"rgba(120,90,90,.15)");
    const circ=(r,cx_,cy_,n)=>Array.from({length:n||40},(_,i)=>{ const a=i/(n||40)*2*Math.PI; return [cx_+r*Math.cos(a),cy_+r*Math.sin(a),0]; });
    g7pg(x,P,circ(Re,0,0),"#f4ece6",1,"#b89a90",1.2,d); g7pg(x,P,circ(Re*.93,0,0),"#8f3b3b",1); g7pg(x,P,circ(Re*.88,0,0),"#e9eef2",1);   // esclerótica · coroides · humor vítreo
    // córnea, iris y cristalino (más grueso al enfocar cerca)
    const fd=fdist(); acc+=((fd===Infinity?0:Math.min(1,.6/fd))-acc)*Math.min(1,dt*4); const lt=.16+.22*acc;
    const corn=[]; for(let i=-10;i<=10;i++){ const a=i/10*.75; corn.push([Re*.8+.42*Math.cos(a),.42*Math.sin(a)*1.25,0]); } g7ln(x,P,corn,"#9fd3ff",3,d);
    g7ln(x,P,[[.92,.55,0],[.92,.2,0]],"#5b3a1e",4,d); g7ln(x,P,[[.92,-.55,0],[.92,-.2,0]],"#5b3a1e",4,d);
    g7pg(x,P,Array.from({length:30},(_,i)=>{ const a=i/30*2*Math.PI; return [.78+lt*Math.cos(a),.36*Math.sin(a),0]; }),"rgba(255,236,170,.9)",1,"#c9a24a",1,d);
    // retina: conos (fóvea) y bastones (periferia); disco óptico (punto ciego)
    const night=lz==="noche", dusk=lz==="cre", {loss,ad}=nightV();
    for(let i=0;i<=60;i++){ const a=Math.PI+(i-30)/30*1.15, rr=Re*.875, px=rr*Math.cos(a), py=rr*Math.sin(a), ang=(i-30)/30*66;
      const cone=Math.exp(-Math.pow(ang/6,2))*1+.08, rod=ang>13&&ang<17?0:Math.min(1,Math.abs(ang)/18)*Math.exp(-Math.abs(ang)/80);
      const on=night?rod*ad*(1-loss/100):dusk?.6*cone+.6*rod*ad:cone, col=cone>rod?"#7fb6ff":"#c38bff"; g7dot(x,P([px,py,0]),(2+3.2*on)*d,col,.35+.65*on); }
    g7ln(x,P,[[-Re*.9,-.17,0],[-Re*1.5,-.3,0]],"#e6c26b",9,d); const od=P([-Re*.88,-.17,0]); g7dot(x,od,5*d,"#ffe9a8");
    tag(x,od[0],od[1]+16*d,"Punto ciego (nervio óptico)",{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.85)"});
    const fv=P([-Re*.875,0,0]); if(night){ g7dot(x,fv,7*d,"#000",.85); tag(x,fv[0]-6*d,fv[1]-14*d,"Fóvea: punto ciego nocturno",{dp:d,fs:nar?9:10,al:"r",bg:"#b3261e"}); } else tag(x,fv[0]-6*d,fv[1]-14*d,"Fóvea: conos",{dp:d,fs:nar?9:10,al:"r",bg:"#1d4f8a"});
    // rayos desde un objeto: si el cristalino no enfoca a esa distancia, convergen antes o después de la retina
    const objInf=!efm&&foc>=99, focusX=efm?-Re*.55:-Re*.875+(fd===Infinity?0:0), conv=efm?-Re*.5:-Re*.875;
    for(const yy of [-.3,0,.3]){ const a=P([2.6,yy,0]), b=P([.78,yy*.9,0]), c=P([conv,0,0]), e=P([-Re*.875,efm?-yy*.35:0,0]); x.strokeStyle=night?"rgba(255,255,200,.55)":"rgba(255,230,120,.9)"; x.lineWidth=1.4*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.lineTo(c[0],c[1]); x.lineTo(e[0],e[1]); x.stroke(); }
    const lb=(p,t,c)=>{ const q=P(p); tag(x,q[0],q[1],t,{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.85)",c:c||"#e9f0f7"}); };
    lb([Re*1.25,.62,0],"Córnea","#9fd3ff"); lb([.78,.5,0],"Cristalino · "+(fd===Infinity?"enfoca lejos":"enfoca a "+f1(fd)+" m"),"#ffe9a8"); lb([0,Re*1.08,0],"Retina: ● conos  ● bastones","#c9b8ff");
    if(efm) lb([-.3,-.75,0],"Campo vacío: el foco queda delante de la retina (miopía)","#ffb3b3");
    // panel derecho: lo que ve el piloto + gráficas
    const px0=nar?10*d:W*.64, py0=nar?H*.6:12*d, pw=nar?W-20*d:W*.34, ph=nar?H*.38:H-24*d; x.fillStyle="rgba(8,16,28,.88)"; x.fillRect(px0,py0,pw,ph);
    const vh=ph*.45, vx=px0+8*d, vy=py0+8*d, vw=pw-16*d; x.fillStyle=night?"#05070d":dusk?"#3a3550":"#7aa6cf"; x.fillRect(vx,vy,vw,vh);
    const tx=vx+vw*.5, ty=vy+vh*.45, vis=night?(off?1:.05)*ad*(1-loss/100):1; g7dot(x,[tx,ty],4*d,night?"#ffffff":"#20242c",Math.max(.03,vis)); if(night) g7dot(x,[tx,ty],9*d,"#ffffff",.12*vis);
    x.strokeStyle="rgba(255,255,255,.4)"; x.lineWidth=1*d; const gx=off?tx-vw*.22:tx; x.beginPath(); x.arc(gx,ty,7*d,0,7); x.moveTo(gx-11*d,ty); x.lineTo(gx+11*d,ty); x.stroke();
    tag(x,vx+4*d,vy+vh-8*d,night?(off?"mirando de lado: se ve el tráfico":"mirando de frente: el tráfico «desaparece»"):"de día se mira de frente (fóvea)",{dp:d,fs:nar?8.5:9.5,al:"l",bg:"rgba(0,0,0,.6)"});
    // curva de adaptación a la oscuridad
    const cy0=vy+vh+12*d, ch=ph-vh-28*d, cw=vw, X=m=>vx+cw*m/30, Y=v=>cy0+ch-ch*v; x.strokeStyle="#7fb6ff"; x.lineWidth=1.6*d; x.beginPath(); for(let m=0;m<=30;m+=.5){ const v=.3*(1-Math.exp(-m/2.5)); m?x.lineTo(X(m),Y(v)):x.moveTo(X(m),Y(v)); } x.stroke();
    x.strokeStyle="#c38bff"; x.beginPath(); for(let m=0;m<=30;m+=.5){ const v=Math.max(.3*(1-Math.exp(-m/2.5)),.3+.7*sst(6,30,m)); m?x.lineTo(X(m),Y(v)):x.moveTo(X(m),Y(v)); } x.stroke();
    g7dot(x,[X(dk),Y(Math.max(.3*(1-Math.exp(-dk/2.5)),.3+.7*sst(6,30,dk)))],4*d,"#ffd34d"); x.font=`600 ${8.5*d}px system-ui`; x.fillStyle="#cfd8e3"; x.fillText("Adaptación a la oscuridad: conos ≈ 7 min · bastones ≈ 30 min",vx,cy0-2*d); x.fillText("0",vx,cy0+ch+10*d); x.fillText("30 min",vx+cw-28*d,cy0+ch+10*d);
    if(loss>0&&lz!=="dia") tag(x,vx+cw,cy0+10*d,"−"+f0(loss)+" % visión nocturna",{dp:d,fs:nar?9:10,al:"r",bg:"#b3261e"});
    return Math.abs((fd===Infinity?0:Math.min(1,.6/fd))-acc)>.005; }
  function drawB(x,W,H,d,nar){ g7bg(x,W,H,"#0f1a2a","#1d2c40");
    const eq=o2?eqO2(hb):hb, sp=o2&&eq===0?98:ip(SPO,eq), sg=stg(eq), tu=TUC.slice().reverse().find(r=>eq>=r[0]);
    // columna de altitud con las etapas
    const cx0=14*d, cy0=14*d, cw=nar?W*.22:W*.12, ch=H-28*d, Y=h=>cy0+ch-ch*h/40000;
    [[0,10000,"#6ee7a0","Indiferente"],[10000,15000,"#ffd34d","Compensatoria"],[15000,20000,"#ff9f43","Alteración"],[20000,40000,"#ff5c5c","Crítica"]].forEach(([a,b,c,t])=>{ x.globalAlpha=.25; x.fillStyle=c; x.fillRect(cx0,Y(b),cw,Y(a)-Y(b)); x.globalAlpha=1; x.fillStyle=c; x.font=`700 ${8.5*d}px system-ui`; x.fillText(t,cx0+3*d,Y(b)+11*d); });
    x.font=`600 ${8*d}px system-ui`; x.fillStyle="#8fa3b8"; for(let h=0;h<=40000;h+=5000) x.fillText(h/1000+"k",cx0+cw+3*d,Y(h)+3*d);
    x.fillStyle="#fff"; x.fillRect(cx0,Y(hb)-1*d,cw,2*d); if(o2&&eq<hb){ x.setLineDash([3*d,3*d]); x.strokeStyle="#7fd3ff"; x.beginPath(); x.moveTo(cx0,Y(eq)); x.lineTo(cx0+cw,Y(eq)); x.stroke(); x.setLineDash([]); }
    // indicador de SpO2 y TUC
    const gx=nar?W*.62:W*.3, gy=nar?H*.25:H*.36, gr=Math.min(nar?W*.24:W*.12,H*.2), a0=Math.PI*.8, a1=Math.PI*2.2, aa=a0+(a1-a0)*cl((sp-20)/80,0,1);
    x.lineWidth=10*d; x.strokeStyle="rgba(255,255,255,.12)"; x.beginPath(); x.arc(gx,gy,gr,a0,a1); x.stroke(); x.strokeStyle=sp>=90?"#6ee7a0":sp>=80?"#ffd34d":sp>=65?"#ff9f43":"#ff5c5c"; x.beginPath(); x.arc(gx,gy,gr,a0,aa); x.stroke();
    x.textAlign="center"; x.fillStyle="#fff"; x.font=`800 ${22*d}px system-ui`; x.fillText(f0(sp)+" %",gx,gy+6*d); x.font=`600 ${9*d}px system-ui`; x.fillStyle="#cfd8e3"; x.fillText("SpO₂"+(o2?" con O₂ 100 %":""),gx,gy+20*d);
    const tt=eq<18000?"> 30 min":rd?tu[1]+" → ≈ "+(tu[2]/2>=60?f0(tu[2]/2/60)+" min":f0(tu[2]/2)+" s"):tu[1];
    x.font=`800 ${13*d}px system-ui`; x.fillStyle="#ffd34d"; x.fillText("TUC "+tt,gx,gy+gr+22*d); x.font=`600 ${9*d}px system-ui`; x.fillStyle=sg[2]; x.fillText("Etapa "+sg[0].toLowerCase(),gx,gy+gr+36*d); x.textAlign="left";
    // Yerkes–Dodson
    const yx=nar?cx0+cw+40*d:W*.52, yw=nar?W-yx-12*d:W*.45, yy=nar?H*.62:H*.18, yh=nar?H*.32:H*.6, op=cx?.38:.6, wd=cx?.26:.32, pf=a=>Math.exp(-Math.pow((a-op)/wd,2));
    x.fillStyle="rgba(8,16,28,.7)"; x.fillRect(yx-6*d,yy-16*d,yw+12*d,yh+32*d); x.strokeStyle="#7fd3ff"; x.lineWidth=2*d; x.beginPath(); for(let a=0;a<=1.0001;a+=.02){ const X=yx+yw*a, Yv=yy+yh-yh*pf(a)*.9; a?x.lineTo(X,Yv):x.moveTo(X,Yv); } x.stroke();
    const pa=ar/100, ppt=[yx+yw*pa,yy+yh-yh*pf(pa)*.9]; g7dot(x,ppt,5*d,"#ffd34d");
    x.font=`600 ${8.5*d}px system-ui`; x.fillStyle="#cfd8e3"; x.fillText("Rendimiento",yx,yy-4*d); x.fillText("Activación →",yx+yw-56*d,yy+yh+12*d);
    x.fillStyle="#8fa3b8"; x.fillText("hipovigilancia",yx,yy+yh-4*d); x.textAlign="right"; x.fillText("estrés, visión de túnel",yx+yw,yy+yh-4*d); x.textAlign="center"; x.fillStyle="#6ee7a0"; x.fillText("óptimo",yx+yw*op,yy+10*d); x.textAlign="left";
    return false; }
  const sv=(k2,v)=>{ const i=u.q(`[data-k="${k2}"]`); if(!i) return; i.value=v; u.q(`[data-o="${k2}"]`).textContent=k2==="foc"?(v>=99?"∞":f1(.25*Math.pow(80,v/100))+" m"):k2==="dk"?v+" min":k2==="ar"?v+" %":f0(v)+" ft"; };
  function say(){ if(qm) return;
    if(tab==="a"){ const {loss,ad,eq}=nightV(); u.out.innerHTML=(lz==="dia"?"<b>Visión fotópica</b>: trabajan los conos de la fóvea (color y detalle); se mira de frente.":lz==="cre"?"<b>Visión mesópica</b>: conos y bastones a la vez; se pierde color y detalle.":`<b>Visión escotópica</b>: solo bastones (periferia, sin color). La fóvea es un <b>punto ciego nocturno</b>: ${off?"mirando 10–20° de lado sí se ve el tráfico.":"si miras de frente, el tráfico desaparece."}`)
      +(lz!=="dia"?` Adaptación tras ${dk} min: ${f0(ad*100)} %.`:"")+(eq>4000&&lz!=="dia"?` Altitud fisiológica ${f0(eq)} ft${smk?" (CO del tabaco)":""}: <b>−${f0(loss)} % de visión nocturna</b>.`:"")+(efm?" <b>Miopía de campo vacío</b>: el ojo se relaja a 1–2 m y un tráfico lejano no se ve; enfoca periódicamente algo lejano.":""); }
    else{ const eq=o2?eqO2(hb):hb, sg=stg(eq); u.out.innerHTML=`Altitud de cabina ${f0(hb)} ft${o2?` con O₂ 100 % → equivale a ${eq===0?"nivel del mar":f0(eq)+" ft"} respirando aire${hb>40000?" (por encima de 40.000 ft hace falta oxígeno a presión)":""}`:""}. SpO₂ ≈ <b>${f0(o2&&eq===0?98:ip(SPO,eq))} %</b>. Etapa <b>${sg[0]}</b>: ${sg[1]}${rd?" Descompresión rápida: el TUC se reduce hasta la mitad.":""} Yerkes–Dodson: activación ${ar} % → ${Math.abs(ar/100-(cx?.38:.6))<.12?"zona óptima":ar/100<(cx?.38:.6)?"poca activación (aburrimiento, hipovigilancia)":"sobreactivación (estrés, visión de túnel, errores)"}${cx?"; en tareas complejas el óptimo es más bajo":""}.`; } }
  const showTab=()=>{ press(u,"data-tab",tab); u.qa("[data-pa]").forEach(r=>r.hidden=tab!=="a"); u.qa("[data-pb]").forEach(r=>r.hidden=tab!=="b"); say(); S.kick(); };
  u.qa("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; showTab(); }));
  u.qa("[data-lz]").forEach(b=>b.addEventListener("click",()=>{ lz=b.dataset.lz; press(u,"data-lz",lz); say(); S.kick(); }));
  [["foc",v=>{ foc=v; efm=false; tg("efm",0); }],["dk",v=>dk=v],["alt",v=>alt=v],["hb",v=>hb=v],["ar",v=>ar=v]].forEach(([k2,f])=>u.q(`[data-k="${k2}"]`).addEventListener("input",e=>{ f(+e.target.value); sv(k2,+e.target.value); say(); S.kick(); }));
  const tg=(a,on)=>u.q(`[data-a="${a}"]`).setAttribute("aria-pressed",on?"true":"false");
  [["smk",()=>smk=!smk,()=>smk],["efm",()=>efm=!efm,()=>efm],["off",()=>off=!off,()=>off],["rd",()=>rd=!rd,()=>rd],["o2",()=>o2=!o2,()=>o2],["cx",()=>cx=!cx,()=>cx]].forEach(([a,f,g])=>u.q(`[data-a="${a}"]`).addEventListener("click",()=>{ f(); tg(a,g()); say(); S.kick(); }));
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.tab&&s.tab!==tab){ tab=s.tab; showTab(); } if(s.lz){ lz=s.lz; press(u,"data-lz",lz); } if(s.dk!=null){ dk=s.dk; sv("dk",dk); }
    off=!!s.off&&false; tg("off",off); efm=!!s.efm; tg("efm",efm); smk=!!s.smk; tg("smk",smk); if(s.alt!=null){ if(tab==="a"){ alt=s.alt; sv("alt",alt); } else { hb=s.alt; sv("hb",hb); } } rd=!!s.rd; tg("rd",rd); o2=!!s.o2; tg("o2",o2); if(s.ar!=null){ ar=s.ar; sv("ar",ar); } cx=!!s.cx; tg("cx",cx); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["foc","dk","alt","hb","ar"].forEach(k2=>sv(k2,+u.q(`[data-k="${k2}"]`).value)); showTab();
}};
})();

/* =====================================================================
   43 · 090 · PROPAGACIÓN VHF/HF Y FALLO DE COMUNICACIONES (7600)
   VHF: alcance óptico D(NM) = 1,23 · (√h1 + √h2) con h en ft, curvatura de la Tierra y sombra de una montaña.
   HF: onda de superficie y onda celeste reflejada en la ionosfera (capas D, E, F de día/noche), frecuencia crítica, distancia de salto
   y zona de silencio. Fallo de radio: SERA.14083 paso a paso en VMC e IMC.
   ===================================================================== */
V.radio3d=(()=>{
const QZ=[
 {q:"Alcance VHF entre una antena a 100 ft y un avión a 10.000 ft:",o:["≈ 135 NM","≈ 123 NM","≈ 250 NM"],a:0,e:"D = 1,23 · (√100 + √10.000) = 1,23 · (10 + 100) ≈ <b>135 NM</b>.",s:{tab:"vhf",h1:100,h2:10000}},
 {q:"La VHF se propaga principalmente por…",o:["Onda directa (línea de vista)","Onda celeste reflejada en la ionosfera","Onda de superficie siguiendo la Tierra"],a:0,e:"En VHF (118–137 MHz) la ionosfera no refleja y la onda de superficie se atenúa enseguida: el alcance es óptico (algo más por la refracción, de ahí el 1,23).",s:{tab:"vhf"}},
 {q:"Para duplicar el alcance VHF (antena en el suelo) hay que subir…",o:["Cuatro veces más alto","Dos veces más alto","Un 41 % más alto"],a:0,e:"El alcance crece con √h: ×2 en distancia exige ×4 en altura.",s:{tab:"vhf",h1:0,h2:4000}},
 {q:"Una montaña entre la estación y el avión…",o:["Puede cortar la VHF aunque el avión esté dentro del alcance teórico","No afecta a la VHF","Mejora la recepción"],a:0,e:"La línea de vista puede quedar tapada por el relieve: zona de sombra. Por eso los mínimos de radio en zonas montañosas son más altos.",s:{tab:"vhf",mt:1,h2:6000,dx:120}},
 {q:"La <b>zona de silencio</b> en HF está…",o:["Entre el final de la onda de superficie y el primer retorno de la onda celeste","Sobre la estación","Más allá del primer salto"],a:0,e:"Ni llega la onda de superficie ni todavía la celeste: no se recibe nada (skip zone).",s:{tab:"hf",f:12}},
 {q:"De noche, para el mismo enlace HF, se usa normalmente una frecuencia…",o:["Más baja","Más alta","Igual"],a:0,e:"De noche desaparece la capa D y baja la ionización de la F: la frecuencia crítica baja y la reflexión es más alta. Regla: «de día alta, de noche baja».",s:{tab:"hf",nt:1,f:6}},
 {q:"Si se <b>sube la frecuencia</b> HF (por debajo de la MUF), la distancia de salto…",o:["Aumenta","Disminuye","No cambia"],a:0,e:"A más frecuencia, la onda necesita un ángulo más rasante para reflejarse: el primer retorno cae más lejos (salto mayor).",s:{tab:"hf",f:20}},
 {q:"La capa <b>D</b> de la ionosfera…",o:["Existe de día y absorbe sobre todo las frecuencias bajas de HF","Refleja la VHF","Solo existe de noche"],a:0,e:"La capa D (60–90 km) se forma con el sol y absorbe: de día las frecuencias bajas de HF llegan muy atenuadas.",s:{tab:"hf",nt:0,f:3}},
 {q:"Fallo de radio en <b>VMC</b>:",o:["7600, seguir en VMC, aterrizar en el aeródromo adecuado más cercano e informar de la llegada","Seguir el plan de vuelo hasta destino","Mantener el nivel 20 min y luego descender"],a:0,e:"SERA.14083: en VMC se continúa en VMC, se aterriza en el aeródromo adecuado más próximo y se informa de la llegada a ATC por el medio más rápido.",s:{tab:"fail",fm:"vmc",st:3}},
 {q:"Fallo de radio en <b>IMC con radar</b>: se mantienen el último nivel y velocidad asignados durante…",o:["7 minutos","20 minutos","30 minutos"],a:0,e:"7 min (radar) contados desde lo último de: alcanzar el nivel asignado, poner 7600 o no notificar en un punto obligatorio. Sin radar: 20 min. Luego, nivel y velocidad del plan de vuelo.",s:{tab:"fail",fm:"imc",st:1}},
 {q:"Tras un fallo de radio en IMC, se intenta aterrizar dentro de los…",o:["30 min siguientes a la ETA o a la última EAT acusada (la más tardía)","10 min siguientes a la ETA","60 min siguientes al despegue"],a:0,e:"Se empieza a descender en la EAT acusada (o la ETA), se hace la aproximación normal y se aterriza, si es posible, en los 30 min siguientes.",s:{tab:"fail",fm:"imc",st:5}}];
const STEPS={vmc:[["7600","Transpondedor en <b>7600</b>. Intentar contactar en otras frecuencias y transmitir a ciegas dos veces."],["Seguir en VMC","Continuar en condiciones visuales."],["Aeródromo más cercano","Aterrizar en el aeródromo adecuado más próximo (vigilar señales luminosas de la torre)."],["Informar","Notificar la llegada a ATC por el medio más rápido (teléfono)."]],
 imc:[["7600","<b>7600</b>, transmitir a ciegas y escuchar en la frecuencia y en otras disponibles."],["Mantener 7 / 20 min","Último nivel y velocidad asignados (o la altitud mínima si es mayor) durante <b>7 min</b> con radar o <b>20 min</b> sin radar. Si iba con vectores, volver a la ruta del plan en el siguiente punto significativo."],["Plan de vuelo","Ajustar nivel y velocidad al <b>plan de vuelo presentado</b> y seguir la ruta."],["Ayuda del destino","Ir a la radioayuda o fijo que sirve al aeródromo de destino y, si hace falta, esperar allí."],["Descenso a la EAT","Empezar el descenso a la última <b>EAT</b> acusada o, si no hay, a la <b>ETA</b> del plan."],["Aproximación y aterrizaje","Aproximación instrumental normal y aterrizar, si es posible, dentro de los <b>30 min</b> siguientes a la ETA o EAT (la más tardía)."]]};
return {t:"3D · Propagación VHF/HF y fallo de comunicaciones (7600)",
cap:"VHF con la fórmula de examen D(NM) = 1,23 · (√h1 + √h2), alturas en pies; el dibujo exagera la curvatura. HF esquemática: capa F ≈ 300 km, frecuencia crítica orientativa 10 MHz de día y 5 MHz de noche, ley de la secante para la MUF. Fallo de radio según SERA.14083.",
init(el){
  const t0=["vhf","hf","fail"].includes(el.dataset.tab)?el.dataset.tab:"vhf";
  const ctl=row("Lámina",bt("data-tab","vhf","VHF · alcance óptico",t0==="vhf")+bt("data-tab","hf","HF · onda celeste",t0==="hf")+bt("data-tab","fail","Fallo de radio 7600",t0==="fail")+bt("data-m","quiz","Ponme a prueba"))
   +row("VHF",sl("h1","Antena de tierra (ft)",0,2000,100,10)+sl("h2","Avión (ft)",0,40000,10000,500)+sl("dx","Distancia del avión (NM)",5,300,120,5),'data-pv')
   +row("",bt("data-a","mt","Montaña de 8.000 ft a 60 NM"),'data-pv')
   +row("HF",sl("f","Frecuencia (MHz)",2,30,10,.5)+bt("data-a","nt","Noche"),'data-ph hidden')
   +row("Fallo",bt("data-fm","vmc","VMC")+bt("data-fm","imc","IMC",1)+bt("data-a","prev","← Paso")+bt("data-a","next","Paso →"),'data-pf hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Escena 3D de propagación de radio: línea de vista en VHF con la curvatura de la Tierra y una montaña, onda celeste en HF, y procedimiento de fallo de comunicaciones",ctl,this.cap);
  let tab=t0, h1=100, h2=10000, dx=120, mt=false, f=10, nt=false, fm="imc", st=0, qm=false, ph=0;
  const S=orbit(u.c,{yaw:-16,pit:16,ar:w=>w<620?1.0:.5,hmin:320,hmax:500,pmin:-10,pmax:60,draw});
  const D=()=>1.23*(Math.sqrt(h1)+Math.sqrt(h2));
  const drop=nm=>Math.pow(nm/1.23,2);                         // caída de la superficie (ft) respecto a la tangente en la estación
  const masked=()=>{ if(!mt) return false; const xm=60, hm=8000, ya=h2-drop(dx), y=h1+(ya-h1)*xm/dx; return xm<dx&&y<hm-drop(xm); };
  function draw(S,dt,now){ dt=Math.min(.05,dt||.016); const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620;
    if(tab==="vhf") return dVHF(S,x,W,H,d,nar,dt); if(tab==="hf") return dHF(S,x,W,H,d,nar,dt); return dFail(x,W,H,d,nar,dt); }
  function dVHF(S,x,W,H,d,nar){ g7bg(x,W,H,"#5d86ad","#cfdcea");
    const k=Math.min(W/(nar?11.5:13.5),H/(nar?7.5:6.4)); S.cam(k,W*.5,H*.5,[5.4,-.6,0],40); const P=S.P, XS=1/30, YS=1/9000, G=(nm,ft,z)=>[nm*XS,ft*YS,z||0];
    // tierra curvada (extruida) y relieve
    const surf=[]; for(let nm=0;nm<=330;nm+=6) surf.push(nm); const Fc=[]; for(let i=0;i<surf.length-1;i++){ const a=surf[i], b=surf[i+1]; Fc.push({p:[G(a,-drop(a),-1.2),G(b,-drop(b),-1.2),G(b,-drop(b),1.2),G(a,-drop(a),1.2)],c:[96,132,82]}); }
    faces(x,P,Fc,d);
    if(mt){ const xm=60, b=-drop(xm); g7pg(x,P,[G(xm-14,-drop(xm-14),.2),G(xm,b+8000,.2),G(xm+14,-drop(xm+14),.2)],"#7d6a55",1,"#5b4a3a",1,d); }
    // estación y avión
    const st0=G(0,h1), ac=G(dx,h2-drop(dx)); g7ln(x,P,[G(0,0),st0],"#e9f0f7",3,d); g7dot(x,P(st0),4*d,"#ff6b6b");
    const Dm=D(), inR=dx<=Dm, msk=masked(), ok=inR&&!msk;
    // líneas tangentes de horizonte radio de cada extremo
    const t1=1.23*Math.sqrt(h1); g7ln(x,P,[st0,G(t1,-drop(t1)),G(Math.min(330,t1*2+10),-drop(Math.min(330,t1*2+10))+Math.pow((Math.min(330,t1*2+10)-t1)/1.23,2)*0+0)],"rgba(255,255,255,.35)",1,d,[4,4]);
    g7ln(x,P,[st0,ac],ok?"#6ee7a0":"#ff6b6b",2.4,d,ok?null:[6,4]);
    const aq=P(ac); x.save(); x.translate(aq[0],aq[1]); x.fillStyle="#fff"; x.beginPath(); x.moveTo(-9*d,0); x.lineTo(7*d,-2*d); x.lineTo(9*d,0); x.lineTo(7*d,2*d); x.closePath(); x.fill(); x.restore();
    tag(x,aq[0],aq[1]-12*d,f0(h2)+" ft · "+f0(dx)+" NM",{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.85)"});
    // alcance teórico
    const rq=P(G(Math.min(Dm,330),0)), rq0=P(G(Math.min(Dm,330),-drop(Math.min(Dm,330)))); x.strokeStyle="#ffd34d"; x.lineWidth=1.4*d; x.setLineDash([3*d,3*d]); x.beginPath(); x.moveTo(rq0[0],rq0[1]); x.lineTo(rq[0],rq[1]-40*d); x.stroke(); x.setLineDash([]);
    tag(x,rq[0],rq[1]-46*d,"Alcance "+f0(Dm)+" NM",{dp:d,fs:nar?10:11,al:"c",c:"#12202f",bg:"#ffd34d",w:800});
    tag(x,P(st0)[0],P(st0)[1]-12*d,"Estación "+f0(h1)+" ft",{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.85)"});
    if(msk){ const q=P(G(60,8000-drop(60))); tag(x,q[0]-10*d,q[1]+6*d,"Sombra de la montaña",{dp:d,fs:nar?9:10,al:"r",bg:"#b3261e",w:800}); }
    x.font=`700 ${11*d}px system-ui`; x.fillStyle="rgba(10,18,28,.85)"; x.fillRect(10*d,10*d,(nar?210:260)*d,24*d); x.fillStyle="#fff"; x.fillText("D = 1,23 × (√"+f0(h1)+" + √"+f0(h2)+") = "+f0(Dm)+" NM",16*d,26*d);
    return false; }
  function dHF(S,x,W,H,d,nar,dt){ ph=(ph+dt*.5)%1; g7bg(x,W,H,nt?"#050914":"#3e6c9a",nt?"#151d33":"#a9c3dc");
    const k=Math.min(W/(nar?8.6:10.5),H/(nar?6.4:5.6)); S.cam(k,W*.5,H*.62,[0,1.3,0],40); const P=S.P, RE=12, KM=1/600;   // radio de la Tierra exagerado; 1 unidad = 600 km
    const pt=(km,hk,z)=>{ const a=km*KM/RE, r=RE+hk*KM*3; return [r*Math.sin(a)-3.3,r*Math.cos(a)-RE,z||0]; };
    const Fc=[]; for(let km=-300;km<4200;km+=150) Fc.push({p:[pt(km,0,-1),pt(km+150,0,-1),pt(km+150,0,1),pt(km,0,1)],c:[86,122,80]}); faces(x,P,Fc,d);
    const layer=(h0,h1_,col,a)=>{ const up=[], lo=[]; for(let km=-300;km<=4200;km+=100){ up.push(pt(km,h1_,0)); lo.unshift(pt(km,h0,0)); } g7pg(x,P,up.concat(lo),col,a); };
    if(!nt) layer(60,90,"#ff9f43",.25); layer(100,120,"#ffd34d",nt?.08:.2); if(nt) layer(280,400,"#c38bff",.32); else { layer(170,220,"#7fd3ff",.22); layer(250,350,"#c38bff",.3); }
    const hF=nt?330:300, fc=nt?5:10, absD=!nt&&f<5;
    const tq=P(pt(0,0)); tag(x,tq[0],tq[1]+14*d,"Transmisor HF",{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.85)"});
    // onda de superficie
    const gw=Math.max(60,320*Math.sqrt(3/f)); const gpts=[]; for(let km=0;km<=gw;km+=20) gpts.push(pt(km,3,.05)); g7ln(x,P,gpts,"#6ee7a0",5,d,null,.75);
    // abanico de rayos (elevación 5°–80°): se reflejan si f ≤ fc / cos(i)
    let skip=Infinity; for(let el2=4;el2<=80;el2+=4){ const e=el2*R, inc=Math.PI/2-e, refl=f<=fc/Math.cos(inc), rng=2*hF/Math.tan(e);
      if(refl&&rng<skip) skip=rng; const top=pt(rng/2,hF), cut=absD?.25:1;
      if(refl){ if(rng>4300) continue; g7ln(x,P,[pt(0,0),top,pt(rng,0)],"rgba(255,240,150,"+(.85*cut).toFixed(2)+")",1.3,d); }
      else g7ln(x,P,[pt(0,0),pt(hF/Math.tan(e)*1.05,hF*1.6)],"rgba(255,255,255,.35)",1,d,[3,3]); }
    if(f<=fc) skip=0;
    const sz0=gw, sz1=Math.min(4200,skip); if(sz1>sz0){ const zp=[]; for(let km=sz0;km<=sz1;km+=50) zp.push(pt(km,2,.06)); g7ln(x,P,zp,"#ff6b6b",6,d,null,.8); const q=P(pt((sz0+sz1)/2,0)); tag(x,q[0],q[1]+46*d,"Zona de silencio "+f0(sz0)+"–"+f0(sz1)+" km",{dp:d,fs:nar?9:10,al:"c",bg:"#b3261e"}); }
    const gq=P(pt(gw*.5,0)); tag(x,gq[0],gq[1]+30*d,"Onda de superficie ≈ "+f0(gw)+" km",{dp:d,fs:nar?8.5:9.5,al:"c",bg:"#1f6f43"});
    const lab=(km,hk,t)=>{ const q=P(pt(km,hk)); tag(x,q[0],q[1],t,{dp:d,fs:nar?8.5:9.5,al:"c",bg:"rgba(10,18,28,.75)"}); };
    if(!nt) lab(3600,75,"D (absorbe)"); lab(3600,110,"E"); lab(3600,nt?340:300,nt?"F (noche)":"F1 · F2");
    x.font=`700 ${11*d}px system-ui`; x.fillStyle="rgba(10,18,28,.85)"; x.fillRect(10*d,10*d,(nar?230:300)*d,38*d); x.fillStyle="#fff"; x.fillText(`f = ${f1(f)} MHz · fc ≈ ${fc} MHz (${nt?"noche":"día"})`,16*d,25*d); x.fillStyle="#ffd34d"; x.fillText(skip===0?"Sin salto: se refleja incluso en vertical":skip===Infinity?"Por encima de la MUF: atraviesa la ionosfera":"Primer retorno a ≈ "+f0(skip)+" km",16*d,41*d);
    return true; }
  function dFail(x,W,H,d,nar,dt){ ph=(ph+dt*.35)%1; g7bg(x,W,H,fm==="vmc"?"#5d86ad":"#4a5563",fm==="vmc"?"#c9d9e8":"#8b96a3");
    const L=STEPS[fm], n=L.length, x0=24*d, x1=W-24*d, y0=nar?H*.3:H*.36;
    // ruta esquemática con las fases
    const pts=fm==="vmc"?[[0,.6],[.35,.6],[.7,.45],[1,.8]]:[[0,.55],[.2,.55],[.45,.35],[.72,.35],[.86,.55],[1,.85]];
    const PX=p=>[x0+(x1-x0)*p[0],y0+(H*.32)*(p[1]-.5)*1.4];
    if(fm==="imc"){ x.fillStyle="rgba(230,236,242,.35)"; for(let i=0;i<9;i++){ x.beginPath(); x.ellipse(W*(.1+.1*i),y0-30*d+((i*37)%20)*d,60*d,18*d,0,0,7); x.fill(); } }
    x.strokeStyle="rgba(255,255,255,.55)"; x.lineWidth=3*d; x.setLineDash([6*d,5*d]); x.beginPath(); pts.forEach((p,i)=>{ const q=PX(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]);
    pts.forEach((p,i)=>{ const q=PX(p), on=i===Math.min(st,n-1)||(fm==="vmc"&&i===st); g7dot(x,q,(i<=st?7:5)*d,i<st?"#6ee7a0":i===st?"#ffd34d":"#cfd8e3"); });
    if(fm==="imc"){ const q=PX(pts[4]); x.strokeStyle="#ffd34d"; x.lineWidth=2*d; x.beginPath(); x.ellipse(q[0]+16*d,q[1],22*d,9*d,0,0,7); x.stroke(); tag(x,q[0]+16*d,q[1]-14*d,"Espera en la ayuda",{dp:d,fs:nar?8.5:9.5,al:"c",bg:"rgba(10,18,28,.8)"}); }
    // avión en el tramo actual
    const si=Math.min(st,pts.length-2), a=PX(pts[si]), b=PX(pts[si+1]), pp=st>=pts.length-1?1:ph, ac=[lerp(a[0],b[0],pp),lerp(a[1],b[1],pp)], an=Math.atan2(b[1]-a[1],b[0]-a[0]);
    x.save(); x.translate(ac[0],ac[1]); x.rotate(an); x.fillStyle="#fff"; x.beginPath(); x.moveTo(11*d,0); x.lineTo(-7*d,-8*d); x.lineTo(-4*d,0); x.lineTo(-7*d,8*d); x.closePath(); x.fill(); x.restore();
    tag(x,ac[0],ac[1]-16*d,"SQ 7600",{dp:d,fs:nar?9:10,al:"c",c:"#12202f",bg:"#ffd34d",w:800});
    // tarjetas de pasos
    const cw=(W-20*d-(n-1)*6*d)/n, cy=nar?H*.62:H*.7, chh=nar?H*.34:H*.26;
    L.forEach((s2,i)=>{ const cx2=10*d+i*(cw+6*d); x.fillStyle=i===st?"rgba(255,211,77,.95)":i<st?"rgba(110,231,160,.85)":"rgba(10,18,28,.8)"; x.fillRect(cx2,cy,cw,nar?28*d:chh); x.fillStyle=i<=st?"#12202f":"#e9f0f7"; x.font=`800 ${(nar?8.5:10)*d}px system-ui`; x.fillText((i+1)+". "+s2[0],cx2+5*d,cy+16*d,cw-8*d); });
    if(fm==="imc"&&st===1){ const q=PX(pts[1]); tag(x,q[0],q[1]+20*d,"7 min con radar · 20 min sin radar",{dp:d,fs:nar?9:10,al:"c",bg:"#1d4f8a",w:800}); }
    return true; }
  const sv=(k2,v)=>{ const i=u.q(`[data-k="${k2}"]`); if(!i) return; i.value=v; u.q(`[data-o="${k2}"]`).textContent=k2==="f"?f1(v)+" MHz":k2==="dx"?f0(v)+" NM":f0(v)+" ft"; };
  function say(){ if(qm) return;
    if(tab==="vhf"){ const Dm=D(), msk=masked(); u.out.innerHTML=`Alcance VHF = 1,23 × (√${f0(h1)} + √${f0(h2)}) = <b>${f0(Dm)} NM</b>. El avión a ${f0(dx)} NM ${dx>Dm?"está <b>más allá del horizonte radio</b>: no hay contacto.":msk?"está dentro del alcance teórico pero <b>a la sombra de la montaña</b>: no hay contacto.":"<b>tiene contacto</b> por línea de vista."}`; }
    else if(tab==="hf"){ const fc=nt?5:10; u.out.innerHTML=`HF ${f1(f)} MHz de ${nt?"noche":"día"}: frecuencia crítica ≈ ${fc} MHz. ${f<=fc?"Por debajo de la crítica se refleja incluso vertical: sin zona de silencio.":"Solo se reflejan los rayos más rasantes (ley de la secante): aparece una <b>distancia de salto</b> y una <b>zona de silencio</b> entre la onda de superficie y el primer retorno."} ${!nt&&f<5?"De día la <b>capa D</b> absorbe estas frecuencias bajas.":""} Regla práctica: frecuencia alta de día, baja de noche.`; }
    else { const L=STEPS[fm]; u.out.innerHTML=`<b>${fm==="vmc"?"VMC":"IMC"} · paso ${st+1}/${L.length}: ${L[st][0]}.</b> ${L[st][1]}`; } }
  const showTab=()=>{ press(u,"data-tab",tab); u.qa("[data-pv]").forEach(r=>r.hidden=tab!=="vhf"); u.qa("[data-ph]").forEach(r=>r.hidden=tab!=="hf"); u.qa("[data-pf]").forEach(r=>r.hidden=tab!=="fail"); S.anim=tab!=="vhf"; say(); S.kick(); };
  u.qa("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; showTab(); }));
  [["h1",v=>h1=v],["h2",v=>h2=v],["dx",v=>dx=v],["f",v=>f=v]].forEach(([k2,fn])=>u.q(`[data-k="${k2}"]`).addEventListener("input",e=>{ fn(+e.target.value); sv(k2,+e.target.value); say(); S.kick(); }));
  const tg=(a,on)=>u.q(`[data-a="${a}"]`).setAttribute("aria-pressed",on?"true":"false");
  u.q('[data-a="mt"]').addEventListener("click",()=>{ mt=!mt; tg("mt",mt); say(); S.kick(); });
  u.q('[data-a="nt"]').addEventListener("click",()=>{ nt=!nt; tg("nt",nt); say(); S.kick(); });
  u.qa("[data-fm]").forEach(b=>b.addEventListener("click",()=>{ fm=b.dataset.fm; st=0; press(u,"data-fm",fm); say(); S.kick(); }));
  u.q('[data-a="prev"]').addEventListener("click",()=>{ st=Math.max(0,st-1); ph=0; say(); S.kick(); });
  u.q('[data-a="next"]').addEventListener("click",()=>{ st=Math.min(STEPS[fm].length-1,st+1); ph=0; say(); S.kick(); });
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.tab&&s.tab!==tab){ tab=s.tab; showTab(); } if(s.h1!=null){ h1=s.h1; sv("h1",h1); } if(s.h2!=null){ h2=s.h2; sv("h2",h2); } if(s.dx!=null){ dx=s.dx; sv("dx",dx); }
    mt=!!s.mt; tg("mt",mt); if(s.f!=null){ f=s.f; sv("f",f); } if(s.nt!=null){ nt=!!s.nt; tg("nt",nt); } if(s.fm){ fm=s.fm; press(u,"data-fm",fm); } if(s.st!=null) st=Math.min(s.st,STEPS[fm].length-1); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["h1","h2","dx","f"].forEach(k2=>sv(k2,+u.q(`[data-k="${k2}"]`).value)); showTab();
}};
})();

/* =====================================================================
   44 · 070 · OPERACIONES CON BAJA VISIBILIDAD Y PISTAS CONTAMINADAS
   Pestaña A: vista desde cabina en final de 3°, con niebla según el RVR, luces de aproximación, de toma de contacto, de eje y de borde,
   y el ángulo muerto bajo el morro. CAT I / II / IIIA / IIIB / IIIC: DH y RVR mínimos, segmento visual a la DH, frustrada obligatoria
   sin referencias y prohibición de aproximación (approach ban) a 1.000 ft.
   Pestaña B: estado de la pista (formato global GRF): RWYCC, acción de frenado, coeficiente de rozamiento estimado y distancia de aterrizaje.
   ===================================================================== */
V.lvo3d=(()=>{
const CATS={i:{n:"CAT I",dh:200,rvr:550,vs:150,ref:"elementos de las luces de aproximación, umbral o zona de toma de contacto"},
  ii:{n:"CAT II",dh:100,rvr:300,vs:90,ref:"3 luces consecutivas del eje (aproximación, TDZ o pista) y un elemento transversal"},
  iiia:{n:"CAT IIIA",dh:50,rvr:175,vs:45,ref:"3 luces consecutivas del eje"},
  iiib:{n:"CAT IIIB",dh:20,rvr:75,vs:15,ref:"1 luz del eje (con DH); sin DH no hace falta referencia"},
  iiic:{n:"CAT IIIC",dh:0,rvr:0,vs:0,ref:"ninguna: sin DH ni RVR mínimo (no se usa en la práctica)"}};
const SURF={seca:["Seca",[230,230,226]],moj:["Mojada / agua",[96,104,112]],esc:["Escarcha",[226,234,240]],slush:["Nieve fundente (slush)",[188,196,190]],ns:["Nieve seca",[246,248,250]],nh:["Nieve húmeda",[222,228,232]],nc:["Nieve compactada",[214,220,226]],hielo:["Hielo",[196,220,236]],hm:["Hielo mojado",[160,190,210]]};
const BA={6:"—",5:"Buena",4:"Buena a media",3:"Media",2:"Media a mala",1:"Mala",0:"Inferior a mala"}, LDF={6:1,5:1.2,4:1.5,3:1.7,2:2,1:2.7,0:null}, MU={6:"≥ 0,50",5:"≥ 0,40",4:"0,39–0,36",3:"0,35–0,30",2:"0,29–0,26",1:"≤ 0,25",0:"—"};
const QZ=[
 {q:"Mínimos típicos <b>CAT I</b>:",o:["DH 200 ft y RVR 550 m","DH 100 ft y RVR 300 m","Sin DH y RVR 75 m"],a:0,e:"CAT I: DH ≥ 200 ft, RVR ≥ 550 m. CAT II: DH 100–200 ft, RVR ≥ 300 m. CAT IIIA: DH < 100 ft, RVR ≥ 175 m (EASA). CAT IIIB: DH < 50 ft o sin DH, RVR ≥ 75 m.",s:{tab:"min",cat:"i",rvr:550}},
 {q:"Si a la <b>DH</b> no se tienen las referencias visuales requeridas…",o:["La frustrada es obligatoria","Se puede bajar 50 ft más para mirar","Se continúa con el piloto automático"],a:0,e:"A la DA/DH: con las referencias requeridas se continúa; sin ellas, <b>aproximación frustrada inmediata</b>.",s:{tab:"min",cat:"ii",rvr:175,h:100}},
 {q:"La <b>prohibición de aproximación</b> (approach ban) impide…",o:["Continuar por debajo de 1.000 ft AAL si el RVR notificado es inferior al mínimo","Despegar con niebla","Aterrizar de noche"],a:0,e:"Si el RVR notificado está por debajo del mínimo aplicable, no se sigue por debajo de 1.000 ft sobre el aeródromo (o dentro del tramo de aproximación final). Si empeora después, se puede continuar hasta la DH.",s:{tab:"min",cat:"i",rvr:300,h:1000}},
 {q:"Para <b>CAT II</b> la referencia visual requerida a la DH es…",o:["Un segmento de al menos 3 luces consecutivas y un elemento transversal","Ver toda la pista","Una sola luz"],a:0,e:"CAT II: 3 luces consecutivas del eje (aproximación, TDZ o pista) más un elemento lateral (barra transversal, umbral o barretas de TDZ).",s:{tab:"min",cat:"ii",rvr:300,h:100}},
 {q:"El <b>segmento visual</b> a la DH es más corto cuando…",o:["Baja el RVR o aumenta la altura de los ojos (ángulo muerto mayor)","Sube el RVR","Se encienden las luces de rodaje"],a:0,e:"Segmento visual ≈ alcance oblicuo (RVR) menos la parte tapada bajo el morro (altura ÷ tan del ángulo de corte de la cabina).",s:{tab:"min",cat:"i",rvr:300,h:200}},
 {q:"<b>CAT IIIB</b> permite RVR de hasta…",o:["75 m (EASA)","550 m","1.500 m"],a:0,e:"CAT IIIB: RVR ≥ 75 m (EASA; la OACI dice 50 m) con DH < 50 ft o sin DH; exige sistemas de aterrizaje automático y de rodadura.",s:{tab:"min",cat:"iiib",rvr:75}},
 {q:"Código <b>RWYCC 2</b> corresponde por ejemplo a…",o:["Agua estancada o slush de más de 3 mm","Pista mojada de menos de 3 mm","Hielo"],a:0,e:"RWYCC 6 seca · 5 mojada ≤ 3 mm, escarcha · 4 nieve compactada a ≤ −15 °C · 3 nieve > 3 mm, compactada · <b>2 agua o slush > 3 mm</b> · 1 hielo · 0 hielo mojado.",s:{tab:"rwy",sf:"slush",mm:8}},
 {q:"Una pista se considera <b>contaminada</b> cuando…",o:["Más del 25 % de la superficie está cubierta de agua > 3 mm, nieve, slush o hielo","Hay cualquier gota de agua","Llueve"],a:0,e:"Contaminada: más del 25 % de la superficie (en la longitud y anchura usadas) con contaminante. Por debajo de 3 mm de agua es «mojada».",s:{tab:"rwy",sf:"moj",mm:6}},
 {q:"La acción de frenado con <b>RWYCC 1</b> es…",o:["Mala (poor)","Buena","Media"],a:0,e:"5 buena · 4 buena a media · 3 media · 2 media a mala · <b>1 mala</b> · 0 inferior a mala (no se opera).",s:{tab:"rwy",sf:"hielo"}},
 {q:"La nieve compactada pasa de RWYCC 3 a 4 cuando…",o:["La temperatura exterior es de −15 °C o menos","Llueve","Se arena la pista"],a:0,e:"Con mucho frío la nieve compactada es más «agarrada»: a OAT ≤ −15 °C es RWYCC 4; si no, 3.",s:{tab:"rwy",sf:"nc",oat:-18}},
 {q:"Con agua o slush profundos existe riesgo de <b>hidroplaneo dinámico</b> por encima de…",o:["≈ 9 × √P kt (P = presión del neumático en psi)","≈ 2 × P kt","La Vref"],a:0,e:"Vp ≈ 9√P con la rueda girando (≈ 7,7√P si ya está parada, por ejemplo tras un bloqueo). Con 200 psi: ≈ 127 kt.",s:{tab:"rwy",sf:"moj",mm:10}}];
return {t:"3D · Baja visibilidad (RVR, CAT I-III) y pistas contaminadas",
cap:"Vista esquemática desde cabina en senda de 3° con un ángulo muerto bajo el morro de unos 12°. Mínimos y referencias según EASA (SPA.LVO); cifras redondeadas de examen. RWYCC según el formato global (GRF) de OACI y EASA; factores de distancia y coeficientes de rozamiento solo orientativos.",
init(el){
  const t0=el.dataset.tab==="rwy"?"rwy":"min";
  const ctl=row("Lámina",bt("data-tab","min","A · Mínimos y RVR",t0==="min")+bt("data-tab","rwy","B · Pista contaminada",t0==="rwy")+bt("data-m","quiz","Ponme a prueba"))
   +row("Cat.",Object.keys(CATS).map((c,i)=>bt("data-cat",c,CATS[c].n,c==="ii")).join(""),'data-pm')
   +row("RVR",[550,300,175,75].map(v=>bt("data-rvr",v,v+" m",v===300)).join(""),'data-pm')
   +row("Altura",sl("h","Altura sobre el umbral (ft)",0,1200,400,10)+bt("data-a","run","Aproximar"),'data-pm')
   +row("Pista",Object.keys(SURF).map(k=>bt("data-sf",k,SURF[k][0],k==="seca")).join(""),'data-pr hidden')
   +row("",sl("mm","Espesor (mm)",0,30,0,1)+sl("oat","OAT (°C)",-30,10,-5,1)+bt("data-a","land","Aterrizar"),'data-pr hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Vista desde cabina en aproximación final con niebla, luces de aproximación y de pista, y pista en 3D con contaminantes y frenada",ctl,this.cap);
  let tab=t0, cat="ii", rvr=300, h=400, run=false, held=false, sf="seca", mm=0, oat=-5, lt=-1, qm=false;
  const S=orbit(u.c,{yaw:-58,pit:24,ar:w=>w<620?1.0:.52,hmin:320,hmax:520,pmin:6,pmax:70,draw});
  const C=()=>CATS[cat];
  const vseg=hft=>{ const he=hft*.3048+3; return Math.max(0,Math.sqrt(Math.max(0,rvr*rvr-he*he))-he/Math.tan(12*R)); };
  const ban=()=>rvr<C().rvr;
  const rwycc=()=>{ const d3=mm>3; switch(sf){ case "seca": return 6; case "moj": return d3?2:5; case "esc": return 5; case "slush": return d3?2:5; case "ns": case "nh": return d3?3:5; case "nc": return oat<=-15?4:3; case "hielo": return 1; case "hm": return 0; } return 6; };
  function draw(S,dt,now){ dt=Math.min(.05,dt||.016); const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; return tab==="min"?dMin(x,W,H,d,nar,dt,now):dRwy(S,x,W,H,d,nar,dt); }
  function dMin(x,W,H,d,nar,dt,now){
    if(run){ const stop=ban()?1000:Math.max(C().dh,0); h=Math.max(stop,h-dt*95); sv("h",h); if(h<=stop+.01){ run=false; held=true; tg("run",0); } say(); }
    const he=h*.3048+3, ex=300-h*.3048/Math.tan(3*R), pit=-3.5*R, F=W*.95, cx0=W/2, cy0=H*.38, cf=Math.cos(pit), sp=Math.sin(pit);
    const PR=(X,Y,Z)=>{ const rx=X-ex, ry=Y-he, zc=rx*cf+ry*sp, yc=-rx*sp+ry*cf; if(zc<1) return null; return [cx0+F*Z/zc,cy0-F*yc/zc,Math.hypot(rx,ry,Z)]; };
    // cielo y suelo en niebla
    const fogK=cl(1-rvr/1500,0,1), sky=x.createLinearGradient(0,0,0,H); sky.addColorStop(0,`rgb(${lerp(120,188,fogK)|0},${lerp(150,194,fogK)|0},${lerp(180,198,fogK)|0})`); sky.addColorStop(.45,"rgb(196,200,204)"); sky.addColorStop(1,"rgb(150,156,160)"); x.setTransform(1,0,0,1,0,0); x.fillStyle=sky; x.fillRect(0,0,W,H);
    // superficie de la pista (se pierde en la niebla)
    const vis=dist=>cl(1-Math.pow(dist/(rvr*1.08),4),0,1);
    for(let X=0;X<2800;X+=40){ const a=PR(X,0,-22.5), b=PR(X+40,0,-22.5), c=PR(X+40,0,22.5), e=PR(X,0,22.5); if(!a||!b||!c||!e) continue; const v=vis(a[2])*.85; if(v<.02) continue; x.globalAlpha=v; x.fillStyle="#3a3d42"; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.lineTo(c[0],c[1]); x.lineTo(e[0],e[1]); x.closePath(); x.fill(); }
    x.globalAlpha=1;
    const L=(X,Z,col,r)=>{ const q=PR(X,.3,Z); if(!q) return; const v=vis(q[2]); if(v<.02) return; const rr=cl((r||1)*F*.55/q[2],1.6*d,6*d); x.globalAlpha=v; x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],rr,0,7); x.fill(); x.globalAlpha=v*.35; x.beginPath(); x.arc(q[0],q[1],rr*2.4,0,7); x.fill(); x.globalAlpha=1; };
    for(let X=-900;X<0;X+=30) for(let z=-2;z<=2;z++) L(X,z*1.1,"#fff7e0");                          // eje de las luces de aproximación (barretas)
    for(let z=-15;z<=15;z+=1.5) L(-300,z,"#fff7e0");                                            // barra transversal a 300 m
    if(cat!=="i") for(let X=-270;X<0;X+=30) for(const sd of [-1,1]) for(let z=0;z<3;z++) L(X,sd*(11+z*1.2),"#ff4d4d");   // barretas laterales rojas (CAT II/III)
    for(let z=-22;z<=22;z+=2) L(0,z,"#4dff88");                                                 // umbral
    for(let X=60;X<=900;X+=60) for(const sd of [-1,1]) for(let z=0;z<3;z++) L(X,sd*(9+z*1.5),"#fff");   // zona de toma de contacto
    for(let X=0;X<2800;X+=15) L(X,0,X>2100?(Math.floor(X/15)%2?"#ff4d4d":"#fff"):"#fff",.6);        // eje de pista
    for(let X=0;X<2800;X+=60) for(const sd of [-1,1]) L(X,sd*23,"#fff2c0",.8);                   // borde
    // ángulo muerto bajo el morro y panel
    const ycut=cy0+F*Math.tan(12*R-3.5*R); x.fillStyle="#141a22"; x.beginPath(); x.moveTo(0,H); x.lineTo(0,ycut+18*d); x.quadraticCurveTo(W/2,ycut-10*d,W,ycut+18*d); x.lineTo(W,H); x.closePath(); x.fill();
    x.strokeStyle="#2c3644"; x.lineWidth=3*d; x.stroke();
    // HUD con altura, DH y segmento visual
    const vs=vseg(h), need=C().vs, okv=C().dh===0||vs>=need, atDH=h<=C().dh+1&&!ban(), bn=ban()&&h<=1000+1;
    x.fillStyle="#7dffb2"; x.font=`700 ${(nar?12:14)*d}px ui-monospace,monospace`; x.textAlign="left"; x.fillText(f0(h)+" ft",14*d,22*d); x.fillText("DH "+(C().dh?C().dh+" ft":"—"),14*d,40*d); x.fillText("RVR "+rvr+" m",14*d,58*d);
    x.textAlign="right"; x.fillText("Segmento visual ≈ "+f0(vs)+" m",W-14*d,22*d); x.fillText("Necesario ≈ "+need+" m",W-14*d,40*d); x.textAlign="left";
    if(bn){ tag(x,W/2,ycut+40*d,"PROHIBICIÓN DE APROXIMACIÓN: RVR < "+C().rvr+" m → no bajar de 1.000 ft",{dp:d,fs:nar?10:12,al:"c",bg:"#b3261e",w:800}); }
    else if(atDH||held&&h<=C().dh+1){ tag(x,W/2,ycut+40*d,okv?"«MÍNIMOS» · referencias a la vista → CONTINUAR":"«MÍNIMOS» · sin referencias → FRUSTRADA OBLIGATORIA",{dp:d,fs:nar?10:12,al:"c",bg:okv?"#1f6f43":"#b3261e",w:800}); }
    else if(ban()) tag(x,W/2,ycut+40*d,"RVR notificado < mínimo "+C().n+": al llegar a 1.000 ft, frustrar",{dp:d,fs:nar?9.5:11,al:"c",bg:"#8a5a00",w:800});
    return run; }
  function dRwy(S,x,W,H,d,nar,dt){ g7bg(x,W,H,"#8fb0cc","#dfe8ef");
    const k=Math.min(W/(nar?8:10.5),H/(nar?5.5:4.6)); S.cam(k,W*.5,H*.55,[5,0,0],30); const P=S.P, Lr=2500, XS=1/250, G=(X,Z,Y)=>[X*XS,(Y||0)*XS,Z*XS*1.6];
    const code=rwycc(), col=SURF[sf][1], ld=LDF[code];
    g7pg(x,P,[G(-300,-140),G(Lr+300,-140),G(Lr+300,140),G(-300,140)],sf==="seca"||sf==="moj"?"#7d9a64":"#e8eef2",1);
    g7pg(x,P,[G(0,-22.5),G(Lr,-22.5),G(Lr,22.5),G(0,22.5)],`rgb(${col.join(",")})`,1,"#2c3644",1,d);
    if(sf==="moj"&&mm>0) for(let i=0;i<40;i++){ const X=(i*197)%Lr, Z=((i*53)%40)-20; g7pg(x,P,[G(X,Z),G(X+40+mm*4,Z),G(X+40+mm*4,Z+2),G(X,Z+2)],"rgba(150,190,220,.5)",1); }
    for(let X=40;X<Lr;X+=60) g7ln(x,P,[G(X,0,.1),G(X+30,0,.1)],"rgba(255,255,255,.8)",1.6,d);
    // carrera de aterrizaje
    if(lt>=0) lt+=dt; const dry=750, stopX=ld?280+dry*ld:Lr+400, T=4.2, p=lt<0?0:Math.min(1,lt/T), xs=280+(stopX-280)*(1-Math.pow(1-p,2)), over=stopX>Lr;
    if(lt>=0){ const q=P(G(Math.min(xs,Lr+300),0,3)); x.save(); x.translate(q[0],q[1]); x.fillStyle="#fff"; x.beginPath(); x.moveTo(12*d,0); x.lineTo(-10*d,-10*d); x.lineTo(-6*d,0); x.lineTo(-10*d,10*d); x.closePath(); x.fill(); x.restore(); if(p>=1) lt=-2; }
    const sq=P(G(Math.min(stopX,Lr+250),0,1)); x.fillStyle=over?"#ff4d4d":"#ffd34d"; x.fillRect(sq[0]-1*d,sq[1]-26*d,2*d,26*d); tag(x,sq[0],sq[1]-32*d,ld?"Distancia ≈ ×"+f1(ld)+" ("+f0(stopX-280)+" m)":"No se opera",{dp:d,fs:nar?9:10,al:"c",bg:over||!ld?"#b3261e":"rgba(10,18,28,.85)",w:800});
    const dq=P(G(280+dry,0,1)); x.fillStyle="#6ee7a0"; x.fillRect(dq[0]-1*d,dq[1]-14*d,2*d,14*d); tag(x,dq[0],dq[1]+12*d,"seca",{dp:d,fs:9,al:"c",bg:"#1f6f43"});
    // tarjeta RWYCC
    const bx=10*d, by=10*d, bw=(nar?210:250)*d; x.fillStyle="rgba(10,18,28,.88)"; x.fillRect(bx,by,bw,62*d); x.font=`800 ${22*d}px system-ui`; x.fillStyle=code>=5?"#6ee7a0":code>=3?"#ffd34d":code>=1?"#ff9f43":"#ff5c5c"; x.fillText("RWYCC "+code,bx+8*d,by+26*d);
    x.font=`600 ${10*d}px system-ui`; x.fillStyle="#e9f0f7"; x.fillText("Frenado: "+BA[code]+" · μ "+MU[code],bx+8*d,by+42*d); x.fillText(SURF[sf][0]+(["moj","slush","ns","nh"].includes(sf)?" · "+mm+" mm":"")+(sf==="nc"?" · OAT "+oat+" °C":""),bx+8*d,by+56*d);
    return lt>=0; }
  const sv=(k2,v)=>{ const i=u.q(`[data-k="${k2}"]`); if(!i) return; i.value=v; u.q(`[data-o="${k2}"]`).textContent=k2==="h"?f0(v)+" ft":k2==="mm"?v+" mm":v+" °C"; };
  function say(){ if(qm) return;
    if(tab==="min"){ const c=C(), vs=vseg(Math.max(c.dh,20)); u.out.innerHTML=`<b>${c.n}</b>: DH ${c.dh?c.dh+" ft":"no hay"}, RVR mínimo ${c.rvr?c.rvr+" m":"no hay"}. Referencia requerida: ${c.ref}. `
      +(ban()?`Con RVR ${rvr} m (< ${c.rvr} m) se aplica la <b>prohibición de aproximación</b>: no continuar por debajo de 1.000 ft AAL.`:c.dh?`A la DH, con RVR ${rvr} m, el segmento visual sería ≈ ${f0(vs)} m (necesario ≈ ${c.vs} m) → ${vs>=c.vs?"<b>se puede continuar</b> si se ven las referencias.":"<b>frustrada obligatoria</b>."}`:"Aterrizaje automático sin DH.")
      +` Altura actual ${f0(h)} ft.`; }
    else { const c=rwycc(), ld=LDF[c]; u.out.innerHTML=`${SURF[sf][0]}${["moj","slush","ns","nh"].includes(sf)?` (${mm} mm)`:""}: <b>RWYCC ${c}</b>, acción de frenado <b>${BA[c]}</b>, μ estimado ${MU[c]}. ${ld?`Distancia de aterrizaje ≈ ×${f1(ld)} respecto a seca.`:"Con RWYCC 0 no se despega ni se aterriza."}`
      +(["moj","slush"].includes(sf)&&mm>3?" Contaminada (> 3 mm): riesgo de <b>hidroplaneo</b> por encima de ≈ 9√P kt (127 kt con 200 psi).":"")+` Ejemplo de informe RCR: <code>${c}/${c}/${c} 100/100/100 ${["moj","slush","ns","nh"].includes(sf)&&mm>3?String(mm).padStart(2,"0"):"NR"}/${["moj","slush","ns","nh"].includes(sf)&&mm>3?String(mm).padStart(2,"0"):"NR"}/${["moj","slush","ns","nh"].includes(sf)&&mm>3?String(mm).padStart(2,"0"):"NR"}</code>.`; } }
  const showTab=()=>{ press(u,"data-tab",tab); u.qa("[data-pm]").forEach(r=>r.hidden=tab!=="min"); u.qa("[data-pr]").forEach(r=>r.hidden=tab!=="rwy"); if(tab==="rwy") S.go(-58,24); say(); S.kick(); };
  const tg=(a,on)=>u.q(`[data-a="${a}"]`).setAttribute("aria-pressed",on?"true":"false");
  u.qa("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; showTab(); }));
  u.qa("[data-cat]").forEach(b=>b.addEventListener("click",()=>{ cat=b.dataset.cat; press(u,"data-cat",cat); held=false; say(); S.kick(); }));
  u.qa("[data-rvr]").forEach(b=>b.addEventListener("click",()=>{ rvr=+b.dataset.rvr; press(u,"data-rvr",rvr); held=false; say(); S.kick(); }));
  u.qa("[data-sf]").forEach(b=>b.addEventListener("click",()=>{ sf=b.dataset.sf; press(u,"data-sf",sf); if(sf==="moj"&&mm===0){ mm=2; sv("mm",mm); } say(); S.kick(); }));
  u.q('[data-k="h"]').addEventListener("input",e=>{ h=+e.target.value; run=false; held=false; tg("run",0); sv("h",h); say(); S.kick(); });
  u.q('[data-k="mm"]').addEventListener("input",e=>{ mm=+e.target.value; sv("mm",mm); say(); S.kick(); });
  u.q('[data-k="oat"]').addEventListener("input",e=>{ oat=+e.target.value; sv("oat",oat); say(); S.kick(); });
  u.q('[data-a="run"]').addEventListener("click",()=>{ h=1200; held=false; run=true; tg("run",1); S.kick(); });
  u.q('[data-a="land"]').addEventListener("click",()=>{ lt=0; S.kick(); });
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.tab&&s.tab!==tab){ tab=s.tab; showTab(); } if(s.cat){ cat=s.cat; press(u,"data-cat",cat); } if(s.rvr){ rvr=s.rvr; press(u,"data-rvr",rvr); } if(s.h!=null){ h=s.h; sv("h",h); }
    run=false; held=false; if(s.sf){ sf=s.sf; press(u,"data-sf",sf); } if(s.mm!=null){ mm=s.mm; sv("mm",mm); } if(s.oat!=null){ oat=s.oat; sv("oat",oat); } S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["h","mm","oat"].forEach(k2=>sv(k2,+u.q(`[data-k="${k2}"]`).value)); showTab();
}};
})();
}

/* SERIE 9 · 010 laboratorio VFR */
{
const g7bg=(x,W,H,a,b)=>{ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; x.fillRect(0,0,W,H); };
const g7ln=(x,P,pts,col,w,d,dash,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
const g7pg=(x,P,pts,col,a,sc,sw,d)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(sc){ x.globalAlpha=1; x.strokeStyle=sc; x.lineWidth=(sw||1)*(d||1); x.stroke(); } x.globalAlpha=1; };
const g7dot=(x,q,r,col,a)=>{ if(!q) return; x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],r,0,7); x.fill(); x.globalAlpha=1; };
const g7arr=(x,a,b,col,w,d)=>{ x.strokeStyle=col; x.fillStyle=col; x.lineWidth=w*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); const an=Math.atan2(b[1]-a[1],b[0]-a[0]), L=(5+2*w)*d; x.beginPath(); x.moveTo(b[0],b[1]); x.lineTo(b[0]-L*Math.cos(an-.42),b[1]-L*Math.sin(an-.42)); x.lineTo(b[0]-L*Math.cos(an+.42),b[1]-L*Math.sin(an+.42)); x.closePath(); x.fill(); };
const f2=v=>(Math.round(v*100)/100).toFixed(2).replace(".",",");
const f3=v=>(Math.round(v*1000)/1000).toFixed(3).replace(".",",");
/* rota un punto: alabeo (eje x), cabeceo (eje z) y guiñada (eje y) */
const rot=(p,yaw,pit,rol)=>{ let [X,Y,Z]=p; const cr=Math.cos(rol), sr=Math.sin(rol); let y1=Y*cr-Z*sr, z1=Y*sr+Z*cr; const cp=Math.cos(pit), sp=Math.sin(pit); let x2=X*cp-y1*sp, y2=X*sp+y1*cp; const cy=Math.cos(yaw), sy=Math.sin(yaw); return [x2*cy+z1*sy,y2,-x2*sy+z1*cy]; };
/* caras con profundidad: se ordenan y se pintan con luz plana */
const LGT=vnorm([.35,.9,.45]);
function faces(x,P,F,d,edge){ const L=F.map(f=>{ const q=f.p.map(P); let z=0; q.forEach(v=>z+=v[2]); const a=vsub(f.p[1],f.p[0]), b=vsub(f.p[2],f.p[0]); let n=vnorm(vcross(a,b)); const sh=.5+.5*Math.abs(vdot(n,LGT)); return {q,z:z/q.length,c:f.c,sh,a:f.a}; }).sort((a,b)=>a.z-b.z);
  L.forEach(f=>{ const c=f.c; x.globalAlpha=f.a==null?1:f.a; x.fillStyle=typeof c==="string"?c:`rgb(${c[0]*f.sh|0},${c[1]*f.sh|0},${c[2]*f.sh|0})`; x.beginPath(); f.q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(edge){ x.strokeStyle=edge; x.lineWidth=.6*d; x.stroke(); } }); x.globalAlpha=1; }

/* =====================================================================
   45 · 010 · LABORATORIO VFR (SERA.5001 · SERA.5005 · SERA.5010 · Apéndices 3 y 4)
   Pestaña 1: mínimos VMC por clase y banda de altitud, distancias a nubes, visibilidad, 250 kt, CTR y prohibiciones (FL195, FL285/RVSM,
   transónico, clase A). Pestaña 2: niveles de crucero VFR/IFR por derrota magnética, TA, TL y capa de transición.
   Pestaña 3: VFR especial frente a VFR nocturno con listas de comprobación en vivo.
   ===================================================================== */
V.vfr3d=(()=>{
const P0=1013.25, A0=661.47;
const psh=h=>h<=36089?P0*Math.pow(1-6.8756e-6*h,5.2559):226.32*Math.exp(-(h-36089)/20806);
const machIAS=(v,h)=>{ const qc=P0*(Math.pow(1+.2*(v/A0)**2,3.5)-1), r=qc/psh(h); return Math.sqrt(5*(Math.pow(r+1,2/7)-1)); };
const FLs=v=>v>=100?"FL"+String(Math.round(v/100)).padStart(3,"0"):f0(v)+" ft";
const QZ=[
 {q:"VFR en clase <b>D a FL080</b>, a más de 1.000 ft sobre el terreno: visibilidad mínima en vuelo…",o:["5 km","8 km","1.500 m"],a:0,e:"Por debajo de FL100 son 5 km; 8 km solo a FL100 o por encima. Distancia a nubes: 1.500 m en horizontal y 300 m (1.000 ft) en vertical.",s:{tab:"vmc",alt:8000,agl:5000,cls:"D"}},
 {q:"Clase <b>G</b>, 2.000 ft AMSL (500 ft sobre el terreno), 120 kt: ¿qué basta respecto a las nubes?",o:["Libre de nubes y con la superficie a la vista","1.500 m y 1.000 ft","1.000 m y 500 ft"],a:0,e:"En F y G, a 3.000 ft AMSL o 1.000 ft sobre el terreno o por debajo (lo más alto), basta con estar libre de nubes y a la vista de la superficie; la visibilidad puede reducirse a 1.500 m si la autoridad lo establece y se vuela a 140 kt IAS o menos.",s:{tab:"vmc",alt:2000,agl:500,cls:"G",ias:120}},
 {q:"VFR en clase <b>E a FL120</b>: visibilidad y distancia a nubes…",o:["8 km · 1.500 m y 1.000 ft","5 km · 1.500 m y 1.000 ft","8 km · libre de nubes"],a:0,e:"A FL100 o por encima: 8 km, 1.500 m en horizontal y 300 m (1.000 ft) en vertical, en todas las clases donde se permite VFR.",s:{tab:"vmc",alt:12000,agl:9000,cls:"E"}},
 {q:"Para despegar VFR de un aeródromo dentro de un <b>CTR</b> (sin VFR especial) hace falta…",o:["Techo ≥ 1.500 ft y visibilidad en tierra ≥ 5 km","Techo ≥ 600 ft y visibilidad ≥ 1.500 m","Techo ≥ 1.000 ft y visibilidad ≥ 8 km"],a:0,e:"SERA.5005(b): con techo < 1.500 ft (450 m) o visibilidad en tierra < 5 km no se despega ni se aterriza VFR en un CTR, salvo con autorización de VFR especial.",s:{tab:"vmc",ceil:1200,gv:6}},
 {q:"El límite de <b>250 kt IAS</b> por debajo de 10.000 ft AMSL para VFR <b>no</b> se aplica en la clase…",o:["B","D","G"],a:0,e:"Apéndice 4 de SERA: en clase B la limitación de velocidad «no es aplicable»; en C, D, E, F y G los VFR tienen 250 kt IAS por debajo de 10.000 ft AMSL (FL100 si la TA es inferior).",s:{tab:"vmc",alt:6000,agl:4000,cls:"B",ias:240}},
 {q:"Sin autorización especial, los VFR <b>no</b> pueden volar…",o:["Por encima de FL195 ni a velocidad transónica o supersónica","Por encima de FL100","Por encima de 3.000 ft AGL"],a:0,e:"SERA.5005(d). Puede autorizarse VFR hasta FL285 con procedimientos publicados, pero nunca por encima de FL285 donde se aplica RVSM (1.000 ft por encima de FL290).",s:{tab:"vmc",alt:21000,agl:18000,cls:"C"}},
 {q:"Derrota magnética <b>090°</b>, por encima de 3.000 ft AGL: nivel VFR correcto…",o:["FL55","FL45","FL50"],a:0,e:"000°–179°: impares + 500 ft (FL35, 55, 75…). FL50 es un nivel IFR del semicírculo contrario.",s:{tab:"lvl",trk:90,lv:5500}},
 {q:"Derrota magnética <b>270°</b>: nivel VFR correcto…",o:["FL65","FL75","FL60"],a:0,e:"180°–359°: pares + 500 ft (FL45, 65, 85…).",s:{tab:"lvl",trk:270,lv:6500}},
 {q:"La regla semicircular se aplica según…",o:["La derrota magnética (magnetic track)","El rumbo verdadero","El rumbo de la brújula"],a:0,e:"Apéndice 3 de SERA: derrota magnética. Se aplica a los VFR en crucero por encima de 3.000 ft sobre el terreno o el agua.",s:{tab:"lvl",trk:179,lv:7500}},
 {q:"<b>VFR especial</b>: visibilidad mínima en vuelo para un avión…",o:["1.500 m","800 m","5 km"],a:0,e:"SERA.5010: 1.500 m (800 m helicópteros), libre de nubes, a la vista de la superficie y a 140 kt IAS o menos, dentro de un CTR y con autorización ATC.",s:{tab:"sv",fv:1500,mode:"day"}},
 {q:"VFR especial: con <b>visibilidad en tierra 1.200 m</b> y techo 900 ft…",o:["El ATC no puede autorizar el despegue o aterrizaje","Se puede despegar a 140 kt","Basta con estar libre de nubes"],a:0,e:"El ATC no da autorización SVFR para despegar o aterrizar si la visibilidad en tierra es < 1.500 m (800 m helicópteros) o el techo < 600 ft (180 m).",s:{tab:"sv",gv:1200,ceil:900}},
 {q:"<b>VFR nocturno</b> (SERA.5005(c)): techo mínimo…",o:["1.500 ft (450 m)","600 ft","1.000 ft"],a:0,e:"De noche: techo ≥ 1.500 ft, sin las reducciones de visibilidad de la tabla, a la vista continua de la superficie a 3.000 ft AMSL / 1.000 ft AGL o por debajo, plan de vuelo si se sale de las inmediaciones del aeródromo y comunicación bilateral cuando exista el canal ATS.",s:{tab:"sv",mode:"night",ceil:1200}}];
return {t:"Laboratorio VFR · mínimos VMC, niveles de crucero, VFR especial y nocturno",
cap:"Según SERA (Reglamento (UE) 923/2012): SERA.5001 (tabla S5-1), SERA.5005, SERA.5010 y apéndices 3 y 4. Las reducciones de visibilidad en F y G (1.500 m; 800 m helicópteros) solo valen si la autoridad competente las establece. La TA, el TL y los mínimos nacionales (montaña, mar) se consultan siempre en la AIP.",
init(el){
  const t0=["vmc","lvl","sv"].includes(el.dataset.tab)?el.dataset.tab:"vmc";
  const ctl=row("Lámina",bt("data-tab","vmc","1 · Mínimos VMC",t0==="vmc")+bt("data-tab","lvl","2 · Niveles de crucero",t0==="lvl")+bt("data-tab","sv","3 · VFR especial y nocturno",t0==="sv")+bt("data-m","quiz","Ponme a prueba"))
   +row("Clase",["A","B","C","D","E","F","G"].map(c=>bt("data-cls",c,c,c==="D")).join(""),'data-p1')
   +row("Vuelo",sl("alt","Altitud (ft AMSL)",0,29000,4500,100)+sl("agl","Altura sobre el terreno (ft)",0,29000,2500,100)+sl("ias","IAS (kt)",60,450,120,5),'data-p1')
   +row("",bt("data-a","heli","Helicóptero")+bt("data-a","sea","Sobre el mar, > 100 NM de la costa"),'data-p1')
   +row("CTR",sl("ceil","Techo en el aeródromo (ft)",0,3000,2000,100)+sl("gv","Visibilidad en tierra (km)",0,10,8,.5),'data-p1')
   +row("Ruta",sl("trk","Derrota magnética (°)",0,359,90,1)+sl("lv","Altitud / nivel elegido (ft)",3500,19500,5500,500),'data-p2 hidden')
   +row("",sl("el","Terreno bajo la ruta (ft)",0,6000,1000,100)+sl("ta","Altitud de transición (ft)",3000,18000,6000,500)+sl("qnh","QNH (hPa)",970,1050,1013,1),'data-p2 hidden')
   +row("Meteo",sl("fv3","Visibilidad en vuelo (m)",500,8000,1800,100)+sl("gv3","Visibilidad en tierra (m)",500,8000,1800,100)+sl("ceil3","Techo (ft)",200,3000,800,50),'data-p3 hidden')
   +row("",bt("data-a","night","Noche")+bt("data-a","clr","Autorización ATC",1)+bt("data-a","fp","Plan de vuelo",1)+bt("data-a","rad","Radio bilateral",1)+bt("data-a","lts","Luces y equipo nocturno",1)+bt("data-a","h3","Helicóptero"),'data-p3 hidden')
   +row("",sl("ias3","IAS (kt)",60,200,110,5),'data-p3 hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Laboratorio VFR: escena 3D con capa de nubes, distancias y visibilidad mínimas, rosa de derrotas con niveles de crucero y comparador de VFR especial y nocturno en un CTR",ctl,this.cap);
  let tab=t0, cls="D", alt=4500, agl=2500, ias=120, heli=false, sea=false, ceil=2000, gv=8, trk=90, lv=5500, elv=1000, ta=6000, qnh=1013, fv3=1800, gv3=1800, ceil3=800, night=false, clr=true, fp=true, rad=true, lts=true, h3=false, ias3=110, qm=false;
  const S=orbit(u.c,{yaw:-26,pit:16,ar:w=>w<620?1.05:.54,hmin:330,hmax:520,pmin:-5,pmax:80,draw,hd:"vfr",ex:{vmc:()=>vmc(),lvls:()=>lvls(),TL:()=>TL(),sv:()=>svfr(),nv:()=>nvfr(),f0,f1,f2,FLs},st:()=>({tab,cls,alt,agl,ias,heli,sea,trk,lv,elv,ta,qnh,fv3,gv3,ceil3,night,clr,fp,rad,lts,h3,ias3})});
  // ---------- reglas ----------
  const vmc=()=>{ const terr=Math.max(0,alt-agl), low=Math.max(3000,terr+1000), band=alt>=10000?"alta":alt<=low?"baja":"media", fg=cls==="F"||cls==="G";
    const coc=band==="baja"&&fg, vis=band==="alta"?8000:5000, red=coc&&(heli?800:ias<=140?1500:null), m=machIAS(ias,alt), al=[];
    if(cls==="A") al.push(["no","Clase A: VFR no permitido."]);
    if(alt>28500) al.push(["no","Por encima de FL285: nunca VFR donde se aplica RVSM (separación de 1.000 ft por encima de FL290)."]);
    else if(alt>19500) al.push(["no","Por encima de FL195: VFR prohibido salvo reserva de espacio aéreo o autorización del ATS (como mucho FL285)."]);
    if(m>=.8) al.push(["no",`M ${f2(m)}: velocidad transónica o supersónica: VFR no permitido sin autorización.`]);
    if(cls!=="B"&&cls!=="A"&&alt<10000&&ias>250) al.push(["no",`${ias} kt: por encima de 250 kt IAS bajo 10.000 ft (clase ${cls}).`]);
    if(sea) al.push(["warn","Más de 100 NM sobre el mar: no es una regla de SERA. Si tu temario o tu Estado la exigen, es un requisito nacional u operativo (AIP, equipo de supervivencia): compruébalo."]);
    return {terr,low,band,coc,vis,red,m,al,spd:cls!=="B"&&cls!=="A"&&alt<10000}; };
  const lvls=()=>{ const e=trk<180, v=[], i=[]; for(let f=e?35:45;f<=195;f+=20) v.push(f*100); for(let f=e?10:20;f<=200;f+=20) i.push(f*100); return {e,v,i}; };
  const altOfFL=fl=>fl-(1013-qnh)*27;                         // altitud (QNH) de un nivel de vuelo, ≈ 27 ft/hPa
  const TL=()=>{ for(let f=ta/100;f<=250;f+=5){ if(altOfFL(f*100)>=ta+1000) return f*100; } return 25000; };
  const svfr=()=>{ const mv=h3?800:1500; return [["Dentro de un CTR",true],["Autorización ATC",clr],["Libre de nubes y a la vista de la superficie",ceil3>300],["Visibilidad en vuelo ≥ "+f0(mv)+" m",fv3>=mv],["IAS ≤ 140 kt",ias3<=140],["(ATC) visibilidad en tierra ≥ "+f0(mv)+" m",gv3>=mv],["(ATC) techo ≥ 600 ft (180 m)",ceil3>=600],["De día (de noche solo si la autoridad lo permite)",!night]]; };
  const nvfr=()=>[["Es de noche (si no, rigen los mínimos diurnos)",night],["Techo ≥ 1.500 ft (450 m)",ceil3>=1500],["Visibilidad en vuelo ≥ 5 km (sin reducción a 1.500 m)",fv3>=5000],["A la vista continua de la superficie bajo 3.000 ft AMSL / 1.000 ft AGL",true],["Plan de vuelo si sale de las inmediaciones del aeródromo",fp],["Comunicación bilateral en el canal ATS (si existe)",rad],["Luces de navegación y anticolisión, equipo nocturno",lts]];
  function draw(S,dt,now){ dt=Math.min(.05,dt||.016); const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; if(tab==="vmc") return d1(S,x,W,H,d,nar); if(tab==="lvl") return d2(S,x,W,H,d,nar); return d3(x,W,H,d,nar); }
  // ---------- pestaña 1 ----------
  function d1(S,x,W,H,d,nar){ const r=vmc(); g7bg(x,W,H,r.band==="alta"?"#2f5d8c":"#5d86ad","#cfdcea");
    const k=Math.min(W/(nar?7.4:9.5),H/(nar?6:5.2)); S.cam(k,W*(nar?.5:.46),H*.52,[1.3,.2,0],40); const P=S.P, HS=1/1000, VS=1/1000*3.2, G=(m,ft,z)=>[m*HS,ft*.3048*VS,(z||0)*HS];
    const A=alt, T=r.terr;
    // terreno y escala
    g7pg(x,P,[G(-2600,T-A,-2200),G(4200,T-A,-2200),G(4200,T-A,2200),G(-2600,T-A,2200)],"#6f8f5c",1,"#4e6a40",1,d);
    for(let m=-2000;m<=4000;m+=1000) g7ln(x,P,[G(m,T-A,-2200),G(m,T-A,2200)],"rgba(255,255,255,.12)",1,d);
    // círculo de visibilidad mínima en el plano del avión
    const vr=(r.red||r.vis); const ring=Array.from({length:49},(_,i)=>{ const a=i/48*2*Math.PI; return G(Math.min(4200,vr*Math.cos(a)),0,vr*Math.sin(a)*.5); }); g7ln(x,P,ring,"#ffd34d",1.6,d,[5,4]);
    const rq=P(G(Math.min(4000,vr),0)); tag(x,rq[0],rq[1]+12*d,"Visibilidad ≥ "+(vr>=1000?f1(vr/1000)+" km":f0(vr)+" m"),{dp:d,fs:nar?9:10,al:"c",c:"#12202f",bg:"#ffd34d",w:800});
    // nubes: si hay distancias, una nube delante a 1.500 m y capas a ±1.000 ft; si no, nube cercana y suelo a la vista
    const cloud=(cx,cy,cz,w2,h2)=>{ for(let i=0;i<7;i++){ const q=P(G(cx+(i-3)*w2/7,cy+Math.sin(i*1.7)*h2*.3,cz)); x.globalAlpha=.88; x.fillStyle="#f4f6f8"; x.beginPath(); x.ellipse(q[0],q[1],w2*k*HS*.17,h2*.3048*VS*k*.55+6*d,0,0,7); x.fill(); } x.globalAlpha=1; };
    if(cls!=="A"){ if(!r.coc){ cloud(1500+450,0,0,900,800); cloud(-300,1000+250,0,1600,500); if(A-1000-250>T) cloud(-300,-1000-250,0,1600,500);
        const a=P(G(0,0)), b=P(G(1500,0)); g7arr(x,a,b,"#ff8a80",2,d); g7arr(x,b,a,"#ff8a80",2,d); tag(x,(a[0]+b[0])/2,a[1]-10*d,"1.500 m",{dp:d,fs:nar?10:11,al:"c",bg:"#b3261e",w:800});
        const c1=P(G(0,1000)), c2=P(G(0,0)); g7arr(x,c2,c1,"#ff8a80",2,d); tag(x,c1[0]-8*d,(c1[1]+c2[1])/2,"300 m · 1.000 ft",{dp:d,fs:nar?9.5:10.5,al:"r",bg:"#b3261e",w:800}); }
      else { cloud(900,600,0,900,500); const g0=P(G(0,T-A)); x.strokeStyle="#6ee7a0"; x.setLineDash([3*d,3*d]); x.lineWidth=1.6*d; const a=P(G(0,0)); x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(g0[0],g0[1]); x.stroke(); x.setLineDash([]);
        tag(x,a[0],a[1]-16*d,"Libre de nubes y a la vista de la superficie",{dp:d,fs:nar?9.5:11,al:"c",bg:"#1f6f43",w:800}); } }
    // avión
    const ac=P(G(0,0)); x.save(); x.translate(ac[0],ac[1]); x.fillStyle=heli?"#ffd34d":"#fff"; x.beginPath(); x.moveTo(12*d,0); x.lineTo(-8*d,-7*d); x.lineTo(-4*d,0); x.lineTo(-8*d,7*d); x.closePath(); x.fill(); x.restore();
    // banda de altitud
    const bx=10*d, by=10*d; x.fillStyle="rgba(10,18,28,.86)"; x.fillRect(bx,by,(nar?190:230)*d,52*d); x.font=`800 ${12*d}px system-ui`; x.fillStyle="#fff"; x.fillText((alt<ta?f0(alt)+" ft":FLs(alt))+" · clase "+cls,bx+8*d,by+17*d);
    x.font=`600 ${9.5*d}px system-ui`; x.fillStyle="#cfd8e3"; x.fillText(r.band==="alta"?"A FL100 o por encima":r.band==="media"?"Bajo FL100, por encima de "+f0(r.low)+" ft":"A "+f0(r.low)+" ft AMSL o menos",bx+8*d,by+32*d); x.fillText("Terreno "+f0(r.terr)+" ft · M "+f2(r.m),bx+8*d,by+46*d);
    let ay=by+60*d; r.al.forEach(([t,s])=>{ tag(x,bx,ay+8*d,s.length>70&&nar?s.slice(0,68)+"…":s,{dp:d,fs:nar?8.5:9.5,al:"l",bg:t==="no"?"#b3261e":"#8a5a00",w:700}); ay+=18*d; });
    return false; }
  // ---------- pestaña 2 ----------
  function d2(S,x,W,H,d,nar){ g7bg(x,W,H,"#13263a","#22384f"); const L=lvls(), tl=TL();
    const k=Math.min((nar?W:W*.55)/3.2,(nar?H*.5:H)/3.0); S.cam(k,nar?W*.5:W*.3,nar?H*.27:H*.52,[0,0,0],30); const P=S.P, R0=1.15;
    // rosa de derrotas con los dos semicírculos
    for(let a=0;a<360;a+=5){ const a0=a*R, a1=(a+5)*R, e=a<180, on=e===L.e; g7pg(x,P,[[0,0,0],[R0*Math.sin(a0),0,-R0*Math.cos(a0)],[R0*Math.sin(a1),0,-R0*Math.cos(a1)]],e?(on?"#ff9f43":"#5a4128"):(on?"#7fd3ff":"#244a66"),1); }
    for(let a=0;a<360;a+=30){ const p1=P([R0*Math.sin(a*R),0,-R0*Math.cos(a*R)]), p2=P([R0*1.16*Math.sin(a*R),0,-R0*1.16*Math.cos(a*R)]); g7ln(x,(q=>q),[p1,p2],"#e9f0f7",1.4,d); tag(x,p2[0],p2[1],String(a).padStart(3,"0"),{dp:d,fs:nar?8.5:9.5,al:"c",bg:"rgba(10,18,28,.75)"}); }
    const tp=P([R0*.95*Math.sin(trk*R),.02,-R0*.95*Math.cos(trk*R)]), c0=P([0,.02,0]); g7arr(x,c0,tp,"#ffffff",3,d); tag(x,c0[0],c0[1]+16*d,"Derrota "+String(trk).padStart(3,"0")+"° M",{dp:d,fs:nar?10:11,al:"c",bg:"rgba(10,18,28,.85)",w:800});
    // escalera de niveles
    const lx=nar?12*d:W*.6, lw=nar?W-24*d:W*.38, ly=nar?H*.52:14*d, lh=nar?H*.46:H-28*d, Y=f=>ly+lh-lh*(f-2500)/(20500-2500);
    x.fillStyle="rgba(8,16,28,.88)"; x.fillRect(lx,ly,lw,lh);
    const lay=[Y(tl),Y(ta)]; x.fillStyle="rgba(255,211,77,.16)"; x.fillRect(lx,lay[0],lw,lay[1]-lay[0]);
    x.strokeStyle="#ffd34d"; x.lineWidth=1.2*d; [[ta,"TA "+f0(ta)+" ft"],[tl,"TL FL"+tl/100]].forEach(([v,t])=>{ x.beginPath(); x.moveTo(lx,Y(v)); x.lineTo(lx+lw,Y(v)); x.stroke(); x.fillStyle="#ffd34d"; x.font=`700 ${8.5*d}px system-ui`; x.fillText(t,lx+lw-70*d,Y(v)-3*d); });
    const name=v=>v<=ta?f0(v)+" ft":"FL"+v/100;
    L.i.forEach(v=>{ if(v<2500||v>20500) return; x.fillStyle="rgba(159,176,194,.55)"; x.font=`600 ${8.5*d}px system-ui`; x.fillText("IFR "+name(v),lx+8*d,Y(v)+3*d); x.fillRect(lx+60*d,Y(v),lw*.18,1); });
    L.v.forEach(v=>{ const ok=v-elv>3000, inT=v>ta&&v<tl, c=v===lv?"#ffffff":L.e?"#ff9f43":"#7fd3ff"; x.fillStyle=c; x.globalAlpha=ok&&!inT?1:.45; x.fillRect(lx+lw*.42,Y(v)-1*d,lw*.2,2*d); x.font=`800 ${9.5*d}px system-ui`; x.fillText("VFR "+name(v)+(inT?" (capa de transición)":""),lx+lw*.42,Y(v)-4*d); x.globalAlpha=1; });
    const okLv=L.v.includes(lv); x.fillStyle=okLv?"#6ee7a0":"#ff6b6b"; x.beginPath(); x.arc(lx+lw*.4,Y(lv),5*d,0,7); x.fill();
    return false; }
  // ---------- pestaña 3 ----------
  function d3(x,W,H,d,nar){ g7bg(x,W,H,night?"#070c18":"#7d93a8",night?"#18233a":"#c6cfd8");
    const gy=H*(nar?.42:.62), sx=10*d, sw=nar?W-20*d:W*.46, ft=v=>gy-(gy-20*d)*Math.min(1,v/3000);
    // escena del CTR: pista, techo y visibilidad
    x.fillStyle=night?"#1b2a1d":"#6f8f5c"; x.fillRect(sx,gy,sw,H*(nar?.06:.1)); x.fillStyle="#3a3d42"; x.fillRect(sx+sw*.15,gy,sw*.6,5*d);
    if(night) for(let i=0;i<12;i++){ x.fillStyle="#fff2c0"; x.beginPath(); x.arc(sx+sw*(.15+.05*i),gy+2*d,1.6*d,0,7); x.fill(); }
    const cb=ft(ceil3); x.fillStyle=night?"rgba(120,130,150,.65)":"rgba(240,242,245,.92)"; for(let i=0;i<9;i++){ x.beginPath(); x.ellipse(sx+sw*(i/8),cb-8*d,sw*.09,14*d,0,0,7); x.fill(); } x.fillRect(sx,0,sw,cb-8*d);
    x.strokeStyle="#ffd34d"; x.setLineDash([4*d,3*d]); x.beginPath(); x.moveTo(sx,ft(600)); x.lineTo(sx+sw,ft(600)); x.moveTo(sx,ft(1500)); x.lineTo(sx+sw,ft(1500)); x.stroke(); x.setLineDash([]);
    x.font=`700 ${8.5*d}px system-ui`; x.fillStyle="#ffd34d"; x.fillText("600 ft (SVFR)",sx+4*d,ft(600)-3*d); x.fillText("1.500 ft (VFR en CTR y nocturno)",sx+4*d,ft(1500)-3*d);
    const fog=cl(1-fv3/8000,0,1); x.fillStyle=`rgba(${night?"40,48,64":"210,214,220"},${(.55*fog).toFixed(2)})`; x.fillRect(sx,cb,sw,gy-cb);
    const ay=Math.min(gy-14*d,cb+18*d); x.save(); x.translate(sx+sw*.55,ay); x.fillStyle=h3?"#ffd34d":"#fff"; x.beginPath(); x.moveTo(11*d,0); x.lineTo(-7*d,-6*d); x.lineTo(-4*d,0); x.lineTo(-7*d,6*d); x.closePath(); x.fill(); x.restore();
    tag(x,sx+sw/2,gy+(nar?22:30)*d,`Techo ${f0(ceil3)} ft · vis. en vuelo ${f0(fv3)} m · en tierra ${f0(gv3)} m`,{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.85)"});
    // listas de comprobación
    const lists=[[nar?"VFR especial":"VFR especial (SERA.5010)",svfr()],[nar?"VFR nocturno":"VFR nocturno (SERA.5005(c))",nvfr()]], cx0=nar?10*d:W*.5, cw=nar?(W-30*d)/2:W*.48-10*d;
    lists.forEach(([t,L],j)=>{ const x0=nar?cx0+j*(cw+10*d):cx0, y0=nar?gy+(nar?40:50)*d:14*d+j*(H*.48), hh=nar?H-y0-8*d:H*.46; const ok=L.every(r=>r[1]);
      x.fillStyle="rgba(8,16,28,.9)"; x.fillRect(x0,y0,cw,hh); x.fillStyle=ok?"#6ee7a0":"#ff8a80"; x.font=`800 ${(nar?9:11)*d}px system-ui`; x.fillText(t+(ok?" · posible":" · no"),x0+6*d,y0+15*d);
      x.font=`600 ${(nar?7.6:9.2)*d}px system-ui`; L.forEach((r,i)=>{ x.fillStyle=r[1]?"#cfe9d8":"#ffb3b3"; x.fillText((r[1]?"✓ ":"✗ ")+r[0],x0+6*d,y0+(30+i*(nar?12:15))*d,cw-10*d); }); });
    return false; }
  const sv=(k2,v)=>{ const i=u.q(`[data-k="${k2}"]`); if(!i) return; i.value=v; const o=u.q(`[data-o="${k2}"]`);
    o.textContent=k2==="alt"?(v<ta?f0(v)+" ft":FLs(v)):k2==="ias"||k2==="ias3"?v+" kt":k2==="gv"?f1(v)+" km":k2==="trk"?String(v).padStart(3,"0")+"°":k2==="lv"?(v<=ta?f0(v)+" ft":"FL"+String(v/100).padStart(3,"0")):k2==="qnh"?v+" hPa":k2==="fv3"||k2==="gv3"?f0(v)+" m":f0(v)+" ft"; };
  function say(){ if(qm) return;
    if(tab==="vmc"){ const r=vmc(), ctr=ceil>=1500&&gv>=5;
      if(cls==="A"){ u.out.innerHTML="<b>Clase A</b>: los vuelos VFR no están permitidos."; return; }
      u.out.innerHTML=`${alt<ta?f0(alt)+" ft":FLs(alt)} en clase ${cls} (${r.band==="alta"?"a FL100 o por encima":r.band==="media"?"bajo FL100 y por encima de "+f0(r.low)+" ft":"a "+f0(r.low)+" ft AMSL o menos"}): visibilidad <b>${r.vis/1000} km</b>${r.red?` (reducible a <b>${f0(r.red)} m</b> si lo establece la autoridad${heli?" · helicóptero":" · ≤ 140 kt"})`:""}; nubes: <b>${r.coc?"libre de nubes y a la vista de la superficie":"1.500 m en horizontal y 300 m (1.000 ft) en vertical"}</b>; velocidad: <b>${r.spd?"≤ 250 kt IAS":cls==="B"?"sin límite de 250 kt en clase B":"sin límite de 250 kt (a FL100 o por encima)"}</b>. `
        +`CTR: techo ${f0(ceil)} ft y visibilidad en tierra ${f1(gv)} km → ${ctr?"<b>se puede despegar y aterrizar VFR</b>.":"<b>solo con VFR especial</b> (hace falta techo ≥ 1.500 ft y ≥ 5 km)."}`; }
    else if(tab==="lvl"){ const L=lvls(), tl=TL(), ok=L.v.includes(lv), above=lv-elv>3000, nm=v=>v<=ta?f0(v)+" ft":"FL"+v/100;
      u.out.innerHTML=`Derrota ${String(trk).padStart(3,"0")}° M → ${L.e?"<b>000°–179°: impares + 500 ft</b> (3.500, 5.500, 7.500 ft… FL195)":"<b>180°–359°: pares + 500 ft</b> (4.500, 6.500 ft… FL185)"}. IFR usa los miles sin los 500 ft. Elegido ${nm(lv)}: ${ok?"<b>correcto para VFR</b>":"<b>no corresponde</b> a esta derrota"}${above?"":" (por debajo de 3.000 ft sobre el terreno la regla no obliga)"}. `
        +`Con TA ${f0(ta)} ft y QNH ${qnh} hPa, el TL sería <b>FL${tl/100}</b>: por debajo de la TA se dan altitudes (QNH), desde el TL niveles (1013,25); entre ambos está la capa de transición, que no se usa para volar nivelado.`; }
    else { const a=svfr(), b=nvfr(), TR=[["Autorización ATC","ATC clearance"],["Libre de nubes y a la vista de la superficie","Clear of cloud and in sight of the surface"],["Visibilidad en vuelo","Flight visibility"],["(ATC) visibilidad en tierra","(ATC) ground visibility"],["(ATC) techo","(ATC) ceiling"],["De día (de noche solo si la autoridad lo permite)","By day (at night only if the authority allows it)"],["Es de noche (si no, rigen los mínimos diurnos)","It is night (otherwise the day minima apply)"],["Techo","Ceiling"],["sin reducción a","no reduction to"],["Plan de vuelo si sale de las inmediaciones del aeródromo","Flight plan if leaving the vicinity of the aerodrome"],["Comunicación bilateral en el canal ATS (si existe)","Two-way communication on the ATS channel (when available)"],["Luces de navegación y anticolisión, equipo nocturno","Navigation and anti-collision lights, night equipment"],["1.500","1,500"]], tr=t=>TR.reduce((q,[x,y])=>q.split(x).join(y),t), ls=(z,e)=>z.filter(r=>!r[1]).map(r=>e?tr(r[0]):r[0]).join("; ")||(e?"all in order":"todo en orden"), ok=z=>z.every(r=>r[1]); u.out.innerHTML=`<span class="bl2" data-noi18n><span class="es"><b>VFR especial</b>: ${ok(a)?"posible":"no posible"} (${ls(a)}). <b>VFR nocturno</b>: ${ok(b)?"posible":"no posible"} (${ls(b)}). Además, de noche: no bajar de 1.000 ft sobre el obstáculo más alto en 8 km (2.000 ft en montaña), salvo despegue y aterrizaje.</span><span class="en"><b>Special VFR</b>: ${ok(a)?"possible":"not possible"} (${ls(a,1)}). <b>Night VFR</b>: ${ok(b)?"possible":"not possible"} (${ls(b,1)}). Also, at night: not below 1,000 ft above the highest obstacle within 8 km (2,000 ft in mountains), except for take-off and landing.</span></span>`; } }
  const showTab=()=>{ press(u,"data-tab",tab); [["data-p1","vmc"],["data-p2","lvl"],["data-p3","sv"]].forEach(([a,t])=>u.qa(`[${a}]`).forEach(r=>r.hidden=tab!==t)); if(tab==="lvl") S.go(-10,48); else if(tab==="vmc") S.go(-26,16); say(); S.kick(); };
  const tg=(a,on)=>u.q(`[data-a="${a}"]`).setAttribute("aria-pressed",on?"true":"false");
  u.qa("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; showTab(); }));
  u.qa("[data-cls]").forEach(b=>b.addEventListener("click",()=>{ cls=b.dataset.cls; press(u,"data-cls",cls); say(); S.kick(); }));
  const SET={alt:v=>{ alt=v; if(agl>alt){ agl=alt; sv("agl",agl); } },agl:v=>{ agl=Math.min(v,alt); },ias:v=>ias=v,ceil:v=>ceil=v,gv:v=>gv=v,trk:v=>trk=v,lv:v=>lv=v,el:v=>elv=v,ta:v=>{ ta=v; sv("lv",lv); },qnh:v=>qnh=v,fv3:v=>fv3=v,gv3:v=>gv3=v,ceil3:v=>ceil3=v,ias3:v=>ias3=v};
  Object.keys(SET).forEach(k2=>u.q(`[data-k="${k2}"]`).addEventListener("input",e=>{ SET[k2](+e.target.value); sv(k2,k2==="agl"?agl:+e.target.value); say(); S.kick(); }));
  [["heli",()=>heli=!heli,()=>heli],["sea",()=>sea=!sea,()=>sea],["night",()=>night=!night,()=>night],["clr",()=>clr=!clr,()=>clr],["fp",()=>fp=!fp,()=>fp],["rad",()=>rad=!rad,()=>rad],["lts",()=>lts=!lts,()=>lts],["h3",()=>h3=!h3,()=>h3]].forEach(([a,f,g])=>u.q(`[data-a="${a}"]`).addEventListener("click",()=>{ f(); tg(a,g()); say(); S.kick(); }));
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.tab&&s.tab!==tab){ tab=s.tab; showTab(); }
    if(s.cls){ cls=s.cls; press(u,"data-cls",cls); } if(s.alt!=null){ alt=s.alt; sv("alt",alt); } if(s.agl!=null){ agl=s.agl; sv("agl",agl); } if(s.ias!=null){ ias=s.ias; sv("ias",ias); } if(s.ceil!=null){ ceil=s.ceil; ceil3=s.ceil; sv("ceil",ceil); sv("ceil3",ceil3); } if(s.gv!=null){ if(s.gv>100){ gv3=s.gv; sv("gv3",gv3); } else { gv=s.gv; sv("gv",gv); } }
    if(s.trk!=null){ trk=s.trk; sv("trk",trk); } if(s.lv!=null){ lv=s.lv; sv("lv",lv); } if(s.fv!=null){ fv3=s.fv; sv("fv3",fv3); } if(s.mode){ night=s.mode==="night"; tg("night",night); } S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  Object.keys(SET).forEach(k2=>sv(k2,+u.q(`[data-k="${k2}"]`).value)); showTab();
}};
})();
}

/* SERIE 10 · 010 IFR/ATC · 062 SSR, DME y GNSS */
{
const g7bg=(x,W,H,a,b)=>{ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; x.fillRect(0,0,W,H); };
const g7ln=(x,P,pts,col,w,d,dash,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
const g7pg=(x,P,pts,col,a,sc,sw,d)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(sc){ x.globalAlpha=1; x.strokeStyle=sc; x.lineWidth=(sw||1)*(d||1); x.stroke(); } x.globalAlpha=1; };
const g7dot=(x,q,r,col,a)=>{ if(!q) return; x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],r,0,7); x.fill(); x.globalAlpha=1; };
const g7arr=(x,a,b,col,w,d)=>{ x.strokeStyle=col; x.fillStyle=col; x.lineWidth=w*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); const an=Math.atan2(b[1]-a[1],b[0]-a[0]), L=(5+2*w)*d; x.beginPath(); x.moveTo(b[0],b[1]); x.lineTo(b[0]-L*Math.cos(an-.42),b[1]-L*Math.sin(an-.42)); x.lineTo(b[0]-L*Math.cos(an+.42),b[1]-L*Math.sin(an+.42)); x.closePath(); x.fill(); };
const f2=v=>(Math.round(v*100)/100).toFixed(2).replace(".",",");
const f3=v=>(Math.round(v*1000)/1000).toFixed(3).replace(".",",");
/* rota un punto: alabeo (eje x), cabeceo (eje z) y guiñada (eje y) */
const rot=(p,yaw,pit,rol)=>{ let [X,Y,Z]=p; const cr=Math.cos(rol), sr=Math.sin(rol); let y1=Y*cr-Z*sr, z1=Y*sr+Z*cr; const cp=Math.cos(pit), sp=Math.sin(pit); let x2=X*cp-y1*sp, y2=X*sp+y1*cp; const cy=Math.cos(yaw), sy=Math.sin(yaw); return [x2*cy+z1*sy,y2,-x2*sy+z1*cy]; };
/* caras con profundidad: se ordenan y se pintan con luz plana */
const LGT=vnorm([.35,.9,.45]);
function faces(x,P,F,d,edge){ const L=F.map(f=>{ const q=f.p.map(P); let z=0; q.forEach(v=>z+=v[2]); const a=vsub(f.p[1],f.p[0]), b=vsub(f.p[2],f.p[0]); let n=vnorm(vcross(a,b)); const sh=.5+.5*Math.abs(vdot(n,LGT)); return {q,z:z/q.length,c:f.c,sh,a:f.a}; }).sort((a,b)=>a.z-b.z);
  L.forEach(f=>{ const c=f.c; x.globalAlpha=f.a==null?1:f.a; x.fillStyle=typeof c==="string"?c:`rgb(${c[0]*f.sh|0},${c[1]*f.sh|0},${c[2]*f.sh|0})`; x.beginPath(); f.q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(edge){ x.strokeStyle=edge; x.lineWidth=.6*d; x.stroke(); } }); x.globalAlpha=1; }

/* =====================================================================
   46 · 010 · IFR: ALTITUDES MÍNIMAS (MOCA, MEA, MORA, MSA) Y SEPARACIONES ATC EN 3D
   Pestaña A: perfil de una ruta de montaña entre dos VOR con el terreno, el corredor de protección, la cobertura VOR (línea de vista),
   MOCA, MEA, MORA de ruta y MSA de 25 NM; niveles IFR por la regla semicircular. Pestaña B: separación radar (5 / 3 NM),
   estela turbulenta (Doc 4444) y vertical (1.000 ft, RVSM FL290–FL410, 2.000 ft).
   ===================================================================== */
V.ifr3d=(()=>{
const WK={J:{J:6,H:6,M:7,L:8},H:{J:4,H:4,M:5,L:6},M:{J:0,H:0,M:0,L:5},L:{J:0,H:0,M:0,L:0}}, CAT={J:"Super (A380)",H:"Heavy",M:"Medium",L:"Light"};
const QZ=[
 {q:"La <b>MOCA</b> garantiza…",o:["El margen sobre obstáculos del tramo, pero no la recepción de las radioayudas","Margen y recepción de señal en todo el tramo","Solo la comunicación con ATC"],a:0,e:"MOCA: margen sobre obstáculos (normalmente 1.000 ft; más en montaña). La <b>MEA</b> añade la garantía de recepción de las radioayudas (y suele coincidir con la MOCA o ser mayor).",s:{tab:"min",alt:7000}},
 {q:"La <b>MSA</b> da 1.000 ft de margen dentro de un radio de…",o:["25 NM de la radioayuda o del IAF","10 NM","50 NM"],a:0,e:"MSA: 1.000 ft sobre el obstáculo más alto en 25 NM (con un margen adicional de 5 NM), puede dividirse en sectores. Es solo para emergencias, no para navegar.",s:{tab:"min"}},
 {q:"La <b>MORA</b> de ruta (Jeppesen) da 1.000 ft de margen dentro de…",o:["10 NM a cada lado del eje de la ruta","25 NM alrededor del VOR","5 NM del obstáculo"],a:0,e:"Route MORA: 1.000 ft sobre lo más alto en 10 NM del eje (2.000 ft si el terreno pasa de 5.000 ft). La Grid MORA hace lo mismo por cuadrículas de latitud y longitud.",s:{tab:"min"}},
 {q:"¿Por qué la MEA puede ser mayor que la MOCA a mitad de ruta?",o:["Para recibir los VOR, que llegan por línea de vista","Por la turbulencia","Por el ruido"],a:0,e:"Lejos de las estaciones, la recepción VHF exige más altura (línea de vista). La MEA asegura señal en todo el tramo.",s:{tab:"min",alt:6000}},
 {q:"IFR con derrota magnética <b>270°</b>, por debajo de FL290: nivel correcto…",o:["FL80","FL90","FL85"],a:0,e:"IFR: 000°–179° miles impares (FL70, 90…), 180°–359° pares (FL60, 80…). Sin los +500 ft del VFR.",s:{tab:"min",trk:270}},
 {q:"Separación radar mínima habitual <b>en ruta</b>…",o:["5 NM","3 NM","10 NM"],a:0,e:"5 NM en ruta; puede reducirse a 3 NM en áreas terminales cuando lo autoriza la autoridad (capacidad del radar).",s:{tab:"sep",env:"ruta"}},
 {q:"Separación por estela (radar): <b>Light detrás de Heavy</b>…",o:["6 NM","4 NM","5 NM"],a:0,e:"Doc 4444: Heavy-Heavy 4, Heavy-Medium 5, Heavy-Light 6, Medium-Light 5 NM. Detrás de un Super (A380): 6 / 7 / 8 NM.",s:{tab:"sep",ld:"H",fw:"L"}},
 {q:"Separación por estela: <b>Medium detrás de Heavy</b>…",o:["5 NM","4 NM","3 NM"],a:0,e:"5 NM. Recuerda: 4 / 5 / 6 para Heavy, Medium y Light detrás de un Heavy.",s:{tab:"sep",ld:"H",fw:"M"}},
 {q:"Separación vertical entre FL290 y FL410 en espacio <b>RVSM</b> (ambos aprobados)…",o:["1.000 ft","2.000 ft","500 ft"],a:0,e:"RVSM permite 1.000 ft entre FL290 y FL410 con aviones aprobados. Un avión no aprobado recibe 2.000 ft.",s:{tab:"sep",fl:350,rvsm:1}},
 {q:"Por encima de <b>FL410</b> la separación vertical es…",o:["2.000 ft","1.000 ft","4.000 ft"],a:0,e:"Fuera de RVSM y por encima de FL290 (o de FL410): 2.000 ft.",s:{tab:"sep",fl:430,rvsm:1}}];
return {t:"3D · IFR: altitudes mínimas (MOCA, MEA, MORA, MSA) y separaciones ATC",
cap:"Ruta y terreno de ejemplo; la cobertura VOR se calcula por línea de vista (1,23·√h). Margen de 1.000 ft (los Estados pueden exigir más en montaña). Separaciones según ICAO Doc 4444 (categorías de estela OACI; RECAT-EU usa otros valores).",
init(el){
  const t0=el.dataset.tab==="sep"?"sep":"min";
  const ctl=row("Lámina",bt("data-tab","min","A · Altitudes mínimas",t0==="min")+bt("data-tab","sep","B · Separaciones ATC",t0==="sep")+bt("data-m","quiz","Ponme a prueba"))
   +row("Ruta",sl("pk","Pico más alto (ft)",3000,12000,7400,100)+sl("alt","Altitud del avión (ft)",2000,16000,9000,100)+sl("trk","Derrota magnética (°)",0,359,90,1),'data-pa')
   +row("Radar",bt("data-env","ruta","En ruta · 5 NM",1)+bt("data-env","tma","TMA · 3 NM")+sl("dx","Distancia entre aviones (NM)",1,12,6,.5),'data-pb hidden')
   +row("Estela",["J","H","M","L"].map(c=>bt("data-ld",c,"Delante "+CAT[c].split(" ")[0],c==="H")).join("")+["H","M","L"].map(c=>bt("data-fw",c,"Detrás "+CAT[c],c==="M")).join(""),'data-pb hidden')
   +row("Vertical",sl("fl","Nivel del primero (FL)",50,450,330,10)+sl("dv","Diferencia vertical (ft)",0,4000,1000,100)+bt("data-a","rvsm","Ambos aprobados RVSM",1),'data-pb hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Corte 3D de una ruta IFR de montaña con MOCA, MEA, MORA y MSA, y escena de separaciones radar, por estela y vertical",ctl,this.cap);
  let tab=t0, pk=7400, alt=9000, trk=90, env="ruta", dx=6, ld="H", fw="M", fl=330, dv=1000, rvsm=true, qm=false, ph=0;
  const S=orbit(u.c,{yaw:-24,pit:20,ar:w=>w<620?1.05:.54,hmin:330,hmax:520,pmin:-5,pmax:80,draw,hd:"ifr",ex:{terr:(a,b)=>terr(a,b),calc:()=>calc(),recv:(a,b)=>recv(a,b),ifrLv:()=>ifrLv(),WK,f0,f1},st:()=>({tab,pk,alt,trk,env,dx,ld,fw,fl,dv,rvsm:rvsm?1:0})}); S.anim=true;
  // terreno de la ruta (NM a lo largo, NM lateral) y cálculos
  const terr=(x,z)=>{ const p=pk*Math.exp(-Math.pow((x-34)/7,2)-Math.pow((z+2)/4,2)), r=2600*Math.exp(-Math.pow((x-14)/9,2)-Math.pow((z-6)/7,2)), s=4300*Math.exp(-Math.pow((x-48)/6,2)-Math.pow((z-14)/5,2)); return 900+p+r+s+300*Math.sin(x*.7+z*.4); };
  const maxIn=(zw,xs)=>{ let m=0; for(let x=xs?xs[0]:0;x<=(xs?xs[1]:60);x+=.5) for(let z=-zw;z<=zw;z+=.5) m=Math.max(m,terr(x,z)); return m; };
  const up=(v,s)=>Math.ceil(v/s)*s;
  const vis1=(xa,h,xv)=>{ const dd=Math.abs(xa-xv); if(dd<.5) return true; if(dd>1.23*(Math.sqrt(50)+Math.sqrt(Math.max(0,h-950)))) return false; for(let t=.05;t<.97;t+=.05){ const xi=xv+(xa-xv)*t, yl=950+(h-950)*t; if(terr(xi,0)>yl) return false; } return true; };
  const recv=(xa,h)=>vis1(xa,h,0)||vis1(xa,h,60);
  let CM=null, CK=-1; const calc=()=>{ if(CK===pk) return CM; CK=pk; CM=calc0(); return CM; };
  const calc0=()=>{ const moca=up(maxIn(5)+1000,100), mt=maxIn(10), mora=up(mt+(mt>5000?2000:1000),100); let msa=0; for(let a=0;a<360;a+=10) for(let r=0;r<=30;r+=1){ msa=Math.max(msa,terr(r*Math.cos(a*R),r*Math.sin(a*R))); } msa=up(msa+1000,100);
    // recepción VOR: al menos un VOR a la vista (horizonte radio 1,23·√h y sin que el relieve tape la línea de vista)
    let mea=moca; for(;mea<30000;mea+=100){ let all=true; for(let xa=0;xa<=60;xa+=1){ if(!recv(xa,mea)){ all=false; break; } } if(all) break; }
    return {moca,mea,mora,msa}; };
  const ifrLv=()=>{ const e=trk<180, L=[]; for(let f=e?10:20;f<=410;f+=20){ L.push(f); } return {e,L}; };
  function draw(S,dt,now){ dt=Math.min(.05,dt||.016); ph=(ph+dt*.06)%1; const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; return tab==="min"?dA(S,x,W,H,d,nar):dB(S,x,W,H,d,nar,dt); }
  function dA(S,x,W,H,d,nar){ g7bg(x,W,H,"#5d86ad","#cfdcea"); const c=calc();
    const k=Math.min(W/(nar?4.4:5.6),H/(nar?3.9:3.5)); S.cam(k,W*.5,H*.6,[1.5,.8,0],40); const P=S.P, G=(nm,ft,z)=>[nm/20,ft/8500,(z||0)/20];
    // terreno en malla (corredor ±16 NM)
    const F=[]; for(let i=0;i<60;i+=3) for(let j=-16;j<16;j+=4){ const p=[[i,j],[i+3,j],[i+3,j+4],[i,j+4]].map(([a,b])=>G(a,terr(a,b),b)); const h=terr(i+1.5,j+2), t=cl((h-900)/9000,0,1); F.push({p,c:[lerp(110,180,t)|0,lerp(140,150,t)|0,lerp(90,140,t)|0]}); }
    faces(x,P,F,d,"rgba(40,50,30,.18)");
    // corredor de protección ±5 NM y MSA
    const lvl=(v,col,lab,w2,xr,oy)=>{ g7pg(x,P,[G(xr?xr[0]:0,v,-5),G(xr?xr[1]:60,v,-5),G(xr?xr[1]:60,v,5),G(xr?xr[0]:0,v,5)],col,.16); g7ln(x,P,[G(xr?xr[0]:0,v,5),G(xr?xr[1]:60,v,5)],col,w2,d); const q=P(G(xr?xr[1]:60,v,5)); tag(x,q[0]+4*d,q[1]+(oy||0)*d,lab+" "+f0(v)+" ft",{dp:d,fs:nar?9:10,al:"l",bg:"rgba(10,18,28,.85)",c:col,w:800}); };
    lvl(c.moca,"#ffd34d","MOCA",1.6,null,15); lvl(c.mea,"#6ee7a0","MEA",2.4,null,0); lvl(c.mora,"#ff9f43","MORA",1.2,null,-15);
    const ring=Array.from({length:49},(_,i)=>{ const a=i/48*2*Math.PI; return G(25*Math.cos(a),c.msa,25*Math.sin(a)); }); g7ln(x,P,ring,"#c38bff",1.6,d,[5,4]); const mq=P(G(-25,c.msa,0)); tag(x,mq[0]-4*d,mq[1],"MSA 25 NM "+f0(c.msa)+" ft",{dp:d,fs:nar?9:10,al:"r",bg:"rgba(10,18,28,.85)",c:"#d9b8ff",w:800});
    // VOR y cobertura
    for(const v of [0,60]){ const a=P(G(v,900,0)), b=P(G(v,1600,0)); g7ln(x,(q=>q),[a,b],"#fff",3,d); g7dot(x,b,4*d,"#7fd3ff"); tag(x,b[0],b[1]-12*d,v?"VOR B":"VOR A",{dp:d,fs:nar?9:10,al:"c",bg:"#0e4f78"}); }
    // avión recorriendo la ruta y su estado
    const ax=ph*60, recOK=recv(ax,alt), q=P(G(ax,alt,0)); const st=alt<c.moca?"#ff4d4d":alt<c.mea?"#ffd34d":"#ffffff";
    g7ln(x,P,[G(0,alt,0),G(60,alt,0)],"rgba(255,255,255,.5)",1,d,[3,3]);
    x.save(); x.translate(q[0],q[1]); x.fillStyle=st; x.beginPath(); x.moveTo(11*d,0); x.lineTo(-7*d,-6*d); x.lineTo(-4*d,0); x.lineTo(-7*d,6*d); x.closePath(); x.fill(); x.restore();
    if(!recOK){ g7ln(x,P,[G(ax,alt,0),G(ax<30?0:60,950,0)],"#ff8a80",1.4,d,[2,3]); tag(x,q[0],q[1]-14*d,"sin señal VOR",{dp:d,fs:nar?9:10,al:"c",bg:"#b3261e"}); }
    // niveles IFR
    const L=ifrLv(); x.fillStyle="rgba(10,18,28,.85)"; x.fillRect(10*d,10*d,(nar?200:250)*d,36*d); x.font=`800 ${11*d}px system-ui`; x.fillStyle="#fff"; x.fillText(`Derrota ${String(trk).padStart(3,"0")}° → IFR ${L.e?"impares":"pares"} (sin +500)`,16*d,25*d);
    const first=L.L.filter(f=>f*100>=c.mea).slice(0,4).map(f=>"FL"+String(f).padStart(3,"0")).join(" · "); x.font=`600 ${9.5*d}px system-ui`; x.fillStyle="#6ee7a0"; x.fillText("Sobre la MEA: "+first,16*d,39*d);
    return true; }
  function dB(S,x,W,H,d,nar){ g7bg(x,W,H,"#13263a","#2b4560");
    const k=Math.min(W/(nar?5.6:7.5),H/(nar?4.6:4)); S.cam(k,W*.5,H*.56,[0,.4,0],40); const P=S.P, G=(nm,ft,z)=>[nm/2.2,ft/2600,(z||0)/2.2];
    const rad=env==="tma"?3:5, wk=WK[ld][fw]||0, need=Math.max(rad,wk), okH=dx>=need, fl2=fl*100+dv, vreq=(fl>=290&&fl<=410&&fl2<=41000&&rvsm)?1000:(fl*100>=29000||fl2>29000)?2000:1000, okV=dv>=vreq, ok=okH||okV;
    // suelo de referencia y rejilla
    g7pg(x,P,[G(-6,-1500,-4),G(10,-1500,-4),G(10,-1500,4),G(-6,-1500,4)],"rgba(127,211,255,.08)",1,"rgba(127,211,255,.3)",1,d);
    for(let n=-6;n<=10;n+=1) g7ln(x,P,[G(n,-1500,-4),G(n,-1500,4)],"rgba(127,211,255,.12)",1,d);
    // aviones: delante (0) y detrás (-dx); el de detrás a +dv
    const A=G(0,0,0), B=G(-dx,dv,0);
    // cilindro de separación horizontal requerida alrededor del de delante
    const cyl=h=>Array.from({length:41},(_,i)=>{ const a=i/40*2*Math.PI; return G(need*Math.cos(a),h,need*Math.sin(a)); }); g7ln(x,P,cyl(0),okH?"#6ee7a0":"#ff6b6b",1.8,d,[5,4]); g7ln(x,P,cyl(vreq),"rgba(255,255,255,.25)",1,d,[2,4]); g7ln(x,P,cyl(-vreq),"rgba(255,255,255,.25)",1,d,[2,4]);
    // estela detrás del primero
    if(wk){ for(let i=1;i<=8;i++){ const q=P(G(-i*.8,-i*40,0)); x.globalAlpha=.25*(1-i/9); x.strokeStyle="#c9d8e6"; x.lineWidth=2*d; x.beginPath(); x.ellipse(q[0],q[1],(5+i*1.5)*d,(3+i)*d,0,0,7); x.stroke(); } x.globalAlpha=1; }
    const plane=(p,col,lab,big)=>{ const q=P(p); x.save(); x.translate(q[0],q[1]); x.fillStyle=col; const s=big?1.3:1; x.beginPath(); x.moveTo(13*d*s,0); x.lineTo(-8*d*s,-8*d*s); x.lineTo(-5*d*s,0); x.lineTo(-8*d*s,8*d*s); x.closePath(); x.fill(); x.restore(); tag(x,q[0],q[1]-16*d,lab,{dp:d,fs:nar?9:10,al:"c",bg:"rgba(10,18,28,.85)"}); };
    plane(A,"#ffffff",CAT[ld]+" · FL"+String(fl).padStart(3,"0"),ld==="J"||ld==="H"); plane(B,ok?"#6ee7a0":"#ff6b6b",CAT[fw]+" · "+(fl2>=0?"FL"+String(Math.round(fl2/100)).padStart(3,"0"):""),fw==="H");
    // cotas
    const a1=P(G(-dx,0,0)), a2=P(G(0,0,0)); g7arr(x,a1,a2,"#ffd34d",1.6,d); g7arr(x,a2,a1,"#ffd34d",1.6,d); tag(x,(a1[0]+a2[0])/2,a1[1]+14*d,f1(dx)+" NM (mín. "+need+" NM"+(wk>rad?" por estela":"")+")",{dp:d,fs:nar?9:10,al:"c",c:"#12202f",bg:"#ffd34d",w:800});
    if(dv>0){ const v1=P(G(-dx,0,0)), v2=P(G(-dx,dv,0)); g7arr(x,v1,v2,"#7fd3ff",1.6,d); tag(x,v1[0]-8*d,(v1[1]+v2[1])/2,f0(dv)+" ft (mín. "+f0(vreq)+")",{dp:d,fs:nar?9:10,al:"r",bg:"#0e4f78",w:800}); }
    tag(x,W/2,14*d,ok?(okH&&okV?"Separados en horizontal y en vertical":okH?"Separados en horizontal":"Separados en vertical"):"PÉRDIDA DE SEPARACIÓN",{dp:d,fs:nar?11:12,al:"c",bg:ok?"#1f6f43":"#b3261e",w:800});
    return false; }
  const sv=(k2,v)=>{ const i=u.q(`[data-k="${k2}"]`); i.value=v; u.q(`[data-o="${k2}"]`).textContent=k2==="trk"?String(v).padStart(3,"0")+"°":k2==="dx"?f1(v)+" NM":k2==="fl"?"FL"+String(v).padStart(3,"0"):f0(v)+" ft"; };
  function say(){ if(qm) return;
    if(tab==="min"){ const c=calc(); u.out.innerHTML=`Pico de ${f0(pk)} ft → <b>MOCA ${f0(c.moca)} ft</b> (1.000 ft sobre lo más alto a ±5 NM), <b>MEA ${f0(c.mea)} ft</b> (además, señal VOR en todo el tramo), <b>MORA ${f0(c.mora)} ft</b> (±10 NM) y <b>MSA ${f0(c.msa)} ft</b> (25 NM del VOR A, solo para emergencias). Avión a ${f0(alt)} ft: ${alt<c.moca?"<b>por debajo de la MOCA: sin margen de obstáculos</b>":alt<c.mea?"por encima de la MOCA pero <b>bajo la MEA</b>: margen sí, señal no garantizada":"por encima de la MEA: margen y señal garantizados"}.`; }
    else { const rad=env==="tma"?3:5, wk=WK[ld][fw]||0; u.out.innerHTML=`Radar ${env==="tma"?"en TMA":"en ruta"}: ${rad} NM. Estela ${CAT[fw]} detrás de ${CAT[ld]}: ${wk?"<b>"+wk+" NM</b>":"sin mínimo de estela específico (vale el radar)"}. Vertical: ${fl>=290&&fl<=410?(rvsm?"<b>1.000 ft</b> en RVSM (FL290–FL410, ambos aprobados)":"<b>2.000 ft</b>: hay un avión no aprobado RVSM"):fl>410?"<b>2.000 ft</b> por encima de FL410":"<b>1.000 ft</b> por debajo de FL290"}. Basta con una de las dos (horizontal o vertical).`; } }
  const showTab=()=>{ press(u,"data-tab",tab); u.qa("[data-pa]").forEach(r=>r.hidden=tab!=="min"); u.qa("[data-pb]").forEach(r=>r.hidden=tab!=="sep"); S.anim=tab==="min"; say(); S.kick(); };
  u.qa("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; showTab(); }));
  [["pk",v=>pk=v],["alt",v=>alt=v],["trk",v=>trk=v],["dx",v=>dx=v],["fl",v=>fl=v],["dv",v=>dv=v]].forEach(([k2,f])=>u.q(`[data-k="${k2}"]`).addEventListener("input",e=>{ f(+e.target.value); sv(k2,+e.target.value); say(); S.kick(); }));
  u.qa("[data-env]").forEach(b=>b.addEventListener("click",()=>{ env=b.dataset.env; press(u,"data-env",env); say(); S.kick(); }));
  u.qa("[data-ld]").forEach(b=>b.addEventListener("click",()=>{ ld=b.dataset.ld; press(u,"data-ld",ld); say(); S.kick(); }));
  u.qa("[data-fw]").forEach(b=>b.addEventListener("click",()=>{ fw=b.dataset.fw; press(u,"data-fw",fw); say(); S.kick(); }));
  u.q('[data-a="rvsm"]').addEventListener("click",e=>{ rvsm=!rvsm; e.currentTarget.setAttribute("aria-pressed",rvsm); say(); S.kick(); });
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.tab&&s.tab!==tab){ tab=s.tab; showTab(); } if(s.alt!=null){ alt=s.alt; sv("alt",alt); } if(s.trk!=null){ trk=s.trk; sv("trk",trk); } if(s.env){ env=s.env; press(u,"data-env",env); } if(s.ld){ ld=s.ld; press(u,"data-ld",ld); } if(s.fw){ fw=s.fw; press(u,"data-fw",fw); } if(s.fl!=null){ fl=s.fl; sv("fl",fl); } if(s.rvsm!=null){ rvsm=!!s.rvsm; u.q('[data-a="rvsm"]').setAttribute("aria-pressed",rvsm); } S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["pk","alt","trk","dx","fl","dv"].forEach(k2=>sv(k2,+u.q(`[data-k="${k2}"]`).value)); showTab();
}};
})();

/* =====================================================================
   47 · 062 · RADAR SECUNDARIO (SSR modos A, C y S), DME (distancia oblicua) Y GNSS (RAIM, SBAS/EGNOS) EN 3D
   ===================================================================== */
V.ssrdme3d=(()=>{
const SQ={"7000":"VFR (conspicuidad)","7500":"Interferencia ilícita","7600":"Fallo de comunicaciones","7700":"Emergencia","2000":"Sin código asignado (entrada en zona SSR)"};
const QZ=[
 {q:"El radar secundario interroga en <b>1030 MHz</b> y el transpondedor responde en…",o:["1090 MHz","1030 MHz","978 MHz"],a:0,e:"SSR: interrogación 1030 MHz, respuesta 1090 MHz (el mismo par usa el ADS-B 1090 ES).",s:{tab:"ssr"}},
 {q:"El <b>modo C</b> transmite la altitud…",o:["De presión (referida a 1013,25 hPa) en incrementos de 100 ft","Con el QNH que lleva el piloto","Verdadera, de GPS"],a:0,e:"Modo C envía altitud de presión estándar; el sistema ATC la convierte a altitud con el QNH cuando hace falta. Por eso no cambia al girar la ventanilla del altímetro.",s:{tab:"ssr",md:"C",alt:6500,qnh:1030}},
 {q:"El <b>modo S</b> se caracteriza por…",o:["Interrogación selectiva con una dirección de 24 bits y enlace de datos","4096 códigos sin altitud","Funcionar solo en tierra"],a:0,e:"Cada avión tiene una dirección única de 24 bits: se interroga selectivamente (menos «garbling») y permite datos (identificación de vuelo, rumbo, velocidad…).",s:{tab:"ssr",md:"S"}},
 {q:"Con <b>modo A</b> hay…",o:["4096 códigos (4 dígitos de 0 a 7)","10 000 códigos","256 códigos"],a:0,e:"Cuatro dígitos octales (0–7): 8⁴ = 4096 códigos.",s:{tab:"ssr",md:"A"}},
 {q:"Código para <b>fallo de comunicaciones</b>:",o:["7600","7500","7700"],a:0,e:"7500 interferencia ilícita · 7600 fallo de radio · 7700 emergencia.",s:{tab:"ssr",sq:"7600"}},
 {q:"Sobre la vertical de un DME a <b>36 000 ft</b>, el DME indica unos…",o:["6 NM","0 NM","36 NM"],a:0,e:"El DME mide la distancia oblicua: 36 000 ft ÷ 6 076 ft/NM ≈ 5,9 NM. Encima de la estación nunca marca 0.",s:{tab:"dme",h:36000,g:0}},
 {q:"El error por distancia oblicua del DME es…",o:["Mayor cuanto más alto y más cerca de la estación","Mayor cuanto más lejos","Constante"],a:0,e:"Distancia en tierra = √(DME² − altura²). Lejos de la estación la diferencia es despreciable; encima es máxima.",s:{tab:"dme",h:30000,g:3}},
 {q:"El DME trabaja en la banda…",o:["UHF (962–1213 MHz)","VHF (108–118 MHz)","HF"],a:0,e:"UHF 962–1213 MHz; se empareja con un canal VOR o ILS. Mide el tiempo de ida y vuelta (con un retardo fijo de 50 µs en la estación).",s:{tab:"dme"}},
 {q:"Para una posición GNSS en 3D (sin ayuda barométrica) hacen falta…",o:["4 satélites","3 satélites","6 satélites"],a:0,e:"Tres incógnitas de posición + el error de reloj del receptor = 4 satélites. RAIM: 5 para detectar un fallo, 6 para detectarlo y excluirlo (con ayuda baro, uno menos).",s:{tab:"gnss",ns:4}},
 {q:"<b>EGNOS</b> es…",o:["Un SBAS: satélites geoestacionarios que difunden correcciones e integridad","Un sistema basado en tierra (GBAS)","El RAIM del receptor"],a:0,e:"SBAS europeo: estaciones de referencia en tierra calculan correcciones e integridad y las difunden por satélites geoestacionarios. Permite aproximaciones LPV.",s:{tab:"gnss",sb:1}},
 {q:"El RAIM necesita como mínimo, para <b>detectar y excluir</b> un satélite averiado…",o:["6 satélites (5 con ayuda baro)","4 satélites","5 satélites siempre"],a:0,e:"FD (detección) con 5, FDE (detección y exclusión) con 6; con ayuda barométrica, uno menos.",s:{tab:"gnss",ns:6,bad:1}}];
return {t:"3D · Radar secundario (A, C, S), DME y GNSS con RAIM/SBAS",
cap:"Esquema didáctico, no a escala. DME: 1 NM = 6.076 ft; distancia oblicua = √(distancia en tierra² + altura²). GNSS: geometría simplificada; los mínimos de satélites son los de examen (con ayuda barométrica se necesita uno menos).",
init(el){
  const t0=["ssr","dme","gnss"].includes(el.dataset.tab)?el.dataset.tab:"ssr";
  const ctl=row("Lámina",bt("data-tab","ssr","SSR / transpondedor",t0==="ssr")+bt("data-tab","dme","DME · distancia oblicua",t0==="dme")+bt("data-tab","gnss","GNSS · RAIM y SBAS",t0==="gnss")+bt("data-m","quiz","Ponme a prueba"))
   +row("Modo",bt("data-md","A","A · identidad")+bt("data-md","C","C · altitud",1)+bt("data-md","S","S · selectivo")+bt("data-a","id","IDENT"),'data-ps')
   +row("Código",Object.keys(SQ).map(c=>bt("data-sq",c,c,c==="7000")).join("")+sl("alt","Altitud de presión (ft)",0,41000,6500,100)+sl("qnh","QNH (hPa)",960,1050,1013,1),'data-ps')
   +row("DME",sl("h","Altitud (ft)",0,45000,36000,500)+sl("g","Distancia en tierra (NM)",0,60,4,.5),'data-pd hidden')
   +row("GNSS",sl("ns","Satélites a la vista",3,8,6,1)+bt("data-a","baro","Ayuda barométrica")+bt("data-a","bad","Satélite averiado")+bt("data-a","sb","EGNOS (SBAS)")+bt("data-a","bunch","Satélites agrupados (mala geometría)"),'data-pg hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Escena 3D con radar secundario interrogando a un avión, triángulo de distancia oblicua del DME y satélites GNSS con RAIM y EGNOS",ctl,this.cap);
  let tab=t0, md="C", sq="7000", alt=6500, qnh=1013, idt=0, h=36000, g=4, ns=6, baro=false, bad=false, sb=false, bunch=false, qm=false, ph=0, sw=0;
  const S=orbit(u.c,{yaw:-22,pit:18,ar:w=>w<620?1.05:.54,hmin:330,hmax:520,pmin:-5,pmax:80,draw}); S.anim=true;
  const slant=()=>Math.hypot(g,h/6076);
  const gn=()=>{ const n=ns-(bad?0:0), need=baro?3:4, fd=baro?4:5, fde=baro?5:6; return {fix:ns>=need,fd:ns>=fd,fde:ns>=fde,need,fdN:fd,fdeN:fde}; };
  function draw(S,dt,now){ dt=Math.min(.05,dt||.016); ph=(ph+dt)%100; const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; if(tab==="ssr") return dS(S,x,W,H,d,nar,dt); if(tab==="dme") return dD(S,x,W,H,d,nar); return dG(S,x,W,H,d,nar); }
  function dS(S,x,W,H,d,nar,dt){ g7bg(x,W,H,"#4f7aa3","#c6d6e5"); sw=(sw+dt*1.2)%(2*Math.PI); if(idt>0) idt-=dt;
    const k=Math.min((nar?W:W*.62)/5.4,(nar?H*.55:H)/3.6); S.cam(k,nar?W*.5:W*.34,nar?H*.36:H*.58,[1.6,.6,0],40); const P=S.P;
    g7pg(x,P,[[-1.5,0,-2],[5,0,-2],[5,0,2],[-1.5,0,2]],"#6f8f5c",1,"#4e6a40",1,d);
    // radar con antena giratoria
    g7ln(x,P,[[0,0,0],[0,.45,0]],"#e9f0f7",3,d); const an=[[.35*Math.cos(sw),.5,.35*Math.sin(sw)],[-.35*Math.cos(sw),.5,-.35*Math.sin(sw)]]; g7ln(x,P,an,"#ffffff",4,d);
    const ac=[3.6,1.2+alt/41000*1.4,0], aq=P(ac); const beam=Math.abs(Math.sin(sw))<.25||md==="S";
    // interrogación 1030 y respuesta 1090
    if(beam){ const t=(ph*2)%1; const p1=[lerp(0,ac[0],t),lerp(.5,ac[1],t),0], p2=[lerp(ac[0],0,t),lerp(ac[1],.5,t),0]; g7ln(x,P,[[0,.5,0],ac],"rgba(255,211,77,.35)",1.2,d,[4,4]); g7dot(x,P(p1),4*d,"#ffd34d"); g7dot(x,P(p2),4*d,"#6ee7a0");
      tag(x,(P(p1)[0]+P([0,.5,0])[0])/2,P(p1)[1]-12*d,"1030 MHz ↑",{dp:d,fs:nar?9:10,al:"c",c:"#12202f",bg:"#ffd34d",w:800}); tag(x,P(p2)[0],P(p2)[1]+14*d,"1090 MHz ↓",{dp:d,fs:nar?9:10,al:"c",c:"#12202f",bg:"#6ee7a0",w:800}); }
    x.save(); x.translate(aq[0],aq[1]); x.fillStyle="#fff"; x.beginPath(); x.moveTo(12*d,0); x.lineTo(-8*d,-7*d); x.lineTo(-4*d,0); x.lineTo(-8*d,7*d); x.closePath(); x.fill(); x.restore();
    // pantalla del controlador
    const sx=nar?W*.06:W*.66, sy=nar?H*.6:H*.1, ss=nar?Math.min(W*.88,H*.38):Math.min(W*.3,H*.8), cx0=sx+ss/2, cy0=sy+ss/2;
    x.fillStyle="#04120a"; x.fillRect(sx,sy,ss,ss); x.strokeStyle="rgba(110,231,160,.25)"; for(let r=1;r<=3;r++){ x.beginPath(); x.arc(cx0,cy0,ss*.15*r,0,7); x.stroke(); }
    x.strokeStyle="rgba(110,231,160,.6)"; x.beginPath(); x.moveTo(cx0,cy0); x.lineTo(cx0+ss*.48*Math.cos(sw),cy0+ss*.48*Math.sin(sw)); x.stroke();
    const tx=cx0+ss*.06, ty=cy0-ss*.14, emg=sq==="7500"||sq==="7600"||sq==="7700"; g7dot(x,[tx,ty],4*d,emg?"#ff4d4d":"#6ee7a0"); if(idt>0) for(let i=1;i<3;i++){ x.strokeStyle=`rgba(110,231,160,${.6/i})`; x.beginPath(); x.arc(tx,ty,(6+i*5)*d,0,7); x.stroke(); }
    const fl=Math.round(alt/100), altQ=alt+(qnh-1013.25)*27, lines=[md==="S"?"IBE3125 · 34A2F1":"—",md==="A"||md==="C"||md==="S"?sq+(emg?" "+(sq==="7500"?"HIJ":sq==="7600"?"RCF":"EMG"):""):"",md==="A"?"sin altitud":fl>=60?"FL"+String(fl).padStart(3,"0"):"A"+String(Math.round(altQ/100)).padStart(3,"0")+" (QNH)"];
    x.font=`700 ${(nar?9:10)*d}px ui-monospace,monospace`; x.fillStyle=emg?"#ff8a80":"#a8ffcb"; lines.forEach((t,i)=>{ x.fillText(t,tx+8*d,ty-4*d+i*12*d); });
    tag(x,sx+ss/2,sy+ss+12*d,"Pantalla ATC (etiqueta SSR)",{dp:d,fs:9,al:"c",bg:"rgba(10,18,28,.8)"});
    return true; }
  function dD(S,x,W,H,d,nar){ g7bg(x,W,H,"#3e6c9a","#c9d8e6"); const sl_=slant(), hn=h/6076;
    const sc=Math.max(10,g+2,hn*1.4), k=Math.min(W/(nar?2.6:3.4),H/(nar?2.4:2.1)), q=1/sc*2; S.cam(k,W*.42,H*.72,[1,.6,0],40); const P=S.P, G=(nmx,nmy)=>[nmx*q,nmy*q,0];
    g7pg(x,P,[[-.4,0,-.6],[2.6,0,-.6],[2.6,0,.6],[-.4,0,.6]],"#6f8f5c",1,"#4e6a40",1,d);
    const st=P(G(0,0)), ac=P(G(g,hn)), gr=P(G(g,0)); g7ln(x,(z=>z),[st,[st[0],st[1]-14*d]],"#e9f0f7",3,d); g7dot(x,[st[0],st[1]-14*d],4*d,"#7fd3ff"); tag(x,st[0],st[1]+14*d,"DME",{dp:d,fs:10,al:"c",bg:"#0e4f78",w:800});
    x.strokeStyle="#ffd34d"; x.lineWidth=2.4*d; x.beginPath(); x.moveTo(st[0],st[1]); x.lineTo(ac[0],ac[1]); x.stroke();
    x.setLineDash([4*d,4*d]); x.strokeStyle="#fff"; x.beginPath(); x.moveTo(st[0],st[1]); x.lineTo(gr[0],gr[1]); x.lineTo(ac[0],ac[1]); x.stroke(); x.setLineDash([]);
    x.save(); x.translate(ac[0],ac[1]); x.fillStyle="#fff"; x.beginPath(); x.moveTo(12*d,0); x.lineTo(-8*d,-7*d); x.lineTo(-4*d,0); x.lineTo(-8*d,7*d); x.closePath(); x.fill(); x.restore();
    tag(x,(st[0]+ac[0])/2-8*d,(st[1]+ac[1])/2-8*d,"DME "+f1(sl_)+" NM",{dp:d,fs:nar?11:12,al:"r",c:"#12202f",bg:"#ffd34d",w:800}); tag(x,(st[0]+gr[0])/2,st[1]+30*d,"En tierra "+f1(g)+" NM",{dp:d,fs:nar?10:11,al:"c",bg:"rgba(10,18,28,.85)"}); tag(x,gr[0]+8*d,(gr[1]+ac[1])/2,f0(h)+" ft = "+f1(hn)+" NM",{dp:d,fs:nar?10:11,al:"l",bg:"rgba(10,18,28,.85)"});
    const err=sl_-g; x.fillStyle="rgba(10,18,28,.86)"; x.fillRect(10*d,10*d,(nar?200:250)*d,36*d); x.font=`800 ${11*d}px system-ui`; x.fillStyle="#fff"; x.fillText("Error oblicuo: "+f1(err)+" NM"+(g>0?" ("+f0(err/g*100)+" %)":""),16*d,25*d); x.font=`600 ${9.5*d}px system-ui`; x.fillStyle="#cfd8e3"; x.fillText(g===0?"Sobre la estación: el DME marca la altura en NM":err/Math.max(g,.1)<.02?"Despreciable: lejos de la estación":"Notable: alto y cerca de la estación",16*d,39*d);
    return false; }
  function dG(S,x,W,H,d,nar){ g7bg(x,W,H,"#050a18","#152345"); const G2=gn();
    const k=Math.min(W/(nar?3.6:4.8),H/(nar?3.8:3.7)); S.cam(k,W*.5,H*.62,[0,1.05,0],30); const P=S.P, Re=1.6;
    const arc=[]; for(let a=-60;a<=60;a+=4) arc.push([Re*Math.sin(a*R),Re*Math.cos(a*R)-Re,0]); g7pg(x,P,arc.concat([[1.4,-1.2,0],[-1.4,-1.2,0]]),"#1f4a7a",1,"#7fd3ff",1,d);
    const rx=[0,0,0], rq=P(rx); g7dot(x,rq,5*d,"#ffd34d"); tag(x,rq[0],rq[1]+14*d,"Receptor",{dp:d,fs:10,al:"c",bg:"rgba(10,18,28,.85)"});
    const sats=[]; for(let i=0;i<ns;i++){ const a=bunch?(-12+i*5):(-70+i*140/Math.max(1,ns-1)), el=bunch?.95:.75+.25*Math.sin(i*1.3); sats.push([2.4*Math.sin(a*R)*el,2.2*Math.cos(a*R*.6)*el+.4,(i%2?.6:-.6)]); }
    const badI=bad?Math.min(2,ns-1):-1, excl=bad&&G2.fde;
    sats.forEach((s2,i)=>{ const q=P(s2), isB=i===badI, col=isB?(excl?"#666":"#ff4d4d"):"#e9f0f7"; g7ln(x,P,[s2,rx],isB?(excl?"rgba(120,120,120,.4)":"rgba(255,77,77,.8)"):"rgba(127,211,255,.55)",1.4,d,isB&&excl?[3,4]:null);
      x.fillStyle=col; x.fillRect(q[0]-5*d,q[1]-3*d,10*d,6*d); x.fillRect(q[0]-12*d,q[1]-1.5*d,24*d,3*d); if(isB) tag(x,q[0],q[1]-12*d,excl?"excluido":"averiado",{dp:d,fs:9,al:"c",bg:excl?"#444":"#b3261e"}); });
    if(sb){ const geo=[[-2.6,2.9,0],[2.6,2.9,0]]; geo.forEach(p=>{ const q=P(p); x.fillStyle="#ffd34d"; x.fillRect(q[0]-6*d,q[1]-4*d,12*d,8*d); g7ln(x,P,[p,rx],"rgba(255,211,77,.6)",1.4,d,[6,3]); }); const q=P([0,2.9,0]); tag(x,q[0],q[1],"EGNOS: correcciones + integridad (geoestacionarios)",{dp:d,fs:nar?9:10,al:"c",c:"#12202f",bg:"#ffd34d",w:800}); const gs=P([-1.1,-.15,0]); x.fillStyle="#ffd34d"; x.fillRect(gs[0]-4*d,gs[1]-8*d,8*d,8*d); tag(x,gs[0],gs[1]+10*d,"estación de referencia",{dp:d,fs:8.5,al:"c",bg:"rgba(10,18,28,.8)"}); }
    const bx=10*d, by=10*d; x.fillStyle="rgba(10,18,28,.88)"; x.fillRect(bx,by,(nar?215:260)*d,64*d); x.font=`800 ${11*d}px system-ui`;
    const row2=(t,ok,i)=>{ x.fillStyle=ok?"#6ee7a0":"#ff8a80"; x.fillText((ok?"✓ ":"✗ ")+t,bx+8*d,by+(16+i*15)*d); };
    row2("Posición 3D ("+G2.need+" satélites)",G2.fix,0); row2("RAIM: detecta un fallo ("+G2.fdN+")",G2.fd,1); row2("RAIM: detecta y excluye ("+G2.fdeN+")",G2.fde,2); x.fillStyle="#cfd8e3"; x.font=`600 ${9*d}px system-ui`; x.fillText(bunch?"Satélites juntos: DOP alto → peor precisión":"Satélites repartidos: buena geometría (DOP bajo)",bx+8*d,by+59*d);
    return false; }
  const sv=(k2,v)=>{ const i=u.q(`[data-k="${k2}"]`); i.value=v; u.q(`[data-o="${k2}"]`).textContent=k2==="qnh"?v+" hPa":k2==="g"?f1(v)+" NM":k2==="ns"?v:f0(v)+" ft"; };
  function say(){ if(qm) return;
    if(tab==="ssr"){ const fl=Math.round(alt/100); u.out.innerHTML=`Modo <b>${md}</b>: ${md==="A"?"solo identidad (código "+sq+")":md==="C"?"identidad + altitud de presión (1013,25 hPa) en pasos de 100 ft":"interrogación selectiva con dirección de 24 bits, identificación de vuelo y enlace de datos"}. Código <b>${sq}</b>: ${SQ[sq]}. El transpondedor envía altitud de presión <b>FL${String(fl).padStart(3,"0")}</b>; con QNH ${qnh} el sistema muestra ≈ ${f0(alt+(qnh-1013.25)*27)} ft por debajo del nivel de transición. IDENT activa el pulso SPI durante unos segundos.`; }
    else if(tab==="dme"){ const s2=slant(); u.out.innerHTML=`DME = √(${f1(g)}² + (${f0(h)} ÷ 6.076)²) = <b>${f1(s2)} NM</b> frente a ${f1(g)} NM en tierra. ${g===0?"Sobre la estación el DME marca la altura en millas: nunca 0.":"La diferencia es grande cerca y alto, y despreciable lejos de la estación."} La velocidad que calcula el DME solo es la GS si vuelas directo hacia o desde la estación.`; }
    else { const G2=gn(); u.out.innerHTML=`${ns} satélites${baro?" + ayuda barométrica":""}: ${G2.fix?"posición 3D":"<b>sin posición 3D</b>"}; RAIM ${G2.fde?"detecta <b>y excluye</b> un satélite averiado (FDE)":G2.fd?"detecta un fallo pero <b>no puede excluirlo</b>":"<b>no disponible</b>"}. ${bad?(G2.fde?"El satélite averiado se excluye y la navegación continúa.":"Con un satélite averiado y sin FDE, la posición no es fiable: aviso de integridad."):""} ${sb?"EGNOS mejora precisión e integridad (aproximaciones LPV).":""}`; } }
  const showTab=()=>{ press(u,"data-tab",tab); u.qa("[data-ps]").forEach(r=>r.hidden=tab!=="ssr"); u.qa("[data-pd]").forEach(r=>r.hidden=tab!=="dme"); u.qa("[data-pg]").forEach(r=>r.hidden=tab!=="gnss"); S.anim=tab==="ssr"; say(); S.kick(); };
  u.qa("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; showTab(); }));
  u.qa("[data-md]").forEach(b=>b.addEventListener("click",()=>{ md=b.dataset.md; press(u,"data-md",md); say(); S.kick(); }));
  u.qa("[data-sq]").forEach(b=>b.addEventListener("click",()=>{ sq=b.dataset.sq; press(u,"data-sq",sq); say(); S.kick(); }));
  [["alt",v=>alt=v],["qnh",v=>qnh=v],["h",v=>h=v],["g",v=>g=v],["ns",v=>ns=v]].forEach(([k2,f])=>u.q(`[data-k="${k2}"]`).addEventListener("input",e=>{ f(+e.target.value); sv(k2,+e.target.value); say(); S.kick(); }));
  const tg=(a,on)=>u.q(`[data-a="${a}"]`).setAttribute("aria-pressed",on?"true":"false");
  u.q('[data-a="id"]').addEventListener("click",()=>{ idt=5; S.kick(); });
  [["baro",()=>baro=!baro,()=>baro],["bad",()=>bad=!bad,()=>bad],["sb",()=>sb=!sb,()=>sb],["bunch",()=>bunch=!bunch,()=>bunch]].forEach(([a,f,gg])=>u.q(`[data-a="${a}"]`).addEventListener("click",()=>{ f(); tg(a,gg()); say(); S.kick(); }));
  const Q=quiz(u,QZ,q=>{ const s=q.s; if(s.tab&&s.tab!==tab){ tab=s.tab; showTab(); } if(s.md){ md=s.md; press(u,"data-md",md); } if(s.sq){ sq=s.sq; press(u,"data-sq",sq); } if(s.alt!=null){ alt=s.alt; sv("alt",alt); } if(s.qnh!=null){ qnh=s.qnh; sv("qnh",qnh); }
    if(s.h!=null){ h=s.h; sv("h",h); } if(s.g!=null){ g=s.g; sv("g",g); } if(s.ns!=null){ ns=s.ns; sv("ns",ns); } bad=!!s.bad; tg("bad",bad); sb=!!s.sb; tg("sb",sb); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["alt","qnh","h","g","ns"].forEach(k2=>sv(k2,+u.q(`[data-k="${k2}"]`).value)); showTab();
}};
})();
}

/* =====================================================================
   48 · 050 · ATMÓSFERA ATPL: TROPOPAUSA POR LATITUD Y ESTACIÓN, PRESIÓN/DENSIDAD ISA Y CALCULADORA DE ALTIMETRÍA
   ===================================================================== */
{
const g7bg=(x,W,H,a,b)=>{ x.setTransform(1,0,0,1,0,0); const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,a); g.addColorStop(1,b); x.fillStyle=g; x.fillRect(0,0,W,H); };
const g7ln=(x,P,pts,col,w,d,dash,a)=>{ x.globalAlpha=a==null?1:a; x.strokeStyle=col; x.lineWidth=w*d; x.setLineDash(dash?dash.map(v=>v*d):[]); x.beginPath(); pts.forEach((p,i)=>{ const q=P(p); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); }); x.stroke(); x.setLineDash([]); x.globalAlpha=1; };
const g7pg=(x,P,pts,col,a,sc,sw,d)=>{ const q=pts.map(P); x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); if(sc){ x.globalAlpha=1; x.strokeStyle=sc; x.lineWidth=(sw||1)*(d||1); x.stroke(); } x.globalAlpha=1; };
const g7dot=(x,q,r,col,a)=>{ if(!q) return; x.globalAlpha=a==null?1:a; x.fillStyle=col; x.beginPath(); x.arc(q[0],q[1],r,0,7); x.fill(); x.globalAlpha=1; };
const g7arr=(x,a,b,col,w,d)=>{ x.strokeStyle=col; x.fillStyle=col; x.lineWidth=w*d; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); const an=Math.atan2(b[1]-a[1],b[0]-a[0]), L=(5+2*w)*d; x.beginPath(); x.moveTo(b[0],b[1]); x.lineTo(b[0]-L*Math.cos(an-.42),b[1]-L*Math.sin(an-.42)); x.lineTo(b[0]-L*Math.cos(an+.42),b[1]-L*Math.sin(an+.42)); x.closePath(); x.fill(); };
const ID=x=>x;
V.atm3d=(()=>{
/* tablas de examen (apuntes SENASA): latitud → altura de la tropopausa (km) y temperaturas */
const LA=[0,30,50,70,90], HS=[16,16,12,9,8], HW=[16,16,9,8,8], TS=[-75,-70,-58,-50,-45], TW=[-75,-68,-55,-50,-45], SS=[28,24,18,8,-5], SW=[26,16,2,-15,-30];
const itp=(T,lat)=>{ for(let i=0;i<LA.length-1;i++) if(lat<=LA[i+1]){ const t=(lat-LA[i])/(LA[i+1]-LA[i]); return lerp(T[i],T[i+1],t); } return T[T.length-1]; };
const Y=km=>km<=20?km*.12:2.4+(km-20)*.025;
/* ISA */
const isaT=ft=>ft<36089?15-1.98*ft/1000:-56.5;
const pr=ft=>{ if(ft<36089){ const t=1-6.8756e-6*ft; return Math.pow(t,5.2559); } return .22336*Math.exp(-(ft-36089)/20806); };
const rh=ft=>{ if(ft<36089){ const t=1-6.8756e-6*ft; return Math.pow(t,4.2559); } return .29707*Math.exp(-(ft-36089)/20806); };
const ftHpa=ft=>{ const T=isaT(ft)+273.15, p=pr(ft)*101325; return 100*287.05*T/(9.80665*p)*3.2808; };
const QZ=[
 {q:"La tropopausa sobre el <b>ecuador</b> está a unos…",o:["16 km y −75 °C","8 km y −45 °C","11 km y −56,5 °C"],a:0,e:"El aire ecuatorial es el más cálido: la troposfera es más gruesa y la tropopausa más alta (≈ 16 km / 52.500 ft) y más fría (≈ −75 °C).",s:{tab:"trop",lat:0},atpl:1},
 {q:"Altura típica de la tropopausa en <b>latitudes medias en junio</b> (hemisferio norte):",o:["≈ 39.000 ft (12 km)","≈ 29.000 ft (9 km)","≈ 52.000 ft (16 km)"],a:0,e:"Junio es verano en el norte: a 50° la tropopausa sube a ≈ 12 km / 39.000 ft; en invierno baja a ≈ 9 km / 29.000 ft.",s:{tab:"trop",lat:50,se:"s"},atpl:1},
 {q:"¿Dónde cambia más la altura de la tropopausa con la estación?",o:["En latitudes medias","En el ecuador","En los polos"],a:0,e:"En polos y trópicos casi no cambia; en latitudes medias sube en verano y baja en invierno.",s:{tab:"trop",lat:50,se:"w"},atpl:1},
 {q:"En la <b>estratosfera</b> la temperatura…",o:["Aumenta con la altura, por el ozono","Disminuye 2 °C cada 1000 ft","Es siempre −56,5 °C"],a:0,e:"El ozono absorbe radiación ultravioleta y calienta la estratosfera: la temperatura sube con la altura (aunque la ISA la simplifica como isoterma hasta 20 km).",s:{tab:"trop",lat:30}},
 {q:"La presión es <b>la mitad</b> que al nivel del mar a unos…",o:["18.000 ft","22.000 ft","10.000 ft"],a:0,e:"500 hPa ≈ 18.000 ft (FL180). La densidad tarda más: mitad a ≈ 22.000 ft.",s:{tab:"pd",alt:18000},atpl:1},
 {q:"La <b>densidad</b> es la mitad que al nivel del mar a unos…",o:["22.000 ft","18.000 ft","36.000 ft"],a:0,e:"Densidad mitad ≈ 22.000 ft. Cae más despacio que la presión porque arriba el aire está más frío, y el frío aumenta la densidad.",s:{tab:"pd",alt:22000},atpl:1},
 {q:"Cerca del nivel del mar, 1 hPa equivale a unos…",o:["27 ft","36 ft","48 ft"],a:0,e:"27 ft/hPa en superficie (30 ft como regla rápida), 36 ft a 10.000 ft (700 hPa) y 48 ft a 18.000 ft (500 hPa).",s:{tab:"pd",alt:0}},
 {q:"La superficie de <b>700 hPa</b> está en la ISA a unos…",o:["10.000 ft","18.000 ft","5.000 ft"],a:0,e:"700 hPa ≈ 10.000 ft · 500 ≈ 18.000 · 300 ≈ 30.000 · 200 ≈ 38.000 · 100 ≈ 53.000 ft.",s:{tab:"pd",alt:10000},atpl:1},
 {q:"FL100, QNH 1003, aeródromo de referencia a 5.000 ft, ISA −20. ¿Margen sobre un pico de 8.327 ft?",o:["≈ 1.025 ft","≈ 1.673 ft","≈ 1.403 ft"],a:0,e:"10.000 − 270 = 9.730 ft; altura sobre la fuente del QNH 4.730 ft; −8 % = −378 ft → 9.352 ft; margen 1.025 ft.",s:{tab:"calc",pr:"clase"}},
 {q:"Altitud mínima 15.000 ft, aire ISA +15, altímetro en QNH 1023. ¿Qué debes leer?",o:["14.100 ft","15.900 ft","14.370 ft"],a:0,e:"El QNH ya está puesto: no hay error barométrico. Con calor el altímetro marca de menos: 6 % de 15.000 = 900 ft → 14.100 ft.",s:{tab:"calc",pr:"trampa"}},
 {q:"Vuelas con aire <b>más frío que ISA</b>. Tu altitud verdadera es…",o:["Menor que la indicada","Mayor que la indicada","Igual"],a:0,e:"«De calor a frío, cuidado abajo»: el aire frío es más denso y las superficies de presión están más bajas, así que vas más bajo de lo que marca.",s:{tab:"calc",pr:"clase"}},
 {q:"Altitud de presión 5.000 ft con ISA +10 °C. La altitud de densidad es unos…",o:["6.200 ft","3.800 ft","5.000 ft"],a:0,e:"Regla: 120 ft por cada °C de desviación ISA → 5.000 + 1.200 = 6.200 ft. Más calor, peores prestaciones.",s:{tab:"calc",pr:"da"}}];
return {t:"3D · Atmósfera ATPL: tropopausa, presión y densidad ISA, y calculadora de altimetría",
cap:"Esquema didáctico. Tropopausa y temperaturas: valores típicos de los apuntes de examen, no un sondeo real; escala vertical comprimida por encima de 20 km. Curvas de presión y densidad con la fórmula ISA. Corrección de temperatura: 4 % por cada 10 °C aplicado a la altura sobre la estación del reglaje; altitud de densidad: 120 ft/°C.",
init(el){
  const t0=["trop","pd","calc"].includes(el.dataset.tab)?el.dataset.tab:"trop";
  const ctl=row("Lámina",bt("data-tab","trop","Capas y tropopausa",t0==="trop")+bt("data-tab","pd","Presión y densidad ISA",t0==="pd")+bt("data-tab","calc","Calculadora de altímetro",t0==="calc")+bt("data-m","quiz","Ponme a prueba"))
   +row("Perfil",sl("lat","Latitud (°)",0,90,50,5)+bt("data-se","s","Verano",1)+bt("data-se","w","Invierno"),'data-pt')
   +row("Altitud",sl("alt","Altitud ISA (ft)",0,60000,18000,500),'data-pp hidden')
   +row("Pregunta",bt("data-cm","pos","¿Dónde estoy de verdad?",1)+bt("data-cm","read","¿Qué debo leer?")+bt("data-st","std","Altímetro en 1013",1)+bt("data-st","qnh","Altímetro en QNH"),'data-pc hidden')
   +row("Datos",sl("ia","Altitud indicada (ft)",0,30000,10000,10)+sl("qnh","QNH (hPa)",960,1050,1003,1)+sl("dv","Desviación ISA (°C)",-40,40,-20,1)+sl("el","Elevación de la estación del QNH (ft)",0,8000,5000,10)+sl("ob","Obstáculo (ft)",0,20000,8327,1),'data-pc hidden')
   +row("Ejercicios",bt("data-pr","clase","Ejercicio de clase (FL100 sobre un pico)")+bt("data-pr","trampa","Pregunta trampa (15.000 ft, ISA +15)")+bt("data-pr","da","Altitud de densidad"),'data-pc hidden')
   +`<div class="v3r v3q" data-qz hidden></div>`;
  const u=shell(el,this.t,"Corte de la atmósfera del ecuador al polo con la tropopausa, curvas de presión y densidad ISA y calculadora de altitud verdadera",ctl,this.cap);
  let tab=t0, lat=50, se="s", alt=18000, cm="pos", st="std", ia=10000, qnh=1003, dv=-20, elv=5000, ob=8327, qm=false;
  const S=orbit(u.c,{yaw:-28,pit:14,ar:w=>w<620?1.15:.56,hmin:340,hmax:520,pmin:-5,pmax:60,draw,hd:"atmo",ex:{trop:()=>trop(),calc:()=>calc(),isaT,pr,rh,ftHpa},st:()=>({tab,lat,se,alt,cm,st,ia,qnh,dv,elv,ob})});
  const trop=()=>({h:itp(se==="s"?HS:HW,lat),t:itp(se==="s"?TS:TW,lat),s:itp(se==="s"?SS:SW,lat)});
  const calc=()=>{ const pct=dv/250; if(cm==="read"){ const rd=ia-pct*(ia-elv); return {read:rd,ta:ia,alt:ia,hgt:ia-elv,tc:ia-rd,clr:ia-ob,pa:ia+(1013-qnh)*27}; }
    const alt2=st==="std"?ia-(1013-qnh)*27:ia, hgt=alt2-elv, tc=pct*hgt, ta=alt2+tc, pa=st==="std"?ia:ia+(1013-qnh)*27; return {alt:alt2,hgt,tc,ta,clr:ta-ob,pa,be:alt2-ia}; };
  function draw(S){ const x=S.x, W=S.W, H=S.H, d=S.dp, nar=W/d<620; if(tab==="trop") dT(S,x,W,H,d,nar); else if(tab==="pd") dP(x,W,H,d,nar); else dC(x,W,H,d,nar); return false; }
  function dT(S,x,W,H,d,nar){ g7bg(x,W,H,"#0b1630","#3d6a99"); const k=Math.min((nar?W:W*.6)/4.4,(nar?H*.5:H*.9)/4.9);
    S.cam(k,nar?W*.5:W*.31,nar?H*.28:H*.5,[1.5,2.2,0],30); const P=S.P, z0=-.7, z1=.7, L=[]; for(let a=0;a<=90;a+=5) L.push(a);
    const TP=se==="s"?HS:HW, hy=a=>Y(itp(TP,a));
    /* pared del fondo: capas */
    const band=(k0,k1,c,al)=>g7pg(x,P,[[0,Y(k0),z0],[3,Y(k0),z0],[3,Y(k1),z0],[0,Y(k1),z0]],c,al,null,0,d);
    band(20,50,"#4a6fb3",.55); band(50,80,"#2b3f7a",.6); band(80,100,"#7a3b8f",.5);
    g7pg(x,P,L.map(a=>[a/30,hy(a),z0]).concat([[3,Y(50),z0],[0,Y(50),z0]]),"#4a6fb3",.55,null,0,d);
    g7pg(x,P,[[0,0,z0]].concat(L.map(a=>[a/30,hy(a),z0])).concat([[3,0,z0]]),"#5fa3d6",.5,null,0,d);
    [[50,"Estratopausa ≈ 50 km"],[80,"Mesopausa ≈ 80 km"]].forEach(([km,t])=>{ g7ln(x,P,[[0,Y(km),z0],[3,Y(km),z0]],"rgba(255,255,255,.45)",1,d,[4,4]); const q=P([3,Y(km),z0]); tag(x,q[0]+4*d,q[1],t,{dp:d,fs:nar?8.5:9.5,al:"l",bg:"rgba(10,18,28,.6)"}); });
    [[35,"ESTRATOSFERA · T sube (ozono)"],[65,"MESOSFERA · T baja (−90 °C)"],[90,"TERMOSFERA · T sube"]].forEach(([km,t])=>{ const q=P([1.5,Y(km),z0]); tag(x,q[0],q[1],t,{dp:d,fs:nar?8.5:10,al:"c",bg:"rgba(10,18,28,.55)",w:800}); });
    /* suelo */
    g7pg(x,P,[[0,0,z0],[3,0,z0],[3,0,z1],[0,0,z1]],"#3d6b3a",1,"#2c4f2a",1,d);
    for(let a=0;a<90;a+=5){ const c=a>=65?"#e8f1f7":a>=35?"#4f7f45":"#6d8f3c"; g7pg(x,P,[[a/30,0,z0],[(a+5)/30,0,z0],[(a+5)/30,0,z1],[a/30,0,z1]],c,.85,null,0,d); }
    /* superficie de la tropopausa */
    for(let i=0;i<L.length-1;i++){ const a=L[i], b=L[i+1]; g7pg(x,P,[[a/30,hy(a),z0],[b/30,hy(b),z0],[b/30,hy(b),z1],[a/30,hy(a),z1]],"#ffd34d",.28,null,0,d); }
    g7ln(x,P,L.map(a=>[a/30,hy(a),z1]),"#ffd34d",2.4,d); g7ln(x,P,L.map(a=>[a/30,hy(a),z0]),"rgba(255,211,77,.6)",1.4,d);
    /* la otra estación, a trazos */
    const OT=se==="s"?HW:HS; g7ln(x,P,L.map(a=>[a/30,Y(itp(OT,a)),z1]),"rgba(255,255,255,.7)",1.2,d,[5,4]);
    /* cara frontal de la troposfera */
    g7pg(x,P,[[0,0,z1]].concat(L.map(a=>[a/30,hy(a),z1])).concat([[3,0,z1]]),"#8cc8f0",.22,null,0,d);
    const q0=P([0,0,z1]), q9=P([3,0,z1]); tag(x,q0[0],q0[1]+13*d,"Ecuador 0°",{dp:d,fs:nar?9:10,al:"c",w:800}); tag(x,q9[0],q9[1]+13*d,"Polo 90°",{dp:d,fs:nar?9:10,al:"c",w:800});
    const qt=P([.3,Y(5),z1]); tag(x,qt[0],qt[1],"TROPOSFERA · T baja",{dp:d,fs:nar?8.5:10,al:"l",bg:"rgba(10,18,28,.55)",w:800});
    /* corte en la latitud elegida */
    const tp=trop(), lx=lat/30; g7pg(x,P,[[lx,0,z0],[lx,0,z1],[lx,Y(tp.h),z1],[lx,Y(tp.h),z0]],"#ffffff",.12,"rgba(255,255,255,.8)",1,d);
    const qp=P([lx,Y(tp.h),z1]); g7dot(x,qp,5*d,"#ffd34d"); tag(x,qp[0]+(lat>60?-8:8)*d,qp[1]-14*d,`Tropopausa ${f0(tp.h)} km · ${f0(Math.round(tp.h*3281/1000)*1000)} ft · ${f0(tp.t)} °C`,{dp:d,fs:nar?9.5:11,al:lat>60?"r":"l",c:"#12202f",bg:"#ffd34d",w:800});
    /* perfil vertical de temperatura (2D) */
    const bx=nar?10*d:W*.64, bw=nar?W-20*d:W*.34, by=nar?H*.6:12*d, bh=nar?H*.39:H-24*d; x.fillStyle="rgba(8,14,26,.88)"; x.fillRect(bx,by,bw,bh);
    const px=t=>bx+30*d+(t+100)/140*(bw-40*d), py=km=>by+bh-16*d-Y(km)/Y(100)*(bh-30*d);
    x.strokeStyle="rgba(255,255,255,.14)"; x.lineWidth=1*d; x.font=`600 ${8.5*d}px system-ui`; x.fillStyle="#9fb0c4";
    [-80,-40,0,40].forEach(t=>{ x.beginPath(); x.moveTo(px(t),by+10*d); x.lineTo(px(t),by+bh-16*d); x.stroke(); x.fillText(t+"°",px(t)-8*d,by+bh-4*d); });
    [0,10,20,50,80,100].forEach(km=>{ x.beginPath(); x.moveTo(bx+30*d,py(km)); x.lineTo(bx+bw-8*d,py(km)); x.stroke(); x.fillText(km+" km",bx+3*d,py(km)+3*d); });
    const pf=[[tp.s,0],[tp.t,tp.h],[tp.t,Math.max(20,tp.h+2)],[-2,50],[-90,82],[-30,100]];
    x.strokeStyle="#ff9f43"; x.lineWidth=2.4*d; x.beginPath(); pf.forEach(([t,km],i)=>{ i?x.lineTo(px(t),py(km)):x.moveTo(px(t),py(km)); }); x.stroke();
    const ISAp=[[15,0],[-56.5,11],[-56.5,20],[-44.5,32],[-2.5,47],[-2.5,51],[-58.5,71],[-86,85]]; x.strokeStyle="rgba(127,211,255,.8)"; x.lineWidth=1.2*d; x.setLineDash([4*d,3*d]); x.beginPath(); ISAp.forEach(([t,km],i)=>{ i?x.lineTo(px(t),py(km)):x.moveTo(px(t),py(km)); }); x.stroke(); x.setLineDash([]);
    g7dot(x,[px(tp.t),py(tp.h)],4*d,"#ffd34d"); x.font=`800 ${9.5*d}px system-ui`; x.fillStyle="#fff"; x.fillText(`Perfil a ${lat}° (${se==="s"?"verano":"invierno"})`,bx+34*d,by+14*d); x.font=`600 ${8.5*d}px system-ui`; x.fillStyle="#7fd3ff"; x.fillText("— — ISA",bx+bw-58*d,by+14*d);
  }
  function dP(x,W,H,d,nar){ g7bg(x,W,H,"#0c1a2e","#18324f"); const l=(nar?44:60)*d, r=W-(nar?14:200)*d, t=18*d, b=H-(nar?96:34)*d, MX=60000;
    const X=v=>l+v*(r-l), Yf=ft=>b-ft/MX*(b-t);
    x.strokeStyle="rgba(255,255,255,.12)"; x.lineWidth=1*d; x.font=`600 ${9*d}px system-ui`; x.fillStyle="#9fb0c4";
    for(let f=0;f<=MX;f+=10000){ x.beginPath(); x.moveTo(l,Yf(f)); x.lineTo(r,Yf(f)); x.stroke(); x.fillText((f/1000)+"k ft",l-(nar?40:46)*d,Yf(f)+3*d); }
    for(let v=0;v<=1.001;v+=.25){ x.beginPath(); x.moveTo(X(v),t); x.lineTo(X(v),b); x.stroke(); x.fillText(Math.round(v*100)+" %",X(v)-10*d,b+13*d); }
    /* tropopausa ISA */
    x.fillStyle="rgba(255,211,77,.10)"; x.fillRect(l,Yf(36089)-1*d,r-l,2*d); tag(x,r-4*d,Yf(36089)-9*d,"Tropopausa ISA 36.090 ft · −56,5 °C",{dp:d,fs:nar?8.5:9.5,al:"r",bg:"rgba(10,18,28,.7)",c:"#ffd34d"});
    const curve=(f,c)=>{ x.strokeStyle=c; x.lineWidth=2.6*d; x.beginPath(); for(let ft=0;ft<=MX;ft+=500){ const q=[X(f(ft)),Yf(ft)]; ft?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); } x.stroke(); };
    curve(pr,"#5fb6ff"); curve(rh,"#ff9f43");
    x.setLineDash([4*d,4*d]); x.strokeStyle="rgba(255,255,255,.5)"; x.lineWidth=1*d; x.beginPath(); x.moveTo(X(.5),t); x.lineTo(X(.5),b); x.stroke(); x.setLineDash([]);
    g7dot(x,[X(pr(18000)),Yf(18000)],4.5*d,"#5fb6ff"); tag(x,X(.5)+6*d,Yf(18000),"Presión ½ ≈ 18.000 ft",{dp:d,fs:nar?9:10,al:"l",c:"#0c1a2e",bg:"#5fb6ff",w:800});
    g7dot(x,[X(rh(22000)),Yf(22000)],4.5*d,"#ff9f43"); tag(x,X(.5)+6*d,Yf(22000)-2*d-(nar?11:13)*d,"Densidad ½ ≈ 22.000 ft",{dp:d,fs:nar?9:10,al:"l",c:"#0c1a2e",bg:"#ff9f43",w:800});
    [[700,10000],[500,18000],[300,30000],[200,38700],[100,53000]].forEach(([hp,ft])=>{ x.fillStyle="#cfe6ff"; x.font=`700 ${8.5*d}px system-ui`; x.fillText(hp+" hPa",X(pr(ft))-(nar?40:46)*d,Yf(ft)+3*d); });
    /* altitud elegida */
    const T=isaT(alt), p=pr(alt), rr=rh(alt); x.strokeStyle="#fff"; x.lineWidth=1.4*d; x.beginPath(); x.moveTo(l,Yf(alt)); x.lineTo(r,Yf(alt)); x.stroke(); g7dot(x,[X(p),Yf(alt)],5*d,"#5fb6ff"); g7dot(x,[X(rr),Yf(alt)],5*d,"#ff9f43");
    const lines=[[`${f0(alt)} ft`,"#fff"],[`Presión ${f0(p*1013.25)} hPa (${f0(p*100)} %)`,"#5fb6ff"],[`Densidad ${f0(rr*1225)} g/m³ (${f0(rr*100)} %)`,"#ff9f43"],[`Temperatura ISA ${f1(T)} °C`,"#e9f0f7"],[`1 hPa ≈ ${f0(ftHpa(alt))} ft`,"#ffd34d"]];
    const lx=nar?l:r+12*d, ly=nar?b+26*d:t+10*d; x.fillStyle="rgba(8,14,26,.9)"; x.fillRect(lx-6*d,ly-12*d,(nar?W-l-10*d:182*d),(nar?70:lines.length*17+8)*d);
    lines.forEach(([s,c],i)=>{ x.fillStyle=c; x.font=`${i?700:800} ${(i?10:11.5)*d}px system-ui`; if(nar){ x.font=`${i?700:800} ${(i?9.5:10.5)*d}px system-ui`; x.fillText(s,lx,ly+i*13*d); } else x.fillText(s,lx,ly+i*17*d); });
    if(!nar){ x.font=`700 ${9*d}px system-ui`; x.fillStyle="#5fb6ff"; x.fillText("━ presión p/p₀",lx,ly+lines.length*17*d+18*d); x.fillStyle="#ff9f43"; x.fillText("━ densidad ρ/ρ₀",lx,ly+lines.length*17*d+32*d); }
  }
  function dC(x,W,H,d,nar){ g7bg(x,W,H,"#4f86bd","#cfe0ef"); const c=calc(); const top=Math.max(ia,c.ta,c.alt,ob,elv,c.read||0)*1.18+800;
    const l=(nar?40:58)*d, r=W-12*d, t=14*d, b=H-(nar?118:30)*d, Yf=ft=>b-ft/top*(b-t);
    x.strokeStyle="rgba(255,255,255,.35)"; x.lineWidth=1*d; x.font=`600 ${9*d}px system-ui`; x.fillStyle="#12202f"; const stp=top>20000?5000:top>8000?2000:1000;
    for(let f=0;f<=top;f+=stp){ x.beginPath(); x.moveTo(l,Yf(f)); x.lineTo(r,Yf(f)); x.stroke(); x.fillText(f0(f),4*d,Yf(f)+3*d); }
    /* terreno: aeródromo (fuente del QNH) y obstáculo */
    const ax=l+(r-l)*.14, mx=l+(r-l)*.8, pw=(r-l)*.16; x.fillStyle="#5d7a4a"; x.beginPath(); x.moveTo(l,b); x.lineTo(l,Yf(Math.max(0,elv-200))); x.lineTo(ax-40*d,Yf(elv)); x.lineTo(ax+40*d,Yf(elv)); x.lineTo(ax+90*d,Yf(elv*.6)); x.lineTo(mx-pw,Yf(Math.min(elv,ob)*.5)); x.lineTo(mx,Yf(ob)); x.lineTo(mx+pw,Yf(ob*.45)); x.lineTo(r,Yf(ob*.3)); x.lineTo(r,b); x.closePath(); x.fill();
    x.fillStyle="#2f3a44"; x.fillRect(ax-34*d,Yf(elv)-3*d,68*d,3*d); if(elv>0) tag(x,ax,Yf(elv)+12*d,`Estación QNH ${f0(elv)} ft`,{dp:d,fs:nar?8.5:9.5,al:"c"}); if(ob>0) tag(x,nar?mx:mx-8*d,Yf(ob)+(nar?40:4)*d,`Obstáculo ${f0(ob)} ft`,{dp:d,fs:nar?8.5:9.5,al:nar?"c":"r",bg:"#5a2a1a"});
    const px=l+(r-l)*(nar?.3:.55); const plane=(y,col,a)=>{ x.save(); x.globalAlpha=a; x.translate(px,y); x.fillStyle=col; x.beginPath(); x.moveTo(16*d,0); x.lineTo(-10*d,-8*d); x.lineTo(-5*d,0); x.lineTo(-10*d,8*d); x.closePath(); x.fill(); x.restore(); };
    const yI=Yf(cm==="read"?c.read:ia), yT=Yf(c.ta);
    x.setLineDash([5*d,4*d]); x.strokeStyle="rgba(18,32,47,.6)"; x.beginPath(); x.moveTo(l,yI); x.lineTo(r,yI); x.stroke(); x.setLineDash([]);
    plane(yI,"#ffffff",.45); plane(yT,"#ffd34d",1);
    const cl2=Math.abs(yI-yT)<16*d, sg=yI<=yT?-1:1; tag(x,px+20*d,yI+(cl2?sg*10*d:0),`${cm==="read"?"Debes leer":"Altímetro"} ${f0(cm==="read"?c.read:ia)} ft${cm==="pos"&&st==="std"?" (1013)":" (QNH)"}`,{dp:d,fs:nar?9:10,al:"l",bg:"rgba(10,18,28,.8)"});
    tag(x,px+20*d,yT-(cl2?sg*12*d:0),`Verdadera ${f0(c.ta)} ft`,{dp:d,fs:nar?10:11,al:"l",c:"#12202f",bg:"#ffd34d",w:800});
    if(ob>0){ const mt=Yf(ob); g7arr(x,[mx,mt-2*d],[mx,yT+4*d],c.clr<1000?"#ff4d4d":"#1e7d3a",2,d); tag(x,nar?mx:mx+8*d,nar?mt+22*d:(mt+yT)/2,`Margen ${f0(c.clr)} ft`,{dp:d,fs:nar?9.5:11,al:nar?"c":"l",c:"#fff",bg:c.clr<1000?"#b3261e":"#1e7d3a",w:800}); }
    const L2=cm==="read"?[`Altitud verdadera deseada: ${f0(c.ta)} ft`,`Altura sobre la estación: ${f0(c.hgt)} ft`,`Corrección ${dv>0?"+":""}${f1(dv/10*4)} % de ${f0(c.hgt)} = ${f0(c.tc)} ft`,`Lectura = ${f0(c.ta)} − ${f0(c.tc)} = ${f0(c.read)} ft`]
     :[`Error barométrico: ${st==="std"?`(${qnh} − 1013) × 27 = ${c.be>0?"+":""}${f0(c.be)} ft`:"ninguno (ya en QNH)"}`,`Altitud: ${f0(c.alt)} ft · altura sobre la estación ${f0(c.hgt)} ft`,`Temperatura: ${dv>0?"+":""}${f1(dv/10*4)} % × ${f0(c.hgt)} = ${c.tc>0?"+":""}${f0(c.tc)} ft`,`Verdadera ${f0(c.ta)} ft`,`Alt. presión ${f0(c.pa)} ft · Alt. densidad ≈ ${f0(c.pa+120*dv)} ft`];
    const bx=nar?8*d:l+8*d, by=nar?b+10*d:t+4*d, bw=nar?W-16*d:Math.min(W*.5,370*d); x.fillStyle="rgba(10,18,28,.88)"; x.fillRect(bx,by,bw,(L2.length*15+10)*d);
    L2.forEach((s,i)=>{ const hi=cm==="read"?i===L2.length-1:i>=L2.length-2; x.font=`${hi?800:600} ${(nar?9.5:10.5)*d}px system-ui`; x.fillStyle=hi?"#ffd34d":"#e9f0f7"; x.fillText(s,bx+8*d,by+(15+i*15)*d); });
  }
  const FMT={lat:v=>v+"°",alt:v=>f0(v)+" ft",ia:v=>f0(v)+" ft",qnh:v=>v+" hPa",dv:v=>(v>0?"+":"")+v+" °C",el:v=>f0(v)+" ft",ob:v=>f0(v)+" ft"};
  const sv=(k2,v)=>{ const i=u.q(`[data-k="${k2}"]`); i.value=v; u.q(`[data-o="${k2}"]`).textContent=FMT[k2](v); };
  const lab=()=>{ const o=u.q('[data-o="ia"]').parentNode.firstChild; o.textContent=cm==="read"?"Altitud verdadera deseada (ft)":"Altitud indicada (ft)"; };
  function say(){ if(qm) return;
    if(tab==="trop"){ const tp=trop(); u.out.innerHTML=`A <b>${lat}°</b> en <b>${se==="s"?"verano":"invierno"}</b> la tropopausa está a ≈ <b>${f1(tp.h)} km (${f0(Math.round(tp.h*3281/1000)*1000)} ft)</b> y <b>${f0(tp.t)} °C</b>. Más alta donde la troposfera es más cálida (ecuador 16 km / −75 °C) y más baja en los polos (8 km / −45 °C). En latitudes medias cambia con la estación (línea a trazos = la otra estación). Arrastra para girar el corte.`; }
    else if(tab==="pd"){ u.out.innerHTML=`A <b>${f0(alt)} ft</b> (ISA): presión <b>${f0(pr(alt)*1013.25)} hPa</b> (${f0(pr(alt)*100)} %), densidad <b>${f0(rh(alt)*100)} %</b>, ${f1(isaT(alt))} °C. Cada hPa vale ≈ ${f0(ftHpa(alt))} ft: la presión cae de forma exponencial, por eso un hPa «vale» más pies cuanto más alto. Presión mitad ≈ 18.000 ft; densidad mitad ≈ 22.000 ft.`; }
    else { const c=calc(); u.out.innerHTML=cm==="read"?`Para estar <b>de verdad</b> a ${f0(c.ta)} ft con ISA ${dv>0?"+":""}${dv} debes leer <b>${f0(c.read)} ft</b> en el altímetro (con el QNH puesto el dato del QNH no corrige nada). ${dv>0?"Con calor el altímetro marca de menos.":dv<0?"Con frío el altímetro marca de más: lee más alto.":""}`
      :`Altitud verdadera = indicada ± error barométrico ± error de temperatura = <b>${f0(c.ta)} ft</b>. ${ob>0?`Margen sobre el obstáculo: <b>${f0(c.clr)} ft</b>${c.clr<1000?" (por debajo de 1.000 ft: ¡peligro!)":""}.`:""} ${dv<0?"Más frío que ISA: estás más bajo de lo que marca.":dv>0?"Más cálido que ISA: estás más alto de lo que marca.":""}`; } }
  const showTab=()=>{ press(u,"data-tab",tab); u.qa("[data-pt]").forEach(r=>r.hidden=tab!=="trop"); u.qa("[data-pp]").forEach(r=>r.hidden=tab!=="pd"); u.qa("[data-pc]").forEach(r=>r.hidden=tab!=="calc"); say(); S.kick(); };
  const setCm=v=>{ cm=v; press(u,"data-cm",cm); if(cm==="read"){ st="qnh"; press(u,"data-st",st); } lab(); };
  const PR={clase:{cm:"pos",st:"std",ia:10000,qnh:1003,dv:-20,el:5000,ob:8327},trampa:{cm:"read",st:"qnh",ia:15000,qnh:1023,dv:15,el:0,ob:0},da:{cm:"pos",st:"qnh",ia:5000,qnh:1013,dv:10,el:0,ob:0}};
  const preset=k=>{ const p=PR[k]; setCm(p.cm); st=p.st; press(u,"data-st",st); ia=p.ia; qnh=p.qnh; dv=p.dv; elv=p.el; ob=p.ob; [["ia",ia],["qnh",qnh],["dv",dv],["el",elv],["ob",ob]].forEach(([k2,v])=>sv(k2,v)); press(u,"data-pr",k); };
  u.qa("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; showTab(); }));
  u.qa("[data-se]").forEach(b=>b.addEventListener("click",()=>{ se=b.dataset.se; press(u,"data-se",se); say(); S.kick(); }));
  u.qa("[data-cm]").forEach(b=>b.addEventListener("click",()=>{ setCm(b.dataset.cm); press(u,"data-pr","-"); say(); S.kick(); }));
  u.qa("[data-st]").forEach(b=>b.addEventListener("click",()=>{ if(cm==="read") return; st=b.dataset.st; press(u,"data-st",st); press(u,"data-pr","-"); say(); S.kick(); }));
  u.qa("[data-pr]").forEach(b=>b.addEventListener("click",()=>{ preset(b.dataset.pr); say(); S.kick(); }));
  [["lat",v=>lat=v],["alt",v=>alt=v],["ia",v=>ia=v],["qnh",v=>qnh=v],["dv",v=>dv=v],["el",v=>elv=v],["ob",v=>ob=v]].forEach(([k2,f])=>u.q(`[data-k="${k2}"]`).addEventListener("input",e=>{ f(+e.target.value); sv(k2,+e.target.value); if(k2!=="lat"&&k2!=="alt") press(u,"data-pr","-"); say(); S.kick(); }));
  const P13=document.documentElement.classList.contains("p13"); const Q=quiz(u,P13?QZ:QZ.filter(q=>!q.atpl),q=>{ const s=q.s; if(s.tab&&s.tab!==tab){ tab=s.tab; showTab(); } if(s.lat!=null){ lat=s.lat; sv("lat",lat); } if(s.se){ se=s.se; press(u,"data-se",se); } if(s.alt!=null){ alt=s.alt; sv("alt",alt); } if(s.pr) preset(s.pr); S.kick(); });
  u.q('[data-m="quiz"]').addEventListener("click",e=>{ qm=!qm; e.currentTarget.setAttribute("aria-pressed",qm); if(qm) Q.start(); else { Q.stop(); say(); } });
  ["lat","alt","ia","qnh","dv","el","ob"].forEach(k2=>sv(k2,+u.q(`[data-k="${k2}"]`).value));
  if(t0==="calc") preset("clase"); showTab();
}};
})();
}

F.init();
})();
