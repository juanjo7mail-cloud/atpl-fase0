/* Láminas visuales (solo ATPL): escena 3D renderizada (s/img/lam-*.webp, modelos propios) + etiquetas SVG bilingües ancladas a puntos 3D proyectados.
   Uso: <div class="atplx" data-ph="atpl"><div class="f0lam" data-lam="hold" data-o="21" data-noi18n></div></div>
   Una composición ancha (≥560 px) y otra vertical para móvil. Se construye con pw/lam/build.py (POS y V salen de ahí). */
(function(){
if(window.F0LAM) return;
var POS={"hold":{"w":{"s1":[742.4,454.1],"sl1":[412.8,429.1],"x1":[797.6,458.3],"s2":[849.8,374.3],"sl2":[313.4,338.6],"x2":[895.4,377.3],"s3":[937.5,361.6],"sl3":[236.5,316.3],"x3":[977.9,364.2],"s4":[1019.5,347.9],"sl4":[167.1,294.6],"x4":[1058.7,350.3],"s5":[1100.8,333.6],"sl5":[100.4,273.1],"x5":[1139.8,335.9],"c300":[540.3,353.7],"c300b":[542.3,438.9],"lvR":[1148.2,296.6],"lvL":[62.0,235.4],"c60":[1104.7,314.1],"c150":[854.4,328.2],"fix":[696.7,203.8],"out":[605.9,238.0],"inb":[582.3,198.2],"e0":[688.0,450.0],"e5":[1139.8,335.9],"e0l":[362.1,425.3],"e5l":[69.3,271.2],"area":[594.0,382.1],"b0":[795.3,396.0],"b5":[1128.8,281.3],"back":[631.9,173.4]},"t":{"s1":[264.0,476.1],"sl1":[-8.5,429.6],"x1":[310.9,484.1],"s2":[350.0,415.5],"sl2":[-93.8,346.7],"x2":[389.2,421.6],"s3":[424.6,411.1],"sl3":[-155.9,322.9],"x3":[459.9,416.5],"s4":[495.2,405.4],"sl4":[-211.6,300.4],"x4":[529.8,410.5],"s5":[566.1,398.9],"sl5":[-264.6,278.3],"x5":[601.0,404.0],"c300":[89.7,375.1],"c300b":[97.1,447.6],"lvR":[606.0,369.7],"lvL":[-296.7,244.9],"c60":[568.3,382.0],"c150":[350.9,375.9],"fix":[256.9,243.4],"out":[154.8,275.4],"inb":[158.6,231.4],"e0":[218.1,468.3],"e5":[601.0,404.0],"e0l":[-49.3,422.6],"e5l":[-288.6,274.9],"area":[166.1,395.8],"b0":[338.8,423.0],"b5":[629.9,345.4],"back":[248.2,197.3]}},"tri":{"w":{"A":[168.1,340.0],"C":[1101.8,462.1],"B":[953.9,333.8],"mAC":[620.8,396.9],"mCB":[1025.6,396.0],"mAB":[560.8,336.1],"plane":[519.9,324.1],"ext":[1180.7,334.0],"nose":[576.2,331.5],"arc90":[579.2,333.7],"arc98":[574.1,391.5],"arcm":[577.7,365.6]},"t":{"A":[97.6,383.9],"C":[505.8,439.3],"B":[445.9,382.9],"mAC":[297.6,409.6],"mCB":[475.3,410.5],"mAB":[271.5,382.9],"plane":[253.2,375.1],"ext":[518.7,383.9],"nose":[285.0,379.5],"arc90":[279.6,381.4],"arc98":[277.1,407.2],"arcm":[278.8,395.8]}},"load":{"w":{"c0":[150.0,251.0],"u0":[150.9,168.1],"rt0":[288.6,265.7],"lt0":[-1.3,234.8],"c1":[450.0,251.0],"u1":[491.6,183.8],"rt1":[568.7,332.1],"lt1":[326.7,166.7],"c2":[750.0,251.0],"u2":[808.6,197.5],"rt2":[848.3,359.4],"lt2":[651.6,142.4],"c3":[1050.0,251.0],"u3":[1124.1,214.5],"rt3":[1121.9,380.2],"lt3":[979.8,124.8],"g0":[150.0,561.1],"gb0":[150.0,651.5],"gt0":[150.0,470.6],"g1":[450.0,561.1],"gb1":[450.0,651.5],"gt1":[450.0,470.6],"g2":[750.0,561.1],"gb2":[750.0,651.5],"gt2":[750.0,470.6],"g3":[1050.0,561.1],"gb3":[1050.0,651.5],"gt3":[1050.0,470.6],"horizon":[600.0,337.5]},"t":{"c0":[148.6,129.3],"u0":[149.4,49.8],"rt0":[264.0,147.5],"lt0":[26.9,110.1],"c1":[451.4,129.3],"u1":[492.8,65.4],"rt1":[552.8,198.7],"lt1":[348.9,59.1],"c2":[148.6,472.1],"u2":[206.2,418.8],"rt2":[230.7,563.2],"lt2":[64.9,379.4],"c3":[451.4,472.1],"u3":[522.2,436.2],"rt3":[509.9,581.3],"lt3":[393.5,364.0],"g0":[148.6,280.7],"gb0":[148.6,345.9],"gt0":[148.6,215.6],"g1":[451.4,280.7],"gb1":[451.4,345.9],"gt1":[451.4,215.6],"g2":[148.6,623.6],"gb2":[148.6,688.7],"gt2":[148.6,558.4],"g3":[451.4,623.6],"gb3":[451.4,688.7],"gt3":[451.4,558.4],"horizon":[300.0,375.0]}},"met":{"w":{"T":[1059.4,243.7],"Q":[1055.5,423.2],"stT":[1049.8,107.7],"stB":[1049.8,522.2],"stL":[959.3,314.9],"stR":[1140.3,314.9],"zFl":[22.5,503.5],"zFm":[439.0,503.5],"zFr":[901.0,503.5],"zSl":[22.5,447.5],"zSm":[439.0,447.5],"zSr":[901.0,447.5],"zBl":[22.5,272.5],"zBm":[439.0,272.5],"zBr":[901.0,272.5],"zAl":[22.5,342.5],"zAm":[439.0,342.5],"zAr":[901.0,342.5],"z0l":[22.5,587.5],"z0m":[439.0,587.5],"z0r":[901.0,587.5],"sock":[152.0,485.5],"plane":[439.0,342.5],"rw":[482.1,664.9],"rain":[100.0,417.5],"few":[180.0,477.5],"sct":[600.0,430.8],"bkn":[600.0,223.1]},"t":{"T":[493.6,492.4],"Q":[490.9,616.4],"stT":[488.9,395.6],"stB":[488.9,682.6],"stL":[426.3,539.1],"stR":[551.6,539.1],"zFl":[10.0,458.9],"zFm":[402.7,458.9],"zFr":[584.0,458.9],"zSl":[10.0,410.6],"zSm":[402.7,410.6],"zSr":[584.0,410.6],"zBl":[10.0,259.5],"zBm":[402.7,259.5],"zBr":[584.0,259.5],"zAl":[10.0,320.0],"zAm":[402.7,320.0],"zAr":[584.0,320.0],"z0l":[10.0,531.4],"z0m":[402.7,531.4],"z0r":[584.0,531.4],"sock":[32.9,445.6],"plane":[402.7,320.0],"rw":[198.2,598.2],"rain":[127.4,384.7],"few":[72.1,436.5],"sct":[300.0,396.2],"bkn":[300.0,216.9]}},"eng":{"w":{"p1":[251.8,64.0],"g1":[272.7,275.9],"p2":[421.0,124.9],"g2":[430.4,306.7],"p3":[596.4,206.9],"g3":[596.6,349.0],"p4":[754.2,347.0],"g4":[750.9,415.3],"field":[985.4,554.8],"fa":[1190.4,676.2],"fb":[843.7,470.8],"sock":[1131.4,500.5],"sockb":[1122.3,553.6],"cable":[103.9,367.6],"cable2":[224.4,478.9],"td":[897.8,502.9],"w0":[1423.4,793.5],"w1":[1228.3,680.9],"farm":[424.4,429.6]},"t":{"p1":[171.4,192.0],"g1":[178.0,330.7],"p2":[238.8,242.3],"g2":[241.7,366.4],"p3":[300.6,314.4],"g3":[300.6,414.8],"p4":[331.2,433.7],"g4":[330.6,482.9],"field":[335.8,617.9],"fa":[340.9,738.8],"fb":[332.3,536.1],"sock":[443.8,630.3],"sockb":[441.1,671.7],"cable":[-25.6,380.4],"cable2":[-67.9,457.0],"td":[333.6,567.2],"w0":[347.0,864.1],"w1":[342.0,748.1],"farm":[112.7,449.8]}},"row":{"w":{"a1":[137.0,409.9],"b1":[239.3,308.6],"c1":[169.5,314.1],"a2":[371.3,415.7],"b2":[398.8,198.2],"c2":[389.5,314.1],"a3":[567.5,418.6],"b3":[569.0,276.3],"c3":[600.0,314.1],"Lr":[843.3,273.3],"Lg":[1064.8,273.3],"Lw":[976.3,467.6],"Ln":[943.5,181.5],"Lh1":[1152.3,400.1],"Lh2":[784.9,400.1],"L0":[963.9,336.1]},"t":{"a1":[117.9,282.1],"b1":[191.1,208.5],"c1":[137.6,212.4],"a2":[291.3,286.3],"b2":[301.2,127.9],"c2":[300.0,212.4],"a3":[442.5,288.4],"b3":[436.6,184.9],"c3":[462.4,212.4],"Lr":[206.9,436.4],"Lg":[393.1,436.4],"Lw":[300.0,607.2],"Ln":[300.0,355.8],"Lh1":[454.5,547.8],"Lh2":[145.5,547.8],"L0":[300.0,492.4]}},"com":{"w":{"ld":[1038.4,497.9],"p1":[120.7,252.0],"p2":[443.3,257.0],"p3":[587.9,158.6],"iaf":[933.5,164.4],"rw0":[857.8,572.9],"rw1":[434.9,619.1],"m1":[280.6,254.5],"m2":[758.2,161.5],"h3":[919.9,305.2],"rwm":[654.0,595.2]},"t":{"ld":[469.1,544.8],"p1":[215.8,200.6],"p2":[263.3,248.8],"p3":[284.6,204.5],"iaf":[384.2,254.2],"rw0":[324.5,601.7],"rw1":[57.2,637.5],"m1":[237.7,222.8],"m2":[330.4,227.3],"h3":[379.5,362.3],"rwm":[194.3,619.1]}},"ent":{"w":{"Sl0":[530.6,329.4],"Sl1":[202.1,508.8],"Sl2":[400.0,175.6],"Sc":[307.3,323.2],"SP":[384.6,431.1],"SD":[176.3,289.5],"ST":[436.2,263.4],"Sap":[386.8,471.3],"Sad":[224.7,196.0],"Sat":[484.1,245.9],"Nl0":[1123.4,329.4],"Nl1":[809.4,175.6],"Nl2":[1008.9,508.8],"Nc":[903.0,323.2],"NP":[970.4,236.4],"ND":[764.2,370.7],"NT":[1037.7,399.6],"Nap":[972.6,191.1],"Nad":[810.6,465.1],"Nat":[1094.3,404.1]},"t":{"Sl0":[431.7,242.9],"Sl1":[252.4,344.1],"Sl2":[342.8,152.1],"Sc":[300.0,238.9],"SP":[352.5,300.9],"SD":[217.7,219.8],"ST":[371.1,204.5],"Sap":[358.2,322.6],"Sad":[239.9,164.0],"Sat":[400.0,193.7],"Nl0":[451.8,515.7],"Nl1":[251.1,396.0],"Nl2":[355.3,651.1],"Nc":[300.0,512.3],"NP":[356.6,443.7],"ND":[202.5,547.3],"NT":[385.9,569.2],"Nap":[360.9,409.8],"Nad":[223.9,620.0],"Nat":[421.8,574.2]}},"vor":{"w":{"r0":[383.7,380.2],"r30":[512.7,389.2],"r60":[614.3,418.1],"r90":[664.7,468.6],"r120":[624.4,538.4],"r150":[456.5,609.5],"r180":[195.3,642.6],"r210":[-21.4,612.0],"r240":[-89.3,541.7],"r270":[-28.7,471.3],"r300":[96.0,419.8],"r330":[240.7,390.1],"st":[316.6,426.3],"ap":[315.6,410.3],"A1":[344.8,246.8],"A2":[1033.3,157.8],"A3":[1111.6,370.8],"hit":[951.7,406.9],"cT":[303.0,204.2],"cR":[553.7,203.9],"cL":[50.9,204.5],"lm":[730.4,260.0],"bm":[706.0,404.3]},"t":{"r0":[235.7,443.4],"r30":[327.3,454.5],"r60":[400.6,484.0],"r90":[436.9,530.8],"r120":[413.1,588.1],"r150":[315.4,637.9],"r180":[168.2,655.4],"r210":[36.8,629.9],"r240":[-25.1,576.6],"r270":[-12.6,520.4],"r300":[50.4,476.7],"r330":[139.0,450.8],"st":[208.4,489.5],"ap":[208.0,476.2],"A1":[237.6,333.7],"A2":[457.5,173.6],"A3":[476.0,327.6],"hit":[411.2,379.3],"cT":[202.5,295.3],"cR":[432.3,297.9],"cL":[-22.1,292.8],"lm":[363.6,284.3],"bm":[342.8,409.1]}},"dme":{"w":{"S":[327.8,458.0],"A":[856.9,120.9],"G":[845.2,511.6],"V":[316.7,120.7],"mS":[588.2,321.5],"mG":[588.5,513.0],"mA":[850.9,320.8],"arc":[409.3,322.5],"mV":[322.7,302.5],"a0":[117.2,340.2]},"t":{"S":[142.2,495.4],"A":[458.7,308.6],"G":[454.1,541.1],"V":[138.5,308.8],"mS":[298.8,426.8],"mG":[298.8,541.5],"mA":[456.3,426.5],"arc":[184.7,419.5],"mV":[140.6,415.4],"a0":[6.2,433.6]}},"atm":{"w":{"inv":[401.2,549.3],"k0":[600.0,588.3],"l0":[3.5,588.3],"r0":[1196.5,588.3],"k5":[600.0,458.2],"l5":[3.5,458.2],"r5":[1196.5,458.2],"k8":[600.0,380.0],"l8":[3.5,380.0],"r8":[1196.5,380.0],"k11":[600.0,301.9],"l11":[3.5,301.9],"r11":[1196.5,301.9],"k16":[600.0,171.7],"l16":[3.5,171.7],"r16":[1196.5,171.7],"k20":[600.0,67.6],"l20":[3.5,67.6],"r20":[1196.5,67.6],"tL":[87.0,374.4],"tM":[600.0,300.9],"tR":[1077.2,182.9],"liner":[674.6,317.8],"bal":[452.5,120.2],"pole":[87.0,583.6],"mid":[540.4,583.6],"eq":[1113.0,583.6]},"t":{"inv":[190.6,574.6],"k0":[300.0,611.4],"l0":[11.1,611.4],"r0":[588.9,611.4],"k5":[300.0,488.8],"l5":[11.1,488.8],"r5":[588.9,488.8],"k8":[300.0,415.3],"l8":[11.1,415.3],"r8":[588.9,415.3],"k11":[300.0,341.7],"l11":[11.1,341.7],"r11":[588.9,341.7],"k16":[300.0,219.2],"l16":[11.1,219.2],"r16":[588.9,219.2],"k20":[300.0,121.1],"l20":[11.1,121.1],"r20":[588.9,121.1],"tL":[51.5,409.7],"tM":[300.0,340.0],"tR":[531.1,231.8],"liner":[312.9,356.7],"bal":[206.2,170.8],"pole":[51.5,607.0],"mid":[271.1,607.0],"eq":[548.5,607.0]}},"fro":{"w":{"cf":[345.5,531.0],"wf":[672.7,531.0],"cm":[155.7,303.6],"wm":[949.8,373.5],"cb":[347.0,205.7],"cbm":[350.0,358.3],"ns":[790.8,432.6],"warm":[508.7,477.3],"coldL":[103.7,486.2],"coldR":[1108.7,486.2],"xe":[1233.1,229.6]},"t":{"cf":[175.3,582.6],"wf":[316.6,582.6],"cm":[91.3,381.3],"wm":[453.3,434.3],"cb":[166.9,275.5],"cbm":[168.3,422.9],"ns":[384.9,491.2],"warm":[245.8,533.4],"coldL":[69.9,541.6],"coldR":[535.9,541.6],"xe":[592.7,299.3]}}}, V="9deb20c8";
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
  return o+cap(W,H,w?L("Escala vertical exagerada","Vertical scale exaggerated"):""); }},
row:{cat:"dia",t:["Derecho de paso y luces de navegación","Right of way and navigation lights"],s:["SERA.3210 y 3215: quién cede y qué color ves en cada situación","SERA.3210 and 3215: who gives way and which colour you see each time"],
 alt:["Vista aérea de tres encuentros entre aviones y los tres sectores de luces de navegación de una avioneta","Aerial view of three encounters between aircraft and the three navigation light sectors of a light aircraft"],
 g:[[["Convergentes","Converging"],["Cede <b>quien tiene al otro a su derecha</b>: le ve la luz roja. Pasa por detrás.","<b>Whoever has the other on their right</b> gives way: they see its red light. Pass behind."]],
    [["De frente","Head-on"],["<b>Los dos viran a la derecha.</b> De noche ves la roja y la verde a la vez.","<b>Both turn right.</b> At night you see red and green together."]],
    [["Alcance","Overtaking"],["Llegas por detrás, a menos de <b>70° de su eje</b>: solo ves la blanca. Cedes y pasas por su <b>derecha</b>.","You come from behind, within <b>70° of its axis</b>: you only see white. Give way and pass on its <b>right</b>."]],
    [["Sectores","Sectors"],["Roja <b>110°</b> a la izquierda, verde <b>110°</b> a la derecha y blanca <b>140°</b> atrás. Suman 360°.","Red <b>110°</b> on the left, green <b>110°</b> on the right and white <b>140°</b> at the tail. They add up to 360°."]]],
 b:["tru",["Si ves la roja, cedes tú; si ves la verde, tienes preferencia y mantienes rumbo y velocidad. Vale entre aviones de la misma categoría: globo, planeador, dirigible y remolque van antes.","If you see red, you give way; if you see green, you have priority and keep heading and speed. This applies within the same category: balloon, glider, airship and towing aircraft come first."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?24:20;
  if(w){ o+=lab(p.a1[0]-8,p.a1[1]+76,[L("Convergentes","Converging"),L("cede quien ve roja","red seen: give way")],{n:1,a:"m",fs:f,f2:20});
   o+=lab(p.a2[0]-6,p.a2[1]+70,[L("De frente","Head-on"),L("ambos a la dcha.","both turn right")],{n:2,a:"m",fs:f,f2:20});
   o+=lab(p.a3[0]+16,p.a3[1]+67,[L("Alcance","Overtaking"),L("por la derecha","on the right")],{n:3,a:"m",fs:f,f2:20});
   o+=lab(p.Lr[0]+2,p.Lr[1]-26,L("Roja 110°","Red 110°"),{a:"m",fs:f,c:"#FF4B3E"})+lab(p.Lg[0]+4,p.Lg[1]-26,L("Verde 110°","Green 110°"),{a:"m",fs:f,c:"#35C46B"})+lab(p.Lw[0],p.Lw[1]+18,L("Blanca 140°","White 140°"),{n:4,a:"m",fs:f,c:"#fff"});
   o+=lab(p.L0[0],p.Ln[1]-78,L("Anticolisión: destellos para llamar la atención","Anti-collision: flashes to attract attention"),{a:"m",fs:21})+lead(p.L0[0],p.Ln[1]-60,p.L0[0],p.L0[1]-26,"#FFB02E"); }
  else { o+=lab(14,34,L("Cede quien ve la roja","Red seen: give way"),{fs:f,c:"#FF4B3E"});
   o+=lab(p.a1[0]-14,p.a1[1]+38,L("Convergen","Converging"),{n:1,a:"m",fs:f})+lab(p.a2[0]-4,p.a2[1]+34,L("De frente","Head-on"),{n:2,a:"m",fs:f})+lab(p.a3[0]+18,p.a3[1]+32,L("Alcance","Overtaking"),{n:3,a:"m",fs:f});
   o+=lab(p.Lr[0],p.Lr[1]-10,L("Roja 110°","Red 110°"),{a:"m",fs:22,c:"#FF4B3E"})+lab(p.Lg[0],p.Lg[1]-10,L("Verde 110°","Green 110°"),{a:"m",fs:22,c:"#35C46B"})+lab(p.Lw[0],p.Lw[1],L("Blanca 140°","White 140°"),{n:4,a:"m",fs:22,c:"#fff"});
   o+=lab(300,716,L("Anticolisión: destellos para llamar la atención","Anti-collision: flashes to attract attention"),{a:"m",fs:20}); }
  return o; }},
com:{cat:"paso",t:["Fallo de comunicaciones en IFR e IMC","Communication failure under IFR in IMC"],s:["SERA.14083 con transpondedor 7600: 20 minutos, plan de vuelo y 30 minutos","SERA.14083 squawking 7600: 20 minutes, flight plan and 30 minutes"],
 alt:["Ruta en tres dimensiones desde el último punto notificado hasta el IAF, la espera descendente y la pista","Three-dimensional route from the last reported point to the IAF, the descending hold and the runway"],
 g:[[["20 minutos","20 minutes"],["Mantén <b>última velocidad y nivel asignados</b>, o la altitud mínima si es más alta. Con radar cuentan desde que pones 7600.","Keep the <b>last assigned speed and level</b>, or the minimum altitude if higher. With radar they count from setting 7600."]],
    [["Plan de vuelo","Flight plan"],["Después ajusta nivel y velocidad al <b>plan presentado</b> y sigue hasta el IAF del destino.","Then adjust level and speed to the <b>filed plan</b> and carry on to the destination IAF."]],
    [["Espera hasta la EAT","Hold until the EAT"],["Baja a la <b>última EAT recibida y confirmada</b>. Si no la tienes, a la ETA del plan.","Descend at the <b>last EAT received and acknowledged</b>. If you have none, at the flight plan ETA."]],
    [["30 minutos","30 minutes"],["Aterriza en los <b>30 min siguientes</b> a la ETA o la EAT, la que sea más tarde. Sin noticias 30 min después de la ETA: <b>INCERFA</b>.","Land <b>within 30 min</b> of the ETA or the EAT, whichever is later. No news 30 min after the ETA: <b>INCERFA</b>."]]],
 b:["err",["En VMC no se sigue el plan: quédate en VMC y aterriza en el aeródromo adecuado más próximo. Si vuelas IFR, pon 7601; si vuelas VFR, 7600.","In VMC you do not follow the plan: stay in VMC and land at the nearest suitable aerodrome. If you are IFR, squawk 7601; if you are VFR, 7600."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?24:21;
  if(w){ o+=lab(18,134,L("Último punto notificado","Last reported point"),{fs:22})+lead(p.p1[0]-10,153,p.p1[0]-3,p.p1[1]-18);
   o+=lab(p.m1[0]+16,p.m1[1]+62,L("20 min: mismo nivel y velocidad","20 min: same level and speed"),{n:1,a:"m",fs:f,c:"#FFB02E"})+lead(p.m1[0]+16,p.m1[1]+42,p.m1[0]+16,p.m1[1]+8,"#FFB02E");
   o+=lab(p.m2[0]-60,64,L("Nivel y velocidad del plan de vuelo","Flight plan level and speed"),{n:2,a:"m",fs:f,c:"#3E8BE8"})+lead(p.m2[0]-130,84,p.m2[0]-130,p.p3[1]-1,"#8FC1FF");
   o+=lab(p.iaf[0]+70,p.iaf[1]-62,"IAF",{fs:f})+lead(p.iaf[0]+82,p.iaf[1]-42,p.iaf[0]+8,p.iaf[1]-14);
   o+=lab(766,p.h3[1]+38,L("Espera hasta la EAT","Hold until the EAT"),{n:3,a:"e",fs:f,c:"#E36FB8"})+lead(766,p.h3[1]+26,792,p.h3[1]+12,"#F5A9D8");
   o+=lab(400,540,L("Aterriza: máx. 30 min después","Land: within 30 min"),{n:4,a:"e",fs:f,c:"#35C46B"})+lead(400,552,p.rw1[0]+40,p.rw1[1]-18,"#8BE0AB"); }
  else { o+=lab(14,90,L("20 min: igual","20 min: no change"),{n:1,fs:f,c:"#FFB02E"})+lead(170,108,p.m1[0]-4,p.m1[1]-8,"#FFB02E");
   o+=lab(588,90,L("Plan de vuelo","Flight plan"),{n:2,a:"e",fs:f,c:"#3E8BE8"})+lead(500,108,p.m2[0]+6,p.m2[1]-6,"#8FC1FF");
   o+=lab(588,p.iaf[1]+30,"IAF",{a:"e",fs:f})+lead(530,p.iaf[1]+28,p.iaf[0]+10,p.iaf[1]+2);
   o+=lab(14,p.h3[1]+26,[L("Espera hasta","Hold until"),L("la EAT","the EAT")],{n:3,fs:f,f2:f,c:"#E36FB8"})+lead(164,p.h3[1]+8,p.h3[0]-84,p.h3[1]-18,"#F5A9D8");
   o+=lab(14,528,L("Aterriza: máx. 30 min","Land: within 30 min"),{n:4,fs:f,c:"#35C46B"})+lead(120,547,p.rw1[0]+44,p.rw1[1]-14,"#8BE0AB"); }
  return o; }},
ent:{cat:"dia",t:["Sectores de entrada a la espera","Holding entry sectors"],s:["Doc 8168: 110° paralela, 70° desplazada y 180° directa, con ±5° de margen","Doc 8168: 110° parallel, 70° offset (teardrop) and 180° direct, with ±5° of tolerance"],
 alt:["Vista aérea de dos circuitos de espera, estándar y no estándar, con los tres sectores de entrada de colores","Aerial view of two holding patterns, standard and non-standard, with the three coloured entry sectors"],
 g:[[["Paralela · 110°","Parallel · 110°"],["Sobre el fijo, vuela <b>paralelo al acercamiento</b> en sentido contrario y vira hacia el lado de espera para volver.","At the fix, fly <b>parallel to the inbound track</b>, outbound, then turn towards the holding side to return."]],
    [["Desplazada · 70°","Offset · 70°"],["<b>30° respecto al alejamiento</b>, hacia el lado de espera, y vira al acercamiento. Es la <i>teardrop</i>.","<b>30° from the outbound track</b>, towards the holding side, then turn inbound. This is the teardrop."]],
    [["Directa · 180°","Direct · 180°"],["Pasa el fijo y <b>vira para seguir el circuito</b>.","Cross the fix and <b>turn to follow the pattern</b>."]],
    [["Límites ±5°","Limits ±5°"],["En las franjas blancas valen <b>las dos entradas</b> vecinas.","Inside the white bands <b>either neighbouring entry</b> is valid."]]],
 b:["tru",["Estándar es virar a la derecha. En la no estándar los sectores se reflejan como en un espejo. Decide el rumbo con el que llegas al fijo, no el lado por el que apareces en la carta.","Standard means right-hand turns. In a non-standard hold the sectors are mirrored. What decides is your heading on reaching the fix, not where you appear on the chart."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?23:20;
  [["S",w?0:0],["N",0]].forEach(function(q){ var k=q[0];
   o+=lab(p[k+"P"][0]+(w?18:14),p[k+"P"][1]+(k==="S"?-8:4),L("Paralela 110°","Parallel 110°"),{n:1,a:"m",fs:f,c:"#3E8BE8"});
   o+=lab(p[k+"T"][0]+(k==="N"?(w?-6:-6):(w?14:12)),p[k+"T"][1]+(k==="S"?8:-8),L("Desplaz. 70°","Offset 70°"),{n:2,a:"m",fs:f,c:"#FFB02E"});
   o+=lab(p[k+"D"][0]+(w?28:20),p[k+"D"][1]+(k==="S"?(w?-34:-26):(w?26:16)),L("Directa 180°","Direct 180°"),{n:3,a:"m",fs:f,c:"#35C46B"}); });
  if(w){ o+=lab(p.Sc[0],92,L("Estándar: virajes a la derecha","Standard: right-hand turns"),{a:"m",fs:26})+lab(p.Nc[0],92,L("No estándar: virajes a la izquierda","Non-standard: left-hand turns"),{a:"m",fs:26});
   o+=lab(606,p.Sl0[1]+6,"±5°",{n:4,a:"m",fs:25})+lead(562,p.Sl0[1]+4,p.Sl0[0]-6,p.Sl0[1]);
   o+=lab(600,606,L("El sector lo decide tu rumbo al llegar al fijo","Your heading on reaching the fix decides the sector"),{a:"m",fs:24}); }
  else { o+=lab(300,98,L("Estándar: a la derecha","Standard: right-hand turns"),{a:"m",fs:23})+lab(300,712,L("No estándar: a la izquierda","Non-standard: left-hand turns"),{a:"m",fs:23});
   o+=lab(590,p.Sl0[1]+44,"±5°",{n:4,a:"e",fs:22})+lead(530,p.Sl0[1]+26,p.Sl0[0]-4,p.Sl0[1]+1); }
  return o; }},
vor:{cat:"dia",t:["VOR: radiales, alcance y cono de confusión","VOR: radials, range and cone of confusion"],s:["Señal VHF en línea de vista: útil casi en todas partes, salvo encima y detrás del terreno","A line-of-sight VHF signal: usable almost everywhere except overhead and behind terrain"],
 alt:["Estación DVOR con sus radiales, el cono de confusión sobre la vertical y una montaña que tapa la señal","DVOR station with its radials, the cone of confusion overhead and a mountain blocking the signal"],
 g:[[["Cono de confusión","Cone of confusion"],["Encima de la estación <b>no hay señal fiable</b>: aguja errática, bandera y cambio de TO a FROM.","Overhead the station there is <b>no reliable signal</b>: erratic needle, flag and a change from TO to FROM."]],
    [["Alcance","Range"],["NM = 1,23 × (√h₁ + √h₂), en ft. Con 100 y 10 000 ft: 1,23 × (10 + 100) = <b>135 NM</b>.","NM = 1.23 × (√h₁ + √h₂), in ft. With 100 and 10,000 ft: 1.23 × (10 + 100) = <b>135 NM</b>."]],
    [["Terreno","Terrain"],["VHF va en línea recta. Detrás del monte <b>no recibes</b>: sube o cambia de ayuda.","VHF travels in a straight line. Behind the hill <b>you receive nothing</b>: climb or use another aid."]],
    [["Radiales","Radials"],["Son <b>QDR magnéticos</b>: salen de la estación. No dependen de tu rumbo.","They are <b>magnetic QDRs</b>, outbound from the station. They do not depend on your heading."]]],
 b:["rec",["El DVOR tiene menos error de emplazamiento que el VOR convencional, pero en cabina se usa igual. VOR: 108 a 117,975 MHz.","A DVOR has less site error than a conventional VOR, but you use it the same way in the cockpit. VOR: 108 to 117.975 MHz."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?24:21;
  if(w){ o+=lab(p.cT[0]+6,122,L("Cono de confusión","Cone of confusion"),{n:1,a:"m",fs:f,c:"#FFB02E"})+lead(p.cT[0]+6,142,p.cT[0]+6,p.cT[1]-14,"#FFB02E");
   o+=lab(766,128,L("Alcance ≈ 1,23 × (√h₁ + √h₂)","Range ≈ 1.23 × (√h₁ + √h₂)"),{n:2,a:"m",fs:f,c:"#35C46B"})+lead(790,148,800,p.st[1]-12+(p.A2[1]-p.st[1]+12)*(800-p.st[0])/(p.A2[0]-p.st[0]),"#8BE0AB");
   o+=lab(1090,p.A2[1]+58,"h₂ = 10"+L(" ",",")+"000 ft",{a:"m",fs:21});
   o+=lab(880,p.bm[1]+72,L("El terreno tapa la señal","Terrain blocks the signal"),{n:3,a:"m",fs:f,c:"#FF4B3E"})+lead(840,p.bm[1]+52,820,p.bm[1]+5,"#FF8D84");
   o+=lab(690,616,L("Radiales magnéticos (QDR)","Magnetic radials (QDR)"),{n:4,a:"m",fs:f,c:"#4FC3E0"})+lead(640,596,p.r120[0]-6,p.r120[1]+4,"#9BE3F2");
   o+=txt(p.r90[0]+34,p.r90[1]+8,"090°",{fs:23})+txt(p.r180[0]-4,p.r180[1]-14+34,"180°",{fs:23});
   o+=lab(40,p.st[1]-70,"DVOR · h₁",{fs:21})+lead(118,p.st[1]-52,p.st[0]-68,p.st[1]-8); }
  else { o+=lab(14,p.cT[1]-66,L("Cono de confusión","Cone of confusion"),{n:1,fs:f,c:"#FFB02E"})+lead(150,p.cT[1]-46,150,p.cT[1]-20,"#FFB02E");
   o+=lab(300,84,L("Alcance ≈ 1,23 × (√h₁ + √h₂)","Range ≈ 1.23 × (√h₁ + √h₂)"),{n:2,a:"m",fs:f,c:"#35C46B"})+lead(400,104,422,212,"#8BE0AB");
   o+=lab(590,p.r60[1]-40,L("Sin línea de vista","No line of sight"),{n:3,a:"e",fs:f,c:"#FF4B3E"})+lead(420,p.r60[1]-58,p.bm[0]+36,p.bm[1]-13,"#FF8D84");
   o+=lab(420,700,L("Radiales = QDR magnético","Radials = magnetic QDR"),{n:4,a:"m",fs:f,c:"#4FC3E0"})+lead(400,680,p.r120[0]-4,p.r120[1]+4,"#9BE3F2");
   o+=txt(p.r90[0]+30,p.r90[1]+8,"090°",{fs:21})+txt(p.r180[0]-8,p.r180[1]+24,"180°",{fs:21}); }
  return o+(w?cap(W,H,L("Cono orientativo, sin escala","Cone for guidance, not to scale")):""); }},
dme:{cat:"cal",t:["DME: distancia oblicua, no distancia en tierra","DME: slant range, not ground distance"],s:["Mide la hipotenusa: a 36 000 ft y 8 NM en tierra, el DME marca 10 NM","It measures the hypotenuse: at 36,000 ft and 8 NM on the ground, the DME reads 10 NM"],
 alt:["Corte del terreno con una estación DME y el triángulo formado por la altura, la distancia en tierra y la distancia oblicua","Terrain cut-away with a DME station and the triangle made by height, ground distance and slant range"],
 g:[[["Distancia oblicua","Slant range"],["DME² = tierra² + altura². √(8² + 6²) = <b>10 NM</b>. Pasa la altura a NM: 6000 ft ≈ 1 NM.","DME² = ground² + height². √(8² + 6²) = <b>10 NM</b>. Convert height to NM: 6000 ft ≈ 1 NM."]],
    [["En la vertical","Overhead"],["Nunca marca cero: lee <b>tu altura</b>. A 36 000 ft, unas <b>6 NM</b>.","It never reads zero: it shows <b>your height</b>. At 36,000 ft, about <b>6 NM</b>."]],
    [["GS del DME","DME ground speed"],["Es el ritmo al que cambia la distancia. En un <b>arco DME</b> marca ≈ 0 aunque vueles a 200 kt.","It is the rate at which the distance changes. On a <b>DME arc</b> it reads ≈ 0 even at 200 kt."]],
    [["Cuándo fiarse","When to trust it"],["Volando <b>directo a la estación o desde ella</b> y a más de 1 NM por cada 1000 ft.","Flying <b>straight to or from the station</b> and beyond 1 NM per 1000 ft."]]],
 b:["tru",["Si dan la distancia DME y piden la de tierra, resta: √(10² − 6²) = 8 NM. La oblicua siempre es la mayor.","If they give the DME distance and ask for the ground distance, subtract: √(10² − 6²) = 8 NM. Slant range is always the longer one."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?25:21, g=p.G;
  if(w){ o+=lab(p.mS[0]-22,p.mS[1]-62,L("Oblicua (DME): 10 NM","Slant (DME): 10 NM"),{n:1,a:"e",fs:f,c:"#FFB02E"})+lead(p.mS[0]-60,p.mS[1]-42,p.mS[0]-4,p.mS[1]-4,"#FFB02E");
   o+=lab(p.mG[0],p.mG[1]+52,L("Distancia en tierra: 8 NM","Ground distance: 8 NM"),{a:"m",fs:f,c:"#35C46B"});
   o+=lab(p.mA[0]+22,p.mA[1],[L("Altura: 6 NM","Height: 6 NM"),"36"+L(" ",",")+"000 ft"],{fs:f,f2:22,c:"#3E8BE8"});
   o+=lab(p.V[0],58,L("En la vertical: 6 NM","Overhead: 6 NM"),{n:2,a:"m",fs:f,c:"#FFB02E"});
   o+=lab(20,p.a0[1]-76,L("Arco DME: GS ≈ 0","DME arc: GS ≈ 0"),{n:3,fs:f,c:"#E36FB8"})+lead(130,p.a0[1]-55,p.a0[0]+28,p.a0[1]-6,"#F5A9D8"); }
  else { o+=lab(p.mS[0]+52,p.mS[1]-104,L("Oblicua: 10 NM","Slant: 10 NM"),{n:1,a:"e",fs:f,c:"#FFB02E"})+lead(p.mS[0]+10,p.mS[1]-84,p.mS[0]+6,p.mS[1]-7,"#FFB02E");
   o+=lab(p.mG[0]+20,p.mG[1]+48,L("En tierra: 8 NM","Ground: 8 NM"),{a:"m",fs:f,c:"#35C46B"});
   o+=lab(p.mA[0]+16,p.mA[1]-4,[L("Altura","Height"),"6 NM"],{fs:f,f2:f,c:"#3E8BE8"});
   o+=lab(14,p.V[1]-62,L("En la vertical: 6 NM","Overhead: 6 NM"),{n:2,fs:f,c:"#FFB02E"})+lead(p.V[0],p.V[1]-42,p.V[0],p.V[1]-12,"#FFB02E");
   o+=lab(14,650,L("En el arco DME, GS ≈ 0","On the DME arc, GS ≈ 0"),{n:3,fs:f,c:"#E36FB8"})+lead(44,630,32,p.a0[1]+1,"#F5A9D8"); }
  return o; }},
atm:{cat:"dia",t:["La atmósfera por dentro y la ISA","Inside the atmosphere and the ISA"],s:["Del suelo a 20 km: dónde está la tropopausa y cómo baja la temperatura","From the ground to 20 km: where the tropopause is and how temperature falls"],
 alt:["Corte vertical de la atmósfera del polo al ecuador con la tropopausa, un cumulonimbo, un avión y un globo sonda","Vertical cut of the atmosphere from pole to equator with the tropopause, a cumulonimbus, an airliner and a weather balloon"],
 g:[[["Tropopausa","Tropopause"],["Polos ≈ <b>8 km</b> y −45 °C; ecuador ≈ <b>16 km</b> y −75 °C. Más alta donde el aire es más cálido.","Poles ≈ <b>8 km</b> and −45 °C; equator ≈ <b>16 km</b> and −75 °C. Higher where the air is warmer."]],
    [["Gradiente ISA","ISA lapse rate"],["De +15 °C baja <b>1,98 °C por 1000 ft</b> (usa 2) hasta −56,5 °C a <b>11 km</b> o 36 090 ft.","From +15 °C it falls <b>1.98 °C per 1000 ft</b> (use 2) to −56.5 °C at <b>11 km</b> or 36,090 ft."]],
    [["Capa isoterma","Isothermal layer"],["De 11 a <b>20 km</b> (65 617 ft) la ISA se queda en <b>−56,5 °C</b>. Encima, sube.","From 11 to <b>20 km</b> (65,617 ft) the ISA stays at <b>−56.5 °C</b>. Above that, it rises."]],
    [["Inversión","Inversion"],["La temperatura <b>sube</b> con la altura. Aire estable: atrapa niebla, bruma y humo.","Temperature <b>rises</b> with height. Stable air: it traps fog, mist and smoke."]]],
 b:["tru",["La troposfera del ecuador es la más cálida abajo y la más fría arriba: su tropopausa está más alta y sigue enfriándose hasta −75 °C.","The equatorial troposphere is the warmest at the bottom and the coldest at the top: its tropopause is higher, so it keeps cooling down to −75 °C."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?23:20, X=function(T){ return w?640+(T+60)*2.5:292+(T+60)*1.45; }, d="M"+X(15)+" "+p.k0[1]+"L"+X(-56.5)+" "+p.k11[1]+"V"+p.k20[1];
  o+='<path d="'+d+'" fill="none" stroke="'+NAVY+'" stroke-opacity=".7" stroke-width="10" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#FFD34D" stroke-width="5" stroke-linejoin="round"/><circle cx="'+X(-56.5)+'" cy="'+p.k11[1]+'" r="8" fill="#FFD34D" stroke="'+NAVY+'" stroke-width="2"/><circle cx="'+X(15)+'" cy="'+p.k0[1]+'" r="8" fill="#FFD34D" stroke="'+NAVY+'" stroke-width="2"/>';
  if(w){ o+=lab(14,p.tL[1]-54,L("Tropopausa: 8 km","Tropopause: 8 km"),{n:1,fs:f,c:"#4FC3E0"})+lead(90,p.tL[1]-34,90,p.tL[1]-3,"#9BE3F2");
   o+=lab(1188,p.tR[1]-52,"16 km · −75 °C",{n:1,a:"e",fs:f,c:"#4FC3E0"})+lead(1120,p.tR[1]-32,1120,p.tR[1]-6,"#9BE3F2");
   o+=lab(X(-56.5)-22,p.k11[1]-86,L("−56,5 °C","−56.5 °C"),{n:3,a:"e",fs:f,c:"#FFD34D"})+lead(X(-56.5)-24,p.k11[1]-86,X(-56.5),p.k11[1]-86,"#FFD34D");
   o+=lab(X(-56.5)+24,p.k20[1]+30,"20 km · 65"+L(" ",",")+"617 ft",{fs:21});
   o+=lab(X(-20)-34,p.k5[1]+34,"−2 °C/1000 ft",{n:2,a:"e",fs:f,c:"#FFD34D"})+lead(X(-20)-36,p.k5[1]+34,X(-56.5+71.5*(p.k5[1]+34-p.k11[1])/(p.k0[1]-p.k11[1]))-3,p.k5[1]+34,"#FFD34D");
   o+=lab(X(15)+16,p.k0[1]+30,"+15 °C",{fs:f});
   o+=lab(p.inv[0]-60,p.inv[1]+44,L("Inversión","Inversion"),{n:4,a:"e",fs:f})+lead(p.inv[0]-62,p.inv[1]+36,p.inv[0]-24,p.inv[1]+6);
   o+=txt(130,150,L("ESTRATOSFERA","STRATOSPHERE"),{fs:25})+txt(130,474,L("TROPOSFERA","TROPOSPHERE"),{fs:25}); o+=txt(70,654,L("POLO","POLE"),{fs:25})+txt(p.eq[0]-10,654,L("ECUADOR","EQUATOR"),{fs:25}); }
  else { o+=lab(12,p.tL[1]-52,L("Polo: 8 km","Pole: 8 km"),{n:1,fs:f,c:"#4FC3E0"})+lead(60,p.tL[1]-33,60,p.tL[1]-3,"#9BE3F2");
   o+=lab(590,p.tR[1]-56,L("Ecuador: 16 km","Equator: 16 km"),{n:1,a:"e",fs:f,c:"#4FC3E0"})+lead(556,p.tR[1]-37,556,p.tR[1]-8,"#9BE3F2");
   o+=lab(X(-56.5)-18,p.k11[1]-62,L("−56,5 °C","−56.5 °C"),{n:3,a:"e",fs:f,c:"#FFD34D"})+lead(X(-56.5)-19,p.k11[1]-62,X(-56.5),p.k11[1]-62,"#FFD34D");
   o+=lab(X(-56.5)+20,p.k20[1]+26,"20 km",{fs:f});
   o+=lab(X(-30)-28,p.k5[1]-6,"−2 °C/1000 ft",{n:2,a:"e",fs:f,c:"#FFD34D"})+lead(X(-30)-29,p.k5[1]-6,X(-56.5+71.5*(p.k5[1]-6-p.k11[1])/(p.k0[1]-p.k11[1]))-3,p.k5[1]-6,"#FFD34D");
   o+=lab(X(15)-20,p.k0[1]+38,"+15 °C",{fs:f});
   o+=lab(12,p.inv[1]+74,L("Inversión","Inversion"),{n:4,fs:f})+lead(130,p.inv[1]+54,p.inv[0]-20,p.inv[1]+6);
   o+=txt(76,62,L("ESTRATOSFERA","STRATOSPHERE"),{fs:21})+txt(68,518,L("TROPOSFERA","TROPOSPHERE"),{fs:21})+txt(48,718,L("POLO","POLE"),{fs:21})+txt(536,718,L("ECUADOR","EQUATOR"),{fs:21}); }
  return o; }},
fro:{cat:"dia",t:["Frente frío y frente cálido en corte","Cold front and warm front in cross-section"],s:["La pendiente manda: fuerte da Cb y chubascos; suave, capas y lluvia continua","Slope rules: steep gives Cb and showers; gentle gives layers and continuous rain"],
 alt:["Corte vertical con un frente frío de pendiente fuerte y un cumulonimbo, el sector cálido y un frente cálido de pendiente suave con nubes en capas","Vertical cut with a steep cold front and a cumulonimbus, the warm sector and a gentle warm front with layered cloud"],
 g:[[["Frente frío","Cold front"],["Pendiente ≈ <b>1:80</b>. Rápido. Al pasar: el viento rola (<i>veer</i>), baja la temperatura y sube la presión.","Slope ≈ <b>1:80</b>. Fast. At passage: wind veers, temperature falls and pressure rises."]],
    [["Cu y Cb","Cu and Cb"],["Levantamiento brusco: <b>chubascos, tormenta, turbulencia</b> y cizalladura en una banda estrecha.","Abrupt lifting: <b>showers, thunderstorms, turbulence</b> and wind shear in a narrow band."]],
    [["Frente cálido","Warm front"],["Pendiente ≈ <b>1:150</b>. Va a unos 2/3 del viento geostrófico. Avisa con <b>Ci, Cs, As</b> cientos de NM antes.","Slope ≈ <b>1:150</b>. Moves at about 2/3 of the geostrophic wind. <b>Ci, Cs, As</b> warn you hundreds of NM ahead."]],
    [["Ns y lluvia continua","Ns and continuous rain"],["Llueve <b>por delante</b> del frente, sobre el aire frío: techos bajos, mala visibilidad y riesgo de engelamiento.","Rain falls <b>ahead</b> of the front, into the cold air: low ceilings, poor visibility and icing risk."]]],
 b:["rec",["Orden al volar hacia un frente cálido desde el aire frío: Ci, Cs, As, Ns. Las nubes bajan y la lluvia se hace continua.","Order when flying towards a warm front from the cold air: Ci, Cs, As, Ns. The cloud lowers and the rain becomes continuous."]],
 d:function(v,p,W,H){ var o="",w=v==="w",f=w?24:21, gy=p.cf[1]-6;
  function rain(x0,x1,y0,y1,st,len,sl,sw){ var s=""; for(var i=0,x=x0;x<x1;x+=st,i++) for(var y=y0(x)+(i*37)%len,j=0;y+len*.62<y1;y+=len*1.25,j++) s+="M"+x.toFixed(1)+" "+y.toFixed(1)+"l"+(-sl*len*.62).toFixed(1)+" "+(len*.62).toFixed(1); return '<path d="'+s+'" stroke="#E8F4FF" stroke-opacity=".9" stroke-width="'+sw+'" stroke-linecap="round" fill="none"/>'; }
  if(w){ o+=rain(312,404,function(){return 452;},gy,11,30,.12,3)+rain(694,872,function(){return 456;},gy,9,20,.05,1.8);
   o+=lab(16,170,L("Frente frío ≈ 1:80","Cold front ≈ 1:80"),{n:1,fs:f,c:"#3E8BE8"})+lead(110,190,p.cm[0]-14,p.cm[1]-14,"#8FC1FF");
   o+=lab(p.cb[0]+30,130,L("Cb: chubascos y tormenta","Cb: showers and storms"),{n:2,a:"m",fs:f})+lead(p.cb[0]+8,150,p.cb[0],p.cb[1]-22);
   o+=lab(1186,p.wm[1]+82,L("Frente cálido ≈ 1:150","Warm front ≈ 1:150"),{n:3,a:"e",fs:f,c:"#FF6A5E"})+lead(1010,p.wm[1]+62,p.wm[0]+8,p.wm[1]-1,"#FF9D94");
   o+=lab(p.ns[0]-66,228,L("Ns: lluvia continua","Ns: continuous rain"),{n:4,a:"m",fs:f})+lead(p.ns[0]-30,248,p.ns[0]-10,330);
   o+=txt(930,252,"As",{fs:26})+txt(1050,196,"Cs",{fs:26})+txt(1150,150,"Ci",{fs:26})+txt(90,392,"Cu",{fs:24});
   o+=txt(110,592,L("AIRE FRÍO","COLD AIR"),{fs:25})+txt(p.warm[0]+2,592,L("SECTOR CÁLIDO","WARM SECTOR"),{fs:25})+txt(1010,592,L("AIRE FRÍO","COLD AIR"),{fs:25}); }
  else { o+=rain(150,196,function(){return 512;},p.cf[1]-6,9,24,.12,2.6)+rain(330,424,function(){return 520;},p.cf[1]-6,8,16,.05,1.7);
   o+=lab(12,650,L("Frente frío ≈ 1:80","Cold front ≈ 1:80"),{n:1,fs:f,c:"#3E8BE8"})+lead(p.cf[0]-10,631,p.cf[0]-2,p.cf[1]+4,"#8FC1FF");
   o+=lab(14,p.cb[1]-70,L("Cb: chubascos","Cb: showers"),{n:2,fs:f})+lead(130,p.cb[1]-50,p.cb[0]-12,p.cb[1]-14);
   o+=lab(588,650,L("Frente cálido ≈ 1:150","Warm front ≈ 1:150"),{n:3,a:"e",fs:f,c:"#FF6A5E"})+lead(400,631,p.wf[0]+3,p.wf[1]+4,"#FF9D94");
   o+=lab(400,232,L("Ns: lluvia continua","Ns: continuous rain"),{n:4,a:"m",fs:f})+lead(376,252,376,410);
   o+=txt(480,362,"As",{fs:23})+txt(522,318,"Cs",{fs:23})+txt(566,276,"Ci",{fs:23});
   o+=txt(74,712,L("AIRE FRÍO","COLD AIR"),{fs:20})+txt(262,712,L("CÁLIDO","WARM"),{fs:20})+txt(500,712,L("AIRE FRÍO","COLD AIR"),{fs:20}); }
  return o+cap(W,H,L("Pendientes exageradas","Slopes exaggerated")); }}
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
