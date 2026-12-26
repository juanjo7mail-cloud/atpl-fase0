/* Cabecera y mirador · despegue animado y fotorrealista: A320neo en ATPL, PA-28 en la Fase Inicial.
   Avión y reflejo: fotogramas de Blender/Cycles (s/img/to-*.webp) vistos por una cámara fija respecto al avión.
   Suelo: sombreador WebGL con ESA misma cámara (asfalto mojado, césped, marcas); si no hay WebGL, el mismo suelo en canvas 2D.
   Un solo motor para los dos lienzos: #toHero (Inicio) y #toBar (resto de pestañas). Solo dibuja el que se ve. */
(function(){
"use strict";
var A=24*Math.PI/180, CA=Math.cos(A), SA=Math.sin(A), VER="1";
var META={"pa28":{"px":130.0,"cw":986,"ch":378,"rh":337,"ox":620,"oy":358,"ry":18,"n":7,"nr":7,"g0":6,"f":[{"p":0,"nose":[2.743,-1.108],"wl":[2.189,-0.778],"tipR":[-2.63,-1.255],"tipL":[1.89,-1.49],"tail":[-3.69,-2.548],"bt":[-3.349,-2.691],"mw":[0.0,0.07],"nw":[1.73,0.139],"pc":[2.359,-1.114],"pt":[2.359,-2.109],"pf":[2.038,-1.08]},{"p":0,"nose":[2.743,-1.135],"wl":[2.189,-0.804],"tipR":[-2.63,-1.288],"tipL":[1.89,-1.51],"tail":[-3.69,-2.571],"bt":[-3.349,-2.715],"mw":[0.0,0.045],"nw":[1.73,0.113],"pc":[2.359,-1.14],"pt":[2.359,-2.135],"pf":[2.038,-1.108]},{"p":2,"nose":[2.708,-1.25],"wl":[2.166,-0.898],"tipR":[-2.677,-1.307],"tipL":[1.858,-1.522],"tail":[-3.754,-2.437],"bt":[-3.418,-2.592],"mw":[0.008,0.035],"nw":[1.738,0.037],"pc":[2.325,-1.241],"pt":[2.291,-2.235],"pf":[2.002,-1.212]},{"p":4,"nose":[2.667,-1.369],"wl":[2.138,-0.996],"tipR":[-2.725,-1.33],"tipL":[1.824,-1.537],"tail":[-3.814,-2.305],"bt":[-3.483,-2.473],"mw":[0.015,0.02],"nw":[1.743,-0.045],"pc":[2.285,-1.345],"pt":[2.219,-2.336],"pf":[1.962,-1.321]},{"p":6,"nose":[2.623,-1.481],"wl":[2.108,-1.088],"tipR":[-2.774,-1.345],"tipL":[1.789,-1.547],"tail":[-3.869,-2.168],"bt":[-3.545,-2.347],"mw":[0.022,0.009],"nw":[1.745,-0.122],"pc":[2.243,-1.442],"pt":[2.144,-2.429],"pf":[1.918,-1.423]},{"p":8,"nose":[2.575,-1.591],"wl":[2.075,-1.178],"tipR":[-2.824,-1.358],"tipL":[1.755,-1.555],"tail":[-3.922,-2.028],"bt":[-3.603,-2.218],"mw":[0.028,-0.001],"nw":[1.744,-0.199],"pc":[2.197,-1.538],"pt":[2.065,-2.519],"pf":[1.871,-1.522]},{"p":10,"nose":[2.525,-1.688],"wl":[2.039,-1.258],"tipR":[-2.872,-1.356],"tipL":[1.721,-1.554],"tail":[-3.968,-1.877],"bt":[-3.656,-2.079],"mw":[0.035,-0.002],"nw":[1.742,-0.265],"pc":[2.149,-1.622],"pt":[1.986,-2.595],"pf":[1.822,-1.609]}]},"a320":{"px":34.0,"cw":1292,"ch":418,"rh":363,"ox":687,"oy":400,"ry":40,"n":16,"nr":10,"g0":9,"f":[{"p":0,"nose":[12.735,-0.962],"wl":[2.15,-2.324],"tipR":[-11.524,-5.174],"tipL":[3.788,-5.741],"tail":[-16.547,-5.347],"bt":[0.338,-6.238],"bb":[-0.118,-1.644],"exR":[-3.0,-1.409],"exL":[1.741,-2.059],"mw":[0.0,0.3],"lw":[4.232,-2.597]},{"p":0,"nose":[12.735,-1.112],"wl":[2.15,-2.471],"tipR":[-11.524,-5.344],"tipL":[3.788,-5.859],"tail":[-16.547,-5.474],"bt":[0.338,-6.379],"bb":[-0.118,-1.782],"exR":[-3.0,-1.559],"exL":[1.741,-2.188],"mw":[0.0,0.159],"lw":[4.232,-2.735]},{"p":2,"nose":[12.694,-1.621],"wl":[2.076,-2.621],"tipR":[-11.706,-5.25],"tipL":[3.65,-5.794],"tail":[-16.665,-4.859],"bt":[0.15,-6.409],"bb":[-0.159,-1.8],"exR":[-3.047,-1.559],"exL":[1.703,-2.191],"mw":[0.021,0.141],"lw":[4.162,-2.874]},{"p":4,"nose":[12.632,-2.126],"wl":[1.994,-2.765],"tipR":[-11.885,-5.15],"tipL":[3.515,-5.724],"tail":[-16.765,-4.241],"bt":[-0.038,-6.432],"bb":[-0.2,-1.815],"exR":[-3.091,-1.559],"exL":[1.659,-2.191],"mw":[0.041,0.121],"lw":[4.085,-3.012]},{"p":6,"nose":[12.553,-2.641],"wl":[1.909,-2.918],"tipR":[-12.065,-5.056],"tipL":[3.382,-5.656],"tail":[-16.85,-3.626],"bt":[-0.226,-6.456],"bb":[-0.244,-1.835],"exR":[-3.138,-1.568],"exL":[1.618,-2.2],"mw":[0.059,0.088],"lw":[4.003,-3.156]},{"p":8,"nose":[12.453,-3.165],"wl":[1.815,-3.076],"tipR":[-12.244,-4.965],"tipL":[3.247,-5.594],"tail":[-16.918,-3.021],"bt":[-0.421,-6.485],"bb":[-0.288,-1.868],"exR":[-3.188,-1.585],"exL":[1.574,-2.215],"mw":[0.076,0.047],"lw":[3.915,-3.306]},{"p":10,"nose":[12.335,-3.671],"wl":[1.718,-3.221],"tipR":[-12.418,-4.856],"tipL":[3.118,-5.518],"tail":[-16.968,-2.4],"bt":[-0.615,-6.494],"bb":[-0.335,-1.885],"exR":[-3.238,-1.591],"exL":[1.526,-2.218],"mw":[0.088,0.015],"lw":[3.821,-3.441]},{"p":12,"nose":[12.203,-4.162],"wl":[1.615,-3.353],"tipR":[-12.588,-4.726],"tipL":[2.991,-5.429],"tail":[-16.997,-1.771],"bt":[-0.806,-6.488],"bb":[-0.382,-1.891],"exR":[-3.288,-1.585],"exL":[1.482,-2.212],"mw":[0.103,-0.009],"lw":[3.724,-3.565]},{"p":14,"nose":[12.059,-4.629],"wl":[1.515,-3.459],"tipR":[-12.747,-4.568],"tipL":[2.868,-5.318],"tail":[-17.009,-1.121],"bt":[-0.994,-6.453],"bb":[-0.424,-1.879],"exR":[-3.332,-1.553],"exL":[1.441,-2.185],"mw":[0.121,-0.012],"lw":[3.626,-3.665]},{"p":15,"nose":[11.979,-4.859],"wl":[1.462,-3.512],"tipR":[-12.826,-4.485],"tipL":[2.809,-5.262],"tail":[-17.006,-0.797],"bt":[-1.085,-6.435],"bb":[-0.444,-1.871],"exR":[-3.353,-1.538],"exL":[1.424,-2.171],"mw":[0.126,-0.015],"lw":[3.579,-3.715]},{"p":15,"nose":[11.979,-4.859],"wl":[1.462,-3.512],"tipR":[-12.826,-4.485],"tipL":[2.809,-5.262],"tail":[-17.006,-0.797],"bt":[-1.085,-6.435],"bb":[-0.444,-1.871],"exR":[-3.353,-1.538],"exL":[1.424,-2.171],"mw":[0.126,-0.015],"lw":[3.579,-3.715]},{"p":15,"nose":[11.979,-4.859],"wl":[1.462,-3.512],"tipR":[-12.826,-4.485],"tipL":[2.809,-5.262],"tail":[-17.006,-0.797],"bt":[-1.085,-6.435],"bb":[-0.444,-1.871],"exR":[-3.353,-1.538],"exL":[1.424,-2.171],"mw":[0.126,-0.015],"lw":[3.579,-3.715]},{"p":15,"nose":[11.979,-4.859],"wl":[1.462,-3.512],"tipR":[-12.826,-4.485],"tipL":[2.809,-5.262],"tail":[-17.006,-0.797],"bt":[-1.085,-6.435],"bb":[-0.444,-1.871],"exR":[-3.353,-1.538],"exL":[1.424,-2.171],"mw":[0.126,-0.015],"lw":[3.579,-3.715]},{"p":15,"nose":[11.979,-4.859],"wl":[1.462,-3.512],"tipR":[-12.826,-4.485],"tipL":[2.809,-5.262],"tail":[-17.006,-0.797],"bt":[-1.085,-6.435],"bb":[-0.444,-1.871],"exR":[-3.353,-1.538],"exL":[1.424,-2.171],"mw":[0.126,-0.015],"lw":[3.579,-3.715]},{"p":15,"nose":[11.979,-4.859],"wl":[1.462,-3.512],"tipR":[-12.826,-4.485],"tipL":[2.809,-5.262],"tail":[-17.006,-0.797],"bt":[-1.085,-6.435],"bb":[-0.444,-1.871],"exR":[-3.353,-1.538],"exL":[1.424,-2.171],"mw":[0.126,-0.015],"lw":[3.579,-3.715]},{"p":15,"nose":[11.979,-4.859],"wl":[1.462,-3.512],"tipR":[-12.826,-4.485],"tipL":[2.809,-5.262],"tail":[-17.006,-0.797],"bt":[-1.085,-6.435],"bb":[-0.444,-1.871],"exR":[-3.353,-1.538],"exL":[1.424,-2.171],"mw":[0.126,-0.015],"lw":[3.579,-3.715]}]}};
/* tiempos (s), velocidades (m/s) y pista. A320: V1/VR a los 12 s, al aire a los 15. PA-28: rota antes y sube despacio */
var AC={
 a320:{D:85,H0:7,RW:22.5,VR:12,LO:15,V0:22,V2:78,rate:3,pm:15,rem:92,amb:600,axis:1,gear:1,lk:1,alt:function(u){return u<4?1.75*u*u:28+14*(u-4)}},
 pa28:{D:22,H0:1.9,RW:15,VR:12,LO:14.6,V0:7,V2:30,rate:3,pm:9.5,rem:215,amb:200,axis:0,gear:0,lk:.42,alt:function(u){return u<3?.5*u*u:4.5+3*(u-3)}}};
var T=24;
var cl=function(x,a,b){return x<a?a:x>b?b:x}, sm=function(a,b,x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)}, mx=function(a,b,k){return a+(b-a)*k};
function rnd(s){ return function(){ s=(s*16807)%2147483647; return s/2147483647; }; }

var C,M,kind="",D,H0,END,cv,ctx,W=0,H=0,dpr=1,u=5,S=5,F,hz,cx,cxb=0,img={},cache={},bg=null,mode="",raf=0,t0=0,last=0,frozen=null,paused=false,mq=null,still=null,seen=true,ql=2,slow=0,heavy=0,perf={n:0,ms:0};
function dist(t){ return t<C.VR? C.V0*t+(C.V2-C.V0)*t*t/(2*C.VR) : C.SVR+C.V2*(t-C.VR); }
function vel(t){ return t<C.VR? C.V0+(C.V2-C.V0)*t/C.VR : C.V2; }
function alt(t){ var q=t-C.LO; return q<=0?0:C.alt(q); }
function pitch(t){ var q=t-C.VR, r=C.rate, a=C.pm-2; if(q<=0) return 0; var p=q<.5? r*q*q : r*(q-.25); return p<a? p : C.pm-2*Math.exp(-(p-a)/2); }
["a320","pa28"].forEach(function(k){ var c=AC[k]; c.SVR=c.VR*(c.V0+c.V2)/2; c.END=c.SVR+c.V2*(c.LO-c.VR)+c.rem; });

var PAL={
 dawn:{far:"#8d8272",near:"#3e4a2c",as0:"#c9a898",as1:"#565c69",as2:"#23272e",rub:"rgba(12,13,16,",wet:.42,mk:"rgba(236,234,228,",haze:"146,134,142",spr:"208,192,190",gl:{A:[.170,.178,.195],G:[.215,.265,.120],g:[.430,.400,.215],Z:[.640,.560,.530],M:[.90,.89,.86],k:.92}},
 dusk:{far:"#2a2630",near:"#0a0f0d",as0:"#6b4a50",as1:"#1c212e",as2:"#07090d",rub:"rgba(0,0,2,",wet:.55,mk:"rgba(196,198,206,",haze:"52,46,64",spr:"150,148,168",gl:{A:[.050,.054,.070],G:[.040,.054,.040],g:[.105,.095,.085],Z:[.165,.125,.165],M:[.60,.60,.64],k:.95}}};
var COL={w:"255,240,212",r:"255,38,22",a:"255,168,44",g:"60,255,130",s:"226,238,255",l:"255,246,226",c:"255,178,96"}, GL={};
function mk(w,h){ var c=document.createElement("canvas"); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
function glow(k){ if(GL[k]) return GL[k]; var c=mk(128,128),g=c.getContext("2d"),r=g.createRadialGradient(64,64,0,64,64,64),q=COL[k];
  r.addColorStop(0,"rgba(255,255,255,1)"); r.addColorStop(.08,"rgba("+q+",.95)"); r.addColorStop(.22,"rgba("+q+",.30)"); r.addColorStop(.55,"rgba("+q+",.07)"); r.addColorStop(1,"rgba("+q+",0)"); g.fillStyle=r; g.fillRect(0,0,128,128); return GL[k]=c; }
function spill(k){ var n="_"+k; if(GL[n]) return GL[n]; var c=mk(24,64),g=c.getContext("2d"),q=COL[k],i=g.createImageData(24,64),d=i.data,v=q.split(",").map(Number);   // reflejo alargado sobre asfalto mojado
  for(var y=0;y<64;y++) for(var x=0;x<24;x++){ var a=(x-11.5)/12, b=Math.exp(-a*a*7)*Math.pow(1-y/64,1.7)*Math.min(1,y/3)*(.78+.22*Math.sin(y*1.9+Math.sin(x)*.8)), j=(y*24+x)*4; d[j]=v[0]; d[j+1]=v[1]; d[j+2]=v[2]; d[j+3]=255*cl(b,0,1); }
  g.putImageData(i,0,0); return GL[n]=c; }
function puff(k){ var n="p"+k; if(GL[n]) return GL[n]; var c=mk(96,96),g=c.getContext("2d"),R=rnd(77);
  for(var i=0;i<26;i++){ var a=R()*6.28,d=R()*24,x=48+Math.cos(a)*d,y=48+Math.sin(a)*d*.75,q=10+R()*14,r=g.createRadialGradient(x,y,0,x,y,q); r.addColorStop(0,"rgba("+PAL[k].spr+",.16)"); r.addColorStop(1,"rgba("+PAL[k].spr+",0)"); g.fillStyle=r; g.fillRect(0,0,96,96); } return GL[n]=c; }

/* ---- imágenes ---- */
function pic(n){ var i=img[n]; if(!i){ i=img[n]=new Image(); i.decoding="async"; i.onload=function(){ i._ok=1; bg=null; }; i.onerror=function(){ if((i._r=(i._r||0)+1)<4) setTimeout(function(){ i.src="s/img/to-"+n+".webp?v="+VER+"&r="+i._r; },1500*i._r); }; i.src="s/img/to-"+n+".webp?v="+VER; } return i; }
function need(){ var a=pic(kind+"-"+mode), b=pic("sky-"+(cv.id==="toHero"?"h-":"")+mode), c=pic("line-"+mode); return a._ok&&b._ok&&c._ok; }
/* fotograma: en la barra se reduce una sola vez a su tamaño (en dos pasos, sin dientes); en el mirador se usa la hoja directamente */
function spr(k,refl){ var im=img[kind+"-"+mode], h=refl?M.rh:M.ch, X=(k%2)*M.cw, Y=refl? Math.ceil(M.n/2)*M.ch+(k>>1)*M.rh : (k>>1)*M.ch, q=S*dpr/M.px; if(q>=.5) return {i:im,x:X,y:Y,w:M.cw,h:h};
  var id=(refl?"r":"f")+k; if(cache[id]) return cache[id]; var sw=M.cw, sh=h, src=im, c, g;
  while(q<.5){ c=mk(sw/2,sh/2); g=c.getContext("2d"); g.imageSmoothingQuality="high"; g.drawImage(src,X,Y,sw,sh,0,0,c.width,c.height); src=c; X=Y=0; sw=c.width; sh=c.height; q*=2; }
  c=mk(M.cw*S*dpr/M.px,h*S*dpr/M.px); g=c.getContext("2d"); g.imageSmoothingQuality="high"; g.drawImage(src,X,Y,sw,sh,0,0,c.width,c.height); return cache[id]={i:c,x:0,y:0,w:c.width,h:c.height}; }
function put(s,x,y,w,h){ ctx.drawImage(s.i,s.x,s.y,s.w,s.h,x,y,w,h); }
function build(){ var hero=cv.id==="toHero", c=mk(W*dpr,Math.ceil(hz)*dpr), g=c.getContext("2d"), sk=img["sky-"+(hero?"h-":"")+mode], ln=img["line-"+mode], f=hero?1850:467.5, base=hero?612:254, k=Math.max(F/f,W/sk.width,hz/base), w=sk.width*k; g.scale(dpr,dpr); g.imageSmoothingQuality="high"; g.drawImage(sk,(W-w)/2,hz-base*k,w,sk.height*k);
  if(mode==="dusk"){ var R=rnd(5); for(var i=0;i<W*hz/900;i++){ g.fillStyle="rgba(220,230,255,"+(.12+R()*.4)+")"; g.fillRect(R()*W,R()*hz*.55,.9,.9); } }
  var ls=F/1500/1.3, lw=ln.width*ls, lh=ln.height*ls, L=mk(lw*dpr,lh*dpr), q=L.getContext("2d"); q.imageSmoothingQuality="high"; if(ls*dpr<.5){ var m=mk(ln.width/2,ln.height/2), z=m.getContext("2d"); z.imageSmoothingQuality="high"; z.drawImage(ln,0,0,m.width,m.height); q.drawImage(m,0,0,L.width,L.height); } else q.drawImage(ln,0,0,L.width,L.height);
  bg={sky:c,line:L,lw:lw,lh:lh}; if(G) G.sky(c); }

/* ---- proyección: X a lo largo de la pista desde el tren principal, Y hacia la cámara ---- */
var ox=0, Hc=7, zf=1;
function dep(X,Y){ return D/zf-X*SA-Y*CA; }
function px(X,Y,d){ return cx+F*(X*CA-Y*SA)/d; }
function poly(X0,X1,Y0,Y1){ var XM=(D/zf-Math.max(Y0,Y1)*CA-D*.1)/SA; X1=Math.min(X1,XM); X0=Math.max(X0,-2600); if(X1<=X0) return; var q=[[X0,Y0],[X1,Y0],[X1,Y1],[X0,Y1]], g=ctx; g.beginPath(); for(var i=0;i<4;i++){ var d=dep(q[i][0],q[i][1]), x=px(q[i][0],q[i][1],d), y=hz+F*Hc/d; i?g.lineTo(x,y):g.moveTo(x,y); } g.closePath(); g.fill(); }
function lamp(k,X,Y,z,r,a,wet,v){ var d=dep(X,Y); if(d<D*.1) return; var x=px(X,Y,d); if(x<-60||x>W+60) return; var y=hz+F*(Hc-z)/d, q=F/d*C.lk, R=Math.max(1.5,r*q), g=ctx;
  if(y>H+20) return; var bl=v? cl(Math.abs(px(X-v*.014,Y,dep(X-v*.014,Y))-x),0,u*9):0;   // estela por velocidad (obturador)
  g.globalAlpha=cl(a*(d>420?Math.exp(-(d-420)/900):1),0,1); g.drawImage(glow(k),x-R-bl/2,y-R,2*R+bl,2*R);
  if(wet){ var L=Math.min(u*7,wet*q*3.4), y2=hz+F*(Hc+z)/d; g.globalAlpha*=.62; g.drawImage(spill(k),x-R*.42-bl/2,y2-1,R*.84+bl,L); } }

/* ---- suelo en WebGL ---- */
var G=null, Gx=false;
var FS="precision highp float;uniform vec2 R,cs;uniform float g,hz,cx,F,Hc,Dz,ox,en,RW,bl,kw,sh;uniform vec3 cA,cG,cg,cZ,cM;uniform sampler2D N,K;"+
"float bx(float v,float h,float f){return 1.-smoothstep(h-f,h+f,abs(v));}"+
"void main(){vec2 p=vec2(gl_FragCoord.x/g,R.y-gl_FragCoord.y/g);float y=p.y;float d=F*Hc/max(y,.02);float r=(p.x-cx)*d/F;float e=Dz-d;float X=r*cs.x+e*cs.y;float Y=e*cs.x-r*cs.y;float s=X+ox;"+
"float fw=d/F,fv=d*d/(F*Hc);float fY=max(fw*cs.y,fv*cs.x)*.75+.012;float fX=max(fw*cs.x,fv*cs.y)*.75+bl*.5+.02;float aY=abs(Y);"+
"vec4 n1=texture2D(N,vec2(s/420.,Y/31.));vec4 n2=texture2D(N,vec2(s/150.,Y/7.3)+.37);vec4 n3=texture2D(N,vec2(s/64.,Y/2.1)+.11);vec4 n4=texture2D(N,vec2(s/2900.,Y/2100.)+.7);"+
"float near=exp(-d/(Dz*2.2));"+
/* césped: matas en tiras por la velocidad cerca y parcelas lejos */
"vec3 c=mix(cG,cg,clamp((n1.r-.36)*1.9,0.,1.)*.62);c*=.70+.60*n2.r;c*=mix(1.,.55+.9*n3.g,near);float pr=smoothstep(.44,.50,n4.r)-.55*smoothstep(.56,.60,n4.r);c=mix(c,mix(c*.72,cg*1.12,pr),smoothstep(180.,420.,d)*.62);"+
/* asfalto */
"float inr=bx(Y,RW+sh,fY)*(1.-smoothstep(en+30.-fX,en+30.+fX,s));vec3 a=cA*(.80+.40*n2.r)*(.86+.28*mix(.5,n3.g,near));a*=1.-.34*bx(aY-RW*.18,RW*.085,RW*.06)*smoothstep(.30,.62,n2.b);a*=1.-.35*(1.-smoothstep(.03,.03+fY*1.3,abs(mod(Y+RW*.1667,RW*.3333)-RW*.1667)))*clamp(.05/fY,0.,1.);a=mix(a,a*1.35+.02,bx(aY-RW-sh*.5,sh*.45,fY)*.5);"+
/* marcas gastadas */
"float in2=1.-smoothstep(en-fX,en+fX,s);float ds=abs(mod(s,50.)-15.);float m=bx(Y,.45,fY)*(1.-smoothstep(15.-fX*.6,15.+fX*.6,ds))*(1.-smoothstep(en-62.,en-60.,s));m=max(m,bx(aY-(RW-.45),.45,fY));"+
"float st=smoothstep(en-36.-fX,en-36.+fX,s)*(1.-smoothstep(en-6.-fX,en-6.+fX,s));m=max(m,st*bx(mod(aY-3.,3.)-.9,.9,fY)*step(2.9,aY)*step(aY,RW-1.6));m=max(m,bx(aY-RW*.4,RW*.12,fY)*smoothstep(en-420.-fX,en-420.+fX,s)*(1.-smoothstep(en-360.-fX,en-360.+fX,s)));"+
"a=mix(a,cM*(.74+.3*n2.g),m*in2*(.66+.34*smoothstep(.28,.5,n3.r)));"+
/* agua: película fina con charcos; más espejo cuanto más rasante */
"float si=Hc/sqrt(Hc*Hc+d*d+r*r);float fr=.03+.97*pow(1.-si,5.);float w=smoothstep(.40,.60,n1.b*.55+n2.r*.45);float rf=clamp(fr*mix(.42,1.05,w)*kw*1.15,0.,.93);float rp=(n3.r-.5)*(3.+y*.16)+(n2.g-.5)*2.;vec3 k=texture2D(K,vec2(clamp((p.x+rp*.5)/R.x,.002,.998),clamp(1.-(y+rp)*1./hz,.01,.985))).rgb;k*=mix(.50,1.,smoothstep(0.,F*.030,y));"+
"a=mix(a,k*.94,rf);c=mix(c,a,inr);c=mix(c,cZ,1.-exp(-max(d-Dz*1.6,0.)/1700.));gl_FragColor=vec4(c,1.);}";
function glInit(){ if(Gx) return; Gx=true; try{
  var c=document.createElement("canvas"), g=c.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:!/[?&]gl=1/.test(location.search),powerPreference:"high-performance"}); if(!g) return;
  var f=g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT); if(!f||f.precision<20) return;
  var sd=function(t,s){ var o=g.createShader(t); g.shaderSource(o,s); g.compileShader(o); if(!g.getShaderParameter(o,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, p=g.createProgram();
  g.attachShader(p,sd(g.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}")); g.attachShader(p,sd(g.FRAGMENT_SHADER,FS)); g.linkProgram(p); if(!g.getProgramParameter(p,g.LINK_STATUS)) throw new Error("link"); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p,0,"a"); var al=g.getAttribLocation(p,"a"); g.enableVertexAttribArray(al); g.vertexAttribPointer(al,2,g.FLOAT,false,0,0);
  // ruido enlazable de 256 px: r y b suaves, g fino
  var n=256, px4=new Uint8Array(n*n*4), R=rnd(1234), fbm=function(oc){ var o=new Float32Array(n*n), am=.5; oc.forEach(function(q){ var l=[],i; for(i=0;i<q*q;i++) l.push(R()); for(var y=0;y<n;y++) for(var x=0;x<n;x++){ var X=x/n*q,Y=y/n*q,a=X|0,b=Y|0,s=X-a,t=Y-b; s=s*s*(3-2*s); t=t*t*(3-2*t); var a1=(a+1)%q,b1=(b+1)%q; o[y*n+x]+=am*mx(mx(l[b*q+a],l[b*q+a1],s),mx(l[b1*q+a],l[b1*q+a1],s),t); } am*=.55; }); return o; }, r=fbm([5,11,23,47,97]), gg=fbm([41,83,131,197]), b=fbm([4,9,19,41]);
  for(var i=0;i<n*n;i++){ px4[i*4]=cl(r[i]*255/1.02*1.0,0,255); px4[i*4+1]=cl(gg[i]*255/.99,0,255); px4[i*4+2]=cl(b[i]*255/.99,0,255); px4[i*4+3]=255; }
  g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,g.createTexture()); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,n,n,0,g.RGBA,g.UNSIGNED_BYTE,px4); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR); var an=g.getExtension("EXT_texture_filter_anisotropic")||g.getExtension("WEBKIT_EXT_texture_filter_anisotropic"); if(an) g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,g.createTexture()); [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(q){ g.texParameteri(g.TEXTURE_2D,q[0],q[1]); });
  var U={},ul=function(k){ return U[k]===undefined?(U[k]=g.getUniformLocation(p,k)):U[k]; }, f1=function(k,v){ g.uniform1f(ul(k),v); }, f3=function(k,v){ g.uniform3f(ul(k),v[0],v[1],v[2]); }; g.uniform1i(ul("N"),0); g.uniform1i(ul("K"),1);
  c.addEventListener("webglcontextlost",function(){ G=null; });
  G={c:c,sky:function(s){ var m=mk(Math.min(1024,s.width),Math.min(512,s.height)); m.getContext("2d").drawImage(s,0,0,m.width,m.height); g.activeTexture(g.TEXTURE1); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,0); g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,m); },
   draw:function(v){ var h=H-hz, q=Math.min(dpr,cv.id==="toHero"?1:1.5)*(ql<1.5?.75:1), w=Math.round(W*q), hh=Math.round(h*q), P=PAL[mode].gl; if(c.width!==w||c.height!==hh){ c.width=w; c.height=hh; } g.viewport(0,0,w,hh); g.uniform2f(ul("R"),W,h); g.uniform2f(ul("cs"),CA,SA); f1("g",q); f1("hz",hz); f1("cx",cx); f1("F",F); f1("Hc",Hc); f1("Dz",D/zf); f1("ox",ox); f1("en",END); f1("RW",C.RW); f1("sh",C.RW>20?7:1.2); f1("bl",v*.012); f1("kw",P.k); f3("cA",P.A); f3("cG",P.G); f3("cg",P.g); f3("cZ",P.Z); f3("cM",P.M); g.drawArrays(g.TRIANGLES,0,3); ctx.drawImage(c,0,hz,W,h); }};
 }catch(e){ G=null; try{ console.warn("takeoff: sin WebGL",e.message); }catch(_){} } }
/* suelo de reserva en 2D */
var TX=(function(){ var R=rnd(9),a=[],i; for(i=0;i<70;i++) a.push([R()*240,4+R()*34,(R()*2-1)*.88,.25+R()*1.5,R()<.6?0:1,.05+R()*.16]); return a; })();
function ground2(){ var P=PAL[mode], g=ctx, s=ox, i, X, q, w=C.RW, a=g.createLinearGradient(0,hz,0,Math.max(H,hz+60)); a.addColorStop(0,P.far); a.addColorStop(.12,P.far); a.addColorStop(.5,P.near); a.addColorStop(1,P.near); g.fillStyle=a; g.fillRect(0,hz,W,H-hz);
  a=g.createLinearGradient(0,hz+F*Hc/dep(0,-w),0,hz+F*Hc/dep(0,w)); a.addColorStop(0,P.as0); a.addColorStop(.42,P.as1); a.addColorStop(1,P.as2); g.fillStyle=a; poly(-2600,END-s+30,-w-2,w+2);
  for(i=0;i<TX.length;i++){ q=TX[i]; for(var n=-1;n<2;n++){ X=((q[0]-s)%240+240)%240-120+n*240; if(X+s>END) continue; g.fillStyle=(q[4]?"rgba("+P.haze+",":P.rub)+q[5]+")"; poly(X,X+q[1],q[2]*w,q[2]*w+q[3]*w/22); } }
  g.fillStyle=P.mk+".8)"; poly(-2600,END-s,-w,-w+.9); poly(-2600,END-s,w-.9,w); for(X=Math.floor((s-420)/50)*50;X<s+240;X+=50) if(X+30<END-60) poly(X-s,X-s+30,-.45,.45); for(i=3;i<w-2;i+=3){ poly(END-s-36,END-s-6,i,i+1.8); poly(END-s-36,END-s-6,-i-1.8,-i); } }

function lights(v,near){ var s=ox, X, d, k, K=mode==="dawn"?.86:1, Y, i, e=C.RW+2.5;
  // eje cada 15 m (solo A320): blanco → rojo/blanco alternas (900–300 m) → rojo (últimos 300 m); borde cada 60 m: blanco → ámbar al final; extremo: rojo
  if(!near&&C.axis){ for(X=Math.floor((s-600)/15)*15;X<Math.min(END,s+230);X+=15){ d=END-X; k=d<=300?"r":d<=900?(Math.round(X/15)&1?"r":"w"):"w"; lamp(k,X-s,.8,.04,.62,.85*K,.9,v); } }
  for(X=Math.floor((s-1300)/60)*60;X<Math.min(END,s+230);X+=60){ k=END-X<=C.amb?"a":"w"; lamp(k,X-s,near?e:-e,.4,1.05,K,1.5,v); }
  if(END-s<240&&END-s>-1500){ for(i=0;i<16;i++){ Y=-C.RW+i*C.RW/7.5; if((Y>0)===!!near) lamp("r",END-s+1,Y,.35,1.15,K,1.7,v); }
    if(!near&&C.axis) for(i=1;i<15;i++) for(var j=-2;j<3;j++) lamp("w",END-s+i*30,j*1.1,.5,.7,.8*K,0,v); } }
var CT=(function(){ var R=rnd(31),a=[]; for(var i=0;i<110;i++) a.push([R()*3000,-(230+R()*1500),R()]); return a; })();
function city(){ var i,q,X; for(i=0;i<CT.length;i++){ q=CT[i]; X=((q[0]-ox)%3000+3000)%3000-2200; lamp("c",X,q[1],1,(1.6+q[2]*1.8)/C.lk,(.25+.5*q[2])*(mode==="dawn"?.3:1.1),0,0); } }

function draw(t){ if(!bg) build(); var P=PAL[mode], g=ctx, hero=cv.id==="toHero", i, KU=D/85;
  ox=dist(t); var z=alt(t), zn=z/KU, up=sm(C.LO+.4,C.LO+6,t), v=vel(t); Hc=H0+z; zf=1-.10*up; cx=cxb+W*(hero?mx(-.02,.02,sm(0,20,t)):mx(-.03,.05,sm(0,20,t)));
  g.setTransform(dpr,0,0,dpr,0,0); g.globalAlpha=1; g.globalCompositeOperation="source-over"; g.imageSmoothingQuality="high"; if(G) G.draw(v); if(!G) ground2(); g.drawImage(bg.sky,0,0,W,Math.ceil(hz));
  for(var par=-((W*.35+ox*F*CA/1500)%bg.lw);par<W;par+=bg.lw) g.drawImage(bg.line,par,hz-bg.lh+.8,bg.lw+.6,bg.lh);
  g.globalCompositeOperation="lighter"; if(z>1) city(); lights(v,0);
  /* fotograma: por cabeceo; antes de rotar, por alivio del amortiguador; después, por recogida del tren */
  var p=pitch(t), gr=C.gear?cl((t-C.LO-2.2)/2.6,0,1):0, N=M.f, k=0, fr=0; if(gr>0){ fr=M.g0+gr*(M.n-1-M.g0); k=Math.floor(fr); fr-=k; } else if(p<=0){ fr=t<4?0:cl((t-4)/8,0,1); if(fr>=1){ k=1; fr=0; } } else { k=1; while(k<M.g0-1&&N[k+1].p<=p) k++; fr=k<M.g0? cl((p-N[k].p)/(N[k+1].p-N[k].p),0,1):0; } if(k>=M.n-1){ k=M.n-1; fr=0; }
  var ax=cx, ay=hz+S*H0*zf, z1=S*zf, kn=Math.min(M.n-1,k+1); ay+=(t<C.LO?(Math.sin(t*31)*.10+Math.sin(t*47)*.06)*cl(v/C.V2,0,1)*(u/5):Math.sin(t*1.3)*.1*u*up)-up*.6*u;
  var m=function(n){ var q=N[k][n], r=N[kn][n]; return [ax+mx(q[0],r[0],fr)*z1, ay+mx(q[1],r[1],fr)*z1]; }, w=M.cw/M.px*z1, h=M.ch/M.px*z1, bx0=M.ox/M.px*z1, by0=M.oy/M.px*z1, n0=m("nose"), q0=m("tail");
  // entre dos fotogramas no se funde a secas: cada uno se gira y escala hasta la posición intermedia de morro y cola (sin doble imagen)
  var plane=function(n,al){ var A1=N[n].nose,B1=N[n].tail, ux=(A1[0]-B1[0])*z1, uy=(A1[1]-B1[1])*z1, vx=n0[0]-q0[0], vy=n0[1]-q0[1], L=ux*ux+uy*uy, c=(ux*vx+uy*vy)/L, e=(ux*vy-uy*vx)/L, nx=A1[0]*z1, ny=A1[1]*z1;
    g.save(); g.globalAlpha=al; g.transform(c,e,-e,c,n0[0]-c*nx+e*ny,n0[1]-e*nx-c*ny); put(spr(n,0),-bx0,-by0,w,h); g.restore(); };
  var gy=hz+F*Hc/(D/zf), near=Math.exp(-zn/5), rs=u*zf;                       // suelo bajo el tren
  g.globalCompositeOperation="source-over";
  if(near>.03){ // sombra de contacto y reflejo sobre el agua
    var sg=g.createRadialGradient(0,0,0,0,0,1); sg.addColorStop(0,"rgba(0,0,4,.58)"); sg.addColorStop(.6,"rgba(0,0,4,.26)"); sg.addColorStop(1,"rgba(0,0,4,0)"); g.save(); g.globalAlpha=near; g.translate(ax+u*.6,gy+u*.12); g.scale(u*15,u*1.25); g.fillStyle=sg; g.fillRect(-1,-1,2,2); g.restore();
    var rk=Math.min(M.nr-1,k), rh=M.rh/M.px*z1, ry=2*gy-ay-M.ry/M.px*z1; g.globalAlpha=P.wet*near*(rk<M.nr-1&&fr>.01?1-fr*.55:1); put(spr(rk,1),ax-bx0+Math.sin(t*9)*.05*u,ry,w,rh); if(rk<M.nr-1&&fr>.01){ g.globalAlpha=P.wet*near*fr*.75; put(spr(rk+1,1),ax-bx0,ry,w,rh); } 
    g.globalCompositeOperation="lighter"; var lx=34*KU, bx=px(lx,0,dep(lx,0)), by=hz+F*Hc/dep(lx,0), lg=g.createRadialGradient(0,0,0,0,0,1), li=mode==="dawn"?.18:.40; lg.addColorStop(0,"rgba(255,240,210,"+li+")"); lg.addColorStop(.5,"rgba(255,236,204,"+li*.35+")"); lg.addColorStop(1,"rgba(255,236,204,0)"); g.save(); g.globalAlpha=near; g.translate(bx,by); g.scale(u*17,u*1.9); g.fillStyle=lg; g.fillRect(-1,-1,2,2); g.restore(); }
  g.globalCompositeOperation="source-over"; g.globalAlpha=1; plane(k,1); if(fr>.01) plane(kn,fr); g.globalAlpha=1;
  if(kind==="a320"){ haze(m("exL"),t,.55); haze(m("exR"),t,1); } else prop(m("pc"),m("pt"),m("pf"),t);
  spray(t,v,m("mw"),m(C.gear?"nose":"nw"),gy);
  // luces del avión
  g.globalCompositeOperation="lighter"; var dk=mode==="dusk"?1:.8, q, nl=function(n,c,r,al){ var o=m(n); r*=rs; g.globalAlpha=cl(al,0,1); g.drawImage(glow(c),o[0]-r,o[1]-r,2*r,2*r); return o; }, mir=function(o,c,r,al){ if(near<.05) return; var y=2*gy-o[1]; g.globalAlpha=cl(al*near,0,1); r*=rs; g.drawImage(spill(c),o[0]-r*.5,Math.max(gy-u*.6,y-r),r,r*3.2); };
  var tw=.93+.07*Math.sin(t*23), c1=t%1.05, st=(c1<.05||(c1>.13&&c1<.18))?1:0, c2=(t+.52)%1.05, bc=c2<.09?1:0, a3=kind==="a320", ld=1-sm(C.LO+5,C.LO+8,t)*.6;
  q=nl("wl","l",a3?2.3:2.7,(a3?.8:1)*ld*dk*tw); mir(q,"l",1.8,.8*dk); if(a3){ nl("lw","l",1.9,.6*ld*dk); if(gr<.4){ q=nl("nose","l",2.6,(1-gr*2.5)*dk*tw); mir(q,"l",1.9,.9*dk); } }
  nl("tipR","g",1.5,.75*dk);                                 // doble destello en puntas; anticolisión rojo
  if(st){ q=nl("tipR","s",3.8,1); mir(q,"s",2.4,.9); nl("tipL","s",2.8,.7); if(a3) nl("tail","s",3.4,.9); if(near>.05){ g.globalAlpha=.13*near*dk; g.drawImage(glow("s"),m("tipR")[0]-u*13,gy-u*2.4,u*26,u*5.4); } }
  if(bc){ nl("bt","r",3.0,.95); if(a3){ q=nl("bb","r",3.4,.9); mir(q,"r",2.6,.9); } }
  lights(v,1);
  // costura del bucle: atraviesa una capa de nubes y reaparece en cabecera
  var fg=Math.max(sm(T-2,T-.5,t),1-sm(.1,1.2,t)); if(frozen==null&&!draw.once&&t<1.3) fg=0; else if(t>1.3) draw.once=1;   // la primera vez arranca limpio, sin niebla
  g.globalCompositeOperation="source-over"; if(fg>.002){ var pf=puff(mode); for(i=0;i<9;i++){ var hh=H*(1.5+.5*(i%3)), xx=W+hh-((t*(420+60*i)*(u/5)+i*W/7)%(W+2*hh)); g.globalAlpha=Math.min(1,fg*1.25); g.drawImage(pf,xx,H*.34-hh*.5+(i%4-1.5)*8,hh*2.6,hh); } g.globalAlpha=fg; g.fillStyle="rgb("+P.haze+")"; g.fillRect(0,0,W,H); }
  g.globalAlpha=1; }
/* disco de hélice: velo translúcido con dos palas borrosas que giran despacio (efecto estroboscópico real a 2 400 rpm) */
function prop(c,a,b,t){ var g=ctx, dn=mode==="dawn", i, j; g.save(); g.transform(b[0]-c[0],b[1]-c[1],a[0]-c[0],a[1]-c[1],c[0],c[1]); var r=g.createRadialGradient(0,0,.12,0,0,1); r.addColorStop(0,"rgba(20,22,28,.30)"); r.addColorStop(.7,"rgba(30,32,40,.13)"); r.addColorStop(.93,"rgba(210,205,190,.16)"); r.addColorStop(1,"rgba(210,205,190,0)"); g.fillStyle=r; g.beginPath(); g.arc(0,0,1,0,7); g.fill();
  for(j=0;j<2;j++) for(i=0;i<6;i++){ var q=t*7+j*Math.PI, w=.09+i*.09; g.fillStyle=dn?"rgba(26,28,34,.045)":"rgba(170,176,196,.035)"; g.beginPath(); g.moveTo(0,0); g.arc(0,0,.97,q-w,q+w); g.closePath(); g.fill(); } g.restore(); }
var HZ=null;
function haze(o,t,al){ var L=u*11, h=u*2.0, n=Math.max(8,Math.min(26,Math.round(L/2.4))), i, w=L/n, g=ctx, x, a, y=o[1]-h*.5; if(o[0]-L<0||o[0]>W||y<0||y+h+1>H) return;
  var sx=Math.round((o[0]-L)*dpr), sy=Math.round(y*dpr), sw=Math.ceil(L*dpr), sh=Math.ceil(h*dpr); if(!HZ||HZ.width!==sw||HZ.height!==sh){ HZ=mk(sw,sh); HZ._g=HZ.getContext("2d"); } HZ._g.globalCompositeOperation="copy"; HZ._g.drawImage(cv,sx,sy,sw,sh,0,0,sw,sh);   // una sola copia por motor
  var am=Math.min(1.5,.5+u*.05); for(i=0;i<n;i++){ a=i/n; x=o[0]-(i+1)*w; var dy=(Math.sin(i*1.35+t*34)*.62+Math.sin(i*.6-t*21)*.34)*(1-a)*al*am; g.globalAlpha=.8*(1-a); g.drawImage(HZ,sw-(i+1)*w*dpr,0,w*dpr,sh,x,y+dy,w+.3,h); }
  g.globalCompositeOperation="lighter"; g.globalAlpha=(mode==="dusk"?.20:.10)*al; g.drawImage(glow("c"),o[0]-u*5.4,o[1]-u*.9,u*7,u*1.8); g.globalCompositeOperation="source-over"; g.globalAlpha=1; }
function spray(t,v,mw,nw,gy){ var ks=C.gear?1:.55, wh=[[mw[0]-u*1.6,ks,t<C.LO?1:Math.max(0,1-(t-C.LO)*1.6)],[nw[0],.55*ks,t<C.VR+.3?1:Math.max(0,1-(t-C.VR-.3)*3)]], g=ctx, pf=puff(mode), i, j; for(j=0;j<2;j++){ var q=wh[j], a0=q[2]*sm(C.V2*.3,C.V2*.78,v); if(a0<=0) continue; for(i=0;i<9;i++){ var e=((t*2.3+i/9)%1), r=u*(.5+3.0*e)*q[1]; g.globalAlpha=a0*.46*(1-e)*Math.min(1,e*8); g.drawImage(pf,q[0]-e*u*15*q[1]-r*1.5,gy-r*.85,r*3,r*1.3); } } g.globalAlpha=1; }

/* ---- lienzo activo, tamaño, tema y bucle ---- */
function atpl(){ return document.documentElement.classList.contains("p13"); }
function pick(){ var v=document.documentElement.dataset.view, c=document.getElementById(!v||v==="test"?"toHero":"toBar"); if(c!==cv){ cv=c; ctx=c?c.getContext("2d",{alpha:false}):null; W=H=0; slow=0; } return !!c; }
function fit(){ if(!pick()) return false; var w=cv.clientWidth,h=cv.clientHeight; if(!w||!h) return false; var hero=cv.id==="toHero", r=document.querySelector(".top .row1"), y=r?r.offsetTop:0, rh=r?r.offsetHeight:48, d=Math.min(ql,window.devicePixelRatio||1), m=mq&&mq.matches?"dusk":"dawn", kd=atpl()?"a320":"pa28";
  if(w!==W||h!==H||d!==dpr||m!==mode||kd!==kind||rh!==fit.rh){ if(kd!==kind){ t0=0; draw.once=0; } W=w; H=h; dpr=d; mode=m; kind=kd; C=AC[kd]; M=META[kd]; D=C.D; H0=C.H0; END=C.END; fit.rh=rh; cv.width=Math.round(w*d); cv.height=Math.round(h*d); var wy;
    if(!hero){ u=cl(rh/16.3,2.9,5.4); wy=y+rh*.79; cxb=W<=640? W*.52 : W*.56; cv.parentNode.style.setProperty("--hb",(y+rh)+"px"); }
    else if(W<=760){ u=Math.min(W*.0245,12); wy=H*.51; cxb=W*.52; } else { var nr=W<1000; u=Math.min(W*(nr?.0134:.0142),H*.047); wy=H*.72; cxb=W*(nr?.758:.735); }
    S=u*85/D; F=u*85; hz=Math.round(wy-S*H0); cache={}; bg=null; } return true; }
function frame(now){ raf=requestAnimationFrame(frame); var dt=now-last; last=now; if(document.hidden||(frozen!=null)) { return; } if(!fit()) return;
  if(!need()){ t0=0; return; } if(cv.id==="toHero"&&!seen) return; if(!t0) t0=now; if(paused){ t0+=dt; if(bg) return; }
  if(G&&perf.n>3&&dt>55&&dt<900){ if(++heavy>7) G=null; } else if(heavy>0) heavy-=.25;   // WebGL emulado por procesador: suelo 2D
  if(dt>24&&dt<400) slow+=dt/33; else if(slow>0) slow-=.5; if(slow>60){ slow=0; if(dt<37&&ql<=1.5){} else if(ql>1) ql=ql>1.5?1.5:ql>1.25?1.25:1; else if(G&&perf.n&&dt>45) G=null; }   // si el equipo no llega a 60 fps, baja la resolución, no la fluidez
  var a=performance.now(); try{ draw(((now-t0)/1000)%T); if(!cv._on){ cv._on=1; cv.classList.add("on"); } }catch(e){ if(!perf.e){ perf.e=1; try{ console.error("takeoff",e); }catch(_){} } } perf.n++; perf.ms+=performance.now()-a; }
function kick(){ cancelAnimationFrame(raf); last=performance.now(); raf=requestAnimationFrame(frame); }
function start(){ if(window.matchMedia){ mq=matchMedia("(prefers-color-scheme: dark)"); still=matchMedia("(prefers-reduced-motion: reduce)"); } glInit();
  var h=document.getElementById("hero"), b=document.getElementById("toPause"); if(h&&window.IntersectionObserver) new IntersectionObserver(function(e){ seen=e[e.length-1].isIntersecting; }).observe(h);
  // con «Reducir movimiento» también se anima, pero se ofrece un botón para pararla
  if(b){ var lb=function(){ var en=(window.F0i18n&&F0i18n.get?F0i18n.get():document.documentElement.lang)!=="es"; b.setAttribute("aria-label",paused?(en?"Play the animation":"Reanudar la animación"):(en?"Pause the animation":"Pausar la animación")); b.textContent=paused?"▶":"❚❚"; }, sh=function(){ b.hidden=!(still&&still.matches); lb(); }; b.onclick=function(){ paused=!paused; lb(); }; sh(); if(still&&still.addEventListener) still.addEventListener("change",sh); }
  kick(); setInterval(function(){ if(!document.hidden&&performance.now()-last>600) kick(); },500);
  document.addEventListener("visibilitychange",function(){ if(!document.hidden) kick(); }); window.addEventListener("pageshow",kick); }
window.F0Takeoff={seek:function(t){ frozen=t; if(t==null){ t0=0; return; } if(fit()&&need()){ draw(t); cv.classList.add("on"); } else { frozen=null; } },perf:perf,info:function(){ return {kind:kind,mode:mode,cv:cv&&cv.id,gl:!!G,ql:ql,paused:paused}; }};
start();
})();
