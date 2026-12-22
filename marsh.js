/* Señales de marshalling animadas (SERA Apéndice 1, sección 4) para los apuntes de 010 en ATPL.
   Sustituye las figuras fijas de la lámina #marshalling por animaciones 2D en canvas (señalero y, en las señales del piloto, el piloto en cabina).
   El test «Solo marshallers» no se toca: sigue usando las figuras oficiales fijas. Pausa automática fuera de pantalla y en pestañas ocultas. */
(function(){
"use strict";
const R=Math.PI/180, SX=22, SY=80, UA=33, FA=31, WLEN=30;
const sm=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
/* brazo por ángulos (0 = abajo, 90 = horizontal hacia fuera, 180 = arriba, >180 cruza por encima hacia el otro lado; negativos, hacia dentro por abajo).
   c = ángulo de la varita o de los dedos; h = mano: w varita · n mano · o palma abierta · f puño · p mano plana · k1/k2 dedos levantados; wl/ul/fl = escorzo (0–1) */
const A=(a,b,c,h,wl,ul,fl)=>({a,b,c:c==null?b:c,h:h||"w",wl:wl==null?1:wl,ul:ul==null?1:ul,fl:fl==null?1:fl});
/* brazo por posición de la mano (cinemática inversa, codo hacia fuera) */
const K=(x,y,c,h,wl)=>({x,y,c,h:h||"w",wl:wl==null?1:wl});
const P=(r,l)=>({R:r,L:l});
const DOWN=A(12,6,6), KNEE=A(12,6,6,"n"), UP=A(170,178,180), OUT=A(90,90,90);
const beck=(s)=>[[0,A(35,160,172)],[.5,A(72,182,198)]];   // «venga adelante»: varitas entre el pecho y la cabeza
const mir=p=>P(p.L,p.R);
const S={
 m01:{T:3,k:[[0,P(UP,A(18,8,-22))],[1.5,P(A(170,178,176),A(18,8,-26))]]},
 m02:{T:3,k:[[0,P(UP,UP)],[1.5,P(A(172,178,182),A(172,178,182))]]},
 m03:{T:3.4,k:[[0,P(UP,UP)],[.5,P(UP,UP)],[1.4,P(OUT,OUT)],[2.6,P(OUT,OUT)]]},
 m04:{T:1.1,k:[[0,P(A(35,160,172),A(35,160,172))],[.55,P(A(72,182,198),A(72,182,198))]]},
 m05:{T:1.1,k:[[0,P(OUT,A(35,160,172))],[.55,P(OUT,A(72,182,198))]]},
 m06:{T:1.1,k:[[0,P(A(35,160,172),OUT)],[.55,P(A(72,182,198),OUT)]]},
 m07:{T:4.6,k:[[0,P(OUT,OUT)],[.4,P(OUT,OUT)],[2.8,P(A(168,205,228),A(168,205,228))],[3.8,P(A(168,205,228),A(168,205,228))]]},
 m08:{T:3.4,k:[[0,P(A(25,15,15),A(25,15,15))],[.8,P(A(25,15,15),A(25,15,15))],[1.02,P(A(168,205,228),A(168,205,228))],[2.5,P(A(168,205,228),A(168,205,228))]]},
 m09:{T:3.4,k:[[0,P(A(45,175,175,"o"),DOWN)],[1.4,P(A(45,175,175,"o"),DOWN)],[1.6,P(A(45,175,175,"f"),DOWN)],[3.1,P(A(45,175,175,"f"),DOWN)]]},
 m10:{T:3.4,k:[[0,P(A(45,175,175,"f"),DOWN)],[1.4,P(A(45,175,175,"f"),DOWN)],[1.6,P(A(45,175,175,"o"),DOWN)],[3.1,P(A(45,175,175,"o"),DOWN)]]},
 m11:{T:3,k:[[0,P(A(165,185,160),A(165,185,160))],[.3,P(A(165,185,205),A(165,185,205))],[.5,P(A(165,185,200),A(165,185,200))],[.8,P(A(165,185,238),A(165,185,238))],[1,P(A(165,185,233),A(165,185,233))],[1.3,P(A(165,185,270),A(165,185,270))],[2.4,P(A(165,185,270),A(165,185,270))]]},
 m12:{T:3,k:[[0,P(A(165,185,270),A(165,185,270))],[.3,P(A(165,185,232),A(165,185,232))],[.5,P(A(165,185,237),A(165,185,237))],[.8,P(A(165,185,200),A(165,185,200))],[1,P(A(165,185,205),A(165,185,205))],[1.3,P(A(165,185,160),A(165,185,160))],[2.4,P(A(165,185,160),A(165,185,160))]]},
 m13:{T:3,k:[[0,P(A(95,178,180),A(150,150,150))]],f:(t,p)=>{ const w=t*Math.PI*2/1; p.R.c=180+30*Math.sin(w); p.R.wl=.72+.28*Math.cos(w); }},
 m14:{T:2.6,k:[[0,P(K(122,69,90),KNEE)],[.35,P(K(122,69,90),KNEE)],[1.05,P(K(74,70,90),KNEE)],[1.6,P(K(74,70,90),KNEE)]]},
 m15:{T:1,k:[[0,P(K(58,110,62),K(142,110,62))],[.5,P(K(60,140,70),K(140,140,70))]]},
 m16:{T:1.2,k:[[0,P(A(14,10,6),A(14,10,6))],[.6,P(A(14,10,58),A(14,10,6))]]},
 m17:{T:2.2,k:[[0,P(K(86,112,200,"w",.45),K(114,112,200,"w",.45))]],dy:t=>9*Math.sin(t*Math.PI*2/1.1),f:(t,p)=>{ const wl=.42+.28*Math.cos(t*Math.PI*2/1.1); p.R.wl=wl; p.L.wl=wl; }},
 m18:{T:1.8,k:[[0,P(UP,A(10,6,4))],[.75,P(A(108,108,108,"w",.35,.4,.4),A(10,6,4))],[1.05,P(A(108,108,108,"w",.35,.4,.4),A(10,6,4))]]},
 m19:{T:1.8,k:[[0,P(A(10,6,4),UP)],[.75,P(A(10,6,4),A(108,108,108,"w",.35,.4,.4))],[1.05,P(A(10,6,4),A(108,108,108,"w",.35,.4,.4))]]},
 m20:{T:2.4,k:[[0,P(A(95,178,180),KNEE)],[1.2,P(A(97,180,176),KNEE)]]},
 m21:{T:3,k:[[0,P(A(45,45,45),A(45,45,45))],[1.5,P(A(46,46,46),A(46,46,46))]]},
 m22:{T:4,k:[[0,P(DOWN,KNEE)],[.7,P(K(88,47,150),KNEE)],[1.7,P(K(88,47,150),KNEE)],[2.4,P(A(100,98,98),KNEE)],[3.4,P(A(100,98,98),KNEE)]]},
 m23:{T:3,k:[[0,P(A(172,180,270),KNEE)],[1.5,P(A(172,182,272),KNEE)]]},
 m24:{T:3.2,k:[[0,P(K(84,56,180,"p"),K(111,24,270,"p"))],[.3,P(K(84,56,180,"p"),K(111,24,270,"p"))],[1.1,P(K(105,31,180,"p"),K(111,24,270,"p"))],[2.5,P(K(105,31,180,"p"),K(111,24,270,"p"))]]},
 m25:{T:3.2,k:[[0,P(K(105,31,180,"p"),K(111,24,270,"p"))],[.6,P(K(105,31,180,"p"),K(111,24,270,"p"))],[1.4,P(K(82,58,180,"p"),K(111,24,270,"p"))],[2.6,P(K(82,58,180,"p"),K(111,24,270,"p"))]]},
 m26:{T:3,k:[[0,P(A(90,90,0),KNEE)],[1.5,P(A(90,90,4),KNEE)]]},
 m27:{T:3,k:[[0,P(A(90,90,90,"o"),A(90,90,90,"o"))],[.4,P(A(90,90,90,"o"),A(90,90,90,"o"))],[1.1,P(K(86,57,180,"o"),K(114,57,180,"o"))],[2.3,P(K(86,57,180,"o"),K(114,57,180,"o"))]]},
 m28:{T:2.6,k:[[0,P(A(8,4,4),A(135,135,135))],[.3,P(A(8,4,4),A(135,135,135))],[1.1,P(K(117,66,205),A(135,135,135))],[1.6,P(K(117,66,205),A(135,135,135))]]},
 // del piloto al señalero (en cabina)
 m29:{T:3.6,pil:1,k:[[0,P(K(76,118,180,"o"),K(126,128,180,"n"))],[.7,P(K(86,60,-90,"o"),K(126,128,180,"n"))],[1.5,P(K(86,60,-90,"o"),K(126,128,180,"n"))],[1.75,P(K(86,60,-90,"f"),K(126,128,180,"n"))],[3,P(K(86,60,-90,"f"),K(126,128,180,"n"))]]},
 m30:{T:3.6,pil:1,k:[[0,P(K(76,118,180,"f"),K(126,128,180,"n"))],[.7,P(K(86,60,-90,"f"),K(126,128,180,"n"))],[1.5,P(K(86,60,-90,"f"),K(126,128,180,"n"))],[1.75,P(K(86,60,-90,"o"),K(126,128,180,"n"))],[3,P(K(86,60,-90,"o"),K(126,128,180,"n"))]]},
 m31:{T:3,pil:1,k:[[0,P(K(50,74,180,"o"),K(150,74,180,"o"))],[.4,P(K(50,74,180,"o"),K(150,74,180,"o"))],[1.3,P(K(110,64,180,"o"),K(90,64,180,"o"))],[2.3,P(K(110,64,180,"o"),K(90,64,180,"o"))]]},
 m32:{T:3,pil:1,k:[[0,P(K(110,64,180,"o"),K(90,64,180,"o"))],[.4,P(K(110,64,180,"o"),K(90,64,180,"o"))],[1.3,P(K(50,74,180,"o"),K(150,74,180,"o"))],[2.3,P(K(50,74,180,"o"),K(150,74,180,"o"))]]},
 m33:{T:4,pil:1,k:[[0,P(K(74,62,180,"k1"),K(126,128,180,"n"))],[1.7,P(K(74,62,180,"k1"),K(126,128,180,"n"))],[2,P(K(74,62,180,"k2"),K(126,128,180,"n"))],[3.7,P(K(74,62,180,"k2"),K(126,128,180,"n"))]]}
};
/* ---- cinemática ---- */
const dir=(s,a)=>[s*Math.sin(a*R),Math.cos(a*R)];
const ang=(s,v)=>Math.atan2(s*v[0],v[1])/R;
function solve(side,arm,dy){ // → ángulos {a,b,c,…}
  if(arm.x==null) return arm;
  const s=side==="R"?-1:1, Sx=100+s*SX, Sy=SY, tx=arm.x, ty=arm.y+(dy||0); let dx=tx-Sx, dyy=ty-Sy; let d=Math.hypot(dx,dyy); const dmax=UA+FA-.5, dmin=Math.abs(UA-FA)+.5;
  if(d>dmax){ dx*=dmax/d; dyy*=dmax/d; d=dmax; } if(d<dmin){ d=dmin; }
  const th=Math.atan2(dyy,dx), ph=Math.acos(Math.max(-1,Math.min(1,(UA*UA+d*d-FA*FA)/(2*UA*d))));
  const E1=[Sx+UA*Math.cos(th+ph),Sy+UA*Math.sin(th+ph)], E2=[Sx+UA*Math.cos(th-ph),Sy+UA*Math.sin(th-ph)];
  const E=(s*(E1[0]-100)+.3*E1[1])>(s*(E2[0]-100)+.3*E2[1])?E1:E2, H=[Sx+dx,Sy+dyy];
  return {a:ang(s,[E[0]-Sx,E[1]-Sy]),b:ang(s,[H[0]-E[0],H[1]-E[1]]),c:arm.c,h:arm.h,wl:arm.wl,ul:1,fl:1}; }
const near=(a,b)=>{ while(b-a>180) b-=360; while(a-b>180) b+=360; return b; };
function mix(p,q,t){ const o={}; for(const k of ["a","b","c"]) o[k]=p[k]+(near(p[k],q[k])-p[k])*t; for(const k of ["wl","ul","fl"]) o[k]=p[k]+(q[k]-p[k])*t; o.h=t<.5?p.h:q.h; return o; }
function poseAt(sig,t){ const k=sig.k, T=sig.T; t=((t%T)+T)%T; let i=k.length-1; while(i>0&&k[i][0]>t) i--; const a=k[i], b=k[(i+1)%k.length], t1=i+1<k.length?b[0]:T+k[0][0], u=t1>a[0]?sm(Math.min(1,(t-a[0])/(t1-a[0]))):0;
  const pa=a[1], pb=b[1], o={}, dy=sig.dy?sig.dy(t):0;
  for(const sd of ["R","L"]){ o[sd]=mix(solve(sd,pa[sd],dy),solve(sd,pb[sd],dy),u); }
  if(sig.f) sig.f(t,o); return o; }
/* ---- dibujo ---- */
const SK="#e6b38e", SKD="#b98463";
function hand(x,X,Y,s,ar,h,col,lw){ if(h!=="w"&&!x._hs){ x._hs=1; x.save(); x.translate(X,Y); x.scale(1.55,1.55); x.translate(-X,-Y); try{ hand(x,X,Y,s,ar,h,col,lw); } finally{ x.restore(); x._hs=0; } return; }
  x.lineCap="round"; x.lineJoin="round";
  const d=dir(s,ar.c), n=[-d[1],d[0]];
  if(h==="w"){ const L=WLEN*ar.wl; x.strokeStyle="#1d1f22"; x.lineWidth=5.6; x.beginPath(); x.moveTo(X,Y); x.lineTo(X+d[0]*Math.min(5,L),Y+d[1]*Math.min(5,L)); x.stroke();
    const g=x.createLinearGradient(X,Y,X+d[0]*L,Y+d[1]*L); g.addColorStop(0,"#ff6a13"); g.addColorStop(.6,"#ff8a2a"); g.addColorStop(1,"#ffd35a"); x.strokeStyle=g; x.lineWidth=5; x.beginPath(); x.moveTo(X+d[0]*4,Y+d[1]*4); x.lineTo(X+d[0]*L,Y+d[1]*L); x.stroke();
    x.fillStyle=SK; x.beginPath(); x.arc(X,Y,4.2,0,7); x.fill(); return; }
  if(h==="p"){ x.strokeStyle=SKD; x.lineWidth=5.6; x.beginPath(); x.moveTo(X,Y); x.lineTo(X+d[0]*13,Y+d[1]*13); x.stroke(); x.strokeStyle=SK; x.lineWidth=4.4; x.beginPath(); x.moveTo(X,Y); x.lineTo(X+d[0]*13,Y+d[1]*13); x.stroke(); return; }
  if(h==="o"){ x.fillStyle=SK; x.beginPath(); x.arc(X+d[0]*3,Y+d[1]*3,4.8,0,7); x.fill(); x.strokeStyle=SK; x.lineWidth=2.1;
    for(let i=-1.5;i<=1.5;i++){ const ox=X+d[0]*5+n[0]*i*2.2, oy=Y+d[1]*5+n[1]*i*2.2; x.beginPath(); x.moveTo(ox,oy); x.lineTo(ox+d[0]*(i===-1.5||i===1.5?5.5:7),oy+d[1]*(i===-1.5||i===1.5?5.5:7)); x.stroke(); }
    x.beginPath(); x.moveTo(X+d[0]*2-n[0]*3.5,Y+d[1]*2-n[1]*3.5); x.lineTo(X+d[0]*4-n[0]*7.5,Y+d[1]*4-n[1]*7.5); x.stroke(); return; }
  x.fillStyle=SK; x.strokeStyle=SKD; x.lineWidth=1; x.beginPath(); x.arc(X,Y,h==="f"?4.6:4.2,0,7); x.fill(); if(h==="f") x.stroke();
  if(h==="k1"||h==="k2"){ x.strokeStyle=SK; x.lineWidth=2.2; const m=h==="k1"?[0]:[-1.1,1.1]; for(const i of m){ x.beginPath(); x.moveTo(X+n[0]*i*1.9,Y-2); x.lineTo(X+n[0]*i*2.6,Y-11); x.stroke(); } } }
function arm(x,side,ar,col,lw,pil){ const s=side==="R"?-1:1, Sx=100+s*SX, Sy=SY, u=dir(s,ar.a), f=dir(s,ar.b), E=[Sx+u[0]*UA*ar.ul,Sy+u[1]*UA*ar.ul], H=[E[0]+f[0]*FA*ar.fl,E[1]+f[1]*FA*ar.fl];
  x.lineCap="round"; x.lineJoin="round";
  if(pil){ x.strokeStyle="#7d8796"; x.lineWidth=lw+2; x.beginPath(); x.moveTo(Sx,Sy); x.lineTo(E[0],E[1]); x.lineTo(H[0],H[1]); x.stroke(); }
  x.strokeStyle=col; x.lineWidth=lw; x.beginPath(); x.moveTo(Sx,Sy); x.lineTo(E[0],E[1]); x.lineTo(H[0],H[1]); x.stroke();
  if(!pil){ const c=[H[0]-f[0]*5,H[1]-f[1]*5]; x.strokeStyle="#c9d0d8"; x.lineWidth=lw; x.beginPath(); x.moveTo(c[0]-f[0]*2.2,c[1]-f[1]*2.2); x.lineTo(c[0],c[1]); x.stroke(); }   // banda reflectante del puño
  hand(x,H[0],H[1],s,ar,ar.h,col,lw); }
function head(x,pil){ x.fillStyle=SK; x.fillRect(96,62,8,12); x.beginPath(); x.arc(100,54,12,0,7); x.fill();
  x.fillStyle="#3a2a20"; x.beginPath(); x.arc(100,51,12.4,Math.PI*1.05,Math.PI*1.95); x.fill();
  x.fillStyle="#2b2f36"; x.beginPath(); x.arc(95.5,55,1.3,0,7); x.arc(104.5,55,1.3,0,7); x.fill(); x.strokeStyle="#9a6a50"; x.lineWidth=1.1; x.beginPath(); x.moveTo(97.5,60.5); x.lineTo(102.5,60.5); x.stroke();
  // cascos protectores (señalero) o auriculares con micro (piloto)
  x.strokeStyle="#2c3138"; x.lineWidth=2.4; x.beginPath(); x.arc(100,52,13.6,Math.PI*1.08,Math.PI*1.92); x.stroke();
  x.fillStyle=pil?"#2c3138":"#d0312d"; x.beginPath(); x.roundRect?x.roundRect(84.5,48,5.5,12,2.5):x.rect(84.5,48,5.5,12); x.fill(); x.beginPath(); x.roundRect?x.roundRect(110,48,5.5,12,2.5):x.rect(110,48,5.5,12); x.fill();
  if(pil){ x.strokeStyle="#2c3138"; x.lineWidth=1.6; x.beginPath(); x.moveTo(87,58); x.quadraticCurveTo(88,64,96,63); x.stroke(); } }
function marshaller(x,p,k){ const g=x.createLinearGradient(0,0,0,200); g.addColorStop(0,"#eef2f6"); g.addColorStop(.86,"#dfe5ea"); g.addColorStop(.87,"#c3cad1"); g.addColorStop(1,"#b3bbc3"); x.fillStyle=g; x.fillRect(0,0,200,200);
  x.strokeStyle="rgba(255,204,0,.75)"; x.lineWidth=3; x.beginPath(); x.moveTo(100,174); x.lineTo(100,200); x.stroke();   // línea de guiado
  x.setTransform(k*.84,0,0,k*.84,k*16,k*22);   // la figura, un poco más pequeña para que las varitas no se salgan por arriba
  x.fillStyle="rgba(0,0,0,.16)"; x.beginPath(); x.ellipse(100,189,30,4.5,0,0,7); x.fill();
  x.fillStyle="#1f2a44"; x.beginPath(); x.moveTo(85,126); x.lineTo(115,126); x.lineTo(114,185); x.lineTo(102,185); x.lineTo(100,140); x.lineTo(98,185); x.lineTo(86,185); x.closePath(); x.fill();
  x.fillStyle="#c9d0d8"; x.fillRect(87,170,10,3); x.fillRect(103,170,10,3);
  x.fillStyle="#141619"; x.beginPath(); x.ellipse(91.5,187,7.5,3.4,0,0,7); x.ellipse(108.5,187,7.5,3.4,0,0,7); x.fill();
  x.fillStyle="#24304a"; x.beginPath(); x.moveTo(78,75); x.lineTo(122,75); x.lineTo(116,131); x.lineTo(84,131); x.closePath(); x.fill();
  x.fillStyle="#f4c20d"; x.beginPath(); x.moveTo(79,76); x.lineTo(94,74); x.lineTo(100,88); x.lineTo(106,74); x.lineTo(121,76); x.lineTo(116,131); x.lineTo(84,131); x.closePath(); x.fill();
  x.fillStyle="#cfd5dc"; x.fillRect(83.5,106,33,4.2); x.fillRect(84.3,118,31.4,4.2); x.fillRect(88,77,4,29); x.fillRect(108,77,4,29);
  head(x,0); const sd=["R","L"]; for(const k of sd) arm(x,k,p[k],"#24304a",8.4,0); }
function pilot(x,p){ const g=x.createLinearGradient(0,0,0,200); g.addColorStop(0,"#8fb8de"); g.addColorStop(1,"#dce8f3"); x.fillStyle=g; x.fillRect(0,0,200,200);
  x.fillStyle="#3b4552"; x.fillRect(0,96,200,70);   // interior de la cabina, detrás del piloto
  x.fillStyle="#4b5563"; x.beginPath(); x.roundRect?x.roundRect(70,64,60,90,12):x.rect(70,64,60,90); x.fill();   // respaldo
  x.fillStyle="#f3f5f8"; x.beginPath(); x.moveTo(78,76); x.lineTo(122,76); x.lineTo(118,160); x.lineTo(82,160); x.closePath(); x.fill();
  x.fillStyle="#1f2a44"; x.beginPath(); x.moveTo(98.5,80); x.lineTo(101.5,80); x.lineTo(103,118); x.lineTo(100,122); x.lineTo(97,118); x.closePath(); x.fill();
  x.fillStyle="#1b2a44"; x.fillRect(78,75,15,4.5); x.fillRect(107,75,15,4.5); x.fillStyle="#d8b24a"; x.fillRect(80,76.2,11,.9); x.fillRect(80,78,11,.9); x.fillRect(109,76.2,11,.9); x.fillRect(109,78,11,.9);
  head(x,1); for(const k of ["R","L"]) arm(x,k,p[k],"#f3f5f8",8,1);
  // marco del parabrisas y visera del panel
  x.fillStyle="#2a3039"; x.beginPath(); x.rect(0,0,200,200); x.moveTo(12,40); x.quadraticCurveTo(100,18,188,40); x.lineTo(192,146); x.lineTo(8,146); x.closePath(); x.fill("evenodd");
  x.fillStyle="rgba(255,255,255,.10)"; x.beginPath(); x.moveTo(20,44); x.lineTo(60,38); x.lineTo(24,110); x.closePath(); x.fill(); x.beginPath(); x.moveTo(150,36); x.lineTo(176,40); x.lineTo(140,110); x.closePath(); x.fill();
  x.fillStyle="#1d2228"; x.fillRect(0,146,200,54); x.fillStyle="#e9ecef"; x.beginPath(); x.moveTo(0,200); x.lineTo(0,176); x.quadraticCurveTo(100,160,200,176); x.lineTo(200,200); x.closePath(); x.fill(); }
function render(c,id,t){ const sig=S[id]; if(!sig) return; const dp=Math.min(2,window.devicePixelRatio||1), w=Math.max(60,Math.round((c.clientWidth||180)*dp)); if(c.width!==w||c.height!==w){ c.width=w; c.height=w; }
  const x=c.getContext("2d"); x.setTransform(w/200,0,0,w/200,0,0); const p=poseAt(sig,t*1);
  if(sig.pil) pilot(x,p); else marshaller(x,p,w/200); x.setTransform(w/200,0,0,w/200,0,0);
  if(id==="m33"){ const two=p.R.h==="k2"; x.fillStyle="rgba(18,32,47,.82)"; x.beginPath(); x.roundRect?x.roundRect(8,8,64,18,4):x.rect(8,8,64,18); x.fill(); x.fillStyle="#ffc94d"; x.font="700 11px system-ui,sans-serif"; x.fillText((document.documentElement.lang==="en"?"Engine no. ":"Motor nº ")+(two?2:1),14,21); } }
/* ---- montaje en la lámina ---- */
function init(){ const box=document.getElementById("marshalling"); if(!box||box._ma) return; box._ma=1;
  const st=document.createElement("style"); st.textContent=`#marshalling .mani{position:relative;aspect-ratio:1/1;background:#eef2f6}#marshalling .mani canvas{display:block;width:100%;height:100%}#marshalling .mani img{display:none}#marshalling.mofi .mani canvas{display:none}#marshalling.mofi .mani img{display:block}
#marshalling .mctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px;padding:8px 10px;border:1px solid var(--line,#d5dbe2);border-radius:6px;background:var(--paper,#fff);font-size:14px}
#marshalling .mctl .ml{font-weight:700;color:var(--muted,#5d6977);font-size:12px;letter-spacing:.06em;text-transform:uppercase;margin-right:2px}
#marshalling .mctl button{font:600 13px system-ui,sans-serif;min-height:34px;padding:5px 10px;border-radius:6px;border:1px solid var(--line,#c5ccd5);background:transparent;color:inherit;cursor:pointer}
#marshalling .mctl button[aria-pressed=true]{background:#ffc94d;border-color:#ffc94d;color:#12202f}#marshalling .mctl .sp{flex:1 1 auto}#marshalling .mbox{min-width:0;max-width:100%}`;
  document.head.appendChild(st);
  const cards=[...box.querySelectorAll(".msig > img")]; if(!cards.length) return;
  const bar=document.createElement("div"); bar.className="mctl"; bar.setAttribute("role","group"); bar.setAttribute("aria-label","Animación de las señales");
  bar.innerHTML=`<span class="ml">Animación</span><button type="button" data-mp aria-pressed="false">⏸ Pausa</button><span class="ml" style="margin-left:6px">Velocidad</span><button type="button" data-ms="0.5" aria-pressed="false">0,5×</button><button type="button" data-ms="1" aria-pressed="true">1×</button><button type="button" data-ms="2" aria-pressed="false">2×</button><span class="sp"></span><button type="button" data-mo aria-pressed="false">Ver figuras oficiales</button>`;
  const grids=[...box.querySelectorAll(".mgrid")], first=box.querySelector("h4.msg")||grids[0], end=grids[grids.length-1], wrap0=document.createElement("div"); wrap0.className="mbox"; if(first.dataset.o) wrap0.dataset.o=first.dataset.o;
  first.before(wrap0); wrap0.appendChild(bar); for(let n=wrap0.nextSibling;n;){ const q=n.nextSibling; wrap0.appendChild(n); if(n===end) break; n=q; }   // barra y figuras en un único bloque: el orden por LO (data-o) no puede separarlas
  const C=[]; cards.forEach(img=>{ const id=(img.getAttribute("src")||"").match(/m\d\d/); if(!id||!S[id[0]]) return; const wrap=document.createElement("div"); wrap.className="mani"; const c=document.createElement("canvas"); c.setAttribute("role","img"); c.setAttribute("aria-label","Animación · "+(img.getAttribute("alt")||"señal de marshalling")); img.replaceWith(wrap); wrap.appendChild(c); wrap.appendChild(img); c._id=id[0]; C.push(c); });
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  let run=!RM, sp=1, clock=0, last=0, raf=0; const vis=new Set();
  const drawVis=()=>vis.forEach(c=>{ try{ render(c,c._id,clock); }catch(e){ try{ console.error("F0Marsh",e); }catch(_){} } });
  const frame=now=>{ raf=0; if(!vis.size||document.hidden||box.classList.contains("mofi")) return; const dt=Math.min(.1,(now-(last||now))/1000); last=now; if(run) clock+=dt*sp; drawVis(); if(run) raf=requestAnimationFrame(frame); };
  const kick=()=>{ if(!raf){ last=0; raf=requestAnimationFrame(frame); } };
  const io="IntersectionObserver" in window?new IntersectionObserver(es=>{ es.forEach(e=>{ if(e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); kick(); },{rootMargin:"80px"}):null;
  C.forEach(c=>{ if(io) io.observe(c); else vis.add(c); });
  const bp=bar.querySelector("[data-mp]"), setRun=v=>{ run=v; bp.setAttribute("aria-pressed",String(!v)); bp.textContent=v?"⏸ Pausa":"▶ Reproducir"; kick(); };
  if(RM) setRun(false);
  bp.addEventListener("click",()=>setRun(!run));
  bar.querySelectorAll("[data-ms]").forEach(b=>b.addEventListener("click",()=>{ sp=+b.dataset.ms; bar.querySelectorAll("[data-ms]").forEach(o=>o.setAttribute("aria-pressed",String(o===b))); if(!run) setRun(true); }));
  const bo=bar.querySelector("[data-mo]"); bo.addEventListener("click",()=>{ const on=!box.classList.contains("mofi"); box.classList.toggle("mofi",on); bo.setAttribute("aria-pressed",String(on)); bo.textContent=on?"Ver animaciones":"Ver figuras oficiales"; kick(); });
  document.addEventListener("visibilitychange",kick); window.addEventListener("resize",()=>{ drawVis(); });
  kick(); }
window.F0Marsh={init,S,render};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();
