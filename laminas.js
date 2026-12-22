/* Láminas visuales (solo ATPL): escena 3D renderizada (s/img/lam-*.webp, modelos propios) + etiquetas SVG bilingües ancladas a puntos 3D proyectados.
   Uso: <div class="atplx" data-ph="atpl"><div class="f0lam" data-lam="hold" data-o="21" data-noi18n></div></div>
   Una composición ancha (≥560 px) y otra vertical para móvil. Se construye con pw/lam/build.py (POS y V salen de ahí). */
(function(){
if(window.F0LAM) return;
var POS={"hold":{"w":{"s1":[742.4,454.1],"sl1":[412.8,429.1],"x1":[797.6,458.3],"s2":[849.8,374.3],"sl2":[313.4,338.6],"x2":[895.4,377.3],"s3":[937.5,361.6],"sl3":[236.5,316.3],"x3":[977.9,364.2],"s4":[1019.5,347.9],"sl4":[167.1,294.6],"x4":[1058.7,350.3],"s5":[1100.8,333.6],"sl5":[100.4,273.1],"x5":[1139.8,335.9],"c300":[540.3,353.7],"c300b":[542.3,438.9],"lvR":[1148.2,296.6],"lvL":[62.0,235.4],"c60":[1104.7,314.1],"c150":[854.4,328.2],"fix":[696.7,203.8],"out":[605.9,238.0],"inb":[582.3,198.2],"e0":[688.0,450.0],"e5":[1139.8,335.9],"e0l":[362.1,425.3],"e5l":[69.3,271.2],"area":[594.0,382.1],"b0":[795.3,396.0],"b5":[1128.8,281.3],"back":[631.9,173.4]},"t":{"s1":[264.0,476.1],"sl1":[-8.5,429.6],"x1":[310.9,484.1],"s2":[350.0,415.5],"sl2":[-93.8,346.7],"x2":[389.2,421.6],"s3":[424.6,411.1],"sl3":[-155.9,322.9],"x3":[459.9,416.5],"s4":[495.2,405.4],"sl4":[-211.6,300.4],"x4":[529.8,410.5],"s5":[566.1,398.9],"sl5":[-264.6,278.3],"x5":[601.0,404.0],"c300":[89.7,375.1],"c300b":[97.1,447.6],"lvR":[606.0,369.7],"lvL":[-296.7,244.9],"c60":[568.3,382.0],"c150":[350.9,375.9],"fix":[256.9,243.4],"out":[154.8,275.4],"inb":[158.6,231.4],"e0":[218.1,468.3],"e5":[601.0,404.0],"e0l":[-49.3,422.6],"e5l":[-288.6,274.9],"area":[166.1,395.8],"b0":[338.8,423.0],"b5":[629.9,345.4],"back":[248.2,197.3]}},"tri":{"w":{"A":[168.1,340.0],"C":[1101.8,462.1],"B":[953.9,333.8],"mAC":[620.8,396.9],"mCB":[1025.6,396.0],"mAB":[560.8,336.1],"plane":[519.9,324.1],"ext":[1180.7,334.0],"nose":[576.2,331.5],"arc90":[579.2,333.7],"arc98":[574.1,391.5],"arcm":[577.7,365.6]},"t":{"A":[97.6,383.9],"C":[505.8,439.3],"B":[445.9,382.9],"mAC":[297.6,409.6],"mCB":[475.3,410.5],"mAB":[271.5,382.9],"plane":[253.2,375.1],"ext":[518.7,383.9],"nose":[285.0,379.5],"arc90":[279.6,381.4],"arc98":[277.1,407.2],"arcm":[278.8,395.8]}},"load":{"w":{"c0":[150.0,251.0],"u0":[150.9,168.1],"rt0":[288.6,265.7],"lt0":[-1.3,234.8],"c1":[450.0,251.0],"u1":[491.6,183.8],"rt1":[568.7,332.1],"lt1":[326.7,166.7],"c2":[750.0,251.0],"u2":[808.6,197.5],"rt2":[848.3,359.4],"lt2":[651.6,142.4],"c3":[1050.0,251.0],"u3":[1124.1,214.5],"rt3":[1121.9,380.2],"lt3":[979.8,124.8],"g0":[150.0,561.1],"gb0":[150.0,651.5],"gt0":[150.0,470.6],"g1":[450.0,561.1],"gb1":[450.0,651.5],"gt1":[450.0,470.6],"g2":[750.0,561.1],"gb2":[750.0,651.5],"gt2":[750.0,470.6],"g3":[1050.0,561.1],"gb3":[1050.0,651.5],"gt3":[1050.0,470.6],"horizon":[600.0,337.5]},"t":{"c0":[148.6,129.3],"u0":[149.4,49.8],"rt0":[264.0,147.5],"lt0":[26.9,110.1],"c1":[451.4,129.3],"u1":[492.8,65.4],"rt1":[552.8,198.7],"lt1":[348.9,59.1],"c2":[148.6,472.1],"u2":[206.2,418.8],"rt2":[230.7,563.2],"lt2":[64.9,379.4],"c3":[451.4,472.1],"u3":[522.2,436.2],"rt3":[509.9,581.3],"lt3":[393.5,364.0],"g0":[148.6,280.7],"gb0":[148.6,345.9],"gt0":[148.6,215.6],"g1":[451.4,280.7],"gb1":[451.4,345.9],"gt1":[451.4,215.6],"g2":[148.6,623.6],"gb2":[148.6,688.7],"gt2":[148.6,558.4],"g3":[451.4,623.6],"gb3":[451.4,688.7],"gt3":[451.4,558.4],"horizon":[300.0,375.0]}},"met":{"w":{"T":[1059.4,243.7],"Q":[1055.5,423.2],"stT":[1049.8,107.7],"stB":[1049.8,522.2],"stL":[959.3,314.9],"stR":[1140.3,314.9],"zFl":[22.5,503.5],"zFm":[439.0,503.5],"zFr":[901.0,503.5],"zSl":[22.5,447.5],"zSm":[439.0,447.5],"zSr":[901.0,447.5],"zBl":[22.5,272.5],"zBm":[439.0,272.5],"zBr":[901.0,272.5],"zAl":[22.5,342.5],"zAm":[439.0,342.5],"zAr":[901.0,342.5],"z0l":[22.5,587.5],"z0m":[439.0,587.5],"z0r":[901.0,587.5],"sock":[152.0,485.5],"plane":[439.0,342.5],"rw":[482.1,664.9],"rain":[100.0,417.5],"few":[180.0,477.5],"sct":[600.0,430.8],"bkn":[600.0,223.1]},"t":{"T":[493.6,492.4],"Q":[490.9,616.4],"stT":[488.9,395.6],"stB":[488.9,682.6],"stL":[426.3,539.1],"stR":[551.6,539.1],"zFl":[10.0,458.9],"zFm":[402.7,458.9],"zFr":[584.0,458.9],"zSl":[10.0,410.6],"zSm":[402.7,410.6],"zSr":[584.0,410.6],"zBl":[10.0,259.5],"zBm":[402.7,259.5],"zBr":[584.0,259.5],"zAl":[10.0,320.0],"zAm":[402.7,320.0],"zAr":[584.0,320.0],"z0l":[10.0,531.4],"z0m":[402.7,531.4],"z0r":[584.0,531.4],"sock":[32.9,445.6],"plane":[402.7,320.0],"rw":[198.2,598.2],"rain":[127.4,384.7],"few":[72.1,436.5],"sct":[300.0,396.2],"bkn":[300.0,216.9]}},"eng":{"w":{"p1":[251.8,64.0],"g1":[272.7,275.9],"p2":[421.0,124.9],"g2":[430.4,306.7],"p3":[596.4,206.9],"g3":[596.6,349.0],"p4":[754.2,347.0],"g4":[750.9,415.3],"field":[985.4,554.8],"fa":[1190.4,676.2],"fb":[843.7,470.8],"sock":[1131.4,500.5],"sockb":[1122.3,553.6],"cable":[103.9,367.6],"cable2":[224.4,478.9],"td":[897.8,502.9],"w0":[1423.4,793.5],"w1":[1228.3,680.9],"farm":[424.4,429.6]},"t":{"p1":[171.4,192.0],"g1":[178.0,330.7],"p2":[238.8,242.3],"g2":[241.7,366.4],"p3":[300.6,314.4],"g3":[300.6,414.8],"p4":[331.2,433.7],"g4":[330.6,482.9],"field":[335.8,617.9],"fa":[340.9,738.8],"fb":[332.3,536.1],"sock":[443.8,630.3],"sockb":[441.1,671.7],"cable":[-25.6,380.4],"cable2":[-67.9,457.0],"td":[333.6,567.2],"w0":[347.0,864.1],"w1":[342.0,748.1],"farm":[112.7,449.8]}}}, V="13883db3";
var EN=function(){ return document.documentElement.lang==="en"; }, L=function(es,en){ return EN()?en:es; };
var BASE=/\/s\/[^\/]+\/?$/.test(location.pathname)?"":"s/";
var CSS='.atplx{display:contents}.f0lam{margin:16px 0;background:var(--paper);border:1px solid var(--line);border-radius:14px;overflow:hidden;min-width:0;box-shadow:0 1px 2px rgba(12,28,44,.06),0 10px 28px rgba(12,28,44,.10)}'
+'.f0lam .lmH{padding:14px 18px 12px}.f0lam .lmK{display:inline-block;font:700 12.5px/1 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.09em;color:var(--magenta);border:1.5px solid currentColor;border-radius:99px;padding:5px 10px 4px}'
+'.f0lam .lmT{font:700 27px/1.1 "Barlow Condensed",Barlow,sans-serif;color:var(--ink);margin:8px 0 2px;text-wrap:balance}.f0lam .lmS{color:var(--muted);font-size:15px;line-height:1.4;margin:0}'
+'.f0lam .lmC{position:relative;background:#33506c;aspect-ratio:16/9}.f0lam .lmC.t{aspect-ratio:4/5}.f0lam .lmC img,.f0lam .lmC svg{position:absolute;inset:0;width:100%;height:100%;display:block;margin:0;border:0;border-radius:0;max-width:none}'
+'.f0lam .lmC svg text{font-family:"Barlow Condensed",Barlow,"Arial Narrow",sans-serif!important;letter-spacing:0!important;text-transform:none;font-variant-numeric:normal!important;font-feature-settings:normal!important}'
+'.f0lam .lmG{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}.f0lam .lmG>div{padding:12px 14px 14px;border-left:1px solid var(--line);min-width:0}.f0lam .lmG>div:first-child{border-left:0}'
+'.f0lam .lmG h5{display:flex;gap:8px;align-items:center;margin:0 0 5px;font:700 17px/1.15 "Barlow Condensed",Barlow,sans-serif;color:var(--ink)}.f0lam .lmG h5 i{flex:none;width:23px;height:23px;border-radius:50%;background:#A3246F;color:#fff;font:700 14px/23px "Barlow Condensed",Barlow,sans-serif;text-align:center}'
+'.f0lam .lmG p{margin:0;font-size:14.5px;line-height:1.42;color:var(--ink)}'
+'.f0lam .lmB{display:flex;gap:12px;align-items:center;background:#10283E;color:#fff;padding:12px 18px}.f0lam .lmB svg{flex:none;width:26px;height:26px}.f0lam .lmB b{flex:none;font:700 17px/1.1 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.05em;color:#FFC24B}.f0lam .lmB span{font-size:15px;line-height:1.4;min-width:0}'
+'.f0lam.n .lmG{grid-template-columns:repeat(2,minmax(0,1fr))}.f0lam.n .lmG>div:nth-child(odd){border-left:0}.f0lam.n .lmG>div:nth-child(n+3){border-top:1px solid var(--line)}'
+'.f0lam.n .lmH{padding:12px 14px 10px}.f0lam.n .lmT{font-size:23px}.f0lam.n .lmG>div{padding:10px 12px 12px}.f0lam.n .lmG p{font-size:14px}.f0lam.n .lmB{padding:12px 14px;flex-wrap:wrap;gap:6px 10px}.f0lam.n .lmB span{flex:1 1 100%}';

/* ---------- piezas SVG ---------- */
var cx=document.createElement("canvas").getContext("2d"), FF='"Barlow Condensed",Barlow,"Arial Narrow",sans-serif';
function tw(t,fs,w){ cx.font=(w||700)+" "+fs+"px "+FF; return cx.measureText(t).width; }
function esc(t){ return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
var NAVY="#10283E", MAG="#A3246F";
/* etiqueta: caja con texto (1-2 líneas), número opcional y color de borde izquierdo. a: ancla s|m|e respecto a x; y = centro */
function lab(x,y,t,o){ o=o||{}; var fs=o.fs||25, ls=[].concat(t), n=o.n, pad=fs*.42, lh=fs*1.12, w=0; ls.forEach(function(s,i){ w=Math.max(w,tw(s,i&&o.f2?o.f2:fs,i?600:700)); });
  var nw=n?fs*1.3:0, W=w+pad*2+nw+(o.c?5:0), H=lh*ls.length+pad*.75, X=x-(o.a==="e"?W:o.a==="m"?W/2:0), Y=y-H/2, dk=o.dark!==false, tx=X+pad+nw+(o.c?5:0);
  var s='<g class="lmlb"><rect class="lmbx" x="'+X.toFixed(1)+'" y="'+Y.toFixed(1)+'" width="'+W.toFixed(1)+'" height="'+H.toFixed(1)+'" rx="'+(fs*.28).toFixed(1)+'" fill="'+(dk?NAVY:"#fff")+'" fill-opacity="'+(dk?.86:.95)+'"/>';
  if(o.c) s+='<rect x="'+X.toFixed(1)+'" y="'+Y.toFixed(1)+'" width="7" height="'+H.toFixed(1)+'" rx="3" fill="'+o.c+'"/>';
  if(n){ var r=fs*.56, nx=X+pad*.7+r+(o.c?5:0), ny=Y+H/2; s+='<circle cx="'+nx.toFixed(1)+'" cy="'+ny.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+MAG+'"/><text x="'+nx.toFixed(1)+'" y="'+(ny+fs*.31).toFixed(1)+'" text-anchor="middle" font-size="'+(fs*.88).toFixed(1)+'" font-weight="700" fill="#fff">'+n+'</text>'; }
  ls.forEach(function(q,i){ s+='<text x="'+tx.toFixed(1)+'" y="'+(Y+pad*.375+lh*(i+.79)).toFixed(1)+'" font-size="'+(i&&o.f2?o.f2:fs)+'" font-weight="'+(i?600:700)+'" fill="'+(dk?(i?"#CFE0EE":"#fff"):NAVY)+'">'+esc(q)+'</text>'; });
  return s+'</g>'; }
function lead(x1,y1,x2,y2,c){ return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+NAVY+'" stroke-opacity=".55" stroke-width="5" fill="none"/><path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+(c||"#fff")+'" stroke-width="2.4" fill="none"/><circle cx="'+x2+'" cy="'+y2+'" r="4.5" fill="'+(c||"#fff")+'" stroke="'+NAVY+'" stroke-opacity=".6" stroke-width="1.5"/>'; }
function txt(x,y,t,o){ o=o||{}; return '<text class="lmtx" x="'+x+'" y="'+y+'" text-anchor="'+(o.a||"middle")+'" font-size="'+(o.fs||22)+'" font-weight="700" fill="'+(o.c||"#fff")+'" stroke="'+NAVY+'" stroke-opacity=".75" stroke-width="'+(o.sw||4)+'" paint-order="stroke" stroke-linejoin="round">'+esc(t)+'</text>'; }
/* flecha con volumen: sombra + degradado + punta */
function vec(x1,y1,x2,y2,c,c2,w){ w=w||9; var dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=-uy,ny=ux,h=w*2.5,b=l-h; function p(a,k){ return (x1+ux*a+nx*k).toFixed(1)+" "+(y1+uy*a+ny*k).toFixed(1); }
  var d="M"+p(0,-w/2)+"L"+p(b,-w/2)+"L"+p(b,-w*1.25)+"L"+p(l,0)+"L"+p(b,w*1.25)+"L"+p(b,w/2)+"L"+p(0,w/2)+"Z";
  return '<path d="'+d+'" transform="translate(3 5)" fill="#04121e" opacity=".35"/><path d="'+d+'" fill="'+c+'" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M'+p(1,-w*.18)+"L"+p(b,-w*.18)+'" stroke="'+c2+'" stroke-width="'+(w*.24)+'" opacity=".85"/>'; }
function dim(x,y1,y2){ return '<path d="M'+x+' '+(y1+9)+'V'+(y2-9)+'" stroke="'+NAVY+'" stroke-opacity=".5" stroke-width="6"/><path d="M'+x+' '+(y1+9)+'V'+(y2-9)+'" stroke="#fff" stroke-width="3"/><path d="M'+x+' '+y1+'l-7 13h14zM'+x+' '+y2+'l-7 -13h14z" fill="#fff" stroke="'+NAVY+'" stroke-opacity=".5"/>'; }
function okta(x,y,r,n){ var a=n/8*2*Math.PI, s='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff"/>'; if(n>=8) return s+'<circle cx="'+x+'" cy="'+y+'" r="'+(r-2.5)+'" fill="'+NAVY+'"/>'; r-=2.5; return s+'<path d="M'+x+' '+y+'V'+(y-r)+'A'+r+' '+r+' 0 '+(a>Math.PI?1:0)+' 1 '+(x+Math.sin(a)*r).toFixed(1)+' '+(y-Math.cos(a)*r).toFixed(1)+'Z" fill="'+NAVY+'"/>'; }
function cap(W,H,t){ return '<text class="lmtx" x="'+(W-10)+'" y="'+(H-10)+'" text-anchor="end" font-size="'+(W>700?17:18)+'" font-weight="600" fill="#fff" fill-opacity=".92" stroke="'+NAVY+'" stroke-opacity=".6" stroke-width="3" paint-order="stroke">'+esc(t)+'</text>'; }

var CAT={paso:["PASO A PASO","STEP BY STEP"],dia:["DIAGRAMA ROTULADO","LABELLED DIAGRAM"],cal:["INFOGRAFÍA DE CÁLCULO","CALCULATION SHEET"]};
var BAN={rec:["RECUERDA","REMEMBER"],tru:["TRUCO SENASA","SENASA TIP"],err:["ERROR FRECUENTE","COMMON MISTAKE"]};
var LAM={
hold:{cat:"dia",t:["Esperas: cuánto margen tienes debajo","Holding: how much clearance is below you"],s:["Del área de espera al borde del buffer: de 300 m a 60 m en 5 NM","From the holding area to the edge of the buffer: 300 m down to 60 m in 5 NM"],
 alt:["Maqueta de terreno cortada con el circuito de espera y los escalones del margen de obstáculos","Cut-away terrain model with the holding pattern and the obstacle clearance steps"],
 g:[[["Área de espera","Holding area"],["El nivel mínimo libra los obstáculos por <b>300 m</b> (984 ft). En la primera milla del buffer, igual.","The minimum level clears obstacles by <b>300 m</b> (984 ft). The first mile of the buffer is the same."]],
    [["Buffer: 5 NM","Buffer: 5 NM"],["Rodea el área de espera. Margen por milla: <b>300, 150, 120, 90 y 60 m</b>.","It surrounds the holding area. Clearance per mile: <b>300, 150, 120, 90 and 60 m</b>."]],
    [["Borde exterior","Outer edge"],["Entre 4 y 5 NM el margen se queda en <b>60 m</b> (197 ft).","Between 4 and 5 NM the clearance is down to <b>60 m</b> (197 ft)."]],
    [["Montaña","Mountains"],["Sobre terreno alto sube hasta <b>600 m en total</b> (1969 ft), no 600 más.","Over high terrain it goes up to <b>600 m in total</b> (1969 ft), not 600 extra."]]],
 b:["tru",["300 m dentro del área de espera; 60 m solo en la última milla del buffer. Si la pregunta da una distancia, cuenta millas desde el borde del área.","300 m inside the holding area; 60 m only in the last mile of the buffer. If the question gives a distance, count miles from the edge of the area."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?25:23;
  if(w){ o+=lab(p.lvL[0]+30,p.lvL[1]-92,L("Nivel mínimo de espera","Minimum holding level"),{c:"#FFB02E",fs:23})+lead(p.lvL[0]+60,p.lvL[1]-73,p.lvL[0]+60,p.lvL[1]+2,"#FFB02E");
   o+=lab(p.fix[0]+34,p.fix[1]-92,L("Fijo · viraje a la derecha","Fix · right-hand turns"),{fs:23})+lead(p.fix[0]+48,p.fix[1]-73,p.fix[0]+3,p.fix[1]-8);
   o+=lab(p.c300[0]+14,p.c300[1]+54,"300 m · 984 ft",{n:1,fs:26});
   o+=lab(p.c150[0]-12,p.c150[1]+4,"150 m",{n:2,a:"e",fs:26});
   o+=lab(1188,p.c60[1]-122,"60 m · 197 ft",{n:3,a:"e",fs:26})+lead(1112,p.c60[1]-102,p.c60[0]+1,p.c60[1]-10);
   ["300","150","120","90","60"].forEach(function(t,i){ if(i) o+=txt(p["sl"+(i+1)][0],p["sl"+(i+1)][1]+27,t+(i===4?" m":""),{fs:22}); });
   o+=lab(150,560,L("Montaña: hasta 600 m en total","Mountains: up to 600 m in total"),{n:4,fs:23})+lead(176,540,152,372);
   var a=p.b0,b=p.x5; o+=lab(870,585,L("Buffer: 5 NM alrededor","Buffer: 5 NM all round"),{fs:23,c:"#35B7B0"})+lead(960,565,p.s2[0]+18,p.s2[1]+6,"#7FE0DA");
  } else { o+=lab(14,72,L("Nivel mínimo de espera","Minimum holding level"),{c:"#FFB02E",fs:f})+lead(34,91,34,p.lvL[1]+(34-p.lvL[0])/(p.lvR[0]-p.lvL[0])*(p.lvR[1]-p.lvL[1]),"#FFB02E");
   o+=lab(586,72,L("Fijo · viraje dcha.","Fix · right turns"),{fs:f,a:"e"})+lead(430,91,p.fix[0]+4,p.fix[1]-8);
   o+=lab(p.c300[0]+12,p.c300[1]+30,"300 m · 984 ft",{n:1,fs:f}); o+=lab(p.c150[0]-10,p.c150[1]-6,"150 m",{n:2,a:"e",fs:f});
   o+=lab(590,p.c60[1]-86,"60 m · 197 ft",{n:3,a:"e",fs:f})+lead(560,p.c60[1]-67,p.c60[0],p.c60[1]-8);
   ["","","120","90"].forEach(function(t,i){ if(t) o+=txt(p["s"+(i+1)][0],p["s"+(i+1)][1]+25,t,{fs:21}); });
   o+=lab(586,560,L("Montaña: hasta 600 m","Mountains: up to 600 m"),{n:4,a:"e",fs:f})+lead(540,541,540,452);
   o+=lab(14,640,L("Buffer: 5 NM alrededor","Buffer: 5 NM all round"),{fs:f,c:"#35B7B0"})+lead(250,621,p.s1[0],p.s1[1]+3,"#7FE0DA"); }
  return o+cap(W,H,L("Escala vertical exagerada","Vertical scale exaggerated")); }},
tri:{cat:"dia",t:["Triángulo de velocidades sobre la carta","Triangle of velocities on the chart"],s:["TR 090°, TAS 100 kt y viento 140°/20 kt: ¿qué rumbo pones?","TR 090°, TAS 100 kt and wind 140°/20 kt: what heading do you fly?"],
 alt:["Carta aeronáutica de papel con brújula, lápiz y los vectores aire, viento y suelo","Paper aeronautical chart with compass, pencil and the air, wind and ground vectors"],
 g:[[["Vector aire · 1 flecha","Air vector · 1 arrow"],["Hacia donde apunta el morro: <b>HDG 099° y TAS 100 kt</b>.","Where the nose points: <b>HDG 099° and TAS 100 kt</b>."]],
    [["Viento · 3 flechas","Wind · 3 arrows"],["Viene de 140°, así que empuja hacia <b>320°</b>. Empieza donde acaba el vector aire.","It comes from 140°, so it pushes towards <b>320°</b>. It starts where the air vector ends."]],
    [["Vector suelo · 2 flechas","Ground vector · 2 arrows"],["El resultado, de A a B: <b>TR 090° y GS 86 kt</b>.","The result, from A to B: <b>TR 090° and GS 86 kt</b>."]],
    [["Corrección (WCA)","Correction (WCA)"],["Cruzado: 20 × sen 50° = 15 kt. WCA = 15 × 60 / 100 = <b>9° a la derecha</b>.","Crosswind: 20 × sin 50° = 15 kt. WCA = 15 × 60 / 100 = <b>9° to the right</b>."]]],
 b:["tru",["El morro va hacia el viento y la deriva hacia el otro lado: WCA 9° a la derecha = 9° de deriva a la izquierda (port).","The nose goes into the wind and drift goes the other way: WCA 9° right = 9° of port (left) drift."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?27:23, a=p.arc90,b=p.arc98||p.arc99;
  o+='<path d="M'+a[0]+' '+a[1]+'Q'+(Math.max(a[0],b[0])+7)+' '+((a[1]+b[1])/2)+' '+b[0]+' '+b[1]+'" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M'+a[0]+' '+a[1]+'Q'+(Math.max(a[0],b[0])+7)+' '+((a[1]+b[1])/2)+' '+b[0]+' '+b[1]+'" fill="none" stroke="'+MAG+'" stroke-width="4" stroke-linecap="round"/>';
  if(w){ o+=lab(p.mAC[0]+230,p.mAC[1]+92,"HDG 099° · TAS 100 kt",{n:1,c:"#2F7BE0",fs:f,a:"m"})+lead(p.mAC[0]+230,p.mAC[1]+70,p.mAC[0]+230,p.mAC[1]+(p.C[1]-p.mAC[1])*230/(p.C[0]-p.mAC[0]));
   o+=lab(1186,p.mCB[1]-4,L("Viento 140°/20 kt","Wind 140°/20 kt"),{n:2,c:"#E0392E",fs:f,a:"e"});
   o+=lab(p.mAB[0]+110,p.mAB[1]-66,"TR 090° · GS 86 kt",{n:3,c:"#2FA35A",fs:f,a:"m"})+lead(p.mAB[0]+110,p.mAB[1]-44,p.mAB[0]+110,p.mAB[1]-5);
   o+=lab(b[0]-150,b[1]+92,"WCA 9°",{n:4,fs:f,a:"m"})+lead(b[0]-130,b[1]+70,p.arcm[0]-3,p.arcm[1]+3);
   o+=txt(p.A[0]-34,p.A[1]-16,"A",{fs:34})+txt(p.B[0]+4,p.B[1]-34,"B",{fs:34}); }
  else { o+=lab(p.mAC[0]-30,p.mAC[1]+82,"HDG 099° · TAS 100 kt",{n:1,c:"#2F7BE0",fs:f,a:"m"})+lead(p.mAC[0]-30,p.mAC[1]+62,p.mAC[0]-30,p.mAC[1]-3);
   o+=lab(588,p.C[1]+58,[L("Viento","Wind"),"140°/20 kt"],{n:2,c:"#E0392E",fs:f,f2:f,a:"e"})+lead(p.C[0]+22,p.C[1]+30,p.mCB[0]+3,p.mCB[1]+2);
   o+=lab(p.mAB[0]+112,p.mAB[1]-72,"TR 090° · GS 86 kt",{n:3,c:"#2FA35A",fs:f,a:"m"})+lead(p.mAB[0]+112,p.mAB[1]-52,p.mAB[0]+112,p.mAB[1]-4);
   o+=lab(14,p.A[1]-66,"WCA 9°",{n:4,fs:f})+lead(88,p.A[1]-46,p.arcm[0]-6,p.arcm[1]-1);
   o+=txt(p.A[0]-24,p.A[1]+34,"A",{fs:30})+txt(p.B[0]+16,p.B[1]-22,"B",{fs:30}); }
  return o; }},
load:{cat:"cal",t:["Factor de carga: lo que pesas al virar","Load factor: what you weigh in a turn"],s:["Viraje nivelado: n = 1 / cos φ y Vs en viraje = Vs × √n","Level turn: n = 1 / cos φ and stall speed in the turn = Vs × √n"],
 alt:["Cuatro avionetas vistas desde atrás a 0, 30, 45 y 60 grados de alabeo, cada una con su horizonte artificial","Four light aircraft seen from behind at 0, 30, 45 and 60 degrees of bank, each with its attitude indicator"],
 g:[[["0° · n = 1","0° · n = 1"],["Recto y nivelado: la sustentación iguala al peso. Ejemplo con <b>Vs = 50 kt</b>.","Straight and level: lift equals weight. Example with <b>Vs = 50 kt</b>."]],
    [["30° · n = 1,15","30° · n = 1.15"],["1 / cos 30° = 1,15. Vs = 50 × √1,15 = <b>54 kt</b> (+7 %).","1 / cos 30° = 1.15. Vs = 50 × √1.15 = <b>54 kt</b> (+7%)."]],
    [["45° · n = 1,41","45° · n = 1.41"],["1 / cos 45° = 1,41. Vs = 50 × √1,41 = <b>59 kt</b> (+19 %).","1 / cos 45° = 1.41. Vs = 50 × √1.41 = <b>59 kt</b> (+19%)."]],
    [["60° · n = 2","60° · n = 2"],["1 / cos 60° = 2: pesas el doble. Vs = 50 × √2 = <b>71 kt</b> (+41 %).","1 / cos 60° = 2: you weigh double. Vs = 50 × √2 = <b>71 kt</b> (+41%)."]]],
 b:["err",["A 60° la carga se dobla, pero la pérdida no: sube un 41 %. Fuerza → n; velocidad → √n.","At 60° the load doubles but the stall speed does not: it rises 41%. Force → n; speed → √n."]],
 d:function(v,p,W,H){ var o="",w=v==="w",u=w?74:42,n=[1,1.155,1.414,2],B=["0°","30°","45°","60°"],vs=[50,54,59,71],nt=[["n = 1","n = 1"],["n = 1,15","n = 1.15"],["n = 1,41","n = 1.41"],["n = 2","n = 2"]];
  for(var i=0;i<4;i++){ var c=p["c"+i],a=[0,30,45,60][i]*Math.PI/180,gt=p["gt"+i],k=u*n[i]; 
   o+=vec(c[0],c[1],c[0],c[1]+u,"#D3372D","#ffb3ab",w?9:8)+vec(c[0],c[1],c[0]+Math.sin(a)*k,c[1]-Math.cos(a)*k,"#2B9A55","#b8f0cc",w?9:8);
   if(w){ o+=lab(c[0],40,B[i],{n:i+1,fs:31,a:"m"}); o+=lab(c[0],gt[1]-44,[L(nt[i][0],nt[i][1])+" · Vs "+vs[i]+" kt"],{fs:25,a:"m",c:i===3?"#FFB02E":null}); if(i===0) o+=txt(c[0]+14,c[1]-u+16,L("Sustentación","Lift"),{a:"start",fs:22,c:"#C9F5D8"})+txt(c[0]+14,c[1]+u+2,L("Peso","Weight"),{a:"start",fs:22,c:"#FFD2CC"}); }
   else { var top=i<2?26:368; o+=lab(c[0]+138,top+4,B[i],{n:i+1,fs:26,a:"e"}); o+=lab(c[0],gt[1]-24,[L(nt[i][0],nt[i][1])+" · Vs "+vs[i]+" kt"],{fs:22,a:"m",c:i===3?"#FFB02E":null}); if(i===0) o+=txt(c[0]+13,c[1]-u+6,L("Sustentación","Lift"),{a:"start",fs:21,c:"#C9F5D8"})+txt(c[0]+13,c[1]+u-10,L("Peso","Weight"),{a:"start",fs:21,c:"#FFD2CC"}); } }
  return o; }},
met:{cat:"paso",t:["Leer un METAR y decidir si sales","Read a METAR and decide if you go"],s:["Del código al cielo: viento, visibilidad, nubes y margen VMC","From the code to the sky: wind, visibility, cloud and VMC margin"],
 alt:["Aeródromo con manga, tres capas de nubes, termómetro, barómetro y una avioneta 1000 ft por debajo de la capa BKN","Aerodrome with windsock, three cloud layers, thermometer, barometer and a light aircraft 1000 ft below the BKN layer"],
 g:[[["Viento y visibilidad","Wind and visibility"],["22012KT: viene de 220° a 12 kt. 8000: <b>8 km</b>. 9999 sería 10 km o más.","22012KT: from 220° at 12 kt. 8000: <b>8 km</b>. 9999 would be 10 km or more."]],
    [["Tiempo y nubes","Weather and cloud"],["-RA: lluvia débil. El techo es la capa BKN u OVC más baja: <b>BKN045 = 4500 ft</b>.","-RA: light rain. The ceiling is the lowest BKN or OVC layer: <b>BKN045 = 4500 ft</b>."]],
    [["Temperatura y QNH","Temperature and QNH"],["11/07: 11 °C y rocío 7 °C. Q1008: 1008 hPa. NOSIG: sin cambios significativos en 2 h.","11/07: 11 °C, dew point 7 °C. Q1008: 1008 hPa. NOSIG: no significant change in 2 h."]],
    [["Margen VMC","VMC margin"],["Aquí: 5 km, 1000 ft en vertical y 1500 m en horizontal. Bajo el BKN: <b>3500 ft máximo</b>.","Here: 5 km, 1000 ft vertically and 1500 m horizontally. Below the BKN: <b>3500 ft maximum</b>."]]],
 b:["err",["Las nubes del METAR van en pies sobre el aeródromo, no sobre el mar. Suma la elevación antes de elegir tu altitud.","METAR cloud heights are above the aerodrome, not above sea level. Add the elevation before choosing your altitude."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?24:21, M=w?["METAR LEXX 221000Z 22012KT 8000 -RA FEW012 SCT020 BKN045 11/07 Q1008 NOSIG"]:["METAR LEXX 221000Z 22012KT 8000","-RA FEW012 SCT020 BKN045","11/07 Q1008 NOSIG"];
  var yB=p.zBl[1], xr=w?p.stL[0]-14:600;
  if(w) o+=lab(24,38,M,{dark:false,fs:Math.min(32,32*1110/tw(M[0],32))}); else M.forEach(function(){}), o+=lab(14,64,M,{dark:false,fs:25,f2:25});
  o+='<path d="M0 '+yB+'H'+xr+'" stroke="'+NAVY+'" stroke-opacity=".45" stroke-width="6"/><path d="M0 '+yB+'H'+xr+'" stroke="#FFB02E" stroke-width="3" stroke-dasharray="14 9"/>';
  var ax=p.plane[0]+(w?0:0); o+=dim(ax,yB+2,p.plane[1]-(w?22:24)); 
  if(w){ o+=lab(24,yB+34,"BKN045 · "+L("techo 4500 ft","ceiling 4500 ft"),{n:2,fs:f,c:"#FFB02E"});
   o+=lab(ax+16,(yB+p.plane[1]-20)/2+4,"1000 ft",{fs:f}); o+=lab(ax+66,p.plane[1]+22,L("3500 ft: VMC sí","3500 ft: VMC, yes"),{n:4,fs:f,c:"#2FA35A"});
   o+=lab(p.zSm[0]+255,p.zS_y||p.zSl[1]+20,"SCT020",{fs:f,a:"m"}); o+=lab(p.zFm[0]+168,p.zFl[1]+10,"FEW012",{fs:f});
   o+=lab(p.sock[0]+40,p.sock[1]+64,["22012KT · 8 km","-RA"],{n:1,fs:f})+lead(p.sock[0]+60,p.sock[1]+34,p.sock[0]+6,p.sock[1]+8);
   o+=lab(p.stL[0]-12,p.stL[1]-26,"11 °C",{fs:f,a:"e",n:3})+lab(p.stL[0]-12,p.stL[1]+26,"QNH 1008",{fs:f,a:"e"}); 
   var x0=24,y0=H-28; }
  else { o+=lab(12,yB+30,"BKN045 · "+L("techo","ceiling"),{n:2,fs:f,c:"#FFB02E"}); o+=lab(ax+14,(yB+p.plane[1]-24)/2+2,"1000 ft",{fs:f}); o+=lab(588,p.plane[1]+44,L("3500 ft: VMC sí","3500 ft: VMC, yes"),{n:4,fs:f,a:"e",c:"#2FA35A"});
   o+=lab(300,p.zSl[1]+18,"SCT020",{fs:f,a:"m"}); o+=lab(222,p.zFl[1]+14,"FEW012",{fs:f});
   o+=lab(60,p.sock[1]+62,["22012KT","8 km · -RA"],{n:1,fs:f,f2:f})+lead(70,p.sock[1]+34,p.sock[0]+6,p.sock[1]+8);
   o+=lab(p.stL[0]-10,p.T[1]-16,"11 °C",{n:3,fs:f,a:"e"})+lab(p.stL[0]-10,p.Q[1]-6,"QNH 1008",{fs:f,a:"e"}); x0=12; y0=H-26; }
  var x=x0, r=w?12:11, T=[["FEW 1–2",2],["SCT 3–4",4],["BKN 5–7",6],["OVC 8",8]], ff=w?21:20, wd=14; T.forEach(function(t){ wd+=r*2+7+tw(t[0],ff)+15; }); wd-=3; o+='<g class="lmlb"><rect class="lmbx" x="'+x+'" y="'+(y0-19)+'" width="'+wd.toFixed(1)+'" height="38" rx="8" fill="'+NAVY+'" fill-opacity=".86"/>'; x+=12;
  T.forEach(function(t){ o+=okta(x+r,y0,r,t[1])+'<text x="'+(x+r*2+6).toFixed(1)+'" y="'+(y0+7)+'" font-size="'+ff+'" font-weight="700" fill="#fff">'+t[0]+'</text>'; x+=r*2+7+tw(t[0],ff)+15; }); o+='</g>';
  return o+cap(W,H,L("Aeródromo ficticio","Fictitious aerodrome")); }},
eng:{cat:"paso",t:["Fallo de motor: de 1500 ft al campo","Engine failure: from 1500 ft to the field"],s:["Qué hacer, y en qué orden, desde que se para el motor","What to do, and in what order, once the engine stops"],
 alt:["Paisaje agrícola con la senda de planeo de una avioneta en cuatro posiciones hasta un campo contra el viento","Farmland with a light aircraft's glide path in four positions down to a field, into wind"],
 g:[[["Mejor planeo","Best glide"],["Baja el morro, pon la velocidad del POH y compensa. Con planeo 9:1, 1500 ft dan <b>unas 2,2 NM</b> sin viento.","Lower the nose, fly the POH speed and trim. With a 9:1 glide, 1500 ft gives <b>about 2.2 NM</b> in still air."]],
    [["Elige campo","Pick a field"],["A tu alcance, llano, largo, sin cables y <b>contra el viento</b>. Decide pronto y mantenlo.","Within reach, flat, long, no wires and <b>into wind</b>. Decide early and stick to it."]],
    [["Reencendido","Restart"],["Solo si hay altura: tanque con combustible, bomba ON, mezcla rica, calefacción de carburador ON, magnetos.","Only with height to spare: tank with fuel, pump ON, mixture rich, carb heat ON, magnetos."]],
    [["Avisa y corta","Call and shut down"],["MAYDAY, 7700 y cinturones. Antes de tomar: combustible, mezcla y magnetos cortados; máster, tras los flaps.","MAYDAY, 7700 and harnesses. Before landing: fuel, mixture and magnetos off; master off after the flaps."]]],
 b:["rec",["Volar, navegar, comunicar. La lista del POH de tu avión manda; esta lámina te da el orden.","Aviate, navigate, communicate. Your aircraft's POH checklist rules; this sheet gives you the order."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?25:22, T=[["1500 ft",L("mejor planeo","best glide")],["1200 ft",L("elige campo","pick a field")],["800 ft",L("reencendido","restart")],["400 ft","MAYDAY · 7700"]];
  for(var i=0;i<4;i++){ var q=p["p"+(i+1)]; if(w) o+=lab(q[0]+[62,64,66,74][i],q[1]-[26,34,40,44][i],[T[i][0]+" · "+T[i][1]],{n:i+1,fs:f}); else o+=lab(q[0]+[52,48,44,42][i],q[1]-[40,14,10,8][i],[T[i][0],T[i][1]],{n:i+1,fs:f,f2:21}); }
  if(w){ o+=lab(p.field[0]-20,p.fa[1]>H?H-58:p.fa[1]-30,L("Campo largo, llano y libre","Long, flat, clear field"),{fs:f,a:"m",c:"#2FA35A"}); o+=lab(1188,p.sock[1]-50,L("Contra el viento","Into wind"),{fs:f,a:"e"});
   o+='<path d="M'+(p.cable[0]-14)+' '+(p.cable[1]-12)+'l28 28m0 -28l-28 28" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M'+(p.cable[0]-14)+' '+(p.cable[1]-12)+'l28 28m0 -28l-28 28" stroke="#D3372D" stroke-width="7" stroke-linecap="round"/>'; o+=lab(p.cable[0]+30,p.cable[1]-34,L("Cables: descartado","Wires: rejected"),{fs:23,c:"#D3372D"}); }
  else { p={cable:[27,330],field:p.field}; o+=lab(12,H-66,[L("Campo largo,","Long, flat,"),L("llano, libre y","clear field,"),L("contra el viento","into wind")],{fs:f,f2:f,c:"#2FA35A"})+lead(170,H-66,p.field[0]-40,H-66,"#8BE0AB");
   o+='<path d="M'+(p.cable[0]-12)+' '+(p.cable[1]-10)+'l24 24m0 -24l-24 24" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M'+(p.cable[0]-12)+' '+(p.cable[1]-10)+'l24 24m0 -24l-24 24" stroke="#D3372D" stroke-width="6.5" stroke-linecap="round"/>'; o+=lab(10,p.cable[1]+44,L("Cables: no","Wires: no"),{fs:f,c:"#D3372D"}); }
  return o+cap(W,H,w?L("Escala vertical exagerada","Vertical scale exaggerated"):""); }}
};
var ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 22.6 21H1.4z" fill="none" stroke="#FFC24B" stroke-width="2" stroke-linejoin="round"/><path d="M12 9v6" stroke="#FFC24B" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="18" r="1.35" fill="#FFC24B"/></svg>';
function L2(a){ return L(a[0],a[1]); }
function build(el){ var k=el.getAttribute("data-lam"), D=LAM[k]; if(!D) return; var cw=el.clientWidth; if(!cw) return; var v=cw<560?"t":"w", key=v+(EN()?"e":"s"); if(el._k===key) return; el._k=key; el.classList.toggle("n",cw<760);
  var W=v==="w"?1200:600,H=v==="w"?675:750, src=BASE+"img/lam-"+k+"-"+v+".webp?v="+V;
  el.innerHTML='<div class="lmH"><span class="lmK">'+L2(CAT[D.cat])+'</span><div class="lmT" role="heading" aria-level="4">'+L2(D.t)+'</div><p class="lmS">'+L2(D.s)+'</p></div>'
  +'<div class="lmC '+v+'"><img src="'+src+'" width="'+(v==="w"?1600:1000)+'" height="'+(v==="w"?900:1250)+'" loading="lazy" decoding="async" alt="'+L2(D.alt)+'"><svg viewBox="0 0 '+W+' '+H+'" font-family="'+FF.replace(/"/g,"'")+'" aria-hidden="true">'+D.d(v,POS[k][v],W,H)+'</svg></div>'
  +'<div class="lmG">'+D.g.map(function(c,i){ return '<div><h5><i>'+(i+1)+'</i>'+L2(c[0])+'</h5><p>'+L2(c[1])+'</p></div>'; }).join("")+'</div>'
  +'<div class="lmB">'+ICO+'<b>'+L2(BAN[D.b[0]])+'</b><span>'+L2(D.b[1])+'</span></div>'; }
function all(f){ document.querySelectorAll(".f0lam").forEach(function(e){ if(f) e._k=""; build(e); }); }
function go(){ var st=document.createElement("style"); st.id="lamCss"; st.textContent=CSS; document.head.appendChild(st);
  var ro=window.ResizeObserver?new ResizeObserver(function(es){ es.forEach(function(x){ build(x.target); }); }):null; document.querySelectorAll(".f0lam").forEach(function(e){ if(ro) ro.observe(e); }); all();
  new MutationObserver(function(){ all(); }).observe(document.documentElement,{attributes:true,attributeFilter:["lang","class"]});
  if(document.fonts&&document.fonts.addEventListener) document.fonts.addEventListener('loadingdone',function(){ clearTimeout(go.t); go.t=setTimeout(function(){ var w=tw('METAR 0123',50); if(w!==go.w){ go.w=w; all(true); } },60); });
  if(document.fonts&&document.fonts.load) Promise.all(["700 25px "+FF,"600 25px "+FF].map(function(f){ return document.fonts.load(f,"Aa0°"); })).then(function(){ all(true); },function(){}); }
window.F0LAM={all:all};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else go();
})();
