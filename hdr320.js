/* Cabecera ATPL · carrera de despegue y rotación de un A320neo.
   Avión y reflejo: fotogramas de Blender/Cycles (s/img/hdr320-*.webp) vistos por una cámara fija respecto al avión.
   Pista, luces y suelo: proyectados cada fotograma con ESA misma cámara, por eso casan. Solo plan ATPL; la Fase Inicial no carga nada de esto. */
(function(){
"use strict";
var A=24*Math.PI/180, CA=Math.cos(A), SA=Math.sin(A), D=85, H0=7, PX=14, FW=700, FH=266, FY=214, RH=150, RY=10;   // óptica del render
var PT=[{"nose":[528.3,200.5],"wl":[380.1,181.5],"lw":[409.3,177.6],"tipR":[188.7,141.6],"tipL":[403.0,133.6],"tail":[118.4,139.1],"bt":[354.7,126.7],"bb":[348.3,191.0],"exR":[308.0,194.3],"exL":[374.4,185.2],"mw":[350.0,218.2]},{"nose":[528.3,198.4],"wl":[380.1,179.4],"lw":[409.3,175.7],"tipR":[188.7,139.2],"tipL":[403.0,132.0],"tail":[118.4,137.4],"bt":[354.7,124.7],"bb":[348.3,189.0],"exR":[308.0,192.2],"exL":[374.4,183.3],"mw":[350.0,216.2]},{"nose":[527.7,191.3],"wl":[379.1,177.3],"lw":[408.3,173.8],"tipR":[186.1,140.5],"tipL":[401.1,132.9],"tail":[116.7,146.0],"bt":[352.1,124.3],"bb":[347.8,188.8],"exR":[307.4,192.2],"exL":[373.8,183.3],"mw":[350.3,216.0]},{"nose":[526.9,184.2],"wl":[377.9,175.3],"lw":[407.2,171.8],"tipR":[183.6,141.9],"tipL":[399.2,133.9],"tail":[115.3,154.6],"bt":[349.5,124.0],"bb":[347.2,188.6],"exR":[306.7,192.2],"exL":[373.2,183.3],"mw":[350.6,215.7]},{"nose":[525.7,177.0],"wl":[376.7,173.2],"lw":[406.0,169.8],"tipR":[181.1,143.2],"tipL":[397.3,134.8],"tail":[114.1,163.2],"bt":[346.8,123.6],"bb":[346.6,188.3],"exR":[306.1,192.0],"exL":[372.6,183.2],"mw":[350.8,215.2]},{"nose":[524.3,169.7],"wl":[375.4,170.9],"lw":[404.8,167.7],"tipR":[178.6,144.5],"tipL":[395.5,135.7],"tail":[113.2,171.7],"bt":[344.1,123.2],"bb":[346.0,187.9],"exR":[305.4,191.8],"exL":[372.0,183.0],"mw":[351.1,214.7]},{"nose":[522.7,162.6],"wl":[374.0,168.9],"lw":[403.5,165.8],"tipR":[176.2,146.0],"tipL":[393.6,136.8],"tail":[112.5,180.4],"bt":[341.4,123.1],"bb":[345.3,187.6],"exR":[304.7,191.7],"exL":[371.4,182.9],"mw":[351.2,214.2]},{"nose":[520.8,155.7],"wl":[372.6,167.1],"lw":[402.1,164.1],"tipR":[173.8,147.8],"tipL":[391.9,138.0],"tail":[112.0,189.2],"bt":[338.7,123.2],"bb":[344.7,187.5],"exR":[304.0,191.8],"exL":[370.8,183.0],"mw":[351.4,213.9]},{"nose":[518.8,149.2],"wl":[371.2,165.6],"lw":[400.8,162.7],"tipR":[171.5,150.1],"tipL":[390.2,139.5],"tail":[111.9,198.3],"bt":[336.1,123.6],"bb":[344.1,187.7],"exR":[303.4,192.3],"exL":[370.2,183.4],"mw":[351.7,213.8]},{"nose":[517.7,146.0],"wl":[370.5,164.9],"lw":[400.1,162.0],"tipR":[170.4,151.2],"tipL":[389.3,140.3],"tail":[111.9,202.9],"bt":[334.8,123.9],"bb":[343.8,187.8],"exR":[303.0,192.5],"exL":[369.9,183.6],"mw":[351.8,213.8]},{"nose":[517.7,146.0],"wl":[370.5,164.9],"lw":[400.1,162.0],"tipR":[170.4,151.2],"tipL":[389.3,140.3],"tail":[111.9,202.9],"bt":[334.8,123.9],"bb":[343.8,187.8],"exR":[303.0,192.5],"exL":[369.9,183.6],"mw":[351.8,213.8]},{"nose":[517.7,146.0],"wl":[370.5,164.9],"lw":[400.1,162.0],"tipR":[170.4,151.2],"tipL":[389.3,140.3],"tail":[111.9,202.9],"bt":[334.8,123.9],"bb":[343.8,187.8],"exR":[303.0,192.5],"exL":[369.9,183.6],"mw":[351.8,213.8]},{"nose":[517.7,146.0],"wl":[370.5,164.9],"lw":[400.1,162.0],"tipR":[170.4,151.2],"tipL":[389.3,140.3],"tail":[111.9,202.9],"bt":[334.8,123.9],"bb":[343.8,187.8],"exR":[303.0,192.5],"exL":[369.9,183.6],"mw":[351.8,213.8]},{"nose":[517.7,146.0],"wl":[370.5,164.9],"lw":[400.1,162.0],"tipR":[170.4,151.2],"tipL":[389.3,140.3],"tail":[111.9,202.9],"bt":[334.8,123.9],"bb":[343.8,187.8],"exR":[303.0,192.5],"exL":[369.9,183.6],"mw":[351.8,213.8]},{"nose":[517.7,146.0],"wl":[370.5,164.9],"lw":[400.1,162.0],"tipR":[170.4,151.2],"tipL":[389.3,140.3],"tail":[111.9,202.9],"bt":[334.8,123.9],"bb":[343.8,187.8],"exR":[303.0,192.5],"exL":[369.9,183.6],"mw":[351.8,213.8]},{"nose":[517.7,146.0],"wl":[370.5,164.9],"lw":[400.1,162.0],"tipR":[170.4,151.2],"tipL":[389.3,140.3],"tail":[111.9,202.9],"bt":[334.8,123.9],"bb":[343.8,187.8],"exR":[303.0,192.5],"exL":[369.9,183.6],"mw":[351.8,213.8]}];
/* perfil: V1 y VR a los 12 s, 3°/s de rotación, al aire en 15 s; la pista acaba 90 m después */
var VR=12, LO=15, T=24, V0=22, V2=78, SVR=600, SLO=SVR+V2*3, END=SLO+92;
var cl=function(x,a,b){return x<a?a:x>b?b:x}, sm=function(a,b,x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)}, mx=function(a,b,k){return a+(b-a)*k};
function dist(t){ return t<VR? V0*t+(V2-V0)*t*t/(2*VR) : SVR+V2*(t-VR); }
function vel(t){ return t<VR? V0+(V2-V0)*t/VR : V2; }
function alt(t){ var u=t-LO; if(u<=0) return 0; return u<4? 1.75*u*u : 28+14*(u-4); }
function pitch(t){ var u=t-VR; if(u<=0) return 0; var p=u<.5? 3*u*u : .75+3*(u-.5); return p<13? p : 15-2*Math.exp(-(p-13)/2); }
function rnd(s){ return function(){ s=(s*16807)%2147483647; return s/2147483647; }; }

var cv,ctx,W=0,H=0,dpr=1,S=5,F,hz,cx,wy,sheet={},cache={},bg=null,mode="",raf=0,t0=0,last=0,frozen=null,mq=null,still=null,parts=[],perf={n:0,ms:0};
var PAL={
 dawn:{far:"#8d8272",near:"#3e4a2c",as0:"#c9a898",as1:"#565c69",as2:"#23272e",rub:"rgba(12,13,16,",wet:.36,mk:"rgba(236,234,228,",hill:"#8c8798",tree:"#3b3d3a",wall:"#a59a94",lit:"rgba(255,206,140,",li:.62,haze:"146,134,142",spr:"208,192,190"},
 dusk:{far:"#2a2630",near:"#0a0f0d",as0:"#6b4a50",as1:"#1c212e",as2:"#07090d",rub:"rgba(0,0,2,",wet:.50,mk:"rgba(196,198,206,",hill:"#2b2734",tree:"#0e0f16",wall:"#1d1e29",lit:"rgba(255,190,104,",li:1,haze:"52,46,64",spr:"150,148,168"}};
var COL={w:"255,240,212",r:"255,38,22",a:"255,168,44",g:"60,255,130",s:"226,238,255",l:"255,246,226",c:"255,178,96"}, GL={};
function mk(w,h){ var c=document.createElement("canvas"); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
function glow(k){ if(GL[k]) return GL[k]; var c=mk(64,64),g=c.getContext("2d"),r=g.createRadialGradient(32,32,0,32,32,32),q=COL[k];
  r.addColorStop(0,"rgba(255,255,255,1)"); r.addColorStop(.09,"rgba("+q+",.95)"); r.addColorStop(.24,"rgba("+q+",.30)"); r.addColorStop(.55,"rgba("+q+",.07)"); r.addColorStop(1,"rgba("+q+",0)"); g.fillStyle=r; g.fillRect(0,0,64,64); return GL[k]=c; }
function spill(k){ var n="_"+k; if(GL[n]) return GL[n]; var c=mk(24,64),g=c.getContext("2d"),q=COL[k],i=g.createImageData(24,64),d=i.data,v=q.split(",").map(Number);   // reflejo alargado sobre asfalto mojado
  for(var y=0;y<64;y++) for(var x=0;x<24;x++){ var u=(x-11.5)/12, b=Math.exp(-u*u*7)*Math.pow(1-y/64,1.7)*Math.min(1,y/3)*(.78+.22*Math.sin(y*1.9+Math.sin(x)*.8)), j=(y*24+x)*4; d[j]=v[0]; d[j+1]=v[1]; d[j+2]=v[2]; d[j+3]=255*cl(b,0,1); }
  g.putImageData(i,0,0); return GL[n]=c; }
function puff(k){ var n="p"+k; if(GL[n]) return GL[n]; var c=mk(96,96),g=c.getContext("2d"),R=rnd(77);
  for(var i=0;i<26;i++){ var a=R()*6.28,d=R()*24,x=48+Math.cos(a)*d,y=48+Math.sin(a)*d*.75,q=10+R()*14,r=g.createRadialGradient(x,y,0,x,y,q); r.addColorStop(0,"rgba("+PAL[k].spr+",.16)"); r.addColorStop(1,"rgba("+PAL[k].spr+",0)"); g.fillStyle=r; g.fillRect(0,0,96,96); } return GL[n]=c; }

/* fotograma reducido una sola vez a la resolución de pantalla (en dos pasos: sin dientes ni parpadeo) */
function spr(k,refl){ var id=mode+(refl?"r":"f")+k; if(cache[id]) return cache[id]; var im=sheet[mode]; if(!im||!im._ok) return null;
  var sw=FW, sh=refl?RH:FH, sx=(k%2)*FW, sy=refl? 8*FH+(k>>1)*RH : (k>>1)*FH, q=S*dpr/PX, src=im, c, g;
  while(q<.5){ c=mk(sw/2,sh/2); g=c.getContext("2d"); g.imageSmoothingQuality="high"; g.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height); src=c; sx=sy=0; sw=c.width; sh=c.height; q*=2; }
  c=mk(FW*S*dpr/PX,(refl?RH:FH)*S*dpr/PX); g=c.getContext("2d"); g.imageSmoothingQuality="high"; g.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height); return cache[id]=c; }
function load(m){ if(sheet[m]) return; var im=sheet[m]=new Image(), sk=sheet[m+"s"]=new Image(); im.decoding=sk.decoding="async"; im.onload=function(){ im._ok=1; if(still&&still.matches) once(); }; sk.onload=function(){ sk._ok=1; bg=null; if(still&&still.matches) once(); }; im.src="s/img/hdr320-"+m+".webp?v=1"; sk.src="s/img/hdr320-"+m+"-sky.webp?v=1"; }

/* horizonte: sierra, arbolado, terminal, hangares y torre en una tira con paralaje */
function skyline(){ var P=PAL[mode], w=W+520, h=Math.ceil(S*4.6), q0=dpr*.72, c=mk(w*q0,h*q0), g=c.getContext("2d"), R=rnd(11), x,i; g.scale(q0,q0);   // algo menos de resolución: queda desenfocado, como un fondo lejano
  var gr=function(a,b){ var q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,a); q.addColorStop(1,b); return q; };
  g.fillStyle=gr(P.hill,P.far); g.beginPath(); g.moveTo(0,h); for(x=0;x<=w;x+=6) g.lineTo(x,h-S*(1.15+.62*Math.sin(x*.0061+1)+.34*Math.sin(x*.017)+.16*Math.sin(x*.047+2)+.05*Math.sin(x*.19))); g.lineTo(w,h); g.fill();
  var dot=function(x,y,r,a){ g.fillStyle=P.lit+a+")"; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); };
  for(i=0;i<w/9;i++) dot(R()*w,h-S*(.12+R()*.62),.35+R()*.4,(.25+R()*.6)*P.li);
  var bld=function(x0,bw,bh,rows){ g.fillStyle=P.wall; g.fillRect(x0,h-bh,bw,bh); g.fillStyle="rgba(255,255,255,.10)"; g.fillRect(x0,h-bh,bw,.6); for(var r=0;r<rows;r++) for(var q=x0+2;q<x0+bw-3;q+=3.4) if(R()<.74){ g.fillStyle=P.lit+(.35+R()*.6)*P.li+")"; g.fillRect(q,h-bh+1.6+r*2.7,2.3,1.25); } };
  for(x=60;x<w;x+=300+R()*170){ var bw=70+R()*80, bh=S*(1.0+R()*.55); bld(x,bw,bh,2); bld(x+bw+8,26+R()*24,S*(.8+R()*.5),1); }
  for(x=250;x<w;x+=690){ g.fillStyle=P.wall; g.fillRect(x-1.2,h-S*3.2,2.4,S*3.2); g.beginPath(); g.moveTo(x-2.2,h-S*3.2); g.lineTo(x-4.2,h-S*3.85); g.lineTo(x+4.2,h-S*3.85); g.lineTo(x+2.2,h-S*3.2); g.fill(); g.fillStyle=P.lit+P.li+")"; g.fillRect(x-3.6,h-S*3.72,7.2,1.3); g.fillStyle="rgba(255,50,40,.95)"; g.beginPath(); g.arc(x,h-S*4.15,.9,0,7); g.fill(); }
  g.fillStyle=gr(P.tree,P.tree); g.beginPath(); g.moveTo(0,h); for(x=0;x<=w;x+=1.6) g.lineTo(x,h-S*(.20+.20*R()+.16*Math.abs(Math.sin(x*.021)))); g.lineTo(w,h); g.fill();
  return {c:c,w:w,h:h}; }
function build(){ var P=PAL[mode], c=mk(W*dpr,H*dpr), g=c.getContext("2d"), sk=sheet[mode+"s"]; g.scale(dpr,dpr); g.imageSmoothingQuality="high";
  if(sk&&sk._ok){ var k=Math.max(F/467.5,W/3000), w=3000*k; g.drawImage(sk,(W-w)/2,hz-254*k,w,260*k); if(mode==="dusk"){ var R=rnd(5); for(var i=0;i<W/16;i++){ g.fillStyle="rgba(220,230,255,"+(.15+R()*.5)+")"; g.fillRect(R()*W,R()*hz*.6,.8,.8); } } }
  else { g.fillStyle="rgb("+P.haze+")"; g.fillRect(0,0,W,H); }
  bg={sky:c,line:skyline(),mode:mode}; }

/* ---- proyección: X a lo largo de la pista desde el tren principal, Y hacia la cámara, altura h ---- */
var HZ=null, ox=0, Hc=H0, zf=1;
function dep(X,Y){ return D/zf-X*SA-Y*CA; }
function px(X,Y,d){ return cx+F*(X*CA-Y*SA)/d; }
function poly(X0,X1,Y0,Y1){ var XM=(D/zf-Math.max(Y0,Y1)*CA-9)/SA; X1=Math.min(X1,XM); X0=Math.max(X0,-2600); if(X1<=X0) return; var q=[[X0,Y0],[X1,Y0],[X1,Y1],[X0,Y1]], g=ctx; g.beginPath(); for(var i=0;i<4;i++){ var d=dep(q[i][0],q[i][1]), x=px(q[i][0],q[i][1],d), y=hz+F*Hc/d; i?g.lineTo(x,y):g.moveTo(x,y); } g.closePath(); g.fill(); }
function lamp(k,X,Y,z,r,a,wet,v){ var d=dep(X,Y); if(d<8) return; var x=px(X,Y,d); if(x<-60||x>W+60) return; var y=hz+F*(Hc-z)/d, q=F/d, R=Math.max(1.5,r*q), g=ctx;
  if(y>H+20) return; var bl=v? cl(Math.abs(px(X-v*.014,Y,dep(X-v*.014,Y))-x),0,46):0;   // estela por velocidad (obturador)
  g.globalAlpha=cl(a*(d>420?Math.exp(-(d-420)/900):1),0,1); g.drawImage(glow(k),x-R-bl/2,y-R,2*R+bl,2*R);
  if(wet){ var L=Math.min(34,wet*q*3.4), y2=hz+F*(Hc+z)/d; g.globalAlpha*=.62; g.drawImage(spill(k),x-R*.42-bl/2,y2-1,R*.84+bl,L); } }

/* parches, juntas y huellas de goma: dan la referencia de velocidad */
var TX=(function(){ var R=rnd(9),a=[],i; for(i=0;i<70;i++) a.push([R()*240,4+R()*34,(R()*2-1)*20,.25+R()*1.5,R()<.6?0:1,.05+R()*.16]); for(i=0;i<34;i++) a.push([R()*240,14+R()*46,(R()<.5?-1:1)*(3.2+R()*2.2),.3+R()*.5,0,.14+R()*.2]); return a; })();
var GR=(function(){ var R=rnd(21),a=[],i; for(i=0;i<90;i++){ var n=R()<.55; a.push([R()*300,8+R()*50,n? 31+R()*26 : -32-R()*170,.5+R()*3.2,R()<.5?0:1,.05+R()*.15]); } return a; })();
var FD=(function(){ var R=rnd(57),a=[],i; for(i=0;i<64;i++) a.push([R()*3000,90+R()*300,-(210+Math.pow(R(),1.6)*1500),50+R()*210,R()<.45?0:1,.10+R()*.22]); return a; })();
var CT=(function(){ var R=rnd(31),a=[]; for(var i=0;i<110;i++) a.push([R()*3000,-(230+R()*1500),R()]); return a; })();

function ground(t){ var P=PAL[mode], g=ctx, s=ox, i, X, q, v=vel(t);
  var a=g.createLinearGradient(0,hz,0,Math.max(H,hz+60)); a.addColorStop(0,P.far); a.addColorStop(.12,P.far); a.addColorStop(.5,P.near); a.addColorStop(1,P.near); g.fillStyle=a; g.fillRect(0,hz,W,H-hz);
  for(i=0;i<FD.length;i++){ q=FD[i]; X=((q[0]-s)%3000+3000)%3000-2300; g.fillStyle=(q[4]?(mode==="dawn"?"rgba(196,170,110,":"rgba(66,62,70,"):(mode==="dawn"?"rgba(34,52,26,":"rgba(0,4,4,"))+q[5]+")"; poly(X,X+q[1],q[2],q[2]+q[3]); }
  for(i=0;i<GR.length;i++){ q=GR[i]; X=((q[0]-s)%300+300)%300-150; g.fillStyle=(q[4]?(mode==="dawn"?"rgba(176,160,120,":"rgba(70,70,64,"):P.rub)+q[5]+")"; poly(X,X+q[1],q[2],q[2]+q[3]); if(i&1) poly(X-300,X-300+q[1],q[2],q[2]+q[3]); }
  // asfalto mojado: arriba refleja el horizonte, abajo se ve la textura
  var y0=hz+F*Hc/dep(0,-30), y1=hz+F*Hc/dep(0,30); a=g.createLinearGradient(0,y0,0,y1); a.addColorStop(0,P.as0); a.addColorStop(.42,P.as1); a.addColorStop(1,P.as2); g.fillStyle=a; poly(-2600,END-s+30,-30,30);
  for(i=0;i<TX.length;i++){ q=TX[i]; for(var n=-1;n<2;n++){ X=((q[0]-s)%240+240)%240-120+n*240; if(X+s>END) continue; g.fillStyle=(q[4]?"rgba("+P.haze+",":P.rub)+q[5]+")"; poly(X,X+q[1],q[2],q[2]+q[3]); } }
  g.fillStyle=P.mk+(mode==="dawn"?.86:.66)+")"; poly(-2600,END-s,-22.6,-21.7); poly(-2600,END-s,21.7,22.6);
  g.fillStyle=P.mk+(mode==="dawn"?.92:.74)+")"; for(X=Math.floor((s-420)/50)*50;X<s+240;X+=50) if(X+30<END-60) poly(X-s,X-s+30,-.45,.45);
  if(END-s<900){ for(i=0;i<6;i++){ poly(END-s-36,END-s-6,3+i*3,4.8+i*3); poly(END-s-36,END-s-6,-4.8-i*3,-3-i*3); } poly(END-s-420,END-s-360,6,12); poly(END-s-420,END-s-360,-12,-6); }
  return v; }
function lights(t,v,near){ var s=ox, X, d, k, K=mode==="dawn"?.86:1, Y, i;
  // eje cada 15 m: blanco → rojo/blanco alternas (900–300 m) → rojo (últimos 300 m); borde cada 60 m: blanco → ámbar (últimos 600 m)
  if(!near){ for(X=Math.floor((s-600)/15)*15;X<Math.min(END,s+230);X+=15){ d=END-X; k=d<=300?"r":d<=900?(Math.round(X/15)&1?"r":"w"):"w"; lamp(k,X-s,.8,.04,.62,.85*K,.9,v); } }
  for(X=Math.floor((s-1300)/60)*60;X<Math.min(END,s+230);X+=60){ k=END-X<=600?"a":"w"; if(!near) lamp(k,X-s,-25,.4,1.05,.95*K,1.5,v); else lamp(k,X-s,25,.4,1.05,K,1.5,v); }
  if(END-s<240&&END-s>-1500){ for(i=0;i<16;i++){ Y=-22.5+i*3; if((Y>0)===!!near) lamp("r",END-s+1,Y,.35,1.15,K,1.7,v); }
    if(!near) for(i=1;i<15;i++) for(var j=-2;j<3;j++) lamp("w",END-s+i*30,j*1.1,.5,.7,.8*K,0,v); } }
function city(){ var P=PAL[mode],i,q,X; for(i=0;i<CT.length;i++){ q=CT[i]; X=((q[0]-ox)%3000+3000)%3000-2200; lamp("c",X,q[1],1,1.6+q[2]*1.8,(.25+.5*q[2])*(mode==="dawn"?.4:1.25),0,0); } }

function draw(t){ var P=PAL[mode], g=ctx, i; if(!bg||bg.mode!==mode) build();
  ox=dist(t); var z=alt(t), up=sm(LO+.4,LO+6,t); Hc=H0+z; zf=1-.10*up; cx=cxb+W*mx(-.03,.05,sm(0,20,t));
  g.setTransform(dpr,0,0,dpr,0,0); g.globalAlpha=1; g.globalCompositeOperation="source-over"; g.drawImage(bg.sky,0,0,W,H);
  var par=-40-((ox*F*CA/1500)%440); g.drawImage(bg.line.c,par,hz-bg.line.h+.6,bg.line.w,bg.line.h);
  var v=ground(t); g.globalCompositeOperation="lighter"; if(z>1) { g.save(); city(); g.restore(); } lights(t,v,0);
  /* avión */
  var p=pitch(t), gr=cl((t-LO-2.2)/2.6,0,1), k, u, fr; if(gr>0){ u=9+gr*6; } else { var c=t<4? 0 : cl((t-4)/8,0,1); u=p<=0? c : p<14? 1+p/2 : 8+(p-14); }
  k=Math.min(15,Math.floor(u)); fr=u-k; if(k===15) fr=0; var ax=cx, ay=hz+S*H0*zf, wob=t<LO? Math.sin(t*31)*.10+Math.sin(t*47)*.06 : Math.sin(t*1.3)*.5*up; ay+=wob*(t<LO?cl(v/60,0,1):1)-up*3;
  var a=spr(k,0), b=fr>.01? spr(k+1,0):null, w=FW*S/PX*zf, h=FH*S/PX*zf, x0=ax-w/2, y0=ay-FY*S/PX*zf, m=function(n){ var q=PT[k][n], r=PT[Math.min(15,k+1)][n]; return [x0+mx(q[0],r[0],fr)*S/PX*zf, y0+mx(q[1],r[1],fr)*S/PX*zf]; };
  // entre dos fotogramas no se funde a secas: cada uno se gira y escala hasta la posición intermedia de morro y cola (sin doble imagen)
  var plane=function(im,n,al){ var N=PT[n].nose,Q=PT[n].tail,A0=m("nose"),B0=m("tail"),z0=S/PX*zf, ux=(N[0]-Q[0])*z0, uy=(N[1]-Q[1])*z0, vx=A0[0]-B0[0], vy=A0[1]-B0[1], L=ux*ux+uy*uy, c=(ux*vx+uy*vy)/L, e=(ux*vy-uy*vx)/L, nx=N[0]*z0, ny=N[1]*z0;
    g.save(); g.globalAlpha=al; g.transform(c,e,-e,c,A0[0]-c*nx+e*ny,A0[1]-e*nx-c*ny); g.drawImage(im,0,0,w,h); g.restore(); };
  var gy=hz+F*Hc/(D/zf), near=Math.exp(-z/5);                       // suelo bajo el tren
  if(a){
    g.globalCompositeOperation="source-over";
    if(near>.03){ // sombra de contacto y reflejo sobre el agua
      var sg=g.createRadialGradient(0,0,0,0,0,1); sg.addColorStop(0,"rgba(0,0,4,.62)"); sg.addColorStop(.6,"rgba(0,0,4,.28)"); sg.addColorStop(1,"rgba(0,0,4,0)"); g.save(); g.globalAlpha=near; g.translate(ax+S*.6,gy+S*.12); g.scale(S*15,S*1.25); g.fillStyle=sg; g.fillRect(-1,-1,2,2); g.restore();
      var rk=Math.min(9,k), ra=spr(rk,1), rb=rk<9&&fr>.01?spr(rk+1,1):null, ry=2*(gy)-ay-RY*S/PX*zf, rh=RH*S/PX*zf; if(ra){ g.globalAlpha=P.wet*near; g.drawImage(ra,x0+Math.sin(t*9)*.25,ry,w,rh); if(rb){ g.globalAlpha=P.wet*near*fr*.7; g.drawImage(rb,x0,ry,w,rh); } } }
    // haz de aterrizaje sobre el asfalto
    g.globalCompositeOperation="lighter"; if(near>.03){ var bx=px(34,2,dep(34,2)), by=hz+F*Hc/dep(34,2); var lg=g.createRadialGradient(0,0,0,0,0,1), li=mode==="dawn"?.20:.40; lg.addColorStop(0,"rgba(255,240,210,"+li+")"); lg.addColorStop(.5,"rgba(255,236,204,"+li*.35+")"); lg.addColorStop(1,"rgba(255,236,204,0)"); g.save(); g.globalAlpha=near; g.translate(bx,by); g.scale(S*17,S*1.9); g.fillStyle=lg; g.fillRect(-1,-1,2,2); g.restore(); }
    g.globalCompositeOperation="source-over"; g.globalAlpha=1; plane(a,k,1); if(b) plane(b,k+1,fr); g.globalAlpha=1;
    // calor de los dos motores: el propio lienzo ondulado en franjas finas
    haze(m("exL"),t,.55); haze(m("exR"),t,1);
    spray(t,v,m("mw"),m("nose"),near,gy);
    // luces del avión
    g.globalCompositeOperation="lighter"; var dk=mode==="dusk"?1:.8, R=S*zf, q, f, nl=function(n,c,r,al){ var o=m(n); r*=R; g.globalAlpha=cl(al,0,1); g.drawImage(glow(c),o[0]-r,o[1]-r,2*r,2*r); return o; }, mir=function(o,c,r,al){ if(near<.05) return; var y=2*gy-o[1]; g.globalAlpha=cl(al*near,0,1); r*=R; g.drawImage(spill(c),o[0]-r*.5,Math.max(gy-S*.6,y-r),r,r*3.2); };
    var ld=1-sm(LO+5,LO+8,t)*.6, tw=.93+.07*Math.sin(t*23); q=nl("wl","l",2.3,.8*ld*dk*tw); mir(q,"l",1.8,.8*dk); q=nl("lw","l",1.9,.6*ld*dk); if(gr<.4){ q=nl("nose","l",2.6,(1-gr*2.5)*dk*tw); mir(q,"l",1.9,.9*dk); }
    nl("tipR","g",1.5,.75*dk);
    var c1=t%1.05, st=(c1<.05||(c1>.13&&c1<.18))?1:0, c2=(t+.52)%1.05, bc=c2<.09?1:0;                                 // doble destello en puntas; anticolisión rojo
    if(st){ q=nl("tipR","s",4.2,1); mir(q,"s",2.4,.9); nl("tipL","s",3.2,.7); nl("tail","s",3.6,.9); if(near>.05){ g.globalAlpha=.16*near*dk; g.drawImage(glow("s"),m("tipR")[0]-S*13,gy-S*2.4,S*26,S*5.4); } }
    if(bc){ nl("bt","r",3.0,.95); q=nl("bb","r",3.4,.9); mir(q,"r",2.6,.9); }
  }
  g.globalCompositeOperation="lighter"; lights(t,v,1);
  // costura del bucle: atraviesa una capa de nubes y reaparece en cabecera
  var fg=Math.max(sm(T-2,T-.5,t),1-sm(.1,1.2,t)); g.globalCompositeOperation="source-over"; if(fg>.002){ var pf=puff(mode); for(i=0;i<9;i++){ var hh=H*(1.5+.5*(i%3)), xx=W+hh-((t*(420+60*i)+i*W/7)%(W+2*hh)); g.globalAlpha=Math.min(1,fg*1.25); g.drawImage(pf,xx,H*.34-hh*.5+(i%4-1.5)*8,hh*2.6,hh); } g.globalAlpha=fg; g.fillStyle="rgb("+P.haze+")"; g.fillRect(0,0,W,H); }
  g.globalAlpha=1; }
function haze(o,t,al){ var L=S*11, h=S*2.0, n=Math.max(8,Math.min(22,Math.round(L/2.4))), i, w=L/n, g=ctx, x, a, y=o[1]-h*.5; if(o[0]-L<0||o[0]>W||y<0||y+h+1>H) return;
  var sx=Math.round((o[0]-L)*dpr), sy=Math.round(y*dpr), sw=Math.ceil(L*dpr), sh=Math.ceil(h*dpr); if(!HZ||HZ.width!==sw||HZ.height!==sh){ HZ=mk(sw,sh); HZ._g=HZ.getContext("2d"); } HZ._g.globalCompositeOperation="copy"; HZ._g.drawImage(cv,sx,sy,sw,sh,0,0,sw,sh);   // una sola copia por motor: leer el propio lienzo en cada franja sería carísimo
  for(i=0;i<n;i++){ a=i/n; x=o[0]-(i+1)*w; var dy=Math.sin(i*1.35+t*34)*.62*(1-a)*al+Math.sin(i*.6-t*21)*.34*(1-a)*al; g.globalAlpha=.85*(1-a); g.drawImage(HZ,sw-(i+1)*w*dpr,0,w*dpr,sh,x,y+dy,w,h); }
  g.globalCompositeOperation="lighter"; g.globalAlpha=(mode==="dusk"?.22:.12)*al; g.drawImage(glow("c"),o[0]-S*5.4,o[1]-S*.9,S*7,S*1.8); g.globalCompositeOperation="source-over"; g.globalAlpha=1; }
function spray(t,v,mw,nw,near,gy){ var wheels=[[mw[0]-S*1.6,1,t<LO?1:Math.max(0,1-(t-LO)*1.6)],[nw[0],.55,t<VR+.3?1:Math.max(0,1-(t-VR-.3)*3)]], g=ctx, pf=puff(mode), i, j; for(j=0;j<2;j++){ var q=wheels[j], a0=q[2]*sm(24,60,v); if(a0<=0) continue; for(i=0;i<9;i++){ var u=((t*2.3+i/9)%1), r=S*(.5+3.0*u)*q[1]; g.globalAlpha=a0*.50*(1-u)*Math.min(1,u*8); g.drawImage(pf,q[0]-u*S*15*q[1]-r*1.5,gy-r*.85,r*3,r*1.3); } } g.globalAlpha=1; }

/* ---- tamaño, tema y bucle ---- */
var cxb=0;
function on(){ var d=document.documentElement; return d.classList.contains("p13")&&d.dataset.view&&d.dataset.view!=="test"; }
function fit(){ var w=cv.clientWidth,h=cv.clientHeight; if(!w||!h) return false; var r=document.querySelector(".top .row1"), y=r?r.offsetTop:0, rh=r?r.offsetHeight:48, d=Math.min(2,window.devicePixelRatio||1), m=mq&&mq.matches?"dusk":"dawn";
  if(w!==W||h!==H||d!==dpr||m!==mode||rh!==fit.rh){ W=w; H=h; dpr=d; mode=m; fit.rh=rh; cv.width=Math.round(w*d); cv.height=Math.round(h*d); S=cl(rh/16.3,2.9,5.4); F=S*D; wy=y+rh*.79; hz=wy-S*H0; cxb=W<=640? W*.52 : W*.56; cache={}; bg=null; cv.parentNode.style.setProperty("--hb",(y+rh)+"px"); load(m); } return true; }
function once(){ if(on()&&fit()) draw(frozen==null?13.6:frozen); }
function frame(now){ raf=requestAnimationFrame(frame); last=now; if(document.hidden||!on()) { t0=0; return; } if(frozen!=null) return; if(still&&still.matches){ if(!fit._s||W!==cv.clientWidth){ fit._s=1; once(); } return; }
  if(!fit()) return; if(!sheet[mode]._ok){ t0=0; draw(0); return; } if(!t0) t0=now; var a=performance.now(); try{ draw(((now-t0)/1000)%T); }catch(e){ if(!perf.e){ perf.e=1; try{ console.error("hdr320",e); }catch(_){} } } perf.n++; perf.ms+=performance.now()-a; }
function start(){ cv=document.getElementById("hdr320"); if(!cv||cv._on) return; cv._on=1; ctx=cv.getContext("2d",{alpha:false}); if(window.matchMedia){ mq=matchMedia("(prefers-color-scheme: dark)"); still=matchMedia("(prefers-reduced-motion: reduce)"); }
  raf=requestAnimationFrame(frame); setInterval(function(){ if(!document.hidden&&on()&&performance.now()-last>600){ cancelAnimationFrame(raf); raf=requestAnimationFrame(frame); } },500);
  document.addEventListener("visibilitychange",function(){ if(!document.hidden){ cancelAnimationFrame(raf); raf=requestAnimationFrame(frame); } }); }
window.F0Hdr={start:start,seek:function(t){ frozen=t; if(t==null){ t0=0; return; } if(on()&&fit()&&sheet[mode]._ok) draw(t); },perf:perf};
start();
})();
