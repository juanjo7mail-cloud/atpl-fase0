/* Señales de marshalling animadas (SERA Apéndice 1, sección 4) para los apuntes de 010 en ATPL.
   Sustituye las figuras fijas de la lámina #marshalling por un señalero 3D (y, en las señales del piloto, el piloto en cabina), de día y de noche. Un solo contexto WebGL para todas las tarjetas.
   Figura: r3d/marsh.bin (malla base CC0 de MakeHuman, ropa propia); fondos: s/img/msh-*.webp (Blender, con el A320neo de la web). Sin WebGL2 se ven las animaciones 2D de siempre.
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
 m15:{T:1,k:[[0,P(A(58,62,74),A(58,62,74))],[.5,P(A(32,34,58),A(32,34,58))]]},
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
 m27:{T:3,ear:1,k:[[0,P(A(90,90,90,"o"),A(90,90,90,"o"))],[.4,P(A(90,90,90,"o"),A(90,90,90,"o"))],[1.1,P(K(86,57,180,"o"),K(114,57,180,"o"))],[2.3,P(K(86,57,180,"o"),K(114,57,180,"o"))]]},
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
  const [sx,ua,fa]=GEO, s=side==="R"?-1:1, Sx=100+s*sx, Sy=SY, tx=arm.x, ty=arm.y+(dy||0); let dx=tx-Sx, dyy=ty-Sy; let d=Math.hypot(dx,dyy); const dmax=ua+fa-.5, dmin=Math.abs(ua-fa)+.5;
  if(d>dmax){ dx*=dmax/d; dyy*=dmax/d; d=dmax; } if(d<dmin){ dx*=dmin/d; dyy*=dmin/d; d=dmin; }
  const th=Math.atan2(dyy,dx), ph=Math.acos(Math.max(-1,Math.min(1,(ua*ua+d*d-fa*fa)/(2*ua*d))));
  const E1=[Sx+ua*Math.cos(th+ph),Sy+ua*Math.sin(th+ph)], E2=[Sx+ua*Math.cos(th-ph),Sy+ua*Math.sin(th-ph)];
  const E=(s*(E1[0]-100)+.3*E1[1])>(s*(E2[0]-100)+.3*E2[1])?E1:E2, H=[Sx+dx,Sy+dyy];
  return {a:ang(s,[E[0]-Sx,E[1]-Sy]),b:ang(s,[H[0]-E[0],H[1]-E[1]]),c:arm.c,h:arm.h,wl:arm.wl,ul:1,fl:1}; }
/* proporciones: figura 2D [semiancho de hombros, brazo, antebrazo] o cuerpo 3D real, en unidades de lámina */
let GEO=[SX,UA,FA]; const G2=[SX,UA,FA], G3=[25,31.7,41.9];
const near=(a,b)=>{ while(b-a>180) b-=360; while(a-b>180) b+=360; return b; };
function mix(p,q,t){ const o={}; for(const k of ["a","b","c"]) o[k]=p[k]+(near(p[k],q[k])-p[k])*t; for(const k of ["wl","ul","fl"]) o[k]=p[k]+(q[k]-p[k])*t; o.h=t<.5?p.h:q.h; const f=CU[p.h]||CU.w, g=CU[q.h]||CU.w; o.cu=f.map((v,i)=>v+(g[i]-v)*t); o.op=(p.h==="w"||p.h==="n"?0:1)*(1-t)+(q.h==="w"||q.h==="n"?0:1)*t; return o; }
/* dedos: pulgar, índice, corazón, anular, meñique (0 extendido, 1 cerrado) */
const CU={w:[.9,.95,.97,1,1],n:[.25,.28,.32,.36,.4],o:[0,0,0,0,0],p:[.15,.03,.03,.03,.03],f:[1,1,1,1,1],k1:[1,0,1,1,1],k2:[1,0,0,1,1]};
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
function motor(x,p){ const two=p.R.h==="k2"; x.fillStyle="rgba(18,32,47,.82)"; x.beginPath(); x.roundRect?x.roundRect(8,8,64,18,4):x.rect(8,8,64,18); x.fill(); x.fillStyle="#ffc94d"; x.font="700 11px system-ui,sans-serif"; x.fillText((document.documentElement.lang==="en"?"Engine no. ":"Motor nº ")+(two?2:1),14,21);  }
function render(c,id,t){ const sig=S[id]; if(!sig) return; const dp=Math.min(2,window.devicePixelRatio||1), w=Math.max(60,Math.round((c.clientWidth||180)*dp)); if(c.width!==w||c.height!==w){ c.width=w; c.height=w; }
  const x=c.getContext("2d"); x.setTransform(w/200,0,0,w/200,0,0); GEO=G2; const p=poseAt(sig,t*1);
  if(sig.pil) pilot(x,p); else marshaller(x,p,w/200); x.setTransform(w/200,0,0,w/200,0,0);
  if(id==="m33") motor(x,p); }
/* ================= figura 3D ================= */
const D3=(()=>{ let T,RN,CV,B,FIG={},IMG={},ok=0,ready=null,night=0; const ME=(document.currentScript&&document.currentScript.src)||"", BASE=ME.replace(/marsh\.js.*$/,""), VV="1", U=.00795, SHY=1.4;
 const js=u=>new Promise((y,n)=>{ const s=document.createElement("script"); s.src=u; s.onload=y; s.onerror=()=>n(new Error(u)); document.head.appendChild(s); });
 const img=n=>IMG[n]||(IMG[n]=new Promise(y=>{ const i=new Image(); i.onload=()=>{ IMG["_"+n]=i; y(i); }; i.onerror=()=>y(null); i.src=BASE+"s/img/msh-"+n+".webp?v="+VV; }));
 const V=(x,y,z)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion(), ID=()=>new T.Quaternion();
 function load(){ return ready||(ready=(async()=>{ if(!window.THREE) await js(BASE+"three.min.js"); T=window.THREE; CV=document.createElement("canvas");
   RN=new T.WebGLRenderer({canvas:CV,antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:"high-performance"}); if(!RN.capabilities.isWebGL2) throw new Error("sin WebGL2");
   RN.outputEncoding=T.sRGBEncoding; RN.toneMapping=T.ACESFilmicToneMapping; RN.shadowMap.enabled=true; RN.shadowMap.type=T.PCFSoftShadowMap; RN.setPixelRatio(1); RN.setClearColor(0,0); RN.autoClear=false; RN.debug.checkShaderErrors=!!window.F0R3DBG;
   CV.addEventListener("webglcontextlost",e=>e.preventDefault());
   const [m,b]=await Promise.all([fetch(BASE+"r3d/marsh.json?v="+VV).then(r=>r.json()),fetch(BASE+"r3d/marsh.bin?v="+VV).then(r=>{ if(!r.ok) throw new Error("marsh.bin"); return r.arrayBuffer(); }),img("dia"),img("noche"),img("cab"),img("cabm")]); B={}; m.bones.forEach((q,i)=>B[q[0]]={i,h:V(q[1],q[2],q[3]),t:V(q[4],q[5],q[6])}); B.n=m.bones.length; B.k=m.bones.map(q=>q[0]);
   for(const k in m.figs) FIG[k]=fig(m.figs[k],b,k); ok=1; })()); }
 function fig(q,b,k){ const g=new T.BufferGeometry(), P=new Uint16Array(b,q.o[0],q.v*4), p=new Float32Array(q.v*3); for(let i=0;i<q.v;i++) for(let j=0;j<3;j++) p[i*3+j]=q.lo[j]+P[i*4+j]*q.sc/65535;
   const N=new Int8Array(b,q.o[1],q.v*4), n=new Float32Array(q.v*3), rf=new Float32Array(q.v); for(let i=0;i<q.v;i++){ n[i*3]=N[i*4]/127; n[i*3+1]=N[i*4+1]/127; n[i*3+2]=N[i*4+2]/127; rf[i]=N[i*4+3]/127; }
   g.setAttribute("position",new T.BufferAttribute(p,3)); g.setAttribute("normal",new T.BufferAttribute(n,3)); g.setAttribute("rf",new T.BufferAttribute(rf,1)); g.setAttribute("cao",new T.BufferAttribute(new Uint8Array(b,q.o[2],q.v*4),4,true)); g.setAttribute("skinIndex",new T.BufferAttribute(new Uint8Array(b,q.o[3],q.v*4),4)); g.setAttribute("skinWeight",new T.BufferAttribute(new Uint8Array(b,q.o[4],q.v*4),4,true)); g.setIndex(new T.BufferAttribute(new Uint16Array(b,q.o[5],q.i),1));
   const NU={value:0}, M=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0,side:T.DoubleSide,envMapIntensity:1}); M.onBeforeCompile=s=>{ s.uniforms.nu=NU; s.vertexShader=s.vertexShader.replace("void main() {","attribute vec4 cao; attribute float rf; varying vec4 vC; varying float vR; void main() { vC=cao; vR=rf;");
     s.fragmentShader=s.fragmentShader.replace("void main() {","varying vec4 vC; varying float vR; uniform float nu; void main() {").replace("#include <color_fragment>","diffuseColor.rgb*=vC.rgb*vC.rgb;").replace("#include <roughnessmap_fragment>","float roughnessFactor=vR<0.?.45:vR;").replace("#include <aomap_fragment>","float ao_=mix(.12,1.,vC.a); reflectedLight.indirectDiffuse*=ao_; reflectedLight.indirectSpecular*=ao_; reflectedLight.directDiffuse*=mix(.72,1.,vC.a);").replace("#include <emissivemap_fragment>","if(vR<0.) totalEmissiveRadiance+=vec3(.62,.66,.70)*nu;"); };   // banda reflectante: de noche devuelve la luz de los faros
   const S=new T.Scene(), bones=[]; for(let i=0;i<B.n;i++){ const o=new T.Bone(); o.matrixAutoUpdate=false; o.matrixWorldAutoUpdate=false; bones.push(o); }
   const mesh=new T.SkinnedMesh(g,M); mesh.frustumCulled=false; mesh.castShadow=mesh.receiveShadow=true; const sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4())); mesh.bind(sk,new T.Matrix4()); S.add(mesh);
   const sun=new T.DirectionalLight(0xfff1dd,2.6); sun.position.set(-3.4,5.2,4.6); sun.target.position.set(0,1,0); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); const c=sun.shadow.camera; c.left=c.bottom=-1.5; c.right=c.top=1.5; c.near=1; c.far=14; sun.shadow.bias=-.0006; sun.shadow.normalBias=.012; S.add(sun,sun.target); const hemi=new T.HemisphereLight(0xc4d8f2,0x8d867a,1.0); S.add(hemi); const rim=new T.DirectionalLight(0xdfe9ff,.7); rim.position.set(3,3,-3.5); S.add(rim);
   const floor=new T.Mesh(new T.PlaneGeometry(9,7),new T.ShadowMaterial({opacity:.42})); floor.rotation.x=-Math.PI/2; floor.position.set(1,.001,-1); floor.receiveShadow=true; if(k==="sen") S.add(floor);
   const cam=new T.PerspectiveCamera(19.2,1,.5,40); if(k==="sen"){ cam.position.set(0,1.55,7.6); cam.lookAt(0,1.245,0); } else { cam.fov=17; cam.position.set(0,1.42,4.3); cam.lookAt(0,1.37,0); cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
   // varitas
   const W=[]; if(k==="sen") for(let i=0;i<2;i++){ const G=new T.Group(), h=new T.Mesh(new T.CylinderGeometry(.0155,.0145,.125,16),new T.MeshStandardMaterial({color:0x15171a,roughness:.5})), lit=new T.MeshStandardMaterial({color:0xe02a02,roughness:.45,emissive:0xff2c00,emissiveIntensity:.12}), r=new T.Mesh(new T.CapsuleGeometry(.0205,.30,6,18),lit), ring=new T.Mesh(new T.CylinderGeometry(.0225,.0225,.016,18),new T.MeshStandardMaterial({color:0x202328,roughness:.4})); h.position.y=.004; r.position.y=.235; ring.position.y=.068; [h,r,ring].forEach(o=>{ o.castShadow=true; G.add(o); }); const pl=new T.PointLight(0xff6a20,0,1.6,2); pl.position.y=.24; G.add(pl); G.lit=lit; G.pl=pl; S.add(G); W.push(G); }
   return {S,sk,bones,cam,sun,hemi,rim,W,NU,floor,k}; }
 /* rotación mínima de a → b pasando por el lateral, para no dar la vuelta por detrás */
 const mr=(a,b)=>Q().setFromUnitVectors(a,b);
 const basis=(f,n)=>{ const z=f.clone().normalize(), x=n.clone().addScaledVector(z,-n.dot(z)).normalize(), y=V().crossVectors(z,x); return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)); };
 const sst=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
 function setPose(F,p,sig,t){ const M=new T.Matrix4(), put=(n,q,at)=>{ const b=B[n]; M.makeRotationFromQuaternion(q); const o=b.h.clone().applyQuaternion(q); M.setPosition(at.x-o.x,at.y-o.y,at.z-o.z); F.bones[b.i].matrixWorld.copy(M); return at; }, child=(par,q,n)=>B[n].h.clone().sub(B[par].h).applyQuaternion(q);
   const nod=Q().setFromAxisAngle(V(1,0,0),.03*Math.sin(t*1.1)); put("root",ID(),B.root.h); put("head",nod,B.head.h);
   ["R","L"].forEach((sd,wi)=>{ const s=sd==="R"?-1:1, a=p[sd], e="."+sd, d2=(g,l)=>V(s*Math.sin(g*R)*l,-Math.cos(g*R)*l,Math.sqrt(Math.max(0,1-l*l)));
     const up=sst(70,175,a.a*(.3+.7*a.ul)), qc=Q().setFromAxisAngle(V(0,0,1),s*up*.38), Cb=B["clavicle"+e].h; put("clavicle"+e,qc,Cb); const Sp=Cb.clone().add(child("clavicle"+e,qc,"shoulder01"+e)); const S0=Cb.clone().add(child("clavicle"+e,qc,"upperarm01"+e));
     const lu=B["upperarm01"+e].h.distanceTo(B["lowerarm01"+e].h), lf=B["lowerarm01"+e].h.distanceTo(B["wrist"+e].h), hc=.082;
     let E=S0.clone().addScaledVector(d2(a.a,a.ul),lu), H=E.clone().addScaledVector(d2(a.b,a.fl),lf+hc);
     // delante del cuerpo o de la cara la mano no puede atravesarlos: se adelanta y se resuelve el codo en 3D
     const ax=Math.abs(H.x), cr=sst(.34,.17,ax), dz=sig.ear?.03:cr*(H.y<1.50?.27:H.y<1.84?.24-.03*sst(1.5,1.62,H.y):.10*sst(2.02,1.84,H.y)+.03)+(sd==="R"?.035*cr:0);
     const op0=a.op||0, cd0=d2(a.c,a.wl), hd=d2(a.b,a.fl).lerp(cd0,op0).normalize(); let Wt; const push=H.z<dz||sig.ear; if(push) H.z=dz;
     if(push||op0>.01){ if(push&&op0<.99){ const r=H.clone().sub(E).normalize(); hd.copy(r.lerp(cd0,op0).normalize()); } Wt=H.clone().addScaledVector(hd,-hc); const D=Wt.clone().sub(S0); let d=D.length(); const mx=lu+lf-.004; if(d>mx){ D.multiplyScalar(mx/d); Wt=S0.clone().add(D); d=mx; } const u=D.clone().normalize(), x=(lu*lu-lf*lf+d*d)/(2*d), h=Math.sqrt(Math.max(0,lu*lu-x*x)); let w=E.clone().sub(S0); w.addScaledVector(u,-w.dot(u)); if(w.length()<.02) w=V(s,-.6,-.25); if(!sig.ear) w.normalize().lerp(V(s*.45,-1,.1),op0*sst(.3,.9,cd0.y)); w.addScaledVector(u,-w.dot(u)).normalize(); E=S0.clone().addScaledVector(u,x).addScaledVector(w,h); H=Wt.clone().addScaledVector(Wt.clone().sub(E).normalize(),hc); }
     const ub=B["lowerarm01"+e].h.clone().sub(B["upperarm01"+e].h).normalize(), fb=B["wrist"+e].h.clone().sub(B["lowerarm01"+e].h).normalize(), ut=E.clone().sub(S0).normalize(), ft=H.clone().sub(E).normalize(), out=V(s,0,.0);
     const via=(b,tg)=>{ const q=mr(b,out); return b.dot(tg)>.2?mr(b,tg):mr(out,tg).multiply(q); };
     const k=sst(.5,-.1,ub.dot(ut)), qu=mr(ub,ut).slerp(mr(out,ut).multiply(mr(ub,out)),k);
     const f1=fb.clone().applyQuaternion(qu); let qf=mr(f1,ft).multiply(qu); if(f1.dot(ft)<-.6){ const mid=out.clone().add(V(0,0,.4)).normalize(); qf=mr(mid,ft).multiply(mr(f1,mid)).multiply(qu); }
     const qs=ID().slerp(qu,.35); put("shoulder01"+e,qc.clone().slerp(qs,.5),Sp); put("upperarm01"+e,qu,S0);
     // mano: dirección de los dedos y normal de la palma
     const cd=d2(a.c,a.wl), g=a.a*.35+a.b*.65, tz=sst(20,130,g), nat=V(-s*Math.cos(g*R),-Math.sin(g*R),0).multiplyScalar(1-tz).add(V(0,-.25*(1-tz),tz)), op=a.op||0;
     const wd=a.h==="w"?1:0, fd=ft.clone().lerp(cd,Math.max(op,.4*wd*sst(-.9,.2,ft.dot(cd)))).normalize(), front=sig.n?V(...sig.n[wi]):V(0,0,1), pn=nat.lerp(sig.ear?V(-s,0,0):front,op).normalize();
     const wb=B["wrist"+e].h, m1=B["finger3-1"+e].h, i1=B["finger2-1"+e].h, l1=B["finger5-1"+e].h, fB=m1.clone().sub(wb).normalize(), nB=V().crossVectors(i1.clone().sub(l1),fB).multiplyScalar(s).normalize();
     if(wd){ const ra=V().crossVectors(pn,fd).multiplyScalar(-s); fd.multiplyScalar(.80).addScaledVector(ra,-.60).normalize(); }
     const qh=basis(fd,pn).multiply(basis(fB,nB).invert()); put("lowerarm01"+e,qf.clone(),E); const l2=E.clone().add(child("lowerarm01"+e,qf,"lowerarm02"+e)), wr=E.clone().add(child("lowerarm01"+e,qf,"wrist"+e));
     // torsión del antebrazo hacia la mano
     const rel=qh.clone().multiply(qf.clone().invert()), pr=rel.x*ft.x+rel.y*ft.y+rel.z*ft.z, tw=new T.Quaternion(ft.x*pr,ft.y*pr,ft.z*pr,rel.w); if(tw.length()>1e-4) tw.normalize(); else tw.identity(); if(tw.w<0) tw.set(-tw.x,-tw.y,-tw.z,-tw.w); put("lowerarm02"+e,ID().slerp(tw,.55).multiply(qf),l2); put("wrist"+e,qh,wr);
     const fw=fB.clone().applyQuaternion(qh), nw=nB.clone().applyQuaternion(qh), axw=V().crossVectors(fw,nw).normalize();
     for(let i=1;i<=5;i++){ let q=qh.clone(), at=wr.clone().add(child("wrist"+e,qh,`finger${i}-1${e}`)); const cu=(a.cu||CU[a.h]||CU.w)[i-1]; for(let j=1;j<=3;j++){ const n=`finger${i}-${j}${e}`; if(i===1){ if(j===1){ const td=B["finger1-2"+e].h.clone().sub(B["finger1-1"+e].h).normalize().applyQuaternion(qh), ra=V().crossVectors(nw,fw).multiplyScalar(-s), tg=fw.clone().multiplyScalar(.62).addScaledVector(nw,.62).addScaledVector(ra,.28).normalize(); q=ID().slerp(mr(td,tg),cu).multiply(q); a._ta=V().crossVectors(tg,V().addScaledVector(ra,-1)).normalize(); } else q=Q().setFromAxisAngle(a._ta,cu*(j===2?.55:.75)).multiply(q); } else q=Q().setFromAxisAngle(axw,cu*[1.25,1.6,1.05][j-1]).multiply(q); put(n,q,at); if(j<3) at=at.clone().add(child(n,q,`finger${i}-${j+1}${e}`)); } }
     const G=F.W[wi]; if(G){ G.visible=a.h==="w"; const gp=wr.clone().addScaledVector(fw,.080).addScaledVector(nw,.030); G.position.copy(gp); G.quaternion.copy(mr(V(0,1,0),cd)); G.dirW=cd; } });
   F.sk.update(); if(F.sk.boneTexture) F.sk.boneTexture.needsUpdate=true; }
 function light(F){ const n=night&&F.k==="sen"; F.sun.intensity=F.k==="pil"?1.5:n?.85:2.6; F.sun.color.set(n?0xffe2bd:0xfff1dd); F.hemi.intensity=F.k==="pil"?.62:n?.17:1.0; F.hemi.color.set(n?0x8fa6d8:0xc4d8f2); F.hemi.groundColor.set(n?0x6a5a48:0x8d867a); F.rim.intensity=n?.55:.7; F.NU.value=n?.34:0; F.floor.material.opacity=n?.5:.42; F.W.forEach(w=>{ w.lit.emissiveIntensity=n?2.6:.12; w.pl.intensity=n?1.1:0; }); RN.toneMappingExposure=n?.95:.92; }
 /* resplandor suave de la varita: círculo degradado que se estira a lo largo */
 let HL; const halo=()=>{ if(HL) return HL; HL=document.createElement("canvas"); HL.width=HL.height=128; const x=HL.getContext("2d"), d=x.createImageData(128,128); for(let j=0;j<128;j++) for(let i=0;i<128;i++){ const r=Math.min(1,Math.hypot(i-63.5,j-63.5)/63), k=(1-r)*(1-r), a=.34*Math.exp(-r*r*7)+.62*Math.exp(-r*r*90)+.10*k, o=(j*128+i)*4; d.data[o]=255; d.data[o+1]=100+110*Math.exp(-r*r*140); d.data[o+2]=24+90*Math.exp(-r*r*200); d.data[o+3]=255*Math.min(1,a*(1-r)); } x.putImageData(d,0,0); return HL; };
 /* dibuja todas las tarjetas visibles en un solo lienzo WebGL y las reparte */
 function draw(list,t){ const dp=Math.min(2,window.devicePixelRatio||1); list=list.filter(c=>c.clientWidth>8); if(!list.length) return; GEO=G3; const px=Math.min(720,Math.round(Math.max(...list.map(c=>c.clientWidth))*dp)), cols=Math.min(list.length,Math.max(1,Math.floor(4096/px))), rows=Math.ceil(list.length/cols), w=cols*px, h=rows*px;
   if(CV.width<w||CV.height<h||CV.width>w*2.2) RN.setSize(w,h,false); const H=CV.height; RN.setScissorTest(false); RN.clear(); RN.setScissorTest(true);
   list.forEach((c,i)=>{ const sig=S[c._id], F=FIG[sig.pil?"pil":"sen"], X=(i%cols)*px, Y=Math.floor(i/cols)*px; setPose(F,poseAt(sig,t),sig,t); light(F); RN.setViewport(X,H-Y-px,px,px); RN.setScissor(X,H-Y-px,px,px); RN.render(F.S,F.cam);
     c._g=F.W.map(G=>{ if(!G.visible) return null; const a=G.position.clone().addScaledVector(G.dirW,.07).project(F.cam), b=G.position.clone().addScaledVector(G.dirW,.405).project(F.cam); return [(a.x+1)/2,(1-a.y)/2,(b.x+1)/2,(1-b.y)/2]; }); });
   list.forEach((c,i)=>{ const sig=S[c._id], X=(i%cols)*px, Y=Math.floor(i/cols)*px; if(c.width!==px||c.height!==px){ c.width=px; c.height=px; } const x=c.getContext("2d"), n=night&&!sig.pil, bg=IMG["_"+(sig.pil?"cab":n?"noche":"dia")]; x.setTransform(1,0,0,1,0,0); if(bg) x.drawImage(bg,0,0,px,px); else { x.fillStyle=n?"#10151d":"#9aa3ab"; x.fillRect(0,0,px,px); }
     x.drawImage(CV,X,Y,px,px,0,0,px,px); if(sig.pil&&IMG._cabm) x.drawImage(IMG._cabm,0,0,px,px);
     if(n){ x.save(); x.globalCompositeOperation="lighter"; c._g.forEach(g=>{ if(!g) return; const [a,b,d,e]=g.map(v=>v*px), l=Math.hypot(d-a,e-b), r=.105*px; x.setTransform(1,0,0,1,a,b); x.rotate(Math.atan2(e-b,d-a)); const h=halo(); x.drawImage(h,0,0,64,128,-r,-r,r,2*r); x.drawImage(h,64,0,1,128,-.5,-r,l+1,2*r); x.drawImage(h,64,0,64,128,l,-r,r,2*r); }); x.restore(); }
     if(c._id==="m33"){ x.setTransform(px/200,0,0,px/200,0,0); motor(x,poseAt(sig,t)); } }); }
 return {load,draw,get ok(){ return ok; },set night(v){ night=v; },get night(){ return night; }}; })();
/* ---- montaje en la lámina ---- */
function init(){ const box=document.getElementById("marshalling"); if(!box||box._ma) return; box._ma=1;
  const st=document.createElement("style"); st.textContent=`#marshalling .mani{position:relative;aspect-ratio:1/1;background:#eef2f6}#marshalling .mani canvas{display:block;width:100%;height:100%}#marshalling .mani img{display:none}#marshalling.mofi .mani canvas{display:none}#marshalling.mofi .mani img{display:block}
#marshalling .mctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px;padding:8px 10px;border:1px solid var(--line,#d5dbe2);border-radius:6px;background:var(--paper,#fff);font-size:14px}
#marshalling .mctl .ml{font-weight:700;color:var(--muted,#5d6977);font-size:12px;letter-spacing:.06em;text-transform:uppercase;margin-right:2px}
#marshalling .mctl button{font:600 13px system-ui,sans-serif;min-height:34px;padding:5px 10px;border-radius:6px;border:1px solid var(--line,#c5ccd5);background:transparent;color:inherit;cursor:pointer}
#marshalling .mctl button[aria-pressed=true]{background:#ffc94d;border-color:#ffc94d;color:#12202f}#marshalling .mctl .sp{flex:1 1 auto}#marshalling .mbox{min-width:0;max-width:100%}@media (min-width:700px) and (min-height:600px){#marshalling .mctl{position:sticky;top:104px;z-index:4;box-shadow:0 6px 16px -8px rgba(12,28,44,.35)}}`;
  document.head.appendChild(st);
  const cards=[...box.querySelectorAll(".msig > img")]; if(!cards.length) return;
  const bar=document.createElement("div"); bar.className="mctl"; bar.setAttribute("role","group"); bar.setAttribute("aria-label","Animación de las señales");
  bar.innerHTML=`<span class="ml">Animación</span><button type="button" data-mp aria-pressed="false">⏸ Pausa</button><span class="ml" style="margin-left:6px">Velocidad</span><button type="button" data-ms="0.5" aria-pressed="false">0,5×</button><button type="button" data-ms="1" aria-pressed="true">1×</button><button type="button" data-ms="2" aria-pressed="false">2×</button><span class="ml" style="margin-left:6px" data-mnl>Luz</span><button type="button" data-mn="0" aria-pressed="true">Día</button><button type="button" data-mn="1" aria-pressed="false">Noche</button><span class="sp"></span><button type="button" data-mo aria-pressed="false">Ver figuras oficiales</button>`;
  const grids=[...box.querySelectorAll(".mgrid")], first=box.querySelector("h4.msg")||grids[0], end=grids[grids.length-1], wrap0=document.createElement("div"); wrap0.className="mbox"; if(first.dataset.o) wrap0.dataset.o=first.dataset.o;
  first.before(wrap0); wrap0.appendChild(bar); for(let n=wrap0.nextSibling;n;){ const q=n.nextSibling; wrap0.appendChild(n); if(n===end) break; n=q; }   // barra y figuras en un único bloque: el orden por LO (data-o) no puede separarlas
  const C=[]; cards.forEach(img=>{ const id=(img.getAttribute("src")||"").match(/m\d\d/); if(!id||!S[id[0]]) return; const wrap=document.createElement("div"); wrap.className="mani"; const c=document.createElement("canvas"); c.setAttribute("role","img"); c.setAttribute("aria-label","Animación · "+(img.getAttribute("alt")||"señal de marshalling")); img.replaceWith(wrap); wrap.appendChild(c); wrap.appendChild(img); c._id=id[0]; C.push(c); });
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  let run=!RM, sp=1, clock=0, last=0, raf=0; const vis=new Set();
  const drawVis=()=>{ if(D3.ok){ try{ D3.draw([...vis],clock); return; }catch(e){ try{ console.error('F0Marsh3',e); }catch(_){} } } vis.forEach(c=>{ try{ render(c,c._id,clock); }catch(e){ try{ console.error("F0Marsh",e); }catch(_){} } }); };
  const frame=now=>{ raf=0; if(!vis.size||document.hidden||box.classList.contains("mofi")) return; if(D3.ok&&last&&now-last<30){ raf=requestAnimationFrame(frame); return; } const dt=Math.min(.1,(now-(last||now))/1000); last=now; if(run) clock+=dt*sp; drawVis(); if(run) raf=requestAnimationFrame(frame); };
  const kick=()=>{ if(!raf){ last=0; raf=requestAnimationFrame(frame); } };
  let l3=0; const load3=()=>{ if(l3) return; l3=1; D3.load().then(()=>kick()).catch(e=>{ box.querySelectorAll('[data-mn],[data-mnl]').forEach(b=>b.hidden=true); try{ console.warn('marshalling 3D no disponible',e); }catch(_){} }); };
  const io="IntersectionObserver" in window?new IntersectionObserver(es=>{ es.forEach(e=>{ if(e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); if(vis.size) load3(); kick(); },{rootMargin:"80px"}):null;
  C.forEach(c=>{ if(io) io.observe(c); else vis.add(c); }); if(!io) load3();
  const bp=bar.querySelector("[data-mp]"), setRun=v=>{ run=v; bp.setAttribute("aria-pressed",String(!v)); bp.textContent=v?"⏸ Pausa":"▶ Reproducir"; kick(); };
  if(RM) setRun(false);
  bp.addEventListener("click",()=>setRun(!run));
  bar.querySelectorAll("[data-ms]").forEach(b=>b.addEventListener("click",()=>{ sp=+b.dataset.ms; bar.querySelectorAll("[data-ms]").forEach(o=>o.setAttribute("aria-pressed",String(o===b))); if(!run) setRun(true); }));
  bar.querySelectorAll('[data-mn]').forEach(b=>b.addEventListener('click',()=>{ D3.night=+b.dataset.mn; bar.querySelectorAll('[data-mn]').forEach(o=>o.setAttribute('aria-pressed',String(o===b))); if(!run) drawVis(); kick(); }));
  const bo=bar.querySelector("[data-mo]"); bo.addEventListener("click",()=>{ const on=!box.classList.contains("mofi"); box.classList.toggle("mofi",on); bo.setAttribute("aria-pressed",String(on)); bo.textContent=on?"Ver animaciones":"Ver figuras oficiales"; kick(); });
  document.addEventListener("visibilitychange",kick); window.addEventListener("resize",()=>{ drawVis(); });
  kick(); }
window.F0Marsh={init,S,render,D3};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();
