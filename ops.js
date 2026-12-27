/* ATPL Fase 0 · OPS — panel de operaciones de Cuatro Vientos (LECU). Solo en la web con cuenta (de momento, solo admin).
   Mapa satélite con las pistas y la pista estimada en uso, METAR/TAF reales (/api/wx), mínimos del SOP.4.1, Windy y sol.
   Herramienta de estudio: NO sirve para planificar un vuelo real.
   API: F0Ops.render(el, {fetchWx, allowDemo}) · F0Ops.leave() */
(function(){
"use strict";
let AD;
/* Datos del aeródromo: AIP España AD 2-LECU/LEVS (ENAIRE, vigente 06-AUG-26). Rumbos magnéticos. */
AD={icao:"LECU", wx:"LEVS", name:"Madrid / Cuatro Vientos", lat:40.37056, lon:-3.785, elev:2269,
  main:{id:"09/27", len:1500, wid:30, surf:"ASPH", pcn:"39/F/A/W/T", strip:"1740 × 80", 
    a:{id:"09",hdg:94,ll:[40.371122,-3.793928],el:2269,tora:1500,toda:1500,asda:1554,lda:1500,swy:"54 × 30"},
    b:{id:"27",hdg:274,ll:[40.370233,-3.776353],el:2250,tora:1500,toda:1500,asda:1555,lda:1500,swy:"55 × 30"}}};
AD.short="Cuatro Vientos"; AD.rw=[{len:1500,surf:"ASP",a:AD.main.a,b:AD.main.b}]; AD.ph=0;
const RAD0=Math.PI/180;
const AD0=AD;
const kmN=(a,b)=>{ const d=(b[0]-a[0])*RAD0, n=(b[1]-a[1])*RAD0, x=Math.sin(d/2)**2+Math.cos(a[0]*RAD0)*Math.cos(b[0]*RAD0)*Math.sin(n/2)**2; return Math.round(2*6371*Math.asin(Math.sqrt(x))/1.852); };
/* aeródromo activo */
const rwBrg=(a,b)=>{ const R=Math.PI/180, dn=b[0]-a[0], de=(b[1]-a[1])*Math.cos((a[0]+b[0])/2*R); return (Math.atan2(de,dn)/R+360)%360; };
const mkAD=o=>{ if(o.icao==="LECU") return AD0; const c=CHARTS[o.icao]||null, rw=o.rw.slice();
  if(c&&c.thr) c.thr.forEach(t=>{ const r=rw[t.ri], a=[t.a[1],t.a[2]], b=[t.b[1],t.b[2]]; if(r) rw[t.ri]=Object.assign({},r,{a:{id:t.a[0],hdg:Math.round(rwBrg(a,b)),ll:a},b:{id:t.b[0],hdg:Math.round(rwBrg(b,a)),ll:b}}); });
  return {icao:o.icao,wx:o.icao,name:o.name,short:o.name,lat:o.lat,lon:o.lon,elev:o.elev,rw:rw,ph:o.ph,tm:o.tm,other:true,chart:c}; };
const ends=()=>AD.rw.reduce((l,r)=>l.concat([Object.assign({len:r.len,surf:r.surf},r.a),Object.assign({len:r.len,surf:r.surf},r.b)]),[]);
/* Otros aeródromos del Reglamento de vuelos (OurAirports, no oficial): coordenadas, elevación (ft), pistas asfaltadas (longitud m, umbrales). Rumbo = número de pista × 10. */
const AEROS=[{"icao":"LEMT","name":"Casarrubios","ph":1,"tm":"00:15","lat":40.235,"lon":-4.02639,"elev":2050,"rw":[{"len":950,"surf":"ASP","a":{"id":"08","hdg":80,"ll":[40.23426,-4.031893]},"b":{"id":"26","hdg":260,"ll":[40.235742,-4.020887]},"est":1}]},{"icao":"LEOC","name":"Ocaña","ph":1,"tm":"00:30","lat":39.9375,"lon":-3.50333,"elev":2405,"rw":[{"len":1260,"surf":"ASP","a":{"id":"11","hdg":110,"ll":[39.938,-3.50791]},"b":{"id":"29","hdg":290,"ll":[39.934601,-3.49384]},"est":0}]},{"icao":"LEVD","name":"Valladolid","ph":1,"tm":"01:30","lat":41.7061,"lon":-4.85194,"elev":2775,"rw":[{"len":3005,"surf":"ASP","a":{"id":"05","hdg":50,"ll":[41.697029,-4.864785]},"b":{"id":"23","hdg":230,"ll":[41.716019,-4.839038]},"est":0}]},{"icao":"LEBG","name":"Burgos","ph":1,"tm":"01:30","lat":42.3576,"lon":-3.62076,"elev":2962,"rw":[{"len":2099,"surf":"ASP","a":{"id":"04","hdg":40,"ll":[42.350498,-3.62235]},"b":{"id":"22","hdg":220,"ll":[42.364246,-3.60499]},"est":0}]},{"icao":"LESA","name":"Salamanca","ph":1,"tm":"01:30","lat":40.9521,"lon":-5.50199,"elev":2595,"rw":[{"len":2513,"surf":"ASP","a":{"id":"03","hdg":30,"ll":[40.942024,-5.509036]},"b":{"id":"21","hdg":210,"ll":[40.962025,-5.495064]},"est":0}]},{"icao":"LEAB","name":"Albacete","ph":1,"tm":"01:45","lat":38.9485,"lon":-1.86352,"elev":2300,"rw":[{"len":2700,"surf":"ASP","a":{"id":"09","hdg":90,"ll":[38.948002,-1.87906]},"b":{"id":"27","hdg":270,"ll":[38.9491,-1.84794]},"est":0}]},{"icao":"LEBA","name":"Córdoba","ph":1,"tm":"02:00","lat":37.842,"lon":-4.84888,"elev":308,"rw":[{"len":2241,"surf":"ASP","a":{"id":"03","hdg":30,"ll":[37.834435,-4.854156]},"b":{"id":"21","hdg":210,"ll":[37.852104,-4.841833]},"est":0}]},{"icao":"LEBZ","name":"Badajoz","ph":1,"tm":"02:00","lat":38.8913,"lon":-6.82133,"elev":608,"rw":[{"len":2852,"surf":"ASP","a":{"id":"13","hdg":130,"ll":[38.8988,-6.83462]},"b":{"id":"31","hdg":310,"ll":[38.883801,-6.80789]},"est":0}]},{"icao":"LETL","name":"Teruel","ph":2,"tm":"01:45","lat":40.41027,"lon":-1.21737,"elev":3367,"rw":[{"len":2825,"surf":"ASPH","a":{"id":"18","hdg":180,"ll":[40.424732,-1.218303]},"b":{"id":"36","hdg":360,"ll":[40.399319,-1.216897]},"est":0}]},{"icao":"LELN","name":"León","ph":2,"tm":"02:00","lat":42.59071,"lon":-5.65341,"elev":3006,"rw":[{"len":3000,"surf":"ASP","a":{"id":"05","hdg":50,"ll":[42.582001,-5.66528]},"b":{"id":"23","hdg":230,"ll":[42.600911,-5.639317]},"est":0}]},{"icao":"LELO","name":"Logroño (LERJ)","ph":2,"tm":"02:00","lat":42.46095,"lon":-2.32224,"elev":1156,"rw":[{"len":2200,"surf":"ASPH","a":{"id":"11","hdg":110,"ll":[42.463726,-2.332505]},"b":{"id":"29","hdg":290,"ll":[42.45702,-2.307331]},"est":0}]},{"icao":"LESO","name":"San Sebastián","ph":2,"tm":"02:15","lat":43.3565,"lon":-1.79061,"elev":15,"rw":[{"len":1590,"surf":"ASP","a":{"id":"04","hdg":40,"ll":[43.350399,-1.7974]},"b":{"id":"22","hdg":220,"ll":[43.362701,-1.78382]},"est":0}]},{"icao":"LEGR","name":"Granada","ph":2,"tm":"02:15","lat":37.1887,"lon":-3.77736,"elev":1860,"rw":[{"len":2900,"surf":"ASP","a":{"id":"09","hdg":90,"ll":[37.188599,-3.79369]},"b":{"id":"27","hdg":270,"ll":[37.1889,-3.76103]},"est":0}]},{"icao":"LEZL","name":"Sevilla","ph":2,"tm":"02:30","lat":37.418,"lon":-5.89311,"elev":111,"rw":[{"len":3364,"surf":"ASP","a":{"id":"09","hdg":90,"ll":[37.4179,-5.91208]},"b":{"id":"27","hdg":270,"ll":[37.417999,-5.8741]},"est":0}]},{"icao":"LELC","name":"Murcia-San Javier","ph":2,"tm":"02:45","lat":37.775,"lon":-0.81239,"elev":29,"rw":[{"len":1577,"surf":"ASPH","a":{"id":"04L","hdg":40,"ll":[37.780499,-0.816839]},"b":{"id":"22R","hdg":220,"ll":[37.785999,-0.809692]},"est":0},{"len":2320,"surf":"ASPH","a":{"id":"04R","hdg":40,"ll":[37.7677,-0.821556]},"b":{"id":"22L","hdg":220,"ll":[37.7822,-0.802833]},"est":0}]},{"icao":"LEPP","name":"Pamplona","ph":3,"tm":"02:15","lat":42.77,"lon":-1.64633,"elev":1506,"rw":[{"len":2405,"surf":"ASP","a":{"id":"15","hdg":150,"ll":[42.779499,-1.65325]},"b":{"id":"33","hdg":330,"ll":[42.762001,-1.6405]},"est":0}]},{"icao":"LEXJ","name":"Santander","ph":3,"tm":"02:15","lat":43.4271,"lon":-3.82001,"elev":16,"rw":[{"len":2320,"surf":"ASP","a":{"id":"11","hdg":110,"ll":[43.430801,-3.83392]},"b":{"id":"29","hdg":290,"ll":[43.423599,-3.80702]},"est":0}]},{"icao":"LEAS","name":"Asturias","ph":3,"tm":"02:30","lat":43.5636,"lon":-6.03462,"elev":417,"rw":[{"len":2200,"surf":"ASP","a":{"id":"11","hdg":110,"ll":[43.566601,-6.04759]},"b":{"id":"29","hdg":290,"ll":[43.560501,-6.02165]},"est":0}]},{"icao":"LECH","name":"Castellón","ph":3,"tm":"02:30","lat":40.21389,"lon":0.07333,"elev":1182,"rw":[{"len":2700,"surf":"ASPH","a":{"id":"06","hdg":60,"ll":[40.2075,0.060245]},"b":{"id":"24","hdg":240,"ll":[40.220699,0.086913]},"est":0}]},{"icao":"LEAM","name":"Almería","ph":3,"tm":"02:45","lat":36.8439,"lon":-2.3701,"elev":69,"rw":[{"len":3200,"surf":"ASP","a":{"id":"07","hdg":70,"ll":[36.839699,-2.38726]},"b":{"id":"25","hdg":250,"ll":[36.848099,-2.35294]},"est":0}]},{"icao":"LEJR","name":"Jerez","ph":3,"tm":"02:45","lat":36.7446,"lon":-6.06011,"elev":93,"rw":[{"len":2300,"surf":"ASP","a":{"id":"02","hdg":20,"ll":[36.735001,-6.06481]},"b":{"id":"20","hdg":200,"ll":[36.754299,-6.05541]},"est":0}]},{"icao":"LELL","name":"Sabadell","ph":3,"tm":"03:15","lat":41.5209,"lon":2.10508,"elev":485,"rw":[{"len":1049,"surf":"ASPH","a":{"id":"13","hdg":130,"ll":[41.523346,2.100731]},"b":{"id":"31","hdg":310,"ll":[41.517643,2.110748]},"est":0}]}];
/* Cartas de aeródromo (AIP ADC 1.1, ENAIRE) colocadas sobre el mapa con los umbrales de la AIP y la escala impresa: url = carta, ovl = capa de rodaje, b = esquinas SO/NE, thr = umbrales, fq = frecuencias, sup = suplementos vigentes. */
const CHARTS={"LEAB":{"url":"ops-adc-LEAB.webp","ovl":"ops-ovl-LEAB.webp","b":[[38.9308217,-1.8872232],[38.9652102,-1.8394056]],"wef":"27-NOV-25","fq":[["TWR","122.105","Torre"],["GND","121.805","Rodaje"]],"thr":[{"ri":0,"a":["09",38.947967,-1.879119],"b":["27",38.948928,-1.847986]}],"sup":[["SUP 176/25","02/10/25","02/10/26","Riesgo de FOD en la APN E-1 por obras cercanas. Solo se admiten aeronaves remolcadas por la TWY RE-1.","26/12/26"]]},"LEAM":{"url":"ops-adc-LEAM.webp","ovl":"ops-ovl-LEAM.webp","b":[[36.8247991,-2.393994],[36.863068,-2.3439305]],"wef":"26-NOV-26","vf":"23/11/26","sup":[["SUP 204/26","26/11/26","26/11/27","VOR/DME AMR fuera de servicio por sustitución del sistema. Aerovías L112, M744 e Y810 requieren IRU o GNSS; IAC 3, 6, 8 y 9, SID 2 y 4 y STAR 2 y 4 no utilizables.","26/12/26","26/11/26","20/01/27"],["SUP 235/26","21/01/27","21/01/28","VOR/DME AMR fuera de servicio por sustitución del sistema (releva al SUP 204/26). Aerovías L112, M744 e Y810 requieren GNSS o DME/DME/IRU; IAC 3, 6, 8 y 9 y varias SID y STAR no utilizables.","26/12/26","21/01/27",""]],"fq":[["TWR","118.350","Torre"],["GMC","121.705","Rodaje"]],"thr":[{"ri":0,"a":["07",36.840119,-2.385647],"b":["25",36.848147,-2.352936]}]},"LEAS":{"url":"ops-adc-LEAS.webp","ovl":"ops-ovl-LEAS.webp","b":[[43.549046,-6.0562749],[43.5758797,-6.0154594]],"wef":"01-OCT-26","fq":[["TWR","118.150","Torre"],["GMC","121.705","Rodaje"]],"thr":[{"ri":0,"a":["11",43.566639,-6.047592],"b":["29",43.560497,-6.02165]}],"sup":[["SUP 209/26","29/10/26","29/10/27","Luces de obstáculo WDI CAB 11 y WDI INTERMEDIA inutilizables.","26/12/26"],["SUP 207/26","29/10/26","29/10/27","Luces de identificación de umbral de la RWY 11 inutilizables.","26/12/26"],["SUP 095/26","14/05/26","14/05/27","Vuelos de aeronaves no tripuladas en Avilés, desde el suelo hasta 120 m AGL, en el área 433232N 0055016W - 433320N 0055133W - 433326N 0055304W - 433343N 0055458W - 433313N 0055439W.","26/12/26"]]},"LEBA":{"url":"ops-adc-LEBA.webp","ovl":"ops-ovl-LEBA.webp","b":[[37.8317839,-4.8632642],[37.8547002,-4.8333972]],"wef":"16-APR-26","fq":[["AFIS","118.305","Información"]],"thr":[{"ri":0,"a":["03",37.834436,-4.854156],"b":["21",37.850597,-4.842883]}],"sup":[["SUP 126/26","06/08/26","06/08/27","Luces de identificación de umbral de las RWY 03 y 21 inutilizables.","26/12/26"]]},"LEBG":{"url":"ops-adc-LEBG.webp","ovl":"ops-ovl-LEBG.webp","b":[[42.3483298,-3.6346449],[42.3666972,-3.6020878]],"wef":"27-NOV-25","fq":[["AFIS","125.430","Información"]],"thr":[{"ri":0,"a":["04",42.350486,-3.622344],"b":["22",42.364283,-3.604925]}],"sup":[["SUP 154/26","03/09/26","03/09/27","Iluminación controlada por el piloto fuera de servicio.","26/12/26"]],"vf":"19/11/26"},"LEBZ":{"url":"ops-adc-LEBZ.webp","ovl":"ops-ovl-LEBZ.webp","b":[[38.8792224,-6.8416114],[38.9032923,-6.8001851]],"wef":"11-JUN-26","fq":[["TWR","122.105","Torre"],["GMC","130.155","Rodaje"],["APP","120.555","Aproximación"]],"thr":[{"ri":0,"a":["13",38.898753,-6.834617],"b":["31",38.883789,-6.807894]}],"ns":"26/12/26"},"LECH":{"url":"ops-adc-LECH.webp","ovl":"ops-ovl-LECH.webp","b":[[40.1988652,0.0524052],[40.2283881,0.0930035]],"wef":"06-AUG-26","fq":[["TWR","120.680","Torre"],["GMC","121.830","Rodaje"],["APP","120.100","Aproximación"]],"thr":[{"ri":0,"a":["06",40.207539,0.060236],"b":["24",40.220697,0.086906]}],"ns":"26/12/26"},"LEGR":{"url":"ops-adc-LEGR.webp","ovl":"ops-ovl-LEGR.webp","b":[[37.168324,-3.8016827],[37.2065881,-3.7531957]],"wef":"01-OCT-26","fq":[["TWR / APP","118.855","Torre y aproximación"],["GMC","121.930","Rodaje"],["ATIS","120.630","Información"]],"thr":[{"ri":0,"a":["09",37.188614,-3.793681],"b":["27",37.188858,-3.761022]}],"ns":"26/12/26","vf":"23/11/26"},"LEJR":{"url":"ops-adc-LEJR.webp","ovl":"ops-ovl-LEJR.webp","b":[[36.7308255,-6.0765695],[36.7608551,-6.0397388]],"wef":"19-MAR-26","fq":[["TWR","118.555","Torre"],["GMC","133.280","Rodaje"],["APP","128.500","Aproximación"],["ATIS","125.655","Información"]],"thr":[{"ri":0,"a":["02",36.734975,-6.064814],"b":["20",36.754269,-6.055406]}],"ns":"26/12/26"},"LELC":{"url":"ops-adc-LELC.webp","ovl":"ops-ovl-LELC.webp","b":[[37.7629874,-0.83094],[37.790054,-0.7940294]],"wef":"22-JAN-26","fq":[["TWR","124.425","Torre"],["GMC","121.600","Rodaje"],["APP","130.300","Aproximación"],["ATIS","128.605","Información"]],"thr":[{"ri":1,"a":["04R",37.767603,-0.821653],"b":["22L",37.782183,-0.802786]},{"ri":0,"a":["04L",37.776617,-0.820406],"b":["22R",37.786528,-0.807583]}],"vf":"19/11/26","ns":"26/12/26","sup":[["SUP 085/26","14/05/26","14/05/27","SSEI militar con categoría reducida: categoría 6 (V 05:30-12:00, I 06:30-14:00, lun-vie) y categoría 4 (V 12:00-20:30 lun-vie y 06:00-20:30 sáb, dom y festivos; I 14:00-21:30 lun-vie y 07:00-21:30 sáb, dom y festivos). Ampliable PPR 48 h; máximo disponible: categoría 7.","26/12/26"]]},"LELL":{"url":"ops-adc-LELL.webp","ovl":"ops-ovl-LELL.webp","b":[[41.5171955,2.0986373],[41.5251759,2.1120677]],"wef":"22-JAN-26","fq":[["TWR","120.805","Torre"],["GMC","121.605","Rodaje"],["VDF","120.800","Radiogoniómetro"]],"thr":[{"ri":0,"a":["13",41.523344,2.100731],"b":["31",41.518458,2.109328]}],"sup":[["SUP 213/25","25/12/25","25/12/26","Luces de identificación de umbral de las RWY 13 y 31 inutilizables.","26/12/26"],["SUP 151/26","03/09/26","03/09/27","Tres grúas torre con luces rojas de baja intensidad: 413242N 0020506E (elev. 248 m, altura 52 m), 413242N 0020508E (238 m, 42 m) y 413026N 0020501E (216 m, 35 m).","26/12/26"],["SUP 097/26","14/05/26","14/05/27","Siete grúas balizadas y señalizadas entre 413127N y 413207N y entre 0020459E y 0020513E; elevaciones 199-222 m AMSL y alturas 27-45 m.","26/12/26"],["SUP 110/26","09/07/26","09/07/27","Obras en la plataforma R3: dejan de existir los puestos 320, 322A, 323, 324, 324A, 325 y 326. Nuevos puestos 320, 321, 321H, 322, 322H, 323, 323H, 324, 324H, 325 y 326 (máx. B350, C750, B190, AC50; los H, helicópteros R44 y A109) y pasillo hangarado mixto (ala fija C750, helicópteros A169).","26/12/26"],["SUP 226/26","26/11/26","26/11/27","Tres grúas torre con luces rojas: 413121N 0020701E (elev. 195 m, altura 51 m), 413203N 0020515E (193 m, 19 m) y 413014N 0020443E (262 m, 30 m).","26/12/26","26/11/26",""]],"vf":"23/11/26"},"LELN":{"url":"ops-adc-LELN.webp","ovl":"ops-ovl-LELN.webp","b":[[42.579322,-5.6708921],[42.6062346,-5.6299509]],"wef":"09-JUL-26","fq":[["TWR","122.105","Torre y rodaje"],["APP","121.280","Aproximación"]],"thr":[{"ri":0,"a":["05",42.58195,-5.665275],"b":["23",42.600931,-5.639281]}],"vf":"19/11/26","ns":"26/12/26"},"LELO":{"url":"ops-adc-LELO.webp","ovl":"ops-ovl-LELO.webp","b":[[42.4467799,-2.3354434],[42.4718524,-2.2965332]],"wef":"11-JUN-26","fq":[["TWR / APP","118.580","Torre y aproximación"],["GMC","121.705","Rodaje"]],"thr":[{"ri":0,"a":["11",42.463731,-2.332497],"b":["29",42.457025,-2.307322]}],"sup":[["SUP 096/26","14/05/26","14/05/27","Precaución al rodar por la TWY A.","26/12/26"],["SUP 27/26","16/04/26","16/04/27","PRKG 1H y 4H cerrados.","26/12/26"],["SUP 194/26","29/10/26","29/10/27","Erratas en los letreros de TORA: valen los valores de la AIP, RWY 29 INT A 1669 m, RWY 29 INT B 1341 m y RWY 11 INT B 875 m (los letreros marcan 1688, 1340 y 874 m).","26/12/26"]],"vf":"19/11/26"},"LEPP":{"url":"ops-adc-LEPP.webp","ovl":"ops-ovl-LEPP.webp","b":[[42.7564493,-1.6708535],[42.7880711,-1.6216623]],"wef":"22-JAN-26","fq":[["TWR / APP","118.200","Torre y aproximación"],["GMC","121.705","Rodaje"]],"thr":[{"ri":0,"a":["15",42.779544,-1.653253],"b":["33",42.764419,-1.642231]}],"sup":[["SUP 184/26","01/10/26","15/05/27","Obras de ampliación de franja.","26/12/26"],["SUP 237/26","21/01/27","21/01/28","Obras en la plataforma, fase I: puestos 3/3A y 2/2A cerrados H24 por fases y otros puestos con restricciones. También en el umbral 15, fuera del horario operativo. Las fechas se anuncian por NOTAM.","26/12/26","21/01/27",""]],"vf":"23/11/26"},"LESA":{"url":"ops-adc-LESA.webp","ovl":"ops-ovl-LESA.webp","b":[[40.9372976,-5.5204154],[40.9650699,-5.481748]],"wef":"04-SEP-25","fq":[["TWR","118.105","Torre"],["GMC","121.855","Rodaje"],["APP","124.405","Aproximación"]],"thr":[{"ri":0,"a":["03",40.942025,-5.509036],"b":["21",40.962025,-5.495064]}],"sup":[["SUP 217/26","26/11/26","20/03/27","Hasta el 20 de marzo de 2027 (estimado), la RWY 07/25 de terreno duro permanece cerrada.","26/12/26","26/11/26",""]],"vf":"19/11/26"},"LESO":{"url":"ops-adc-LESO.webp","ovl":"ops-ovl-LESO.webp","b":[[43.3497862,-1.8007191],[43.3636751,-1.7796799]],"wef":"19-MAR-26","fq":[["TWR","119.855","Torre"],["GMC","121.705","Rodaje"]],"thr":[{"ri":0,"a":["04",43.351503,-1.796136],"b":["22",43.361519,-1.785106]}],"vf":"19/11/26","ns":"26/12/26","sup":[["SUP 82/25","17/04/25","17/04/26","Cuatro grúas en las proximidades: 432217.9N 0014508.3W (elev. 89 m MSL, altura 38 m), 432216.5N 0014506.7W (86 m, 37 m), 432218.2N 0014506.1W (79 m, 30 m) y 432217.1N 0014511.1W (81 m, 24 m).","26/12/26"]]},"LETL":{"url":"ops-adc-LETL.webp","ovl":"ops-ovl-LETL.webp","b":[[40.3966402,-1.2384847],[40.4293216,-1.1957957]],"wef":"09-JUL-26","fq":[["A/A","122.680","Sin ATS · autoinformación"]],"thr":[{"ri":0,"a":["18",40.424733,-1.218303],"b":["36",40.401889,-1.217039]}],"sup":[["SUP 54/26","16/04/26","16/04/27","Presencia de grúas en el aeropuerto.","26/12/26"]],"vf":"19/11/26"},"LEVD":{"url":"ops-adc-LEVD.webp","ovl":"ops-ovl-LEVD.webp","b":[[41.6936663,-4.87431],[41.7198056,-4.8296932]],"wef":"02-OCT-25","fq":[["TWR / APP","122.205","Torre y aproximación"]],"thr":[{"ri":0,"a":["05",41.697019,-4.864756],"b":["23",41.715989,-4.839006]}],"vf":"19/11/26","ns":"26/12/26"},"LEXJ":{"url":"ops-adc-LEXJ.webp","ovl":"ops-ovl-LEXJ.webp","b":[[43.4205508,-3.8367876],[43.4326734,-3.8034041]],"wef":"22-JAN-26","fq":[["TWR","118.105","Torre"],["APP","118.375","Aproximación"],["GMC","121.705","Rodaje"],["ATIS","127.530","Información"]],"thr":[{"ri":0,"a":["11",43.430789,-3.833919],"b":["29",43.423597,-3.807014]}],"vf":"23/11/26","ns":"26/12/26","sup":[["SUP 040/26","19/03/26","19/03/27","Dos grúas simultáneas en las proximidades, de 42 m de altura y 48 m AMSL, en las fases 2B, 3A y 3B (en torno a 432625N 00349W). Las fechas de cada fase se anuncian por NOTAM.","26/12/26"]]},"LEZL":{"url":"ops-adc-LEZL.webp","ovl":"ops-ovl-LEZL.webp","b":[[37.4085142,-5.923041],[37.4269782,-5.8631846]],"wef":"14-MAY-26","fq":[["TWR","118.105","Torre"],["APP","128.500","Aproximación"],["GMC","121.705","Rodaje"],["ATIS","118.180","Información"]],"thr":[{"ri":0,"a":["09",37.417881,-5.912075],"b":["27",37.418008,-5.8741]}],"vf":"19/11/26","ns":"26/12/26"}};
const AC={cz:{n:"PS-28 Cruiser",c:"Cruiser",xf:12,xs:10,t:32,ts:32}, c1:{n:"Cessna 172",c:"C172",xf:15,xs:12,t:35,ts:32}, pi:{n:"Piper PA-28",c:"Piper",xf:15,xs:12,t:35,ts:32}};
const MIN={visFi:5000,visSolo:8000,cigFi:1500,cigSolo:2500,tailFi:5,tailSolo:0,head:20};
const EN=()=>!!(window.F0i18n&&window.F0i18n.get()==="en"), L=(es,en)=>EN()?en:es;   // textos generados: en los dos idiomas
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const S={gen:0, data:null, t:0, clk:0, root:null, opt:null, map:null, lay:null, wctl:null, scen:0};

/* ---------- METAR / TAF ---------- */
const WXE={MI:"shallow",BC:"patches of",PR:"partial",DR:"low drifting",BL:"blowing",SH:"showers of",TS:"thunderstorm with",FZ:"freezing",DZ:"drizzle",RA:"rain",SN:"snow",SG:"snow grains",PL:"ice pellets",GR:"hail",GS:"small hail",BR:"mist",FG:"fog",FU:"smoke",VA:"volcanic ash",DU:"dust",SA:"sand",HZ:"haze",SQ:"squall",FC:"funnel cloud",SS:"sandstorm",DS:"duststorm"};
const CLE={FEW:"Few",SCT:"Scattered",BKN:"Broken",OVC:"Overcast"};
const WX={MI:"poco profundo",BC:"bancos de",PR:"parcial",DR:"ventisca baja de",BL:"ventisca de",SH:"chubascos de",TS:"tormenta con",FZ:"engelante",DZ:"llovizna",RA:"lluvia",SN:"nieve",SG:"granos de nieve",PL:"cristales de hielo",GR:"granizo",GS:"granizo pequeño",BR:"neblina",FG:"niebla",FU:"humo",VA:"ceniza volcánica",DU:"polvo",SA:"arena",HZ:"calima",SQ:"turbonada",FC:"tubo de nubes",SS:"tormenta de arena",DS:"tormenta de polvo"};
const CL={FEW:"Poca nubosidad",SCT:"Nubes dispersas",BKN:"Nubes rotas",OVC:"Cielo cubierto"};
function wxText(code){ const e=EN(), inten=code.startsWith("-")?(e?" (light)":" (débil)"):code.startsWith("+")?(e?" (heavy)":" (fuerte)"):""; const c0=code.replace(/^[-+]/,""), vc=c0.startsWith("VC")?(e?" in the vicinity":" en las proximidades"):""; const parts=(c0.replace(/^VC/,"").match(/.{2}/g)||[]); let t=parts.map(p=>(e?WXE:WX)[p]||p).join(" "); t=t.replace(/ (con|with)$/,""); return (t+inten+vc).trim(); }
function group(t,o){   // un grupo del METAR/TAF → campos
  let m;
  if(t==="CAVOK"){ o.vis=9999; o.cavok=true; o.clouds=[]; o.ceil=null; return true; }
  if((m=t.match(/^(VRB|\d{3})(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/))){ let k=m[4]==="MPS"?1.944:1; o.wind={vrb:m[1]==="VRB",dir:m[1]==="VRB"?null:+m[1],spd:Math.round(+m[2]*k),gst:m[3]?Math.round(+m[3]*k):0}; return true; }
  if((m=t.match(/^(\d{3})V(\d{3})$/))){ if(o.wind) o.wind.var=[+m[1],+m[2]]; return true; }
  if(/^\d{4}$/.test(t)){ o.vis=+t; return true; }
  if(/^(-|\+)?(VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?(DZ|RA|SN|SG|PL|GR|GS|BR|FG|FU|VA|DU|SA|HZ|SQ|FC|SS|DS)+$/.test(t)||/^(-|\+)?(VC)?TS$/.test(t)){ (o.wx=o.wx||[]).push(t); return true; }
  if(t==="NSC"||t==="SKC"||t==="NCD"){ o.clouds=[]; o.ceil=null; return true; }
  if((m=t.match(/^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?$/))){ (o.clouds=o.clouds||[]).push({t:m[1],h:+m[2]*100,cb:m[3]||""}); return true; }
  if((m=t.match(/^VV(\d{3})$/))){ (o.clouds=o.clouds||[]).push({t:"VV",h:+m[1]*100,cb:""}); return true; }
  return false;
}
function ceilOf(o){ const c=(o.clouds||[]).filter(x=>x.t==="BKN"||x.t==="OVC"||x.t==="VV").map(x=>x.h); return c.length?Math.min.apply(null,c):null; }
function parseMetar(raw){
  const o={raw:raw.trim(),clouds:[],wx:[],trend:""}, tk=o.raw.split(/\s+/); let i=0;
  if(tk[i]==="METAR"||tk[i]==="SPECI") o.kind=tk[i++];
  o.station=tk[i++]; let m=(tk[i]||"").match(/^(\d{2})(\d{2})(\d{2})Z$/); if(m){ o.day=+m[1]; o.hh=+m[2]; o.mm=+m[3]; i++; }
  if(tk[i]==="AUTO"||tk[i]==="COR") i++;
  let trend=false;
  for(;i<tk.length;i++){ const t=tk[i];
    if(t==="NOSIG"||t==="BECMG"||t==="TEMPO"){ trend=true; o.trend=tk.slice(i).join(" "); break; }
    if(t==="RMK") break;
    if((m=t.match(/^(M?\d{2})\/(M?\d{2})$/))){ const n=x=>x[0]==="M"?-(+x.slice(1)):+x; o.temp=n(m[1]); o.dew=n(m[2]); continue; }
    if((m=t.match(/^Q(\d{4})$/))){ o.qnh=+m[1]; continue; }
    if((m=t.match(/^A(\d{4})$/))){ o.qnh=Math.round(+m[1]*0.338639); continue; }
    group(t,o);
  }
  o.ceil=ceilOf(o); return o;
}
function obsDate(o,now){ if(o.day==null) return null; let d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),o.day,o.hh,o.mm)); if(d-now>36e5*12) d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-1,o.day,o.hh,o.mm)); return d; }
function parseTaf(raw){
  const tk=raw.trim().split(/\s+/); let i=0; const o={raw:raw.trim(),periods:[]};
  if(tk[i]==="TAF") i++; if(tk[i]==="AMD"||tk[i]==="COR") i++;
  o.station=tk[i++]; i++; // emisión
  const v=(tk[i]||"").match(/^(\d{2})(\d{2})\/(\d{2})(\d{2})$/); if(v){ o.from=+v[2]; o.to=+v[4]; o.day=+v[1]; i++; }
  let cur={label:"BASE",kind:"base",f:{clouds:[],wx:[]},t:""};
  const push=()=>{ o.periods.push(cur); };
  for(;i<tk.length;i++){ const t=tk[i]; let m;
    if(t==="BECMG"||t==="TEMPO"||t==="PROB30"||t==="PROB40"||/^FM\d{6}$/.test(t)){
      push(); let kind=t, lab=t, prob="";
      if(/^PROB/.test(t)){ prob=t+" "; if(tk[i+1]==="TEMPO"){ i++; kind="TEMPO"; } else { kind="PROB"; } }
      let rng="";
      if(/^FM\d{6}$/.test(t)){ kind="FM"; rng="desde las "+t.slice(4,6)+":"+t.slice(6,8)+" Z"; }
      else if((m=(tk[i+1]||"").match(/^(\d{2})(\d{2})\/(\d{2})(\d{2})$/))){ rng=m[2]+"–"+m[4]+" Z"; i++; }
      cur={label:(prob+(kind==="FM"?"FM":kind)).trim(),kind,rng,f:{clouds:[],wx:[]},t:""}; continue; }
    group(t,cur.f);
  }
  push(); if(o.from!=null&&o.periods[0]) o.periods[0].rng=o.from===o.to?"24 h desde las "+pad(o.from)+" Z":pad(o.from)+"–"+pad(o.to)+" Z";
  // construir estado efectivo de cada periodo
  let base=null; const eff=[];
  o.periods.forEach(p=>{ const f=p.f; let e;
    if(p.kind==="base"){ e=Object.assign({},f); base=Object.assign({},f); }
    else { const src=(p.kind==="BECMG"||p.kind==="FM")?base:base; e=Object.assign({},src); ["wind","vis","cavok"].forEach(k=>{ if(f[k]!==undefined) e[k]=f[k]; }); if(f.clouds&&f.clouds.length||f.cavok){ e.clouds=f.clouds; if(f.cavok){ e.vis=9999; } } if(f.wx&&f.wx.length) e.wx=f.wx; else if(f.vis!==undefined||f.cavok) e.wx=[]; if(p.kind==="BECMG"||p.kind==="FM") base=Object.assign({},e); }
    e.ceil=ceilOf(e); p.e=e; });
  return o;
}

/* ---------- viento y mínimos ---------- */
function windOn(w){   // pista (extremo) con más viento de cara; a igualdad, la 27
  const es=ends();
  if(!w||(w.spd===0&&!w.gst)) return {end:null,head:0,cross:0,calm:true,side:""};
  const v=Math.max(w.spd,w.gst||0); let best=null;
  es.forEach(r=>{ const rel=w.vrb?0:((w.dir-r.hdg)%360+360)%360, a=rel*Math.PI/180; const head=w.vrb?0:Math.cos(a)*v, cross=w.vrb?v:Math.abs(Math.sin(a))*v; const c={end:r,head,cross,side:w.vrb?"":(rel>0&&rel<180?"derecha":"izquierda")}; if(!best||c.head>best.head+0.01||(Math.abs(c.head-best.head)<=0.01&&r.id==="27")) best=c; });
  return best;
}
/* Categoría EASA/SERA (no FAA): VMC si visibilidad ≥ 5 000 m y techo (BKN/OVC/VV) ≥ 1 500 ft (SERA.5001 y SERA.5005: VFR en CTR).
   Techo 1 000–1 499 ft con 5 km → VMCW (aviso: sin VFR en una zona de control salvo VFR especial). Visibilidad < 5 000 m o techo < 1 000 ft → IMC. */
function flightCat(e){ const v=e.cavok?9999:(e.vis==null?9999:e.vis), c=e.cavok?null:e.ceil;
  if(v<5000||(c!=null&&c<1000)) return "IMC"; if(c!=null&&c<1500) return "VMCW"; return "VMC"; }
const catTag=c=>c==="VMCW"?"VMC ⚠":c;
function evalOne(e,mode){
  const solo=mode==="solo", w=windOn(e.wind), vis=e.vis==null?9999:e.vis, vmin=solo?MIN.visSolo:MIN.visFi, cmin=solo?MIN.cigSolo:MIN.cigFi, tmax=solo?MIN.tailSolo:MIN.tailFi;
  const cbts=(e.clouds||[]).some(c=>c.cb==="CB")||(e.wx||[]).some(x=>/TS/.test(x));
  const out={};
  Object.keys(AC).forEach(k=>{ const a=AC[k], bad=[], near=[]; const xm=solo?a.xs:a.xf, tm=solo?a.ts:a.t;
    const f={vis:vis>=vmin, cig:e.ceil==null||e.ceil>=cmin, cross:w.cross<=xm, tail:-w.head<=tmax, head:w.head<=MIN.head, temp:e.temp==null||e.temp<=tm};
    if(!f.vis) bad.push(L("Visibilidad ","Visibility ")+vis+L(" m (mín. "," m (min. ")+vmin+")");
    if(!f.cig) bad.push(L("Techo ","Ceiling ")+e.ceil+L(" ft (mín. "," ft (min. ")+cmin+")");
    if(!f.cross) bad.push(L("Viento cruzado ","Crosswind ")+Math.round(w.cross)+L(" kt (máx. "," kt (max. ")+xm+")"); else if(w.cross>=xm-2) near.push(L("Cruzado ","Crosswind ")+Math.round(w.cross)+L(" de "," of ")+xm+L(" kt: muy cerca del límite"," kt: very close to the limit"));
    if(!f.head) bad.push(L("Viento de cara ","Headwind ")+Math.round(w.head)+L(" kt (máx. "," kt (max. ")+MIN.head+")");
    if(!f.tail) bad.push(L("Viento de cola ","Tailwind ")+Math.round(-w.head)+L(" kt (máx. "," kt (max. ")+tmax+")");
    if(!f.temp) bad.push(L("Temperatura ","Temperature ")+e.temp+L(" ºC (máx. "," ºC (max. ")+tm+")");
    out[k]={s:bad.length?"no":(cbts||near.length?"warn":"ok"),why:bad.concat(near,cbts?[L("Tormenta o CB: decide el HT o el CFI","Thunderstorm or CB: the HT or CFI decides")]:[]),f,xm,tm}; });
  return {ac:out,w,cbts};
}

/* ---------- sol ---------- */
function sunAt(date,rising,zen){ const R=Math.PI/180, lat=AD.lat, lon=AD.lon, Y=date.getUTCFullYear(), M=date.getUTCMonth()+1, D=date.getUTCDate();
  const N1=Math.floor(275*M/9), N2=Math.floor((M+9)/12), N3=1+Math.floor((Y-4*Math.floor(Y/4)+2)/3), N=N1-N2*N3+D-30, lh=lon/15, t=N+((rising?6:18)-lh)/24;
  const Mm=0.9856*t-3.289; let L=Mm+1.916*Math.sin(Mm*R)+0.020*Math.sin(2*Mm*R)+282.634; L=(L%360+360)%360;
  let RA=Math.atan(0.91764*Math.tan(L*R))/R; RA=(RA%360+360)%360; RA=(RA+(Math.floor(L/90)*90-Math.floor(RA/90)*90))/15;
  const sd=0.39782*Math.sin(L*R), cd=Math.cos(Math.asin(sd)), ch=(Math.cos(zen*R)-sd*Math.sin(lat*R))/(cd*Math.cos(lat*R)); if(ch>1||ch<-1) return null;
  let H=(rising?360-Math.acos(ch)/R:Math.acos(ch)/R)/15; let T=H+RA-0.06571*t-6.622; let UT=((T-lh)%24+24)%24;
  return new Date(Date.UTC(Y,M-1,D)+UT*36e5); }
function sun(now){ return {rise:sunAt(now,true,90.833), set:sunAt(now,false,90.833), civEnd:sunAt(now,false,96)}; }
const fz=d=>d?pad(d.getUTCHours())+":"+pad(d.getUTCMinutes()):"--:--";

/* ---------- datos de ejemplo (solo si el servidor no responde y se pide) ---------- */
const SCEN=[
  {n:"Día normal", m:"24008KT 9999 FEW040 SCT090 19/06 Q1020 NOSIG", t:"24010KT 9999 FEW040 TEMPO {a}/{b} 24015G25KT BECMG {c}/{d} VRB03KT CAVOK"},
  {n:"Techo bajo", m:"25006KT 6000 -RA BKN012 OVC030 11/09 Q1015 NOSIG", t:"25006KT 6000 -RA BKN012 BECMG {a}/{b} 25008KT 9999 SCT025 TEMPO {c}/{d} 4000 RA BKN008"}];
function demoData(i){
  const now=new Date(), ob=new Date(Math.floor(now/18e5)*18e5), tf=new Date(Math.floor(now/108e5)*108e5), s=SCEN[i||0];
  const h=k=>{ const x=new Date(tf.getTime()+k*36e5); return pad(x.getUTCDate())+pad(x.getUTCHours()); };
  return {metar:{raw:"METAR "+AD.wx+" "+pad(ob.getUTCDate())+pad(ob.getUTCHours())+pad(ob.getUTCMinutes())+"Z "+s.m,station:AD.wx},
    taf:{raw:"TAF "+AD.wx+" "+pad(tf.getUTCDate())+pad(tf.getUTCHours())+"00Z "+h(0)+"/"+h(24)+" "+s.t.replace("{a}",h(3)).replace("{b}",h(7)).replace("{c}",h(10)).replace("{d}",h(12)),station:AD.wx},demo:true};
}

/* ---------- horario del aeródromo (AIP: civil V 07:00 Z–ocaso, I 08:00 Z–ocaso) ---------- */
function madOff(d){ const h=+new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",hour:"numeric",hourCycle:"h23"}).format(d); return (h-d.getUTCHours()+24)%24; }
/* Horarios AD 2.3 de la AIP (hora UTC). V = verano (horario de verano UE), I = invierno.
   s/w: {"días ISO 1=lun…7=dom": [[abre,cierra],…]} con HHMM; "SS" = ocaso. x/xs: temporada especial (LERJ).
   Solo uso/horario del aeródromo (no ATS aparte). Festivos no se calculan (se avisa en la nota). Sin entrada = sin horario en la AIP. */
const ALL="1-7", WK="1-5";
const HRS={
 LEVD:{s:{[WK]:[[600,1915]],"6-7":[[630,1830]]},w:{[WK]:[[700,2015]],"6-7":[[730,1930]]},n:"Festivos: como sábado y domingo",
   nx:{d:Date.UTC(2027,0,21),s:{[ALL]:[[630,1915]]},w:{[ALL]:[[730,2015]]}}},   // AIRAC AMDT 13/26: mismo horario todos los días
 LEBG:{s:{1:[[600,1800]],2:[[730,1700]],3:[[730,1700]],4:[[600,1800]],5:[[730,1700]],6:[[730,1630]],7:[[730,1700]]},w:{1:[[700,1900]],2:[[830,1800]],3:[[830,1800]],4:[[700,1900]],5:[[830,1800]],6:[[830,1730]],7:[[830,1800]]},n:"Uso público L-V 08:30–16:00 Z (verano); el resto es uso restringido (sin comercial)"},
 LESA:{s:{[ALL]:[[800,1900]]},w:{[ALL]:[[730,1630]]},n:"Aeródromo militar: tráfico civil limitado (AIP, apartado 20)"},
 LEAB:{s:{[ALL]:[[700,1230]]},w:{[ALL]:[[800,1330]]},n:"Base militar: civil solo VFR y con autorización previa (48 h)"},
 LEBA:{s:{[ALL]:[[700,1800]]},w:{[ALL]:[[830,1930]]},n:"AFIS solo L-V (3 h/día): fuera, consulta NOTAM"},
 LEBZ:{s:{[ALL]:[[630,1815]]},w:{[ALL]:[[730,1915]]}},
 LETL:{s:{[WK]:[[630,1630]]},w:{[WK]:[[800,1600]]},n:"Cerrado festivos de Aragón; resto con petición 24 h"},
 LELN:{s:{[ALL]:[[730,1900]]},w:{[ALL]:[[830,2000]]}},
 LELO:{s:{[WK]:[[525,2000]],6:[[630,1730]],7:[[830,1315],[1415,1930]]},w:{[WK]:[[625,2100]],6:[[730,1830]],7:[[930,1415],[1515,2030]]},
   x:d=>{ const y=d.getUTCFullYear(), sat=(m,k)=>{ const e=new Date(Date.UTC(y,m+1,0)); e.setUTCDate(e.getUTCDate()-((e.getUTCDay()+1)%7)-7*k); return e; }, a=sat(6,1), b=new Date(Date.UTC(y,8,1)); b.setUTCDate(1+((7-b.getUTCDay())%7)); return d>=a&&d<=b; },
   xs:{[WK]:[[630,1700]],6:[[630,1730]],7:[[830,1100],[1200,1830]]},n:"Uso restringido (sin IFR ni comercial) amplía el horario público"},
 LESO:{s:{[ALL]:[[530,1945]]},w:{[ALL]:[[630,2045]]},n:"PPR solo aviación comercial"},
 LEGR:{s:{[ALL]:[[430,2115]]},w:{[ALL]:[[530,2215]]}},
 LEZL:{s:{[ALL]:[[430,2300]]},w:{[ALL]:[[530,2400]]}},
 LELC:{s:{[WK]:[[530,2030]],"6-7":[[630,2030]]},w:{[WK]:[[630,2130]],"6-7":[[730,2130]]},mil:1,n:"Base militar: la AIP indica que NO está disponible para aeronaves civiles"},
 LEPP:{s:{[ALL]:[[430,2145]]},w:{[ALL]:[[530,2245]]}},
 LEXJ:{s:{[ALL]:[[430,2100]]},w:{[ALL]:[[530,2200]]}},
 LEAS:{s:{[ALL]:[[440,2330]]},w:{[ALL]:[[540,2315]]}},
 LECH:{s:{[ALL]:[[600,1800]]},w:{[ALL]:[[700,1900]]},n:"Uso público (+2 h con PPR); el uso restringido llega hasta el ocaso"},
 LEAM:{s:{[ALL]:[[510,2045]]},w:{[ALL]:[[610,2145]]}},
 LEJR:{s:{[ALL]:[[445,2100]]},w:{[ALL]:[[545,2200]]}},
 LELL:{s:{[ALL]:[[700,"SS"]]},w:{[ALL]:[[800,"SS"]]}}
};
const DOW=["dom","lun","mar","mié","jue","vie","sáb"];
function hrsExpand(t){ const o={}; for(const k in t){ const q=String(k).split("-").map(Number); for(let d=q[0];d<=(q[1]||q[0]);d++) o[d]=t[k]; } return o; }
function hrsIntervals(h,now){
  const out=[];
  for(let k=-1;k<=8;k++){
    const base=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+k)), wd=base.getUTCDay()||7, sm=madOff(new Date(base.getTime()+12*36e5))===2;
    const H=h.nx&&base>=h.nx.d?h.nx:h, tb=hrsExpand(h.x&&h.x(base)?h.xs:(sm?H.s:H.w))[wd]||[];
    tb.forEach(q=>{ const t=n=>new Date(base.getTime()+(Math.floor(n/100)*60+n%100)*6e4); const a=t(q[0]), b=q[1]==="SS"?sunAt(base,false,90.833):t(q[1]); if(b&&b>a) out.push([a,b]); });
  }
  out.sort((x,y)=>x[0]-y[0]); const m=[];
  out.forEach(x=>{ const l=m[m.length-1]; if(l&&x[0]<=l[1]) l[1]=new Date(Math.max(l[1],x[1])); else m.push([x[0],x[1]]); });
  return m;
}
function hrsToday(iv,now){ const a=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()), b=a+864e5;
  return iv.filter(x=>x[0]<b&&x[1]>a).map(x=>(x[0]<a?"00:00":fz(x[0]))+"–"+(x[1]>=b?"24:00":fz(x[1]))).join(" · "); }
const fz24=d=>d&&d.getUTCHours()===0&&d.getUTCMinutes()===0?"24:00":fz(d);
const fday=(d,now)=>d.getUTCDate()===now.getUTCDate()&&d.getUTCMonth()===now.getUTCMonth()?"":DOW[d.getUTCDay()]+" ";
function adState(now){
  const sn=sun(now), day=!!(sn.rise&&sn.set&&now>=sn.rise&&now<sn.set);
  if(AD.other){
    const h=HRS[AD.icao];
    if(!h) return {st:day?"open":"night",open:day,adOpen:null,unk:true,day,set:sn.set,rise:sn.rise,openAt:sn.rise};
    const iv=hrsIntervals(h,now), cur=iv.find(x=>now>=x[0]&&now<x[1]), nx=iv.find(x=>x[0]>now), ad=!!cur, open=ad&&day;
    return {st:open?"open":ad?"night":"closed",open,adOpen:ad,day,set:sn.set,rise:sn.rise,chg:cur?cur[1]:(nx?nx[0]:null),openAt:nx?nx[0]:null,today:hrsToday(iv,now),sched:madOff(now)===2?"V":"I",h};
  }
  const summer=madOff(now)===2, oh=summer?7:8, op=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate(),oh,0));
  const st=now<op?"pre":(sn.set&&now>sn.set?"night":"open");
  return {st,open:st==="open",adOpen:st==="open",day:true,openAt:op,set:sn.set,rise:sn.rise,sched:summer?"V":"I"};
}

/* ---------- textos ---------- */
const NOTE={LEGT:"No hay METAR de Cuatro Vientos: se usa Getafe (LEGT), a unos 10 km", LEMD:"No hay METAR de Cuatro Vientos: se usa Madrid-Barajas (LEMD), a unos 26 km"};
const pad3=n=>String(n).padStart(3,"0");
const CATT={VMC:"Vis ≥ 5 km · techo ≥ 1 500 ft",VMCW:"Techo 1 000–1 500 ft · sin VFR en CTR (salvo SVFR)",IMC:"Vis < 5 km o techo < 1 000 ft"}, CATE={VMC:"Vis ≥ 5 km · ceiling ≥ 1,500 ft",VMCW:"Ceiling 1,000–1,500 ft · no VFR in a CTR (except SVFR)",IMC:"Vis < 5 km or ceiling < 1,000 ft"};
function kt(w){ if(!w) return "—"; if(w.spd===0&&!w.gst) return "Calma"; return (w.vrb?"Variable":(pad3(w.dir)+"º"))+" · "+w.spd+" kt"+(w.gst?" (rachas "+w.gst+")":"")+(w.var?" · varía "+w.var[0]+"–"+w.var[1]+"º":""); }
function visTxt(v){ return v==null?"—":v>=9999?"≥ 10 km":(v>=1000?(v/1000).toFixed(v%1000?1:0).replace(".",EN()?".":",")+" km":v+" m"); }
function cloudTxt(e){ if(e.cavok) return "CAVOK (sin nubes bajas)"; const c=e.clouds||[]; if(!c.length) return "Sin nubes significativas"; return c.map(x=>(x.t==="VV"?"Cielo oscurecido (VV)":CL[x.t])+" a "+x.h.toLocaleString("es-ES")+" ft"+(x.cb==="CB"?" · cumulonimbus":x.cb==="TCU"?" · cúmulo torreón":"")).join(" · "); }
function wxTxt(e){ const w=e.wx||[]; return w.length?w.map(wxText).join(", "):L("Ninguno","None"); }
function tokCls(t){
  if(/^(VRB|\d{3})\d{2,3}(G\d{2,3})?KT$/.test(t)) return ["w","Viento: de dónde sopla (grados) y velocidad en nudos; G = rachas"];
  if(/^\d{3}V\d{3}$/.test(t)) return ["w","Viento variable entre esos rumbos"];
  if(/^\d{4}$/.test(t)) return ["v","Visibilidad en metros (9999 = 10 km o más)"]; if(t==="CAVOK") return ["v","CAVOK: visibilidad 10 km o más, sin nubes bajas ni fenómenos"];
  if(/^(FEW|SCT|BKN|OVC|VV)\d{3}/.test(t)||t==="NSC") return ["c","Nubes: cantidad y altura en cientos de pies sobre el campo"];
  if(/^M?\d{2}\/M?\d{2}$/.test(t)) return ["t","Temperatura / punto de rocío (ºC)"];
  if(/^[QA]\d{4}$/.test(t)) return ["q","Presión QNH (hPa)"];
  if(/^(-|\+)?(VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?(DZ|RA|SN|SG|PL|GR|GS|BR|FG|FU|VA|DU|SA|HZ|SQ|FC|SS|DS)+$/.test(t)) return ["x","Fenómeno meteorológico"];
  return null; }
const rawHtml=raw=>raw.split(/\s+/).map(t=>{ const c=tokCls(t); return c?`<span class="k ${c[0]}" title="${esc(c[1])}">${esc(t)}</span>`:esc(t); }).join(" ");
const RAD=Math.PI/180;
const off=(ll,brg,m)=>[ll[0]+Math.cos(brg*RAD)*m/111320, ll[1]+Math.sin(brg*RAD)*m/(111320*Math.cos(ll[0]*RAD))];
const dayZ=d=>pad(d.getUTCDate())+"/"+pad(d.getUTCMonth()+1);

/* ---------- memoria de la pista en uso (30 min, en esta pestaña): cuando no pasa ningún avión por el eje, se recuerda el último ---------- */
function rwMem(inf){
  try{ const k="f0:rw:"+AD.icao;
    if(inf){ sessionStorage.setItem(k,JSON.stringify({id:inf.id,at:Date.now()})); return {id:inf.id,n:inf.n,live:true}; }
    const v=JSON.parse(sessionStorage.getItem(k)||"null"); if(v&&Date.now()-v.at<=30*60000) return {id:v.id,ago:Math.round((Date.now()-v.at)/60000),live:false}; }catch(e){}
  return inf?{id:inf.id,n:inf.n,live:true}:null; }
/* ---------- pista en uso según el tráfico ADS-B ---------- */
function infer(list){
  const c={}, lat0=AD.lat, lon0=AD.lon, es=ends(); es.forEach(r=>c[r.id]=0);
  (list||[]).forEach(a=>{
    if(a.lat==null||a.tr==null) return;
    if(!a.gnd&&(a.alt==null||a.alt>AD.elev+2500)) return;
    if(a.g==null||a.g<35||a.g>140) return;
    const y=(a.lat-lat0)*60, x=(a.lon-lon0)*60*Math.cos(lat0*RAD);   // millas náuticas al norte y al este del campo
    es.forEach(r=>{ const h=r.hdg*RAD, al=x*Math.sin(h)+y*Math.cos(h), cr=x*Math.cos(h)-y*Math.sin(h), d=Math.abs(((a.tr-r.hdg+540)%360)-180);
      if(d<=20&&Math.abs(cr)<0.35&&Math.abs(al)<5) c[r.id]++; });   // en el eje de la pista (aproximación, recorrido o despegue); el viento en cola queda fuera
  });
  const k=Object.keys(c).sort((p,q)=>c[q]-c[p]); return c[k[0]]>0&&(k.length<2||c[k[0]]>c[k[1]])?{id:k[0],n:c[k[0]]}:null;
}

/* ---------- mapa ---------- */
const PLANE='<svg viewBox="0 0 20 20" width="26" height="26" style="transform:rotate({r}deg)"><path d="M10 1c.9 0 1.4.9 1.4 2v4.6l7 4.2v1.8l-7-2v3.6l1.8 1.4V19L10 18l-3.2 1v-2.4l1.8-1.4v-3.6l-7 2v-1.8l7-4.2V3C8.6 1.9 9.1 1 10 1z" fill="{c}" stroke="{s}" stroke-width="1.1"/></svg>';
const isFS=a=>/^FSM/i.test((a.f||"").trim());   // Flyschool: indicativo FSM en Flightradar → azul y blanco
const CHART={url:"ops-lecu-adc.jpg",ovl:"ops-lecu-ovl.png",b:[[40.36659176,-3.79715401],[40.37154104,-3.77206957]]};
function setMode(m){
  S.mode=m; const M=S.map, R=S.root; if(!M) return;
  if(S.tile){ if(m==="aip"){ if(M.hasLayer(S.tile)) M.removeLayer(S.tile); } else if(!M.hasLayer(S.tile)) S.tile.addTo(M); }
  if(S.img){ if(m!=="aip"){ if(M.hasLayer(S.img)) M.removeLayer(S.img); } else if(!M.hasLayer(S.img)) S.img.addTo(M); }
  if(S.imgO){ if(m!=="ovl"){ if(M.hasLayer(S.imgO)) M.removeLayer(S.imgO); } else if(!M.hasLayer(S.imgO)) S.imgO.addTo(M); }
  M.getContainer().classList.toggle("aip",m==="aip");
  if(R){ R.querySelectorAll(".mseg button").forEach(b=>b.classList.toggle("on",b.dataset.m===m)); const nt=$("#opMapNote",R); if(nt) nt.hidden=m==="sat"; }
  drawMap(S.act);
}
function drawMap(act){
  const L=window.L, M=S.map; if(!L||!M) return;
  if(S.lay) S.lay.clearLayers(); else S.lay=L.layerGroup().addTo(M);
  const g=S.lay; S.act=act;
  AD.rw.forEach(r=>{ const A={a:r.a,b:r.b};
    if((S.mode||"ovl")!=="aip"){
      L.polyline([A.a.ll,A.b.ll],{color:"#FFFFFF",weight:12,opacity:.85}).addTo(g);
      L.polyline([A.a.ll,A.b.ll],{color:"#262A30",weight:8,opacity:1}).addTo(g);
      L.polyline([A.a.ll,A.b.ll],{color:"#FFFFFF",weight:1.5,opacity:.9,dashArray:"7 7"}).addTo(g); }
    const rwOn=act&&(act.id===A.a.id||act.id===A.b.id);
    if(rwOn) L.polyline([A.a.ll,A.b.ll],{color:"#FFC400",weight:16,opacity:.3}).addTo(g);
    [A.a,A.b].forEach(e=>{ const on=act&&act.id===e.id, p=off(e.ll,e.hdg+180,60);
      L.marker(p,{interactive:false,icon:L.divIcon({className:"op-lbl"+(on?" on":""),html:"<span>"+e.id+"</span>"+(on?"<em>"+(EN()?"IN USE":"EN USO")+"</em>":""),iconSize:null})}).addTo(g); });
    if(rwOn){ const mid=[(A.a.ll[0]+A.b.ll[0])/2,(A.a.ll[1]+A.b.ll[1])/2];
      L.marker(mid,{interactive:false,icon:L.divIcon({className:"op-dir",html:`<svg viewBox="0 0 60 60" width="46" height="46" style="transform:rotate(${act.hdg}deg)"><path d="M30 6 L48 40 L30 32 L12 40 Z" fill="#FFC400" stroke="#262A30" stroke-width="3" stroke-linejoin="round"/></svg>`,iconSize:[46,46],iconAnchor:[23,23]})}).addTo(g); }
  });
}
function drawTraffic(){
  const L=window.L, M=S.map; if(!L||!M) return; if(S.trl) S.trl.clearLayers(); else S.trl=L.layerGroup().addTo(M);
  (S.tr||[]).slice().sort((x,y)=>isFS(x)-isFS(y)).forEach(a=>{ if(a.lat==null) return; const fs=isFS(a), alt=a.gnd?"tierra":(a.alt!=null?Math.round(a.alt/100)*100+" ft":"");
    const ico=(fs?PLANE.replace("{c}","#FFFFFF").replace("{s}","#0B4FA8").replace("stroke-width=\"1.1\"","stroke-width=\"1.6\""):PLANE.replace("{c}","#FFC400").replace("{s}","#14181D")).replace("{r}",a.tr||0);
    const m=L.marker([a.lat,a.lon],{icon:L.divIcon({className:"op-ac"+(fs?" fs":""),html:ico+`<span><b>${esc(a.f||a.r||a.h||"")}</b>${esc(alt)}</span>`,iconSize:[26,26],iconAnchor:[13,13]}),zIndexOffset:fs?900:500});
    m.bindPopup(`<b>${esc(a.f||"—")}</b> ${fs?"· escuela":""} ${esc(a.r||"")}<br>${esc(a.t||"")}<br>${esc(alt)}${a.g!=null?" · "+Math.round(a.g)+" kt":""}${a.tr!=null?" · rumbo "+Math.round(a.tr)+"º":""}`); m.addTo(S.trl); });
}
function initMap(){
  const L=window.L, el=$("#opMap",S.root); if(!el) return;
  if(!L){ el.innerHTML='<p class="muted" style="padding:20px">No se ha podido cargar el mapa.</p>'; return; }
  if(S.map){ S.map.remove(); S.map=null; S.lay=null; S.trl=null; }
  const M=L.map(el,{zoomSnap:0.25,scrollWheelZoom:false,dragging:!L.Browser.mobile,tap:false,zoomControl:true,attributionControl:true});
  S.tile=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Imagen: Esri, Maxar · ADS-B: adsb.lol"}).addTo(M);
  M.createPane("chart"); M.getPane("chart").style.zIndex=250;
  const CH=AD.other?AD.chart:CHART;
  const fit=()=>M.fitBounds(L.latLngBounds(AD.other?AD.rw.reduce((l,r)=>l.concat([r.a.ll,r.b.ll]),[]).concat([[AD.lat,AD.lon]]):[AD.main.a.ll,AD.main.b.ll,[CHART.b[0][0],AD.lon]]),{padding:[44,28],maxZoom:AD.other&&!AD.chart?15:16});
  if(AD.other&&!CH){ S.img=null; S.imgO=null; S.mode="sat"; L.control.scale({imperial:false,position:"bottomleft"}).addTo(M); S.fit=fit; fit(); S.map=M; setMode("sat"); setTimeout(()=>{ try{ M.invalidateSize(); fit(); }catch(e){} },120); return; }
  S.img=L.imageOverlay(CH.url,CH.b,{pane:"chart",interactive:false,attribution:"Carta AIP © ENAIRE"});
  S.imgO=L.imageOverlay(CH.ovl,CH.b,{pane:"chart",interactive:false,attribution:"Rodaje: carta AIP © ENAIRE"});
  const SG=L.Control.extend({options:{position:"topright"},onAdd(){ const d=L.DomUtil.create("div","mseg"); d.innerHTML='<button data-m="sat">Satélite</button><button data-m="ovl">Rodaje</button><button data-m="aip">Carta AIP</button>'; L.DomEvent.disableClickPropagation(d); d.addEventListener("click",ev=>{ const b=ev.target.closest("button"); if(b) setMode(b.dataset.m); }); return d; }}); new SG().addTo(M);
  L.control.scale({imperial:false,position:"bottomleft"}).addTo(M);
  S.fit=fit; fit(); S.map=M; setMode(S.mode||"ovl"); setTimeout(()=>{ try{ M.invalidateSize(); fit(); }catch(e){} },120);
}

/* ---------- pintado ---------- */
const mark=(arr)=>arr.every(Boolean)?'<i class="m ok">✔</i>':arr.some(Boolean)?'<i class="m mid" title="Cumple solo algún avión">▲</i>':'<i class="m no">✖</i>';
function wCompass(w){ const calm=!w||(w.spd===0&&!w.gst), vr=w&&w.vrb;
  return `<svg viewBox="0 0 60 60" width="58" height="58"><circle cx="30" cy="30" r="27" fill="none" stroke="var(--ln)" stroke-width="2"/>${calm?'<text x="30" y="35" text-anchor="middle" font-size="12" font-weight="700" fill="var(--mu)">CALMA</text>':vr?'<text x="30" y="35" text-anchor="middle" font-size="14" font-weight="700" fill="var(--mu)">VRB</text>':`<g transform="rotate(${w.dir+180} 30 30)"><path d="M30 6 L40 42 L30 34 L20 42 Z" fill="var(--ink)"/></g>`}</svg>`; }
const ageTxt=m=>m<1?"ahora":m<60?m+" min":Math.floor(m/60)+" h "+(m%60?(m%60)+" min":"");
function decShort(e){ const E=EN(), w=e.wind, nf=n=>n.toLocaleString(E?"en-GB":"es-ES"), ws=!w?"—":(w.spd===0&&!w.gst?(E?"calm":"calma"):(w.vrb?(E?"variable":"variable"):pad3(w.dir)+"º")+" "+w.spd+" kt"+(w.gst?(E?", gusts ":", rachas ")+w.gst+" kt":"")+(w.var?(E?" (varying ":" (varía ")+pad3(w.var[0])+"º–"+pad3(w.var[1])+"º)":""));
  const cl=e.cavok?"CAVOK":((e.clouds||[]).map(x=>((E?CLE:CL)[x.t]||(x.t==="VV"?(E?"Vertical visibility":"Visibilidad vertical"):x.t))+(E?" at ":" a ")+nf(x.h)+" ft"+(x.cb?" "+x.cb:"")).join(" · ")||(E?"no significant cloud":"sin nubes significativas"));
  return (E?"Wind ":"Viento ")+ws+(E?" · Visibility ":" · Visibilidad ")+visTxt(e.cavok?9999:e.vis)+((e.wx&&e.wx.length)?" · "+e.wx.map(wxText).join(", "):"")+(E?" · Cloud: ":" · Nubes: ")+cl+(e.ceil!=null?(E?" (ceiling ":" (techo ")+nf(e.ceil)+" ft)":"")+(e.temp!=null?(E?" · Temperature "+e.temp+" °C, dew point "+e.dew+" °C":" · Temperatura "+e.temp+" ºC, rocío "+e.dew+" ºC"):"")+(e.qnh?" · QNH "+e.qnh+" hPa":"")+(e.trend?(E?" · Trend: ":" · Tendencia: ")+e.trend:""); }
function wrow(c,txt,age,dec){ return `<div class="wr"><span class="cc ${c}">${catTag(c)}</span><span class="wt">${txt}${dec?`<span class="dec">${dec}</span>`:""}</span>${age==null?"":`<em>${ageTxt(age)}</em>`}</div>`; }
function tile(h,b,s,x,c){ return `<div class="tl ${c||""}"><small>${h}</small>${x||""}<b>${b}</b>${s?`<span>${s}</span>`:""}</div>`; }
const nMet=()=>S.opt&&S.opt.multi&&S.tab==="wx"?5:3;   // Resumen: actual + 2 anteriores · pestaña METAR · TAF: historial completo
function metDraw(){ const R=S.root, d=S.data; if(!R||!d||!d.m) return; const now=new Date(), e=d.m;
  const hist=(d.hist&&d.hist.length?d.hist:[d.metar]).slice(0,nMet());
  $("#opMet",R).innerHTML=hist.map((r,i)=>{ const q=i===0?e:parseMetar(r), ob=obsDate(q,now), ag=ob?Math.round((now-ob)/60000):null; return wrow(flightCat(q),rawHtml(r.replace(/^METAR\s+/,"")),ag,esc(decShort(q))); }).join("")+(!AD.other&&/\sAUTO\s/.test(d.metar)?'<div class="auto">METAR automático: no informa de precipitación (AIP).</div>':"");
}
function fill(){
  const d=S.data, R=S.root; if(!d||!R) return; const now=new Date(), e=d.m, cat=flightCat(e), st=adState(now);
  $("#opAd",R).className="ad "+(st.unk?"unk":st.adOpen?"open":"closed");
  $("#opAd",R).innerHTML=AD.other?(st.unk?`<b>${L("HORARIO ?","HOURS ?")}</b><small>${L("no consta en la AIP","not in the AIP")}</small>`:st.adOpen?`<b>${L("AD ABIERTO","AD OPEN")}</b><small>${st.h&&st.h.mil?L("militar · ","military · "):""}${L("hasta ","until ")}${fz24(st.chg)} Z</small>`:`<b>${L("AD CERRADO","AD CLOSED")}</b><small>${st.openAt?L("abre ","opens ")+fday(st.openAt,now)+fz(st.openAt)+" Z":L("consulta NOTAM","check NOTAM")}</small>`):st.open?`<b>${L("AD ABIERTO","AD OPEN")}</b><small>${L("hasta el ocaso · ","until sunset · ")}${fz(st.set)} Z</small>`:`<b>${L("AD CERRADO","AD CLOSED")}</b><small>${st.st==="night"?L("noche · ocaso ","night · sunset ")+fz(st.set)+" Z":L("abre ","opens ")+fz(st.openAt)+" Z"}</small>`;
  const cb=$("#opCat",R); cb.hidden=false; cb.className="cat "+cat; const sn0=sun(now), night=!(sn0.rise&&sn0.set&&now>=sn0.rise&&now<sn0.set); cb.title=EN()?(night?"EASA/SERA criteria (SERA.5001 and 5005) by visibility and ceiling. At night, VFR requires a night rating and an open aerodrome.":"EASA/SERA criteria (SERA.5001 and 5005) by visibility and cloud ceiling"):(night?"Criterio EASA/SERA (SERA.5001 y 5005) por visibilidad y techo. De noche, el VFR exige habilitación nocturna y aeródromo abierto.":"Criterio EASA/SERA (SERA.5001 y 5005) por visibilidad y techo de nubes"); cb.innerHTML="<b>"+catTag(cat)+"</b><small>"+(EN()?CATE:CATT)[cat]+(night?L(" · noche"," · night"):"")+"</small>"; $("#opTop",R).classList.toggle("cl",AD.other?st.adOpen===false:!st.open);
  const age=d.obs?Math.round((now-d.obs)/60000):null;
  const nte=AD.other?(d.mSt&&d.mSt!==AD.icao?"No hay METAR de "+AD.name+": se usa "+d.mSt+(d.mKm?", a unos "+d.mKm+" km":""):""):(NOTE[d.mSt]||"");
  $("#opSub",R).innerHTML=`${nte||d.demo?`<span class="${nte?"old":""}">${nte}${d.demo?' <b class="dm">DATOS DE EJEMPLO</b>':""}</span>`:""}`+(age==null?"":`<span class="${age>75?"old":""}">${age>75?L("Dato antiguo · ","Old data · "):L("Observado ","Observed ")}${age<1?L("ahora","now"):L("hace "+age+" min",age+" min ago")} · ${fz(d.obs)} Z</span>`)+`<span>☀ ${L("Orto","Sunrise")} ${fz(st.rise)} Z · ${L("Ocaso","Sunset")} ${fz(st.set)} Z</span>`+(AD.other&&st.h?`<span>Horario AIP (${st.sched==="V"?"verano":"invierno"}) hoy: ${st.today||"cerrado"} Z</span>${st.h.n?`<span class="${st.h.mil?"old":""}">${st.h.n}</span>`:""}`:"")+(AD.other&&st.unk?`<span class="old">Sin horario publicado en la AIP: confirma por teléfono o NOTAM</span>`:"")+((d.tp&&d.tp.station&&(AD.other?d.tp.station!==AD.icao:!/^(LECU|LEVS)$/.test(d.tp.station)))?`<span class="old">${L("TAF de ","TAF from ")}${d.tp.station==="LEMD"?"Barajas (LEMD)":d.tp.station}${AD.other&&d.tKm?L(", a unos ",", about ")+d.tKm+" km":""}</span>`:"");
  // fichas compactas
  const ce=e.cavok?"CAVOK":e.ceil!=null?e.ceil.toLocaleString(EN()?"en-GB":"es-ES")+" ft":((e.clouds&&e.clouds.length)?L("Sin techo","No ceiling"):L("Despejado","Clear"));
  $("#opTiles",R).innerHTML=tile(L("Viento","Wind"),e.wind&&e.wind.spd===0&&!e.wind.gst?L("Calma","Calm"):(e.wind?(e.wind.vrb?"VRB":pad3(e.wind.dir)+"º")+" · "+e.wind.spd+" kt":"—"),e.wind&&e.wind.gst?L("rachas ","gusts ")+e.wind.gst+" kt":(e.wind&&e.wind.var?L("varía ","varying ")+e.wind.var[0]+"–"+e.wind.var[1]+"º":""),wCompass(e.wind),"wd")
   +tile(L("Visibilidad","Visibility"),visTxt(e.vis),wxTxt(e)===L("Ninguno","None")?"":wxTxt(e),"","vs")
   +tile(L("Nubes","Cloud"),ce,e.cavok?"":((e.clouds||[]).map(x=>x.t+" "+(x.h/100)).join(" · ")),"","cl")
   +tile("Temp.",e.temp!=null?e.temp+" ºC":"—",e.dew!=null?L("rocío ","dew point ")+e.dew+" ºC":"","","tp")
   +tile("QNH hPa",e.qnh?String(e.qnh):"—","","","qn");
  const rm=S.rawMode!==false; const cx=$("#opRawT",R); if(cx) cx.checked=rm;
  metDraw();
  const tp=d.tp;
  $("#opTaf",R).innerHTML=!tp||!d.taf?'<div class="auto">No hay TAF disponible.</div>':(wrow(flightCat(tp.periods[0].e),rawHtml(d.taf.replace(/^TAF\s+(AMD\s+|COR\s+)?/,"")),null)+'<div class="tdec">'+L('Decodificado · evolución','Decoded · forecast changes')+'</div><div class="tps">'+tp.periods.map(p=>`<div class="wr tp"><span class="cc ${flightCat(p.e)}">${catTag(flightCat(p.e))}</span><span class="wt"><b>${esc(p.label)}</b>${p.rng?` <small>${esc(p.rng)}</small>`:""}<br>${esc(decShort(p.e))}</span></div>`).join("")+'</div>');
  // pista en uso
  const evF=evalOne(e,"fi"), evS=evalOne(e,"solo"), w=evF.w, wind=(e.wind&&!e.wind.vrb&&Math.max(e.wind.spd,e.wind.gst||0)>=3)?w.end:null, live=S.tr?infer(S.tr):null, trf=rwMem(live), act=st.open?(trf?(ends().find(x=>x.id===trf.id)||wind):wind):null;
  let rt;
  if(!st.open) rt=`<div class="sign dim">—</div><div class="rt"><b>${AD.other?(st.adOpen===false?L("Aeródromo cerrado","Aerodrome closed"):L("De noche","Night")):L("Aeródromo cerrado","Aerodrome closed")}</b><span>${AD.other?(st.adOpen===false?(st.openAt?L("Abre ","Opens ")+fday(st.openAt,now)+fz(st.openAt)+" Z (AIP)":L("Consulta NOTAM","Check NOTAM")):L("Está abierto, pero es de noche: los vuelos de instrucción VFR son de día","Open, but it is night: VFR training flights are by day")):st.st==="night"?L("Es de noche: el civil abre de día (orto–ocaso)","Night: the civil side opens by day (sunrise–sunset)"):L("Aún no ha abierto","Not open yet")}</span>${wind?`<span>${L("Por viento sería la","By wind it would be")} <b>${wind.id}</b></span>`:""}</div>`;
  else if(trf) rt=`<div class="sign${trf.live?"":" est"}">${trf.id}</div><div class="rt"><b>${trf.live?L("En uso según el tráfico","In use (traffic)"):L("En uso hace poco","Recently in use")}</b><span>${trf.live?trf.n+" "+(trf.n>1?L("aviones alineados","aircraft aligned"):L("avión alineado","aircraft aligned"))+L(" con la pista (ADS-B)"," with the runway (ADS-B)"):L("Último avión alineado: hace ","Last aircraft aligned: ")+(trf.ago<1?L("menos de 1","less than 1"):trf.ago)+L(" min (ADS-B)"," min ago (ADS-B)")}</span>${wind?`<span>${L("Por viento","By wind")}: <b>${wind.id}</b> · ${L("cara","head")} ${Math.round(w.head)} kt · ${L("cruzado","cross")} ${Math.round(w.cross)} kt</span>`:""}</div>`;
  else if(wind) rt=`<div class="sign est">${wind.id}</div><div class="rt"><b>${L("Estimada por el viento","Estimated from wind")}</b><span>${L("No hay tráfico en la pista para saber la real","No runway traffic to confirm the actual one")}</span><span>${w.head>=0?L("Cara","Head"):L("Cola","Tail")} <b>${Math.abs(Math.round(w.head))} kt</b> · ${L("cruzado","cross")} <b>${Math.round(w.cross)} kt</b>${w.side?L(" por la "+w.side," from the "+(w.side==="derecha"?"right":"left")):""}</span></div>`;
  else rt=`<div class="sign dim">—</div><div class="rt"><b>${L("Sin pista preferente","No preferred runway")}</b><span>${L("Viento flojo o variable (menos de 3 kt)","Light or variable wind (under 3 kt)")}</span></div>`;
  $("#opRwy",R).innerHTML=rt; drawMap(act); rawDraw();
  // mínimos
  const f1=evF.ac.cz.f, f2=evS.ac.cz.f, all=(ev,k)=>Object.keys(AC).map(a=>ev.ac[a].f[k]), open=st.open;
  const cell=(ok,txt,nn)=>`<td class="lim ${nn&&!open?"n":(ok===true?"g":ok===false?"r":"a")}">${txt}</td>`;
  const tri=arr=>arr.every(Boolean)?true:arr.some(Boolean)?null:false;
  // «Ahora» en ROJO en cuanto el valor incumple el límite de Instructor o de Solo (con el aeródromo cerrado los límites no aplican)
  const nw=(txt,a,b)=>{ const bad=open&&(a!==true||b!==true); return `<td class="now${bad?" r":""}"${bad?' title="'+L("Fuera de los mínimos de instrucción","Outside training minima")+'"':""}><b>${txt}</b></td>`; };
  const chips=ev=>Object.keys(AC).map(k=>{ const s=open?ev.ac[k].s:"no", why=open?(ev.ac[k].why.join(" · ")||L("Dentro de todos los mínimos","Within all minima")):(AD.other&&st.adOpen?L("De noche","Night"):L("Aeródromo cerrado","Aerodrome closed")); return `<span class="ac ${s}" title="${esc(why)}">${AC[k].c}</span>`; }).join("");
  const cT=tri(all(evF,"cross")), cS=tri(all(evS,"cross")), tT=tri(all(evF,"temp")), tS=tri(all(evS,"temp"));
  $("#opMin",R).innerHTML=`<table class="mn"><thead><tr><th></th><th>${L("Ahora","Now")}</th><th>Instructor</th><th>Solo</th></tr></thead><tbody>
   <tr><th>${L("Horario","Hours")}</th><td class="now${open?"":" r"}"><b>${open?L("Día","Day"):(AD.other&&st.adOpen===false?L("Cerrado","Closed"):L("Noche","Night"))}</b></td>${cell(open,L("de día","by day"))}${cell(open,L("de día","by day"))}</tr>
   <tr><th>${L("Visibilidad","Visibility")}</th>${nw(visTxt(e.vis),f1.vis,f2.vis)}${cell(f1.vis,"≥ 5 km",1)}${cell(f2.vis,"≥ 8 km",1)}</tr>
   <tr><th>${L("Techo","Ceiling")}</th>${nw(e.ceil==null?L("Sin techo","No ceiling"):e.ceil.toLocaleString(EN()?"en-GB":"es-ES")+" ft",f1.cig,f2.cig)}${cell(f1.cig,L("≥ 1.500 ft","≥ 1,500 ft"),1)}${cell(f2.cig,L("≥ 2.500 ft","≥ 2,500 ft"),1)}</tr>
   <tr><th>${L("Cruzado","Crosswind")}</th>${nw(Math.round(w.cross)+" kt",cT,cS)}${cell(cT,"≤ 12 · 15 · 15",1)}${cell(cS,"≤ 10 · 12 · 12",1)}</tr>
   <tr><th>${L("De cara","Headwind")}</th>${nw(Math.max(0,Math.round(w.head))+" kt",f1.head,f2.head)}${cell(f1.head,"≤ 20 kt",1)}${cell(f2.head,"≤ 20 kt",1)}</tr>
   <tr><th>${L("De cola","Tailwind")}</th>${nw(Math.max(0,Math.round(-w.head))+" kt",f1.tail,f2.tail)}${cell(f1.tail,"≤ 5 kt",1)}${cell(f2.tail,"0 kt",1)}</tr>
   <tr><th>Temp.</th>${nw(e.temp!=null?e.temp+" ºC":"—",tT,tS)}${cell(tT,"≤ 32 · 35 · 35",1)}${cell(tS,"≤ 32 ºC",1)}</tr>
   <tr class="res"><th>${L("¿Se puede?","Go?")}</th><td></td><td>${chips(evF)}</td><td>${chips(evS)}</td></tr></tbody></table>
   <p class="nt">${open?"":(AD.other&&st.adOpen?L("De noche: ","Night: "):L("Fuera de horario: ","Outside hours: "))+L("el resto de límites no aplican. ","the other limits do not apply. ")}<b class="legr">${L("Rojo","Red")}</b> ${L("= valor fuera de mínimos. Orientativo: decide el HT o el CFI.","= value outside minima. Guidance only: the HT or CFI decides.")}</p>`;
  const pe=$("#opPist",R); if(pe) pe.innerHTML=pistHTML(e);
  const ts=$("#opTrSt",R); if(ts) ts.textContent=S.tr?("✈ "+S.tr.length+L(" aviones"," aircraft")+(S.tr.some(isFS)?" · "+S.tr.filter(isFS).length+L(" de escuela"," school"):"")+" · ADS-B"+(S.trSrc?" ("+S.trSrc+")":"")+" · "+fz(S.trAt)+" Z"):L("ADS-B no disponible","ADS-B unavailable")+(S.trWhy?" ("+S.trWhy+")":"");
}
/* Distancias declaradas (AIP AD 2.12/2.13, uso civil, sin salidas por intersección): [pista, elev. umbral ft, TORA, TODA, ASDA, LDA] por pares de cabeceras */
const DD={"LEVD":[["05",2767,3005,3305,3005,3005],["23",2775,3005,3211,3005,3005]],"LEBG":[["04",2941,2099,2099,2099,2099],["22",2962,2099,2099,2099,2099]],"LESA":[["03",2595,2513,2513,2788,2513],["21",2586,2513,2513,2788,2513]],"LEAB":[["09",2281,2700,3080,2700,2700],["27",2301,2700,3080,2700,2700]],"LEBA":[["03",291,2076,2136,2076,2050],["21",305,2241,2301,2241,2050]],"LEBZ":[["13",578,2852,3152,3152,2852],["31",608,2852,3152,3152,2852]],"LETL":[["18",3297,2539,2539,2825,2539],["36",3366,2825,2825,2825,2539]],"LELN":[["05",2994,3000,3000,3000,3000],["23",2996,3000,3000,3000,3000]],"LELO":[["11",1156,2200,2260,2200,2200],["29",1139,2200,2260,2200,2200]],"LESO":[["04",10,1590,1753,1590,1427],["22",14,1590,1753,1590,1427]],"LEGR":[["09",1842,2900,2960,2900,2900],["27",1860,2900,2960,2900,2900]],"LEZL":[["09",83,3364,3424,3364,3364],["27",111,3364,3424,3364,3364]],"LELC":[["04R",12,2320,2516,2320,2320],["22L",6,2320,2508,2320,2320],["04L",29,1317,1377,1746,1577],["22R",17,1268,1328,1714,1577]],"LEPP":[["15",1467,2205,2285,2205,2205],["33",1500,2405,2505,2405,1907]],"LEXJ":[["11",11,2320,2380,2320,2320],["29",12,2320,2380,2320,2320]],"LEAS":[["11",399,2205,2355,2205,2205],["29",399,2205,2325,2205,2205]],"LECH":[["06",1093,2700,2770,2770,2700],["24",1182,2700,2770,2770,2700]],"LEAM":[["07",26,3165,3225,3165,3050],["25",70,3165,3260,3165,3165]],"LEJR":[["02",68,2300,2300,2300,2300],["20",93,2300,2300,2300,2300]],"LELL":[["13",485,899,899,899,899],["31",445,899,899,899,899]]}, DDN={"LETL":"36: umbral desplazado 286 m (LDA < TORA).","LEPP":"33: umbral desplazado 500 m.","LEAM":"07: umbral desplazado 115 m.","LESO":"Ambos umbrales desplazados 163 m.","LELL":"13: últimos 150 m inutilizables (aterrizaje y despegue). 31: umbral desplazado 150 m y últimos 150 m inutilizables para despegar. Pista útil real: 899 m.","LELC":"Base militar: la AIP no la publica para civiles. Pistas 04L/22R solo militares (valores militares).","LEBG":"Salida por intersección C: pista 04 → 822 m; 22 → 1292 m (de día, VMC, envergadura ≤ 15 m, avisar al AFIS).","LEAB":"ASDA civil. Las intersecciones no publican LDA."};
const ddTbl=(rows,t)=>{ const o=[]; for(let i=0;i+1<rows.length;i+=2) o.push([rows[i],rows[i+1]]);
  return o.map(([a,b])=>`<table class="tbl rw"><thead><tr><th></th><th><span class="sign sm">${a[0]}</span></th><th><span class="sign sm">${b[0]}</span></th></tr></thead><tbody><tr><th>${L("Elevación umbral","Threshold elevation")}</th><td>${a[1]} ft</td><td>${b[1]} ft</td></tr>${["TORA","TODA","ASDA","LDA"].map((k,j)=>`<tr><th>${k}</th><td>${a[j+2]} m</td><td>${b[j+2]} m</td></tr>`).join("")}</tbody></table>`).join(""); };
function pistHTML(e){
  const w=e.wind, v=w?Math.max(w.spd,w.gst||0):0, es=ends(), calm=!w||v===0;
  const rows=es.map(r=>{ const rel=(!w||w.vrb)?0:((w.dir-r.hdg)%360+360)%360, a=rel*RAD, hd=calm?0:(w.vrb?0:Math.cos(a)*v), cr=calm?0:(w.vrb?v:Math.abs(Math.sin(a))*v), side=(w&&!w.vrb&&rel>0&&rel<180)?"derecha":"izquierda"; return {r,hd,cr,side}; });
  const best=calm?null:rows.reduce((b,x)=>!b||x.hd>b.hd+0.01?x:b,null);
  const body=rows.map(x=>{ const hc=calm?"":(x.hd>=0?"g":(-x.hd>MIN.tailFi?"r":"a")), cc=calm?"":(x.cr<=12?"g":x.cr<=15?"a":"r");
    return `<tr class="${best&&best.r.id===x.r.id?"best":""}"><th><span class="sign sm">${x.r.id}</span></th><td>${x.r.hdg}º</td><td>${x.r.len} m<small>${x.r.surf}</small></td><td class="lim ${hc}">${calm?"—":Math.abs(Math.round(x.hd))+" kt"}<small>${calm?"":x.hd>=0?L("de cara","headwind"):L("de cola","tailwind")}</small></td><td class="lim ${cc}">${calm?"—":Math.round(x.cr)+" kt"}<small>${calm?"":L("por la "+x.side,"from the "+(x.side==="derecha"?"right":"left"))}</small></td></tr>`; }).join("");
  let h=`<table class="tbl pst"><thead><tr><th>${L("Pista","Runway")}</th><th>${L("Rumbo","Heading")}</th><th>${L("Longitud","Length")}</th><th>${L("Viento","Wind")}</th><th>${L("Cruzado","Crosswind")}</th></tr></thead><tbody>${body}</tbody></table>
   ${AD.other?`<p class="src">${AD.chart&&AD.chart.thr?((AD.chart.vf||AD.chart.ns)?"Umbrales, longitud y elevación: AIP ADC 1.1 (revisado "+(AD.chart.vf||AD.chart.ns)+").":"Umbrales: AIP ADC 1.1 · longitudes: OurAirports (no oficial)."):"Datos de OurAirports (no oficial): confirma en la AIP."}</p>`:""}`;
  if(AD.other){ const r=DD[AD.icao]; h+=r?`<div class="hs">${L("Distancias declaradas · AIP","Declared distances · AIP")}</div>${ddTbl(r)}<p class="src">AIP AD 2.12/2.13, uso civil, despegue desde el umbral (sin salidas por intersección).${DDN[AD.icao]?" "+DDN[AD.icao]:""}</p>`:`<p class="src">${L("Sin ficha en la AIP: no hay distancias declaradas. Confirma la longitud útil con el aeródromo.","No AIP entry: no declared distances. Confirm the usable length with the aerodrome.")}</p>`; }
  if(!AD.other){ const A=AD.main; h+=`<div class="hs">${L("Distancias declaradas · AIP","Declared distances · AIP")}</div><table class="tbl rw"><thead><tr><th></th><th><span class="sign sm">${A.a.id}</span></th><th><span class="sign sm">${A.b.id}</span></th></tr></thead><tbody>
      <tr><th>${L("Elevación umbral","Threshold elevation")}</th><td>${A.a.el} ft</td><td>${A.b.el} ft</td></tr><tr><th>TORA</th><td>${A.a.tora} m</td><td>${A.b.tora} m</td></tr><tr><th>TODA</th><td>${A.a.toda} m</td><td>${A.b.toda} m</td></tr><tr><th>ASDA</th><td>${A.a.asda} m</td><td>${A.b.asda} m</td></tr><tr><th>LDA</th><td>${A.a.lda} m</td><td>${A.b.lda} m</td></tr><tr><th>${L("Zona de parada","Stopway")}</th><td>${A.a.swy} m</td><td>${A.b.swy} m</td></tr></tbody></table>`; }
  return h; }
/* ---------- cielo de la cabecera: sol y luna reales (fórmulas tipo SunCalc) según la hora Z y el aeródromo ---------- */
const E0=RAD0*23.4397, toD=d=>d.valueOf()/864e5-0.5+2440588-2451545;
const rAsc=(l,b)=>Math.atan2(Math.sin(l)*Math.cos(E0)-Math.tan(b)*Math.sin(E0),Math.cos(l)), decl=(l,b)=>Math.asin(Math.sin(b)*Math.cos(E0)+Math.cos(b)*Math.sin(E0)*Math.sin(l));
const azAlt=(H,phi,dec)=>({az:Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(phi)-Math.tan(dec)*Math.cos(phi)),alt:Math.asin(Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(H))});
function skyAt(date){
  const d=toD(date), phi=AD.lat*RAD0, st=RAD0*(280.16+360.9856235*d)+AD.lon*RAD0;
  const M=RAD0*(357.5291+0.98560028*d), Ls=M+RAD0*(1.9148*Math.sin(M)+0.02*Math.sin(2*M)+0.0003*Math.sin(3*M))+RAD0*102.9372+Math.PI, sdec=decl(Ls,0), sra=rAsc(Ls,0);
  const Lm=RAD0*(218.316+13.176396*d), Mm=RAD0*(134.963+13.064993*d), Fm=RAD0*(93.272+13.22935*d), lm=Lm+RAD0*6.289*Math.sin(Mm), bm=RAD0*5.128*Math.sin(Fm), mdist=385001-20905*Math.cos(Mm), mra=rAsc(lm,bm), mdec=decl(lm,bm);
  const sa=azAlt(st-sra,phi,sdec), ma=azAlt(st-mra,phi,mdec), sd=149598000;
  const ph=Math.acos(Math.sin(sdec)*Math.sin(mdec)+Math.cos(sdec)*Math.cos(mdec)*Math.cos(sra-mra)), inc=Math.atan2(sd*Math.sin(ph),mdist-sd*Math.cos(ph)), ang=Math.atan2(Math.cos(sdec)*Math.sin(sra-mra),Math.sin(sdec)*Math.cos(mdec)-Math.cos(sdec)*Math.sin(mdec)*Math.cos(sra-mra));
  return {sun:{az:sa.az/RAD0,alt:sa.alt/RAD0}, moon:{az:ma.az/RAD0,alt:ma.alt/RAD0,ph:0.5+0.5*inc*(ang<0?-1:1)/Math.PI}};
}
const cl01=x=>Math.max(0,Math.min(1,x)), lerp=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)), rgb=c=>"rgb("+c.join(",")+")";
function moonSVG(p){ const r=18, q=p<0.5?p:1-p, k=Math.cos(2*Math.PI*q), rx=(Math.abs(k)*r).toFixed(2);
  return `<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="${r}" fill="#2B3350"/><g${p<0.5?"":' transform="translate(40 0) scale(-1 1)"'}><path d="M20 2A${r} ${r} 0 0 1 20 38A${rx} ${r} 0 0 ${k>0?0:1} 20 2Z" fill="#F4F1DE"/></g><circle cx="20" cy="20" r="${r}" fill="none" stroke="rgba(255,255,255,.25)"/></svg>`; }
/* ---------- tiempo en la cabecera (como Windy): las nubes del METAR pasan por delante del sol y la luna; lluvia, nieve, niebla y tormenta ---------- */
const CLD=[[8,30,150,70],[62,12,130,90],[34,48,170,64],[84,40,140,80],[20,6,120,100],[50,30,160,76],[72,2,150,84],[92,16,110,96],[2,52,130,88],[44,0,140,110]];
const CSVG='<svg viewBox="0 0 120 50"><g fill="currentColor"><ellipse cx="35" cy="32" rx="30" ry="14"/><ellipse cx="62" cy="22" rx="26" ry="16"/><ellipse cx="90" cy="33" rx="27" ry="13"/><rect x="35" y="30" width="55" height="16" rx="8"/></g></svg>';
function wxOf(m){
  const o={cov:0,rain:0,snow:0,fog:0,ts:0,dark:0};
  if(!m) return o;
  const cs=m.clouds||[]; o.cov=m.cavok?0:cs.reduce((a,c)=>Math.max(a,c.t==="FEW"?0.2:c.t==="SCT"?0.45:c.t==="BKN"?0.75:1),0);
  if(cs.some(c=>c.cb)) o.dark=1;
  (m.wx||[]).forEach(w=>{ const k=w[0]==="+"?1:w[0]==="-"?0.45:0.75;
    if(/SN|SG|PL|GS/.test(w)) o.snow=Math.max(o.snow,k);
    else if(/RA|DZ|GR/.test(w)) o.rain=Math.max(o.rain,/DZ/.test(w)?0.35:k);
    if(/TS/.test(w)){ o.ts=1; o.dark=1; o.rain=Math.max(o.rain,0.6); }
    if(/FG|FZFG/.test(w)) o.fog=Math.max(o.fog,0.85); else if(/BR|HZ|FU|DU|SA/.test(w)) o.fog=Math.max(o.fog,0.35); });
  if(m.vis!=null&&m.vis<1000) o.fog=Math.max(o.fog,0.85);
  if(o.rain||o.snow) o.cov=Math.max(o.cov,0.9);
  return o;
}
/* ---------- efectos de tiempo en canvas (lluvia con velocidad, inclinación por viento, salpicaduras, nieve, niebla en bandas, tormenta con rayos y viento) ----------
   Un solo lienzo ligero por carátula: ≤ 150 gotas, 30 fps, se para si la pestaña no se ve o no hay tiempo adverso; las cifras cambian con transición suave. */
const FX=(function(){
  const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches), clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const spr={}; function sprite(k,mk){ return spr[k]||(spr[k]=mk()); }
  const flake=()=>sprite("f",()=>{ const c=document.createElement("canvas"); c.width=c.height=24; const g=c.getContext("2d"), r=g.createRadialGradient(12,12,0,12,12,12); r.addColorStop(0,"rgba(255,255,255,1)"); r.addColorStop(.45,"rgba(255,255,255,.7)"); r.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=r; g.fillRect(0,0,24,24); return c; });
  const band=()=>sprite("b",()=>{ const c=document.createElement("canvas"); c.width=256; c.height=64; const g=c.getContext("2d"); g.scale(1,.25); const r=g.createRadialGradient(128,128,0,128,128,128); r.addColorStop(0,"rgba(255,255,255,.9)"); r.addColorStop(.6,"rgba(255,255,255,.35)"); r.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=r; g.fillRect(0,0,256,256); return c; });
  function attach(host){
    let cv=host.querySelector("canvas.fx"); if(cv&&cv._c) return cv._c;
    cv=document.createElement("canvas"); cv.className="fx"; cv.setAttribute("aria-hidden","true"); cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none"; host.appendChild(cv);
    const g=cv.getContext("2d"); if(!g) return null;
    const T={rain:0,snow:0,fog:0,ts:0,dark:0,wx:0,wf:0}, C=Object.assign({},T), R=[], SN=[], WN=[], RG=[], FG=[]; let raf=0, last=0, W=0, H=0, dpr=1, flash=0, nextTs=2, bolt=null, tt=0;
    for(let i=0;i<150;i++) R.push({x:Math.random(),y:Math.random(),z:Math.random()});
    for(let i=0;i<90;i++) SN.push({x:Math.random(),y:Math.random(),z:Math.random(),p:Math.random()*6.28});
    for(let i=0;i<8;i++) WN.push({x:Math.random(),y:Math.random(),l:.12+Math.random()*.18,v:.6+Math.random()*.8});
    for(let i=0;i<5;i++) FG.push({x:Math.random(),y:.45+Math.random()*.5,w:.7+Math.random()*.8,v:.2+Math.random()*.4,a:.5+Math.random()*.5});
    const size=()=>{ dpr=Math.min(2,window.devicePixelRatio||1); const w=Math.round(cv.clientWidth*dpr), h=Math.round(cv.clientHeight*dpr); if(!w||!h) return false; if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } W=w; H=h; return true; };
    const active=()=>C.rain>.01||C.snow>.01||C.fog>.02||C.ts>.01||C.dark>.02||C.wf>.3||T.rain||T.snow||T.fog||T.ts||T.dark||T.wf>.3;
    function bolt1(){ const pts=[]; let x=(.15+Math.random()*.7)*W, y=0; const tx=x+(Math.random()-.5)*W*.25; pts.push([x,y]); const n=7+(Math.random()*4|0); for(let i=1;i<=n;i++){ y=H*.78*i/n; x=x+(tx-x)*.35+(Math.random()-.5)*W*.07; pts.push([x,y]); } return {pts,br:[pts[3],[pts[3][0]+(Math.random()-.5)*W*.2,H*.62]]}; }
    function frame(now){
      raf=0; if(!cv.isConnected) return;
      if(document.hidden||!cv.offsetParent){ raf=requestAnimationFrame(frame); last=0; return; }
      if(now-last<32){ raf=requestAnimationFrame(frame); return; }
      const dt=Math.min(.1,last?(now-last)/1000:.033); last=now; tt+=dt; if(!size()){ raf=requestAnimationFrame(frame); return; }
      const e=1-Math.exp(-dt/1.4); for(const k in T) C[k]+=(T[k]-C[k])*e;
      g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H); g.lineCap="round";
      const sc=Math.min(1.4,Math.max(.7,W/(420*dpr)*dpr)), slant=C.wx*(.10+.55*C.wf);
      // atmósfera húmeda: velo azulado y bruma al nivel del suelo
      const wet=Math.max(C.rain,C.snow*.6);
      if(wet>.02||C.dark>.02){ const a=g.createLinearGradient(0,0,0,H); a.addColorStop(0,`rgba(40,52,72,${.10*wet+.28*C.dark})`); a.addColorStop(1,`rgba(150,168,190,${.22*wet+.06*C.dark})`); g.fillStyle=a; g.fillRect(0,0,W,H); }
      // niebla: bandas que derivan + velo
      if(C.fog>.02){ const b=band(); g.globalAlpha=C.fog*.30; g.fillStyle="#d4dbe4"; g.fillRect(0,0,W,H);
        for(const f of FG){ f.x+=dt*f.v*(.04+.2*C.wf)*(C.wx>=0?1:-1); if(f.x>1.4) f.x=-.4; if(f.x<-.4) f.x=1.4; g.globalAlpha=C.fog*.55*f.a; g.drawImage(b,f.x*W-W*f.w/2,f.y*H-H*.25,W*f.w,H*.55); } g.globalAlpha=1; }
      // viento: rachas finas
      if(C.wf>.3){ g.strokeStyle="rgba(235,242,250,.5)"; g.lineWidth=dpr*.7; for(const w of WN){ w.x+=dt*w.v*(.25+C.wf)*(C.wx>=0?1:-1); if(w.x>1.3) w.x=-.3; if(w.x<-.3) w.x=1.3; g.globalAlpha=(C.wf-.25)*.35; const x=w.x*W, y=w.y*H, L=w.l*W; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+L*.5,y-H*.03,x+L,y+(w.y-.5)*H*.02); g.stroke(); } g.globalAlpha=1; }
      // lluvia
      if(C.rain>.02){ const n=Math.round(150*Math.min(1,.2+.8*C.rain)*Math.min(1,W/(380*dpr))), ground=H*.94;
        for(let layer=0;layer<3;layer++){ const z0=layer/3, z1=(layer+1)/3; g.beginPath();
          for(let i=0;i<n;i++){ const d=R[i]; if(d.z<z0||d.z>=z1) continue; const sp=(300+620*d.z)*(.75+.5*C.rain)*dpr, vx=sp*slant;
            d.y+=sp*dt/H; d.x+=vx*dt/W; if(d.y>1){ d.y=-.05-Math.random()*.1; d.x=Math.random(); if(d.z>.62&&C.rain>.3&&RG.length<26) RG.push({x:d.x*W,y:ground-Math.random()*H*.04,t:0,z:d.z}); } if(d.x>1.05) d.x-=1.1; if(d.x<-.05) d.x+=1.1;
            const L=(5+17*d.z)*(.7+.6*C.rain)*dpr*sc, X=d.x*W, Y=d.y*H, k=L/Math.hypot(sp,vx||.001); g.moveTo(X,Y); g.lineTo(X-vx*k*.9,Y-sp*k*.9); }
          g.strokeStyle=`rgba(${205-layer*8},${222-layer*6},245,${(.16+.17*layer)*(.5+.6*C.rain)})`; g.lineWidth=(.55+.5*layer)*dpr*sc; g.stroke(); }
        // salpicaduras
        g.lineWidth=dpr*.8; for(let i=RG.length-1;i>=0;i--){ const r=RG[i]; r.t+=dt; if(r.t>.32){ RG.splice(i,1); continue; } const k=r.t/.32; g.strokeStyle=`rgba(215,230,248,${.34*(1-k)})`; g.beginPath(); g.ellipse(r.x,r.y,(2+8*k)*r.z*dpr,(.8+2.6*k)*r.z*dpr,0,0,7); g.stroke(); }
        // reflejo húmedo en el suelo
        const sh=g.createLinearGradient(0,H*.9,0,H); sh.addColorStop(0,"rgba(220,232,248,0)"); sh.addColorStop(.5,`rgba(220,232,248,${.10*C.rain*(.7+.3*Math.sin(tt*1.7))})`); sh.addColorStop(1,"rgba(220,232,248,0)"); g.fillStyle=sh; g.fillRect(0,H*.9,W,H*.1); }
      // nieve
      if(C.snow>.02){ const n=Math.round(90*Math.min(1,.25+.75*C.snow)*Math.min(1,W/(380*dpr))), f=flake();
        for(let i=0;i<n;i++){ const d=SN[i], sp=(22+52*d.z)*dpr; d.y+=sp*dt/H; d.p+=dt*(.8+d.z); d.x+=(Math.sin(d.p)*.012*dpr+slant*.35*(.4+d.z))*dt*3; if(d.y>1.04){ d.y=-.04; d.x=Math.random(); } if(d.x>1.05) d.x-=1.1; if(d.x<-.05) d.x+=1.1;
          const r=(1.1+3.2*d.z)*dpr*sc; g.globalAlpha=(.4+.5*d.z)*Math.min(1,C.snow*1.3); g.drawImage(f,d.x*W-r,d.y*H-r,2*r,2*r); } g.globalAlpha=1; }
      // tormenta
      if(C.ts>.2&&!RM){ nextTs-=dt; if(nextTs<=0){ nextTs=5+Math.random()*7; flash=1; bolt=bolt1(); }
        if(flash>0){ const a=flash; g.fillStyle=`rgba(235,240,255,${.42*a})`; g.fillRect(0,0,W,H);
          if(bolt&&a>.25){ g.globalAlpha=Math.min(1,a*1.4); const path=p=>{ g.beginPath(); p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); };
            g.strokeStyle="rgba(190,205,255,.55)"; g.lineWidth=5*dpr; path(bolt.pts); g.stroke(); g.strokeStyle="#fff"; g.lineWidth=1.8*dpr; path(bolt.pts); g.stroke(); g.lineWidth=1.1*dpr; path(bolt.br); g.stroke(); g.globalAlpha=1; }
          flash=Math.max(0,flash-dt*(flash>.5?3.2:2)); if(flash>.55&&flash<.62&&Math.random()<.5) flash=.95; } }
      if(active()) raf=requestAnimationFrame(frame); else { g.clearRect(0,0,W,H); last=0; }
    }
    const ctl={set(w,wind){ w=w||{}; const spd=wind&&wind.spd!=null?(wind.gst>wind.spd?(wind.spd+wind.gst)/2:wind.spd):0, dir=wind&&wind.dir!=null?wind.dir:null;
        T.rain=w.rain||0; T.snow=w.snow||0; T.fog=w.fog||0; T.ts=w.ts||0; T.dark=w.dark||0; T.wf=clamp(spd/30,0,1); T.wx=dir==null?(T.wf>0?.5:0):-Math.sin(dir*Math.PI/180);
        if(RM){ Object.assign(C,T); size(); frame(performance.now()+99); raf=0; } else if(!raf&&(active())) raf=requestAnimationFrame(frame); },
      stop(){ if(raf) cancelAnimationFrame(raf); raf=0; }};
    cv._c=ctl; return ctl;
  }
  return {attach};
})();
function fx(host,w,wind){ try{ const c=host&&FX.attach(host); if(c) c.set(w,wind); }catch(e){} }
function skyWx(){
  const R=S.root, w=R&&$("#opWx",R); if(!w) return;
  const x=wxOf(S.data&&S.data.m); S.skyW=x;
  const n=x.cov>=0.95?9:x.cov>=0.7?7:x.cov>=0.4?4:x.cov>0?2:0, ord=[0,1,2,3,4,5,6,7,8,9], key=[n,x.rain,x.snow,x.fog,x.ts,Math.round(Math.min(1,((S.data&&S.data.m&&S.data.m.wind&&S.data.m.wind.spd)||0)/30)*4)].join();
  const mw=S.data&&S.data.m&&S.data.m.wind, wf=Math.min(1,Math.max(0,(mw&&mw.spd||0)/30)); fx(w.parentNode,x,mw);
  if(w.dataset.k===key){ skyUpdate(); return; } w.dataset.k=key;
  w.innerHTML=ord.slice(0,n).map(i=>{ const c=CLD[i]; return `<div class="cd" style="left:${c[0]}%;top:${c[1]}%;width:${c[2]}px;animation-duration:${(c[3]*(1.6-1.2*wf)).toFixed(1)}s;animation-delay:-${(i*13)%c[3]}s">${CSVG}</div>`; }).join("")
    +'<div class="veil"></div>';
  skyUpdate();
}
/* Cielo de la tarjeta de INICIO: mismo sol y luna reales que la cabecera (LECU), con una paleta más oscura para que el texto se lea. */
function skyCard(now){
  const sv=AD; AD=AD0; let k; try{ k=skyAt(now||new Date()); }finally{ AD=sv; }
  const alt=k.sun.alt, t=cl01((alt+12)/24), warm=cl01(1-Math.abs(alt-1)/9);
  let top=lerp([8,12,30],[34,86,156],t), bot=lerp([18,28,58],[92,156,212],t);
  top=lerp(top,[64,52,100],warm*0.55); bot=lerp(bot,[226,126,70],warm*0.85);
  const pl=(a,op)=>({l:Math.max(5,Math.min(95,50+a.az/110*44)).toFixed(1),b:Math.max(-20,a.alt).toFixed(1),o:(op*cl01((a.alt+4)/6)).toFixed(2)});
  return {bg:"linear-gradient(180deg,"+rgb(top)+","+rgb(bot)+")", st:cl01(1-(alt+3)/14).toFixed(2), alt,
    stars:STARS, sun:Object.assign(pl(k.sun,0.95),{bg:"radial-gradient(circle,"+(warm>0.25?"#FFE2A8":"#FFF6C8")+" 0,#FFC400 55%,rgba(255,196,0,0) 72%)"}),
    moon:Object.assign(pl(k.moon,0.95*(1-0.6*t)),{svg:moonSVG(k.moon.ph)})};
}
function skyUpdate(){
  const R=S.root, sk=R&&$("#opSky",R); if(!sk) return;
  const k=skyAt(new Date()), alt=k.sun.alt, t=cl01((alt+12)/24), warm=cl01(1-Math.abs(alt-1)/9);
  let top=lerp([6,10,26],[120,184,240],t), bot=lerp([18,28,58],[214,236,252],t);
  top=lerp(top,[64,56,104],warm*0.55); bot=lerp(bot,[236,132,74],warm*0.9);
  const W=S.skyW||{cov:0,rain:0,snow:0,fog:0,ts:0,dark:0}, gc=lerp([30,36,48],[150,160,172],t), wet=Math.max(W.rain,W.snow*0.6,W.dark);
  top=lerp(top,gc,W.cov*(0.55+0.25*wet)); bot=lerp(bot,gc,W.cov*(0.5+0.3*wet));
  const cc=lerp(lerp([78,88,108],[248,250,253],t),[92,100,114],Math.min(1,wet*0.65+(W.cov>=0.95?0.15:0)));
  const vl=Math.max(0,W.cov-0.7)*1.6, dim=Math.max(0.12,(1-vl*1.1)*(1-0.6*W.fog));
  sk.style.setProperty("--cc",rgb(cc)); sk.style.setProperty("--vl",vl.toFixed(2)); sk.style.setProperty("--ra",W.rain.toFixed(2)); sk.style.setProperty("--sn",W.snow.toFixed(2)); sk.style.setProperty("--fg",W.fog.toFixed(2));
  sk.style.background="linear-gradient(180deg,"+rgb(top)+","+rgb(bot)+")";
  const lum=(0.299*(top[0]+bot[0])+0.587*(top[1]+bot[1])+0.114*(top[2]+bot[2]))/510; $("#opTop",R).classList.toggle("lt",lum>0.6);
  if(window.F0Real){   // cielo realista (mismo motor que la cabecera y la tarjeta de Inicio); la lluvia, la nieve y la niebla siguen encima
    let cv=sk.querySelector("canvas.rs"); if(!cv){ cv=document.createElement("canvas"); cv.className="rs"; cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block"; sk.insertBefore(cv,sk.firstChild); sk.classList.add("real"); }
    window.F0Real.sky(cv,{cover:W.cov}); $("#opTop",R).classList.remove("lt"); }
  sk.style.setProperty("--st",cl01(1-(alt+3)/14).toFixed(2));
  const place=(el,a,op)=>{ el.style.left=Math.max(5,Math.min(95,50+a.az/110*44))+"%"; el.style.bottom=Math.max(-20,a.alt/70*70)+"%"; el.style.opacity=(op*cl01((a.alt+4)/6)).toFixed(2); };
  const sun=$("#opSun",R), moon=$("#opMoon",R);
  place(sun,k.sun,dim); sun.style.background="radial-gradient(circle,"+(warm>0.25?"#FFE2A8":"#FFF6C8")+" 0,#FFC400 55%,rgba(255,196,0,.0) 72%)";
  place(moon,k.moon,(lum>0.6?0.35:1)*dim); moon.innerHTML=moonSVG(k.moon.ph);
}
function clock(){ const R=S.root; if(!R) return; const n=new Date(), z=$("#opZ",R), dd=$("#opD",R); if(z) z.textContent=pad(n.getUTCHours())+":"+pad(n.getUTCMinutes()); if(dd) dd.textContent=dayZ(n); skyUpdate(); }
function setData(raw){
  const m=parseMetar(raw.metar.raw), tp=raw.taf?parseTaf(raw.taf.raw):null;
  S.data={m,tp,hist:raw.metar.hist||null,metar:raw.metar.raw,taf:raw.taf?raw.taf.raw:"",mSt:raw.metar.station,mKm:raw.metar.km||0,tKm:raw.taf?raw.taf.km||0:0,obs:obsDate(m,new Date()),demo:!!raw.demo};
  const er=$("#opErr",S.root); if(er) er.hidden=true; fill(); skyWx();
}
/* METAR y TAF crudos (OACI, emitidos por AEMET) de otros aeropuertos, con su decodificación y categoría EASA */
const XAP=[["LEMD","Madrid-Barajas"],["LETO","Torrejón"],["LEGT","Getafe"],["LEVS","Cuatro Vientos (militar)"],["LEBL","Barcelona-El Prat"],["LEZG","Zaragoza"],["LEVC","Valencia"],["LEMG","Málaga"],["LEAL","Alicante"],["LEBB","Bilbao"],["LEVX","Vigo"],["LEST","Santiago"],["LEVT","Vitoria"],["LEMO","Morón"],["LECO","A Coruña"],["LEPA","Palma de Mallorca"],["LERS","Reus"],["LEGE","Girona"]];
/* Vista del parte: «Decoded» (fichas + decodificación) o «Raw» (solo boletines OACI crudos), como en Windy. Se recuerda en este navegador. */
const lsG=(k,d)=>{ try{ const v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } }, lsS=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
S.wxv=lsG("f0:wxview","dec")==="raw"?"raw":"dec";
S.xs=(()=>{ try{ const a=JSON.parse(lsG("f0:wxxs","[]")); return Array.isArray(a)?a.filter(ic=>XAP.some(x=>x[0]===ic)).slice(0,6):[]; }catch(e){ return []; } })(); S.xc={};
const rawBr=t=>esc(t.trim()).replace(/\s+(?=(?:BECMG|TEMPO|FM\d{6}|PROB\d{2}(?!\s+TEMPO)|PROB\d{2}\s+TEMPO)\b)/g,"\n    ").replace(/(PROB\d{2})\n\s+TEMPO/g,"$1 TEMPO");
function rawBlk(ic,name,met,taf,note){ const m=(met||[]).filter(Boolean); let cc=""; try{ if(m[0]){ const c=flightCat(parseMetar(m[0])); cc=`<i class="cc ${c}" title="${esc(EN()?CATE[c]:CATT[c])}">${catTag(c)}</i>`; } }catch(e){}
  return `<div class="rwb"><div class="rwh"><b>${esc(ic)}</b>${cc}<span>${esc(name||"")}</span>${note||""}</div>`+
    (m.length?m.map((r,i)=>`<pre class="rwl${i?" old":""}">${rawBr(/^(METAR|SPECI)\s/.test(r)?r:"METAR "+r)}</pre>`).join(""):`<pre class="rwl old">${L("Sin METAR","No METAR")}</pre>`)+
    (taf?`<pre class="rwl taf">${rawBr(/^TAF\s/.test(taf)?taf:"TAF "+taf)}</pre>`:`<pre class="rwl old">${L("Sin TAF","No TAF")}</pre>`)+`</div>`; }
function wxView(){ const R=S.root; if(!R) return; const raw=S.wxv==="raw", dec=$("#opDec",R), rv=$("#opRaw",R);
  R.querySelectorAll("[data-wxv]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.wxv===S.wxv)));
  if(dec) dec.hidden=raw; if(rv) rv.hidden=!raw; xDraw(); if(raw) rawDraw(); }
function rawDraw(){ const R=S.root, rv=R&&$("#opRaw",R); if(!rv||S.wxv!=="raw") return; const d=S.data;
  let h=`<div class="rwt"><span>${L("Boletines OACI crudos · hora UTC (Z)","Raw ICAO bulletins · UTC time (Z)")}</span><button type="button" class="rwc" data-rwcopy>${L("Copiar todo","Copy all")}</button></div>`;
  if(d){ const hist=(d.hist&&d.hist.length?d.hist:[d.metar]).slice(0,nMet()); h+=rawBlk(d.mSt||AD.icao,AD.name,hist,d.taf,d.mSt&&d.mSt!==AD.icao?`<small>${L("METAR de ","METAR from ")}${esc(d.mSt)}</small>`:""); }
  else h+=`<div class="auto">${L("Cargando METAR y TAF…","Loading METAR and TAF…")}</div>`;
  S.xs.forEach(ic=>{ const c=S.xc[ic], nm=(XAP.find(x=>x[0]===ic)||[])[1]; h+=!c?`<div class="rwb"><div class="rwh"><b>${ic}</b><span>${esc(nm||"")}</span></div><div class="auto">${L("Cargando…","Loading…")}</div></div>`:c.err?`<div class="rwb"><div class="rwh"><b>${ic}</b><span>${esc(nm||"")}</span></div><div class="auto">${L("No se ha podido descargar.","Could not download.")}</div></div>`:rawBlk(ic,nm,c.r.metar?[c.r.metar.raw]:[],c.r.taf?c.r.taf.raw:"",c.r.metar&&c.r.metar.station!==ic?`<small>${L("METAR de ","METAR from ")}${esc(c.r.metar.station)}</small>`:""); });
  if(!S.xs.length&&S.opt&&S.opt.fetchWx) h+=`<p class="rwn">${L("Añade más aeropuertos con «Otros aeropuertos»: aparecerán aquí en bloque.","Add more airports with “Other airports”: they will appear here as a block.")}</p>`;
  rv.innerHTML=h; }
function xDec(ic,r){ const now=new Date(); let h="";
  if(r.metar){ const q=parseMetar(r.metar.raw), ob=obsDate(q,now); if(r.metar.station!==ic) h+=`<div class="auto">${esc(ic)}${L(" no emite METAR ahora: se muestra "," is not issuing a METAR now: showing ")}${esc(r.metar.station)}${r.metar.km?L(" (a unos "," (about ")+r.metar.km+" NM)":""}.</div>`;
    h+=wrow(flightCat(q),rawHtml(r.metar.raw.replace(/^METAR\s+/,"")),ob?Math.round((now-ob)/6e4):null,esc(decShort(q))); }
  if(r.taf){ const t=parseTaf(r.taf.raw); h+=wrow(flightCat(t.periods[0].e),rawHtml(r.taf.raw.replace(/^TAF\s+(AMD\s+|COR\s+)?/,"")),null)+'<div class="tdec">'+L('TAF decodificado','Decoded TAF')+'</div><div class="tps">'+t.periods.map(p=>`<div class="wr tp"><span class="cc ${flightCat(p.e)}">${catTag(flightCat(p.e))}</span><span class="wt"><b>${esc(p.label)}</b>${p.rng?` <small>${esc(p.rng)}</small>`:""}<br>${esc(decShort(p.e))}</span></div>`).join("")+'</div>'; }
  else h+='<div class="auto">'+L('Sin TAF para este aeropuerto.','No TAF for this airport.')+'</div>';
  return h; }
function xDraw(){ const R=S.root, box=R&&$("#opX",R); if(!box) return; const raw=S.wxv==="raw";
  box.innerHTML=S.xs.map(ic=>{ const c=S.xc[ic], nm=(XAP.find(x=>x[0]===ic)||[])[1]||"";
    return `<div class="xap"><div class="xah"><b>${ic}</b><span>${esc(nm)}</span><button type="button" class="xrm" data-xrm="${ic}" aria-label="${L("Quitar ","Remove ")}${ic}">✕</button></div>`+(raw?"":(!c?'<div class="auto">'+L('Cargando ','Loading ')+ic+'…</div>':c.err?'<div class="auto">'+L('No se ha podido descargar el METAR/TAF. Prueba en un momento.','Could not download the METAR/TAF. Try again in a moment.')+'</div>':xDec(ic,c.r)))+`</div>`; }).join(""); }
function xLoad(ic,force){ if(!S.opt||!S.opt.fetchWx) return; const c=S.xc[ic]; if(c&&!force&&!c.err&&Date.now()-c.t<5*60000) return;
  S.opt.fetchWx(ic).then(r=>{ if(!r||!r.metar&&!r.taf) throw 0; S.xc[ic]={t:Date.now(),r}; }).catch(()=>{ S.xc[ic]={t:Date.now(),err:1}; }).then(()=>{ if(S.root){ xDraw(); rawDraw(); } }); }
function xAdd(ic){ if(!ic) return; if(!S.xs.includes(ic)){ S.xs.unshift(ic); S.xs=S.xs.slice(0,6); lsS("f0:wxxs",JSON.stringify(S.xs)); } xLoad(ic); xDraw(); rawDraw(); }
function xRm(ic){ S.xs=S.xs.filter(x=>x!==ic); lsS("f0:wxxs",JSON.stringify(S.xs)); xDraw(); rawDraw(); }
function rawCopy(btn){ const t=[...S.root.querySelectorAll("#opRaw pre")].map(p=>p.textContent.replace(/\n\s+/g," ")).join("\n"); const ok=()=>{ btn.textContent=L("Copiado ✓","Copied ✓"); setTimeout(()=>{ if(btn.isConnected) btn.textContent=L("Copiar todo","Copy all"); },1600); };
  try{ navigator.clipboard.writeText(t).then(ok,()=>{}); }catch(e){} }
/* Resumen compacto de LECU para la tarjeta de INICIO (sin pintar OPS). Devuelve {cat,temp,wind,vis,ad,age} o lanza error. */
function brief(fetchWx){
  return fetchWx().then(r=>{ if(!r||!r.metar) throw 0;
    const m=parseMetar(r.metar.raw), now=new Date(), od=obsDate(m,now), sv=AD; AD=AD0; let st; try{ st=adState(now); }finally{ AD=sv; }
    const w=m.wind, wt=!w?"—":(w.spd===0&&!w.gst?L("Viento calma","Calm wind"):(w.vrb?"VRB":pad3(w.dir)+"º")+" "+w.spd+(w.gst?"G"+w.gst:"")+" kt"),
      vv=m.vis==null||m.vis>=9999?"≥10 km":(m.vis>=1000?String(Math.round(m.vis/100)/10).replace(".",EN()?".":",")+" km":m.vis+" m");
    const cv=(m.raw.split(/\s+(?:TEMPO|BECMG|NOSIG|RMK)\b/)[0].match(/\b(FEW|SCT|BKN|OVC)\d{3}/g)||[]).reduce((x,c)=>Math.max(x,{FEW:.25,SCT:.45,BKN:.7,OVC:1}[c.slice(0,3)]),0);
    const wx=wxOf(m); return {cov:(wx.rain||wx.snow)?Math.max(cv,.9):cv,wx,wnd:m.wind||null,cat:flightCat(m),temp:m.temp,wind:wt,vis:vv,qnh:m.qnh,vm:m.vis==null?9999:m.vis,ceil:m.ceil,ad:st.adOpen,adTxt:st.adOpen?"abierto":"cerrado",age:od?Math.round((now-od)/6e4):null};
  });
}
function load(){
  const f0=S.opt&&S.opt.fetchWx, R=S.root, g=S.gen, f=f0&&(()=>f0(S.opt.multi?AD.icao:undefined));
  const fail=()=>{ const er=$("#opErr",R); if(er){ er.hidden=false; } };
  if(!f){ setData(demoData(S.scen)); return; }
  f().then(r=>{ if(g!==S.gen) return; if(!r||!r.metar) throw 0; setData(r); }).catch(()=>{ if(g===S.gen) fail(); });
}
/* Tráfico: primero el Worker; si falla (las redes ADS-B a veces bloquean a Cloudflare), el navegador las pide directamente. */
const TRDIR=(la,lo)=>{ const a=(+la).toFixed(4), o=(+lo).toFixed(4), dy=0.25, dx=0.25/Math.cos(la*Math.PI/180);
  return [["adsb.lol",`https://api.adsb.lol/v2/point/${a}/${o}/15`],["airplanes.live",`https://api.airplanes.live/v2/point/${a}/${o}/15`],
    ["adsb.fi",`https://opendata.adsb.fi/api/v2/lat/${a}/lon/${o}/dist/15`],
    ["OpenSky",`https://opensky-network.org/api/states/all?lamin=${(la-dy).toFixed(3)}&lomin=${(lo-dx).toFixed(3)}&lamax=${(la+dy).toFixed(3)}&lomax=${(lo+dx).toFixed(3)}`]]; };
function trMap(j){
  const arr=j&&(j.ac||j.aircraft);
  if(Array.isArray(arr)) return arr.filter(a=>a.lat!=null&&a.lon!=null).slice(0,120).map(a=>({h:a.hex,f:(a.flight||"").trim(),r:a.r||"",t:a.t||"",lat:a.lat,lon:a.lon,
    gnd:a.alt_baro==="ground",alt:typeof a.alt_baro==="number"?a.alt_baro:null,g:a.gs!=null?a.gs:null,tr:a.track!=null?a.track:(a.true_heading!=null?a.true_heading:null)}));
  if(j&&"states" in j) return (j.states||[]).filter(s=>s[5]!=null&&s[6]!=null).slice(0,120).map(s=>({h:s[0],f:(s[1]||"").trim(),r:"",t:"",lat:s[6],lon:s[5],gnd:!!s[8],
    alt:s[8]?null:(s[7]!=null?Math.round(s[7]*3.28084):null),g:s[9]!=null?s[9]*1.94384:null,tr:s[10]}));
  return null;
}
async function trDirect(){
  const why=[];
  for(const [n,u] of TRDIR(AD.lat,AD.lon)){
    const c=new AbortController(), to=setTimeout(()=>c.abort(),7000);
    try{ const r=await fetch(u,{signal:c.signal,cache:"no-store"}); if(!r.ok){ why.push(n+" "+r.status); continue; } const ac=trMap(await r.json()); if(ac) return {ac,src:n}; why.push(n+" sin datos"); }
    catch(e){ why.push(n+(e&&e.name==="AbortError"?" sin respuesta":" bloqueado")); }
    finally{ clearTimeout(to); }
  }
  throw new Error(why.join(" · "));
}
function loadTr(){
  const f0=S.opt&&S.opt.fetchTr, g=S.gen; if(!f0) return;
  const viaW=Date.now()-(S.trWbad||0)>300000;   // si el Worker falló hace menos de 5 min, directo
  const p=viaW?f0(S.opt.multi?AD.icao:undefined).then(r=>{ if(!r||!r.ac||r.ok===false) throw new Error("servidor"); return r; })
    .catch(e=>{ S.trWbad=Date.now(); S.trWwhy=String(e&&e.message||"servidor"); return trDirect(); }):trDirect();
  p.then(r=>{ if(g!==S.gen) return; S.tr=r.ac; S.trSrc=r.src||""; S.trAt=new Date(); S.trWhy=""; })
   .catch(e=>{ if(g===S.gen){ S.tr=null; S.trWhy=String(e&&e.message||"sin respuesta").slice(0,200); } })
   .then(()=>{ if(!S.root||g!==S.gen) return; drawTraffic(); if(S.data) fill(); });
}
const CSS=`.op .wkp{background:transparent;border:0;box-shadow:none}.op .wk{border:1px solid var(--ln);border-left:4px solid var(--k1);background:var(--pn);border-radius:6px;padding:8px 12px;font-size:13px;line-height:1.35;color:var(--ink)}.op .wk.soon{border-left-color:var(--mid);background:var(--midb)}.op .wk.hot{border-left-color:var(--no);background:var(--nob)}.op .wk p{margin:3px 0}.op .wk-t{display:flex;justify-content:space-between;align-items:center;gap:8px}.op .wk-k{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mu);font-weight:700}.op .wk-x{border:1px solid var(--ln);background:transparent;color:var(--mu);border-radius:5px;font:inherit;font-size:11px;padding:3px 8px;min-height:28px;cursor:pointer}.op .wk-b{display:flex;flex-direction:column;gap:2px;color:var(--mu)}.op .wk-w{color:var(--k2);font-weight:600}.op .wk-l{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:12px}.op .wk-l a{color:var(--k1);font-weight:600}.op .wk-l small{color:var(--mu)}
.op{--bg:#E6E9EC;--pn:#FFFFFF;--ink:#171C21;--mu:#5E6873;--ln:#D2D7DD;--hd:#1C2128;--am:#FFC400;--vfr:#1E9E44;--ifr:#D23A2F;--ok:#1E8A42;--no:#C9372C;--mid:#B7791F;--okb:#E3F3E8;--nob:#FBE5E3;--midb:#FFF1D6;--k1:#0B5CAD;--k2:#8A4B00;--k3:#5A3E9B;--k4:#9A2A2A;--k5:#0B7A6B;
 min-height:65vh;background:var(--bg);color:var(--ink);font:15px/1.45 Barlow,system-ui,-apple-system,"Segoe UI",sans-serif}
@media (max-width:0px){:root:not([data-theme="light"]) .op{--bg:#0D1013;--pn:#161A1F;--ink:#E6E9EC;--mu:#8E98A3;--ln:#2A3037;--hd:#090B0E;--okb:#12301E;--nob:#3A1917;--midb:#33290F;--ok:#4CC97A;--no:#F0746B;--mid:#E3B341;--k1:#6CB4FF;--k2:#E9A95B;--k3:#B7A2F2;--k4:#F08E8E;--k5:#5CD1BE}
}
:root[data-theme="dark"] .op{--bg:#0D1013;--pn:#161A1F;--ink:#E6E9EC;--mu:#8E98A3;--ln:#2A3037;--hd:#090B0E;--okb:#12301E;--nob:#3A1917;--midb:#33290F;--ok:#4CC97A;--no:#F0746B;--mid:#E3B341;--k1:#6CB4FF;--k2:#E9A95B;--k3:#B7A2F2;--k4:#F08E8E;--k5:#5CD1BE}
.op *{box-sizing:border-box}
.op .muted{color:var(--mu)}
.op a{color:var(--k1)}
.op .sk.real .orb,.op .sk.real .star,.op .sk.real .wx .cd,.op .sk.real .wx .veil{display:none!important}
.op .op-top.skyh .sk.real::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,14,28,.55),rgba(6,14,28,.2) 55%,rgba(6,14,28,.3));pointer-events:none}
.op .op-top{background:var(--hd);color:#fff;display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;padding:12px max(16px,env(safe-area-inset-right,0px)) 12px max(16px,env(safe-area-inset-left,0px))}
.op .op-top .id b{display:block;font:700 40px/1 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.04em}
.op .op-top .id span{color:#9AA5B1;font-size:14px}
.op .cat,.op .ad{display:flex;flex-direction:column;border-radius:6px;padding:4px 12px;background:var(--vfr);color:#fff;min-width:120px}
.op .cat b,.op .ad b{font:700 22px/1.1 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.06em}
.op .cat small,.op .ad small{font:600 12px Barlow,sans-serif;letter-spacing:.03em;opacity:.95}
.op .cat.VMCW{background:var(--mid)}
.op .cat.IMC{background:var(--ifr)}
.op .ad.open{background:#2D3640;border:1px solid #4B5663}
.op .ad.closed{background:#8E1B1B;border:1px solid #D45A5A}
.op .ad.unk{background:#4B5663;border:1px solid #7A8794}
.op .op-top .tm{margin-left:auto;text-align:right}
.op .op-top .tm small{display:block;font:600 11px Barlow,sans-serif;letter-spacing:.14em;color:#9AA5B1}
.op .op-top .tm b{font:600 34px/1 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.05em;font-variant-numeric:tabular-nums;color:var(--am)}
.op .op-top .tm b i{font-style:normal;font-size:18px;color:#fff;margin-left:4px}
.op .op-sub{display:flex;flex-wrap:wrap;gap:4px 22px;padding:8px max(16px,env(safe-area-inset-right,0px)) 8px max(16px,env(safe-area-inset-left,0px));background:var(--pn);border-bottom:1px solid var(--ln);font-size:14px;color:var(--mu)}
.op .op-sub .old{color:var(--no);font-weight:600}
.op .op-sub .dm{color:var(--mid)}
.op .op-err{margin:12px max(16px,env(safe-area-inset-left,0px)) 0;padding:10px 14px;border:1px solid var(--no);background:var(--nob);border-radius:6px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
.op .op-err[hidden]{display:none!important}
.op .op-err a,.op .op-err button{font:600 14px Barlow,sans-serif;color:var(--ink);border:1px solid var(--ink);background:transparent;border-radius:6px;padding:6px 12px;text-decoration:none;cursor:pointer}
.op .op-in{max-width:1240px;margin:0 auto;padding:14px max(16px,env(safe-area-inset-right,0px)) 60px max(16px,env(safe-area-inset-left,0px));display:grid;gap:14px}
.op .op-hero{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media (min-width:980px){.op .op-hero{grid-template-columns:minmax(0,2fr) minmax(300px,1fr)}
.op .op-two{grid-template-columns:1fr 1fr!important}
}
.op .pn{background:var(--pn);border:1px solid var(--ln);border-radius:8px;min-width:0}
.op .pn>h2{margin:0;padding:10px 14px;border-bottom:1px solid var(--ln);font:700 16px/1.2 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mu);display:flex;justify-content:space-between;gap:8px}
.op .pn>h2 small{font:600 12px Barlow,sans-serif;letter-spacing:.04em;text-transform:none}
.op .pn .bd{padding:12px 14px}
.op .tiles{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:12px}
.op .tl{border:1px solid var(--ln);border-radius:8px;padding:10px 12px;display:grid;gap:2px;align-content:start;position:relative;min-height:92px}
.op .tl small{font:600 12px Barlow,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mu)}
.op .tl b{font:700 26px/1.1 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.02em}
.op .tl span{font-size:13px;color:var(--mu)}
.op .tl svg{position:absolute;right:10px;top:10px}
.op .tl.wd{grid-column:span 2}
.op .tl.wd b{font-size:30px}
.op .tl.wd svg{width:64px;height:64px;top:12px;right:14px}
.op .fq{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin:0;font-size:14.5px}
.op .fq dt{color:var(--mu)}
.op .fq dd{margin:0;font-weight:600;font-variant-numeric:tabular-nums}
.op .sign.sm{display:inline-block;font-size:26px;min-width:0;padding:5px 10px;outline-offset:-5px;border-radius:5px}
.op .tbl.rw th{text-transform:none;letter-spacing:0;font:600 14.5px Barlow,sans-serif;color:var(--mu)}
.op .tbl.rw thead th{text-align:left}
.op .tbl.rw td{font-weight:600}
.op .op-map{overflow:hidden;position:relative}
.op #opMap{height:clamp(300px,52vh,560px);background:#2B3138}
.op .op-lbl{white-space:nowrap}
.op .op-lbl span{display:inline-block;transform:translate(-50%,-50%);background:#14181D;color:#fff;font:700 15px/1 Barlow,sans-serif;border:2px solid #fff;border-radius:5px;padding:3px 7px}
.op .op-lbl.on span{background:var(--am);color:#14181D;border-color:#14181D;font-size:17px}
.op .op-lbl em{position:absolute;left:0;top:16px;transform:translateX(-50%);font:700 11px Barlow,sans-serif;font-style:normal;letter-spacing:.08em;background:#14181D;color:var(--am);padding:2px 6px;border-radius:4px}
.op .op-dir svg{filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}
.op .mseg{display:flex;background:rgba(20,24,29,.9);border:1px solid #3A424B;border-radius:8px;overflow:hidden;margin:10px!important}
.op .mseg button{font:600 12.5px Barlow,sans-serif;color:#C9D1D9;background:transparent;border:0;padding:6px 10px;cursor:pointer}
.op .mseg button.on{background:var(--am);color:#14181D}
.op #opMap.aip{background:#fff}
.op 
.op .mapnote{padding:6px 12px;margin:0;border-top:1px solid var(--ln)}
.op .op-ac{position:relative}
.op .op-ac svg{filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))}
.op .op-ac span{position:absolute;left:24px;top:2px;white-space:nowrap;font:600 11px/1.15 Barlow,sans-serif;color:#fff;background:rgba(20,24,29,.82);border-radius:3px;padding:1px 4px}
.op .op-ac span b{display:block;font-size:12px}
.op .op-ac.fs svg{filter:drop-shadow(0 0 3px #0B4FA8) drop-shadow(0 1px 2px rgba(0,0,0,.6))}
.op .op-ac.fs span{background:#0B4FA8;color:#fff;border:1px solid #fff}
.op .leaflet-container{font-family:Barlow,system-ui,sans-serif}
.op .op-side{display:grid;gap:14px;align-content:start}
.op .rwy{display:flex;gap:14px;align-items:center}
.op .sign{background:#000;color:#FFD100;font:700 52px/1 "Barlow Condensed",Arial,sans-serif;letter-spacing:.04em;padding:8px 18px;border-radius:6px;outline:2px solid #FFD100;outline-offset:-7px;min-width:88px;text-align:center}
.op .sign.est{color:#C9B13A;outline-color:#C9B13A;outline-style:dashed}
.op .sign.dim{color:#665400;outline-color:#665400}
.op .rt{display:grid;gap:2px;font-size:14.5px}
.op .rt b{font-size:16px}
.op .tbl{width:100%;border-collapse:collapse;font-size:14.5px}
.op .tbl th,.op .tbl td{text-align:left;padding:6px 6px;border-bottom:1px solid var(--ln)}
.op .tbl th{font:600 12px Barlow,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mu)}
.op .tbl tr:last-child td{border-bottom:0}
.op .src{margin:8px 0 0;font-size:12.5px;color:var(--mu)}
.op .hs{font:700 13px Barlow,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mu);margin:14px 0 4px}
.op .op-two{display:grid;gap:14px;grid-template-columns:1fr}
.op .raw{font:14px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow-wrap:anywhere;padding:10px 12px;border:1px solid var(--ln);border-radius:6px;background:var(--bg);margin-bottom:10px}
.op .raw .auto{font:13px Barlow,sans-serif;color:var(--mu);margin-top:4px}
.op .raw .k{border-bottom:2px solid;cursor:help}
.op .k.w{color:var(--k1);border-color:var(--k1)}
.op .k.v{color:var(--k2);border-color:var(--k2)}
.op .k.c{color:var(--k3);border-color:var(--k3)}
.op .k.t{color:var(--k5);border-color:var(--k5)}
.op .k.q{color:var(--k4);border-color:var(--k4)}
.op .k.x{color:var(--k4);border-color:var(--k4)}
.op table.tf,.op table.mn{width:100%;border-collapse:collapse;font-size:14.5px}
.op .tf th,.op .mn th{font:600 12px Barlow,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mu);text-align:left;padding:5px 8px}
.op .tf td,.op .mn td,.op .mn tbody th{padding:8px;border-top:1px solid var(--ln);vertical-align:top;text-align:left}
.op .tf td small{display:block;color:var(--mu)}
.op .mn tbody th{font:600 15px Barlow,sans-serif;text-transform:none;letter-spacing:0;color:var(--ink)}
.op .cc{display:inline-block;font:700 12px Barlow,sans-serif;letter-spacing:.04em;color:#fff;border-radius:4px;padding:2px 7px;background:var(--vfr)}
.op .cc.VMCW{background:var(--mid)}
.op .cc.IMC{background:var(--ifr)}
.op .wr .dec{display:block;margin-top:3px;font:500 12.5px/1.4 Barlow,system-ui,sans-serif;color:var(--mu)}
.op .opxs{width:100%;max-width:360px;margin:6px 0;font:600 14px Barlow,system-ui,sans-serif;padding:7px 9px;border:1px solid var(--ln);border-radius:6px;background:var(--pn);color:var(--ink)}
.op .tdec{font:700 10.5px/1 Barlow,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--mu);margin:8px 0 2px}
.op .m{font-style:normal;font-weight:700;margin-left:4px}
.op .m.ok{color:var(--ok)}
.op .m.no{color:var(--no)}
.op .m.mid{color:var(--mid)}
.op .mn td.lim{color:var(--mu)}
.op .mn tr.res td{padding-top:10px}
.op .ac{display:inline-block;font:700 12.5px Barlow,sans-serif;border-radius:4px;padding:3px 8px;margin:2px 4px 2px 0;border:1px solid}
.op .ac.ok{color:var(--ok);background:var(--okb);border-color:var(--ok)}
.op .ac.warn{color:var(--mid);background:var(--midb);border-color:var(--mid)}
.op .ac.no{color:var(--no);background:var(--nob);border-color:var(--no)}
.op .nt{margin:10px 0 0;font-size:13px;color:var(--mu)}
.op .st{font:600 12px Barlow,sans-serif;border-radius:4px;padding:2px 6px;white-space:nowrap}
.op .st.ok{color:var(--ok);background:var(--okb)}
.op .st.no{color:var(--no);background:var(--nob)}
.op .st.mid{color:var(--mid);background:var(--midb)}
.op .op-wy{position:relative;height:clamp(300px,52vh,520px);background:#2B3138}
.op .op-wy iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.op .lk{display:flex;flex-wrap:wrap;gap:8px}
.op .lk a{font:600 14.5px Barlow,sans-serif;color:var(--ink)!important;text-decoration:none;border:1px solid var(--ln);border-radius:6px;padding:8px 12px;background:var(--pn)}
.op .lk a:hover{border-color:var(--ink)}
.op .op-note{font-size:13px;color:var(--mu);padding:0 2px}
.op .op-note b{color:var(--ink)}
.op .cat[hidden]{display:none}
.op .tiles.strip{display:grid;gap:8px;grid-template-columns:repeat(6,minmax(0,1fr));margin-bottom:10px}
.op .strip .tl{grid-column:span 2;padding:8px 10px;min-height:0;gap:0}
.op .strip .tl.wd,.op .strip .tl.vs{grid-column:span 3}
.op .strip .tl small{font-size:11px}
.op .strip .tl b{font-size:22px}
.op .strip .tl span{font-size:12px;line-height:1.25}
.op .strip .tl.wd svg{width:40px;height:40px;top:8px;right:10px}
@media (min-width:720px){.op .tiles.strip{grid-template-columns:repeat(5,minmax(0,1fr))}
.op .strip .tl,.op .strip .tl.wd,.op .strip .tl.vs{grid-column:auto}
}
.op .wh{display:flex;justify-content:space-between;align-items:center;margin:12px 0 4px}
.op .wh b{font:700 15px "Barlow Condensed",Barlow,sans-serif;letter-spacing:.1em;color:var(--mid)}
.op .wh .hz{font-size:12px;color:var(--mu)}
.op .sw{display:flex;align-items:center;gap:7px;font-size:13px;color:var(--mu);cursor:pointer}
.op .sw input{position:absolute;opacity:0;pointer-events:none}
.op .sw i{width:30px;height:18px;border-radius:9px;background:var(--ln);position:relative;transition:background .15s}
.op .sw i:after{content:"";position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .15s}
.op .sw input:checked+i{background:var(--vfr)}
.op .sw input:checked+i:after{left:14px}
.op .wl{display:grid}
.op .wr{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--ln)}
.op .wr:first-child{border-top:0}
.op .wr .cc{flex:none;margin-top:2px;min-width:40px;text-align:center}
.op .wr .wt{flex:1;min-width:0;font:14px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow-wrap:anywhere}
.op .wr .wt small{font:12px Barlow,sans-serif;color:var(--mu)}
.op .wr .wt b{font-family:Barlow,sans-serif}
.op .wr em{flex:none;font-style:normal;font-size:12.5px;color:var(--mu);margin-top:3px}
.op .wl .auto{font-size:12.5px;color:var(--mu);padding:4px 0}
.op .wr .wt:not(:has(.k)){font-family:Barlow,system-ui,sans-serif;font-size:14.5px}
.op .rad{position:relative;border-radius:12px;padding:12px 12px 10px;background:linear-gradient(180deg,#2a2d31,#17191c);border:1px solid #3a3e44;box-shadow:inset 0 1px 0 #4a4f56,0 2px 8px rgba(0,0,0,.25);color:#D9DEE3;min-width:0}
.op .rad::before,.op .rad::after{content:"";position:absolute;top:7px;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8a9098,#33373c);box-shadow:0 0 0 1px #0c0d0f}
.op .rad::before{left:8px}.op .rad::after{right:8px}
.op .rad .rh{display:flex;align-items:center;justify-content:space-between;margin:0 14px 8px;font:700 10px Barlow,sans-serif;letter-spacing:.16em;color:#9AA3AC}
.op .rad .rh a{color:#9AA3AC!important;text-decoration:none;font-weight:600;letter-spacing:.06em}
.op .rad .lcd{display:grid;grid-template-columns:minmax(0,1fr);gap:0;align-items:stretch;background:linear-gradient(180deg,#0b0c09,#050604);border-radius:6px;padding:0 6px;box-shadow:inset 0 2px 8px #000,0 0 0 1px #000,0 1px 0 #4a4f56}
.op .rad .scr{background:none;padding:7px 10px 8px;min-width:0}.op .rad .scr small{color:#FFB000;opacity:.75}.op .rad .scr b{font-size:40px}.op .rad .scr i{font-size:12px}
.op .rad .scr.st{text-align:right}
.op .rad .scr.st b{font-size:25px;opacity:.95}
.op .rad .scr small{display:block;font:700 10px Barlow,sans-serif;letter-spacing:.14em;color:#8a6a1a}
.op .rad .scr b{display:block;font:700 34px/1.05 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.04em;font-variant-numeric:tabular-nums;color:#FFB000;text-shadow:0 0 8px rgba(255,176,0,.55);white-space:nowrap}
.op .rad .scr.st b{color:#9AD7FF;text-shadow:0 0 8px rgba(120,200,255,.45)}.op .rad .scr.st small{color:#4b7a96}
.op .rad .scr i{display:block;font:600 11px Barlow,sans-serif;font-style:normal;color:#b8bdc2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.op .rad .flip{align-self:center;position:relative;width:34px;height:34px;margin:0 2px;border-radius:50%;border:1px solid #3a3f2e;background:#12140e;color:#FFB000;font:700 17px/1 Barlow,sans-serif;cursor:pointer;box-shadow:inset 0 0 0 1px #000}
.op .rad .flip::before{content:"";position:absolute;left:50%;top:-9px;bottom:-9px;width:1px;background:#1b1e14;z-index:-1}
.op .rad .flip:active{transform:translateY(1px)}
.op .rad .keys{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:10px}
.op .rad .key{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 2px 5px;border-radius:6px;border:1px solid #444950;background:linear-gradient(180deg,#34383d,#222528);color:#E6E9EC;cursor:pointer;box-shadow:0 2px 3px rgba(0,0,0,.45);font-family:Barlow,sans-serif;min-width:0}
.op .rad .key:active{transform:translateY(1px)}
.op .rad .key small{font:700 10px Barlow,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#aeb5bc;white-space:nowrap}
.op .rad .key b{font:700 14px "Barlow Condensed",Barlow,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}
.op .rad .key.on{border-color:#FFB000;box-shadow:0 0 0 1px #FFB000,0 2px 3px rgba(0,0,0,.45)}
.op .rad .key.sb{border-color:#6FC3F5}
.op .rad .key:focus-visible,.op .rad .flip:focus-visible{outline:2px solid #fff;outline-offset:2px}
.op .rad .rf{margin:8px 4px 0;font:500 11px Barlow,sans-serif;color:#8E98A3}
.op .cg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.op .cg button{display:block;padding:0;border:1px solid var(--ln);border-radius:4px;background:var(--pn);cursor:pointer;text-align:left;overflow:hidden;font:inherit;color:inherit}
.op .cg button img{display:block;width:100%;height:150px;object-fit:cover;object-position:top;background:#fff}
.op .cg button span{display:block;padding:5px 8px 6px;font-size:12px;line-height:1.25;overflow-wrap:anywhere;hyphens:auto}@media (max-width:560px){.op .cg button span{font-size:11px;padding:5px 6px 6px}}
.op .cg button b{display:block;font-size:13px}
.op .cg button small{color:var(--mu)}
.op .cx{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.op .cx button{border:1px solid var(--ln);background:var(--pn);color:inherit;border-radius:999px;padding:3px 10px;font:600 12px Barlow,sans-serif;cursor:pointer}
.op .cx button.old,.op .cg button.old small{color:#B7791F}
@media (max-width:560px){.op .cg button img{height:130px}}.op .vacb{display:block;width:100%;padding:0;border:1px solid var(--ln);border-radius:4px;background:#fff;cursor:zoom-in;overflow:hidden}.op .vacb img{display:block;width:100%;height:auto}@media (min-width:700px){.op .vacb{max-width:720px;margin:0 auto}}
.f0cart{position:fixed;inset:0;z-index:100000;background:rgba(6,8,10,.94);display:flex;flex-direction:column;color:#E6E9EC;font:600 14px Barlow,system-ui,sans-serif}
.f0cart header{display:flex;align-items:center;gap:10px;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top,0px))}
.f0cart header b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.f0cart header button,.f0cart header a{background:#23272c;color:#E6E9EC;border:1px solid #444950;border-radius:999px;padding:5px 12px;font:600 13px Barlow,system-ui,sans-serif;text-decoration:none;cursor:pointer}
.f0cart .sc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:0 10px 14px}
.f0cart img{display:block;margin:0 auto;width:100%;max-width:1000px;background:#fff;cursor:zoom-in}
.f0cart.z img{width:230%;max-width:none;margin:0;cursor:zoom-out}
.op .rad-d{display:none}
@media (min-width:980px){.op .rad-d{display:block}.op .rad-m{display:none}}
@media (max-width:360px){.op .rad .scr b{font-size:28px}.op .rad .key b{font-size:13px}}
.op .nt-sum{padding:2px 0 10px;font:600 15px Barlow,sans-serif;color:var(--mu)}.op .nt-sum b{font:700 22px "Barlow Condensed",Barlow,sans-serif;color:var(--ink);margin-right:2px}.op .nt-sum .ok{color:var(--ok)}.op .nt-sum .pr{color:var(--mid)}
.op .nt-f{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.op .ntf{border:1px solid var(--ln);background:transparent;color:var(--ink);border-radius:99px;padding:5px 12px;font:600 13px Barlow,sans-serif;cursor:pointer;min-height:32px}.op .ntf i{font-style:normal;color:var(--mu);margin-left:3px}.op .ntf.on{background:var(--hd);color:#fff;border-color:var(--hd)}.op .ntf.on i{color:#C9D1D9}
.op .nt-l{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr))}
.op .nt{border:1px solid var(--ln);border-left:4px solid var(--ok);border-radius:8px;padding:10px 12px;background:var(--pn)}.op .nt.fut{border-left-color:var(--mid)}
.op .nt header{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.op .nt header b{font:700 15px "JetBrains Mono",ui-monospace,monospace}.op .nt .ch{font:600 12px Barlow,sans-serif;background:var(--bg);border-radius:99px;padding:2px 9px;color:var(--mu)}.op .nt .ch.c2{background:var(--midb);color:var(--mid)}
.op .nt header em{margin-left:auto;font:700 11px Barlow,sans-serif;letter-spacing:.08em;font-style:normal;padding:3px 8px;border-radius:4px}.op .nt header em.ok{background:var(--okb);color:var(--ok)}.op .nt header em.pr{background:var(--midb);color:var(--mid)}
.op .nt .nv{margin:6px 0 4px;font:600 13px "JetBrains Mono",ui-monospace,monospace;color:var(--mu)}.op .nt .nx{margin:0;font:500 14px/1.4 Barlow,sans-serif;white-space:pre-line;overflow-wrap:anywhere}.op .nt .nd{margin:6px 0 0;display:flex;flex-wrap:wrap;gap:4px 14px;font:500 13px Barlow,sans-serif;color:var(--mu)}
.op .nt footer{margin-top:7px;display:flex;gap:10px;font:500 12px Barlow,sans-serif;color:var(--mu)}.op .nt footer code{font:600 12px "JetBrains Mono",ui-monospace,monospace}
.op .nt-s,.op .nt-e{margin:6px 0;color:var(--mu)}.op .nt-e{padding:10px 12px;border:1px solid var(--no);background:var(--nob);border-radius:8px;color:var(--ink)}.op .nt-src{margin-top:12px}
.op [data-t][hidden]{display:none!important}
.op .op-top.skyh{position:relative;overflow:hidden;transition:color .6s}
.op .op-top.skyh>*:not(.sk){position:relative;z-index:1}
.op .sk{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:var(--hd)}
.op .sk .star{position:absolute;border-radius:50%;background:#fff;opacity:var(--st,1)}
.op .sk .orb{position:absolute;width:46px;height:46px;margin:0 0 -23px -23px;border-radius:50%;transition:left 10s linear,bottom 10s linear,opacity 1s}
.op .sk .orb.moon{width:40px;height:40px;margin:0 0 -20px -20px;box-shadow:0 0 18px rgba(244,241,222,.35)}
.op .sk .orb.sun{box-shadow:0 0 26px 6px rgba(255,196,0,.35)}
.op .sk .wx{position:absolute;inset:0}
.op .sk .cd{position:absolute;color:var(--cc,#fff);opacity:.93;animation:opdrift linear infinite alternate;transition:color 1s}
.op .sk .cd svg{display:block;width:100%;height:auto;filter:drop-shadow(0 2px 3px rgba(0,0,0,.14))}
@keyframes opdrift{from{transform:translateX(-16%)}to{transform:translateX(16%)}}
.op .sk .veil{position:absolute;inset:0;background:var(--cc,#fff);opacity:var(--vl,0);transition:opacity 1s}
.op .sk .rain,.op .sk .snow,.op .sk .fog,.op .sk .fl{position:absolute;inset:0}
.op .sk .rain{opacity:var(--ra,0);background:linear-gradient(100deg,transparent 47%,rgba(200,222,250,.75) 50%,transparent 53%) 0 0/13px 24px;animation:oprain .55s linear infinite}
@keyframes oprain{to{background-position:-5px 24px}}
.op .sk .snow{opacity:var(--sn,0);background:radial-gradient(circle,#fff 0 1.6px,transparent 2.2px) 0 0/21px 21px,radial-gradient(circle,rgba(255,255,255,.8) 0 1.2px,transparent 1.8px) 10px 7px/17px 17px;animation:opsnow 4s linear infinite}
@keyframes opsnow{to{background-position:6px 21px,14px 24px}}
.op .sk .fog{opacity:var(--fg,0);background:linear-gradient(0deg,var(--cc,#dde3ea),transparent 92%)}
.op .sk .fl{background:#fff;opacity:0;animation:opfl 7s infinite}
@keyframes opfl{0%,91%,95%,100%{opacity:0}92%{opacity:.7}93%{opacity:.05}94%{opacity:.5}}
@media (prefers-reduced-motion:reduce){.op .sk .cd,.op .sk .rain,.op .sk .snow,.op .sk .fl{animation:none}}
.op .sup .su{padding:8px 0;border-top:1px solid var(--ln)}.op .sup .su:first-child{border-top:0;padding-top:0}
.op .sup .su b{font:700 14px Barlow,sans-serif;color:#9A5B00;margin-right:8px}.op .sup .su span{font:500 12px Barlow,sans-serif;color:var(--mu)}
.op .sup .su p{margin:3px 0 0;font:500 14px/1.35 Barlow,sans-serif}.op .sup .su p.sl{font-size:12px;color:var(--mu)}
.op .op-top.lt{color:#0E2233}
.op .op-top.lt .idsel span,.op .op-top.lt .id span,.op .op-top.lt .tm small{color:#33506A}
.op .op-top.lt .idsel b i{color:#B36B00}
.op .op-top.lt .tm b{color:#8A5200}.op .op-top.lt .tm b i{color:#0E2233}
.op .idsel{display:block;background:none;border:0;padding:0;margin:0;color:inherit;font:inherit;text-align:left;cursor:pointer}
.op .idsel b{display:block;font:700 40px/1 "Barlow Condensed",Barlow,sans-serif;letter-spacing:.04em}
.op .idsel b i{font-style:normal;font-size:20px;margin-left:8px;color:var(--am);vertical-align:middle}
.op .idsel span{color:#C9D3DD;font-size:14px;text-shadow:0 1px 2px rgba(0,0,0,.35)}
.op .idsel:focus-visible{outline:2px solid var(--am);outline-offset:4px;border-radius:4px}
.op .op-dd{background:var(--pn);border-bottom:1px solid var(--ln);padding:6px max(16px,env(safe-area-inset-right,0px)) 10px max(16px,env(safe-area-inset-left,0px));max-width:100%}
.op .op-dd[hidden]{display:none}
.op .op-dd .gp{columns:3 280px;column-gap:20px}
.op .op-dd .ar{break-inside:avoid}
.op .op-dd .gh{font:700 12px Barlow,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--mu);padding:8px 4px 4px}
.op .op-dd .ar{display:grid;grid-template-columns:52px 1fr auto;gap:8px;align-items:baseline;width:100%;padding:8px 8px;border:0;border-top:1px solid var(--ln);background:none;color:var(--ink);text-align:left;cursor:pointer;font:inherit;border-radius:0}
.op .op-dd .ar b{font:700 18px "Barlow Condensed",Barlow,sans-serif;letter-spacing:.04em}
.op .op-dd .ar span{font-size:14.5px}
.op .op-dd .ar em{font-style:normal;font-size:12.5px;color:var(--mu);white-space:nowrap}
.op .op-dd .ar:hover{background:var(--bg)}
.op .op-dd .ar.sel{background:var(--okb);box-shadow:inset 3px 0 0 var(--vfr)}
.op .op-dd .dn{column-span:all;margin-top:8px}
.op .op-tabs{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;background:var(--pn);border-bottom:1px solid var(--ln);padding:0 max(10px,env(safe-area-inset-right,0px)) 0 max(10px,env(safe-area-inset-left,0px))}
.op .op-tabs::-webkit-scrollbar{display:none}
.op .op-tabs button,.op .op-tabs a{flex:none;font:600 15px Barlow,sans-serif;color:var(--mu)!important;padding:12px 14px;border:0;border-bottom:3px solid transparent;background:none;text-decoration:none;cursor:pointer;white-space:nowrap}
.op .op-tabs button.on{color:var(--ink)!important;border-bottom-color:var(--am)}
.op .op-tabs a{margin-left:auto}.op .op-tabs a+a{margin-left:0}
.op .tbl.pst td small,.op .tbl.pst th small{display:block;font-weight:500;font-size:12px;color:var(--mu)}
.op .tbl.pst tr.best{background:var(--okb)}
.op .tbl.pst th{vertical-align:middle}
.op .tbl.pst td{vertical-align:middle;font-weight:600}
.op table.mn{table-layout:fixed}
.op .mn th:nth-child(1),.op .mn tbody th{width:22%;padding-right:10px}
.op .mn th:nth-child(2){width:20%}
.op .mn td.lim{font-size:13px;white-space:nowrap;overflow-wrap:normal}
.op .mn tr.res td{white-space:normal}
.op .mn tbody th{font-size:14px;line-height:1.15}
.op .mn td.lim{overflow-wrap:anywhere}
.op .mn tr.res td{display:table-cell}
.op .mn tr.res td .ac{margin:2px 3px 2px 0;padding:2px 6px;font-size:12px}
.op .lim.g{color:var(--ok);font-weight:600}
.op .lim.r{color:var(--no);font-weight:600}
.op .lim.a{color:var(--mid);font-weight:600}
.op .mn td.lim.r{color:var(--no);font-weight:700}
.op .mn td.lim.a{color:var(--mid);font-weight:600}
.op .mn td.lim.g{color:var(--mu)}
.op .mn td.now b{font-weight:700;transition:color .2s}
.op .mn td.now.r b{color:var(--no)}
.op .mn td.now.r{background:var(--nob)}
.op .mn .legr{color:var(--no)}
.op .lim.n{color:var(--mu)}
.op .mn b.r{color:var(--no)}
.op .pn>h2 small a{color:var(--k1);text-decoration:none}
.op .op-note a{color:var(--mu);text-decoration:underline}
.op .op-note{line-height:1.6}
.op .pn .bd{padding:10px 14px}
.op .tbl.rw td,.op .tbl.rw th{padding:5px 6px}
@media (max-width:560px){.op .tbl.pst th:nth-child(2),.op .tbl.pst td:nth-child(2){display:none}.op .tbl.pst th,.op .tbl.pst td{padding:5px 4px}.op .tbl.pst .sign.sm{font-size:22px;padding:4px 8px}
.op .strip .tl.wd{padding-right:48px}.op .strip .tl.wd b{font-size:19px;white-space:nowrap}.op .strip .tl.wd svg{width:34px;height:34px;right:8px}
.op .mn,.op .mn td,.op .mn tbody th{font-size:13px!important}
.op .mn tbody th{font-size:13.5px!important}
.op .op-top{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.op .op-top .id{grid-column:1}
.op .op-top .tm{grid-column:2;grid-row:1;margin:0;justify-self:end}
.op .op-top .ad,.op .op-top .cat{min-width:0}
.op .op-top .ad b,.op .op-top .cat b{white-space:nowrap;font-size:20px}
.op .pn>h2{font-size:15px}
.op .op-lbl span{font-size:13px}
.op .tf,.op .mn,.op .tbl{font-size:13px!important}
.op .tf td,.op .mn td,.op .mn tbody th,.op .tbl td{padding:6px 4px!important}
.op .tf th,.op .mn th{padding:4px!important}
.op .op-top .id b{font-size:32px}
.op .op-top .tm{margin-left:0}
.op .sign{font-size:44px}
}
/* acabado EFB / despacho de operaciones: técnico, de precisión; la estructura no cambia */
.op{--bg:#DDE2E7;--pn:#F8F9FA;--ink:#0F2137;--mu:#4C5B6B;--ln:#B7C1CB;--hd:#0B1626;--am:#F2A900;--navy:#0F2137;--ok:#147A3C;--okb:#E4F1E8;--mono:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:linear-gradient(180deg,#E9EDF1,var(--bg) 260px);color:var(--ink)}
.op .op-in{counter-reset:pn;gap:12px;padding-top:12px}
.op .pn{position:relative;border-radius:2px;border:1px solid var(--ln);background:var(--pn);box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 1px 2px rgba(15,33,55,.08),0 14px 28px -20px rgba(15,33,55,.5)}
.op .pn::after{content:"";position:absolute;left:-1px;top:-1px;width:11px;height:11px;border-left:2px solid var(--navy);border-top:2px solid var(--navy);pointer-events:none;z-index:2}
.op .pn>h2{counter-increment:pn;padding:7px 12px 6px;background:#ECEFF2;border-bottom:1px solid var(--ln);border-radius:0;color:var(--navy);font:600 12px/1.3 var(--mono);letter-spacing:.14em;text-transform:uppercase;align-items:center;gap:10px;box-shadow:0 1px 0 #fff inset}
.op .pn>h2::before{content:"SEC " counter(pn,decimal-leading-zero);flex:none;margin-right:10px;padding:2px 6px 1px;font:600 10px/1.3 var(--mono);letter-spacing:.1em;color:#F5F7F9;background:var(--navy);border-radius:1px;position:static;width:auto;height:auto;margin-top:0;box-shadow:none}
.op .pn>h2 small{margin-left:auto;font:500 11px/1.3 var(--mono);letter-spacing:.04em;color:var(--mu);text-transform:none}
.op .pn>h2 small a,.op a{color:#0B4F9E}
.op .pn .bd{padding:12px}
.op .tiles{gap:1px;margin-bottom:14px}
.op .tl{border:0;border-radius:0;padding:9px 12px 10px;min-height:86px;background:#FDFDFD;box-shadow:0 0 0 1px var(--ln)}
.op .tl small{display:block;font:500 10.5px/1.2 var(--mono);letter-spacing:.14em;color:var(--mu);padding-bottom:5px;margin-bottom:3px;border-bottom:1px solid #DCE1E6}
.op .tl small::before{content:none!important}
.op .tl b{font:600 23px/1.15 var(--mono);letter-spacing:-.01em;color:var(--navy);font-variant-numeric:tabular-nums}
.op .tl.wd b{font-size:25px}
.op .tl span{font:500 12px/1.3 var(--mono);color:var(--mu)}
.op .op-top{background:var(--hd);box-shadow:0 1px 0 #000,0 10px 22px -14px rgba(8,16,28,.7);position:relative;z-index:1;border-bottom:2px solid var(--am)}
.op .op-top.skyh .sk.real::after{background:linear-gradient(90deg,rgba(8,18,34,.82),rgba(8,18,34,.5) 55%,rgba(8,18,34,.72))}
.op .idsel b,.op .op-top .id b{font:600 38px/1 var(--mono);letter-spacing:.02em;text-shadow:0 2px 6px rgba(0,0,0,.5)}
.op .idsel span,.op .op-top .id span{font:500 12px/1.4 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:#C9D5E1}
.op .cat,.op .ad{position:relative;border-radius:2px;padding:6px 12px 6px 16px;min-width:128px;background:rgba(7,14,24,.88)!important;border:1px solid #33465C!important;color:#E8EEF4;box-shadow:0 1px 0 rgba(255,255,255,.08) inset}
.op .cat::before,.op .ad::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:#35D07F;box-shadow:0 0 8px rgba(53,208,127,.7)}
.op .cat b,.op .ad b{font:600 19px/1.15 var(--mono);letter-spacing:.06em;color:#6BE3A2}
.op .cat small,.op .ad small{font:500 10.5px/1.3 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#A9B8C7;opacity:1}
.op .cat.VMCW::before{background:#FFB020;box-shadow:0 0 8px rgba(255,176,32,.7)}.op .cat.VMCW b{color:#FFC94D}
.op .cat.IMC::before,.op .ad.closed::before{background:#FF5A4D;box-shadow:0 0 8px rgba(255,90,77,.7)}.op .cat.IMC b,.op .ad.closed b{color:#FF8B80}
.op .ad.unk::before{background:#F2A900;box-shadow:0 0 8px rgba(242,169,0,.6)}.op .ad.unk b{color:#FFD166}
.op .op-top .tm small{font:500 10px/1.3 var(--mono);letter-spacing:.16em;color:#C9D5E1;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.op .op-top .tm b{font:600 32px/1 var(--mono);letter-spacing:0;text-shadow:0 0 10px rgba(242,169,0,.35),0 2px 6px rgba(0,0,0,.6)}
.op .op-top .tm b i{font-size:15px}
.op .op-sub{background:#ECEFF2;border-bottom:1px solid var(--ln);font:500 12px/1.5 var(--mono);letter-spacing:.02em;color:var(--mu);gap:3px 0;align-items:center}
.op .op-sub::before{content:"FLT BRIEFING / OPS DATA";font:600 10px/1.3 var(--mono);letter-spacing:.14em;color:#F5F7F9;background:var(--navy);padding:3px 8px 2px;border-radius:1px;margin-right:14px}
.op .op-sub>span{padding-right:14px;margin-right:14px;border-right:1px solid var(--ln)}.op .op-sub>span:last-child{border-right:0}
.op .op-tabs{background:#F4F6F8;border-bottom:1px solid var(--ln);gap:0;box-shadow:0 6px 14px -12px rgba(15,33,55,.5)}
.op .op-tabs button,.op .op-tabs a{font:600 12px/1 var(--mono);letter-spacing:.14em;text-transform:uppercase;padding:13px 16px 11px;border-bottom:0;border-top:3px solid transparent;border-right:1px solid #DCE1E6;color:var(--mu)!important}
.op .op-tabs button.on{color:var(--navy)!important;background:var(--pn);border-top-color:var(--navy);box-shadow:0 1px 0 var(--pn)}
.op .op-tabs a{border-right:0;border-left:1px solid #DCE1E6;font-size:11.5px;letter-spacing:.1em}
.op .hs{display:flex;align-items:center;gap:10px;margin:14px 0 6px;font:600 11px/1.3 var(--mono);letter-spacing:.16em;color:var(--navy)}
.op .hs::after{content:"";flex:1;height:1px;background:var(--ln)}
.op .cc{font:600 11px/1.5 var(--mono);letter-spacing:.06em;border-radius:1px;padding:1px 6px;background:none!important;border:1px solid var(--vfr);color:var(--ok);box-shadow:3px 0 0 var(--vfr) inset;padding-left:9px}
.op .cc.VMCW{border-color:var(--mid);color:#8A5A00;box-shadow:3px 0 0 var(--mid) inset}.op .cc.IMC{border-color:var(--ifr);color:#B02A20;box-shadow:3px 0 0 var(--ifr) inset}
.op .wr{padding:7px 0;border-top:1px solid #DCE1E6}
.op .wr .wt{font:500 13.5px/1.55 var(--mono)}
.op .wr em,.op .wr .wt small{font:500 11px var(--mono);color:var(--mu)}
.op .raw{font:500 13.5px/1.6 var(--mono);background:#F0F2F4;border:1px solid var(--ln);border-left:3px solid var(--navy);border-radius:0}
.op .raw .k,.op .wr .k{border-bottom-width:1px}
.op .sw{font:500 11px var(--mono);letter-spacing:.08em;text-transform:uppercase}
.op .sw i{border-radius:2px;width:28px;height:14px;background:#B7C1CB}.op .sw i:after{border-radius:1px;width:10px;height:10px}.op .sw input:checked+i{background:var(--ok)}.op .sw input:checked+i:after{left:16px}
.op .tbl th,.op .tf th,.op .mn thead th,.op .tbl.rw thead th{background:#ECEFF2;color:var(--mu);font:600 10.5px/1.3 var(--mono);letter-spacing:.12em;text-transform:uppercase;border-bottom:1px solid var(--ln);padding:6px 8px}
.op .tbl td,.op .mn td,.op .tf td{font-variant-numeric:tabular-nums;border-color:#DCE1E6}
.op .tbl.pst td,.op .tbl.rw td,.op .fq dd{font:600 13.5px/1.35 var(--mono)}
.op .tbl.pst td small,.op .tbl.pst th small{font:500 11px var(--mono)}
.op .tbl.pst tr.best{background:var(--okb);box-shadow:3px 0 0 var(--ok) inset}
.op .mn tbody th,.op .tbl.rw th{font:600 12.5px/1.3 Barlow,sans-serif;color:var(--ink)}
.op .ac{font:600 11.5px var(--mono);border-radius:1px;padding:2px 7px}
.op .sign{border-radius:2px;box-shadow:0 1px 0 rgba(255,255,255,.2) inset,0 3px 8px -2px rgba(0,0,0,.45);background:linear-gradient(180deg,#1A1A1A,#000);font-family:"Barlow Condensed",Arial,sans-serif}
.op .sign.sm{border-radius:2px}
.op .rt{font-size:14px}.op .rt b{font:600 12px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--navy)}
.op .rad{border-radius:3px}.op .rad .lcd,.op .rad .key{border-radius:2px}.op .rad .scr b{font-family:var(--mono);font-size:30px;letter-spacing:0}.op .rad .key b{font:600 12.5px var(--mono)}.op .rad .rh,.op .rad .scr small,.op .rad .key small{font-family:var(--mono)}
.op .mseg{border-radius:2px}.op .mseg button{font:600 11px var(--mono);letter-spacing:.06em;text-transform:uppercase}
.op .op-lbl span{border-radius:2px;font-family:var(--mono)}.op .op-ac span{font-family:var(--mono);border-radius:1px}
.op .src,.op .op-note,.op .mapnote{font:500 11px/1.5 var(--mono);color:var(--mu)}
.op .op-dd .ar b{font:600 15px var(--mono)}.op .op-dd .gh{font:600 10.5px var(--mono)}
.op .op-err{border-radius:2px;font-family:var(--mono);font-size:13px}
.op #opMap,.op .op-wy{box-shadow:0 3px 10px -4px rgba(0,0,0,.5) inset}
.op .wh{display:flex;align-items:center;gap:10px;margin-top:4px;padding-bottom:4px;border-bottom:1px solid var(--ln)}
.op .wh b{font:600 11px/1.3 var(--mono);letter-spacing:.16em;color:#F5F7F9!important;background:var(--navy);padding:2px 7px 1px;border-radius:1px}
.op .wh .sw,.op .wh .hz{margin-left:auto;font:500 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--mu)}
.op .wl{margin-bottom:12px}
.op .pn>h2{justify-content:flex-start}
.op .tl.wd{padding-right:70px}.op .tl.wd b{font-size:21px;white-space:nowrap}
@media (max-width:560px){.op .tl{padding:8px 9px;min-height:74px}.op .strip .tl b{font-size:16px!important}.op .strip .tl.wd{padding-right:46px}.op .tl b,.op .tl.wd b{font-size:17px}.op .strip .tl.wd b{font-size:16px}.op .tl small{font-size:9.5px;letter-spacing:.1em}.op .pn>h2{font-size:11px;letter-spacing:.1em;padding:7px 10px 6px}.op .op-tabs button,.op .op-tabs a{font-size:11px;padding:12px 11px 10px;letter-spacing:.1em}
.op .idsel b,.op .op-top .id b{font-size:30px}.op .op-top .tm b{font-size:26px}.op .cat b,.op .ad b{font-size:15px!important}.op .cat,.op .ad{min-width:0;padding-left:13px}.op .op-sub{font-size:11px}.op .op-sub::before{flex:1 1 100%;margin:0 0 3px;text-align:center}.op .rad .scr b{font-size:34px}.op .rad .key{padding-left:0;padding-right:0}.op .rad .key b{font-size:13px}.op .wr .wt,.op .raw{font-size:12.5px}}
/* ===== v3 · sala de operaciones (oscuro técnico, rejilla uniforme). Solo estilo: estructura, pestañas y datos iguales ===== */
.op{--bg:#09121E;--pn:#0F1B2B;--pn2:#0B1625;--ink:#E4ECF4;--mu:#8EA2B7;--ln:#22364D;--ln2:#1A2B3F;--hd:#07101B;--am:#F2B23A;--navy:#0A1424;--vfr:#3DD68C;--ifr:#FF6B5E;--ok:#3DD68C;--no:#FF7A6E;--mid:#F5B83D;--okb:rgba(61,214,140,.13);--nob:rgba(255,107,94,.14);--midb:rgba(245,184,61,.14);--k1:#6CB4FF;--k2:#F5B83D;--k3:#B9A6F5;--k4:#FF8E85;--k5:#5CD1BE;--lnk:#7FC4FF;background:radial-gradient(1200px 380px at 50% -120px,rgba(42,92,150,.28),transparent 70%),linear-gradient(180deg,#0B1726,var(--bg) 420px);color:var(--ink);color-scheme:dark}
.op a,.op .pn>h2 small a,.op .op-note a{color:var(--lnk)}
.op .op-sub{background:#0C1828;border-bottom:1px solid var(--ln);color:#A9BACB}
.op .op-sub::before{background:var(--am);color:#0A1424}
.op .op-sub>span{border-right-color:var(--ln)}
.op .op-sub .old{color:#FF9A90}
.op .op-tabs{background:#0B1625;border-bottom:1px solid var(--ln);box-shadow:0 8px 18px -14px rgba(0,0,0,.8)}
.op .op-tabs button,.op .op-tabs a{color:#8EA2B7!important;border-right-color:var(--ln2);border-left-color:var(--ln2)}
.op .op-tabs button:hover,.op .op-tabs a:hover{color:#DCE6F0!important;background:rgba(255,255,255,.03)}
.op .op-tabs button.on{color:#fff!important;background:var(--pn);border-top-color:var(--am);box-shadow:0 1px 0 var(--pn)}
.op .pn{background:linear-gradient(180deg,#112033,var(--pn) 60px);border:1px solid var(--ln);box-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 14px 30px -18px rgba(0,0,0,.85)}
.op .pn::after{border-color:var(--am)}
.op .pn>h2{background:#12233A;border-bottom:1px solid var(--ln);color:#DCE6F0;box-shadow:none}
.op .pn>h2::before{background:var(--am);color:#0A1424}
.op .pn>h2 small{color:var(--mu)}
.op .bd,.op .rt,.op .rt span{color:var(--ink)}
.op .rt b{color:#DCE6F0}
.op .hs{color:#DCE6F0}.op .hs::after{background:var(--ln)}
/* fichas: rejilla uniforme, misma altura */
.op .tiles,.op .tiles.strip{gap:8px!important;align-items:stretch}
.op .tl{background:linear-gradient(180deg,#132439,#0E1B2C);box-shadow:none;border:1px solid var(--ln);border-radius:4px;min-height:92px;display:flex;flex-direction:column;justify-content:flex-start}
.op .tl small{color:#7F95AB;border-bottom-color:var(--ln2)}
.op .tl b{color:#F3F7FB}
.op .tl span{color:#9FB2C6}
.op .tl svg circle{fill:#0B1625}
/* cabeceras METAR / TAF */
.op .wh{border-bottom-color:var(--ln);margin-top:14px}
.op .wh b{background:var(--am);color:#0A1424!important}
.op .wh .hz{color:var(--mu)}
.op .catlg{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:2px 0 4px;padding:8px 10px;border:1px dashed var(--ln);border-radius:4px;font:500 11.5px/1.35 var(--mono);color:#A9BACB}
.op .catlg>span:not(.cc){margin-right:10px}
.op .catlg small{margin-left:auto;color:var(--mu);font:500 10.5px var(--mono);letter-spacing:.06em}
/* categorías: indicador claro y lleno */
.op .cc{display:inline-flex;align-items:center;justify-content:center;min-width:58px;font:700 11.5px/1 var(--mono);letter-spacing:.08em;padding:5px 8px 4px;border-radius:3px;border:1px solid var(--vfr);color:#6BE3A6;background:rgba(61,214,140,.12)!important;box-shadow:inset 3px 0 0 var(--vfr)}
.op .cc.VMCW{border-color:var(--mid);color:#FFCF6E;background:rgba(245,184,61,.13)!important;box-shadow:inset 3px 0 0 var(--mid)}
.op .cc.IMC{border-color:var(--ifr);color:#FF9C93;background:rgba(255,107,94,.14)!important;box-shadow:inset 3px 0 0 var(--ifr)}
/* filas METAR/TAF: cada una es una tarjeta; el crudo arriba en monoespaciado y el decodificado debajo */
.op .wl{display:grid;gap:8px;margin-bottom:12px}
.op .wr{display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:12px;row-gap:6px;align-items:start;padding:10px 12px;border:1px solid var(--ln);border-top:1px solid var(--ln)!important;border-radius:4px;background:var(--pn2)}
.op .wr .cc{grid-column:1;grid-row:1;margin-top:1px}
.op .wr .wt{grid-column:2;grid-row:1;color:#EAF0F6;font:500 14px/1.55 var(--mono)}
.op .wr em{grid-column:3;grid-row:1;align-self:start;margin-top:3px;color:var(--mu);font:500 11px var(--mono);letter-spacing:.04em;white-space:nowrap}
.op .wr .wt .dec{margin-top:7px;padding-top:7px;border-top:1px dashed var(--ln);font:500 13px/1.5 Barlow,system-ui,sans-serif;color:#A9BACB}
.op .wr .wt b{color:#F3F7FB}
.op .wr .wt small{color:var(--mu)}
.op .wr .wt:not(:has(.k)){font:500 14px/1.5 Barlow,system-ui,sans-serif;color:#DCE6F0}
.op .k{border-bottom:1px dotted}
.op .tdec{margin:6px 0 0;font:600 10.5px/1.3 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--mu)}
.op .tps{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.op .wr.tp{grid-template-columns:minmax(0,1fr);height:100%;box-sizing:border-box}
.op .wr.tp .cc{justify-self:start}
.op .wr.tp .wt{grid-column:1;grid-row:2}
.op .wl .auto{color:var(--mu)}
.op .raw{background:var(--pn2);border-color:var(--ln);border-left-color:var(--am);color:#EAF0F6}
.op .opxs{background:#0B1625;color:var(--ink);border-color:var(--ln)}
/* tablas */
.op .tbl th,.op .tf th,.op .mn thead th,.op .tbl.rw thead th{background:#12233A;color:#9FB2C6;border-bottom-color:var(--ln)}
.op .tbl td,.op .mn td,.op .tf td,.op .tbl th,.op .mn th,.op .tf th{border-color:var(--ln2)!important}
.op .mn tbody th,.op .tbl.rw th{color:#DCE6F0}
.op .tbl,.op .mn,.op .tf{color:var(--ink)}
.op .tbl.pst tr.best{background:rgba(61,214,140,.10)}
/* avisos, desplegable, cartas */
.op .wk{background:var(--pn2);color:var(--ink)}.op .wk-x{color:var(--mu);border-color:var(--ln)}
.op .op-dd{background:#0C1828;border-bottom-color:var(--ln)}
.op .cg button,.op .cx button{background:var(--pn2);color:var(--ink);border-color:var(--ln)}
.op .lk a{color:var(--ink)!important;border-color:var(--ln)}
.op .src,.op .op-note,.op .mapnote{color:var(--mu)}
.op .op-err{background:rgba(255,107,94,.12);color:var(--ink)}.op .op-err a,.op .op-err button{color:var(--ink);border-color:var(--ln)}
.op .nt{background:var(--pn2)}
@media (max-width:760px){
 .op .tiles.strip{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .op .strip .tl,.op .strip .tl.vs{grid-column:auto!important}
 .op .tiles.strip .tl.wd{grid-column:1/-1!important}
 .op .tl{min-height:78px}
 .op .wr{grid-template-columns:auto minmax(0,1fr);padding:9px 10px}
 .op .wr .cc{grid-column:1;grid-row:1}
 .op .wr em{grid-column:2;grid-row:1;justify-self:end}
 .op .wr .wt{grid-column:1/-1;grid-row:2;font-size:13px}
 .op .wr.tp .wt{grid-row:2}
 .op .tps{grid-template-columns:minmax(0,1fr)}
 .op .op-sub{display:grid;grid-template-columns:minmax(0,1fr);gap:2px}
 .op .op-sub::before{display:none}
 .op .op-sub>span{border:0;padding:0;margin:0}
}

@media (max-width:1023px){
 .op .catlg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 10px}
 .op .catlg>span:not(.cc){margin:0}
 .op .catlg small{grid-column:1/-1;margin:0}
 .op .op-top{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;gap:10px}
 .op .op-top .id{grid-column:1;grid-row:1}.op .op-top .tm{grid-column:2;grid-row:1;justify-self:end}
 .op .op-top .ad{grid-column:1;grid-row:2;align-self:stretch;margin:0}.op .op-top .cat{grid-column:2;grid-row:2;align-self:stretch;margin:0}
 .op .op-top .cat small,.op .op-top .ad small{text-transform:none;letter-spacing:.02em}
}
@media (min-width:761px) and (max-width:1023px){
 .op .tiles.strip{grid-template-columns:repeat(3,minmax(0,1fr))!important}
 .op .strip .tl,.op .strip .tl.vs{grid-column:auto!important}
 .op .tiles.strip .tl.wd{grid-column:span 2!important}
}

/* selector Decoded | Raw y vista Raw */
.op .wxv{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 10px}
.op .wxk{font:600 11px/1.2 var(--mono,ui-monospace,monospace);letter-spacing:.16em;text-transform:uppercase;color:var(--mu)}
.op .seg{display:inline-flex;border:1px solid var(--ln);border-radius:999px;padding:3px;background:rgba(0,0,0,.25);gap:2px}
.op .seg button{min-height:34px;min-width:84px;padding:6px 16px;border:0;border-radius:999px;background:transparent;color:var(--mu);font:700 13px/1 Barlow,system-ui,sans-serif;letter-spacing:.06em;cursor:pointer}
.op .seg button[aria-pressed="true"]{background:var(--am);color:#111}
.op .seg button:focus-visible{outline:2px solid var(--am);outline-offset:2px}
.op .rawv{display:grid;gap:10px}
.op .rwt{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font:500 11.5px/1.3 var(--mono,ui-monospace,monospace);letter-spacing:.06em;color:var(--mu)}
.op .rwc{min-height:32px;padding:5px 12px;border:1px solid var(--ln);border-radius:6px;background:transparent;color:var(--ink);font:600 12px Barlow,system-ui,sans-serif;cursor:pointer}
.op .rwb{border:1px solid var(--ln);border-left:3px solid var(--am);border-radius:4px;background:var(--pn2,#0B1625);padding:10px 12px;min-width:0}
.op .rwh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.op .rwh b{font:700 16px/1 var(--mono,ui-monospace,monospace);letter-spacing:.06em;color:#F3F7FB}
.op .rwh span,.op .rwh small{font:500 12px/1.2 Barlow,system-ui,sans-serif;color:var(--mu)}
.op .rwl{margin:0;padding:5px 0;border-top:1px dashed rgba(127,149,171,.28);white-space:pre-wrap;overflow-wrap:anywhere;font:500 14px/1.55 var(--mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);color:#EAF0F6}
.op .rwh+.rwl{border-top:0}
.op .rwl.old{color:#8EA2B6;font-size:13px}
.op .rwl.taf{color:#FFE08A}
.op .rwn{margin:0;font:500 12.5px/1.4 Barlow,system-ui,sans-serif;color:var(--mu)}
.op .xap{margin:8px 0;padding-top:6px;border-top:1px solid var(--ln)}
.op .xah{display:flex;align-items:center;gap:8px;margin-bottom:4px}
.op .xah b{font:700 14px var(--mono,ui-monospace,monospace);letter-spacing:.05em;color:#F3F7FB}
.op .xah span{flex:1;min-width:0;font:500 12.5px Barlow,system-ui,sans-serif;color:var(--mu)}
.op .xrm{flex:none;width:32px;height:32px;border:1px solid var(--ln);border-radius:6px;background:transparent;color:var(--mu);cursor:pointer;font:600 14px system-ui}
@media (max-width:640px){.op .rwl{font-size:12.5px}.op .seg button{min-width:72px;padding:6px 12px}}
/* ajuste fino: insignia en Raw, leyenda y notas al pie discretas */
.op .rwh i.cc{font-style:normal;min-width:0;padding:4px 7px 3px;font-size:.68rem;align-self:center}
.op .catlg.foot{margin:6px 0 0;padding:10px 2px 0;border:0;border-top:1px solid var(--ln);border-radius:0;font:500 .74rem/1.5 var(--mono,ui-monospace,monospace);color:var(--mu);opacity:.92}
.op .catlg.foot .cc{min-width:0;padding:3px 6px 2px;font-size:.64rem}
.op .catlg.foot small{font-size:.7rem;color:var(--mu)}
.op .op-note{font-size:.75rem;color:var(--mu);opacity:.9}
.op .rwn,.op #opMet .auto{font-size:.74rem;color:var(--mu)}
`;
const FQ0=[["TWR","118.705","Torre","ok"],["GND (GMC)","121.805","Rodaje","ok"],["ATIS","118.230","Información","ok"],["Emergencia","121.500","H24","ok"],["TWR (reserva)","122.505","Back-up","ok"]];
S.rad={a:0};
const aipLink=()=>"https://aip.enaire.es/AIP/#"+(AD.other?(AD.icao==="LELO"?"LERJ":AD.icao):"LECU/LEVS");
const fqList=()=>AD.other?(AD.chart&&AD.chart.fq&&AD.chart.fq.length?AD.chart.fq.concat([["Emergencia","121.500","H24"]]):null):FQ0;
function radHTML(cls){
  const mt=S.opt&&S.opt.multi?' data-t="res map"':"", FQ=fqList();
  if(!FQ) return `<section class="pn rad-na ${cls}"${mt}><h2>Frecuencias <small><a target="_blank" rel="noopener" href="${aipLink()}">Ver en la AIP ↗</a></small></h2></section>`;
  const a=FQ[Math.min(S.rad.a,FQ.length-1)];
  return `<section class="rad ${cls}"${mt} aria-label="Frecuencias de ${esc(AD.short||AD.name)}"><div class="rh"><span>Frecuencias AIP · ${AD.icao}</span><a target="_blank" rel="noopener" href="${aipLink()}">AIP ↗</a></div>
   <div class="lcd" role="group" aria-label="Frecuencia seleccionada"><div class="scr"><small>${a[0].replace(/ \(.*/,"")}</small><b>${a[1]}</b><i>${a[2]}</i></div></div>
   <div class="keys" style="grid-template-columns:repeat(${FQ.length},minmax(0,1fr))">${FQ.map((f,i)=>`<button type="button" class="key${i===S.rad.a?" on":""}" data-fq="${i}" aria-label="${f[0]} ${f[1]}"><small>${f[0].replace("TWR (reserva)","TWR 2").replace(/ \(.*/,"").replace("Emergencia","EMER")}</small><b>${f[1]}</b></button>`).join("")}</div>
   ${S.opt&&S.opt.multi?"":'<p class="rf">Toca una frecuencia para verla en la pantalla. Frecuencias de la AIP (AD 2-LECU).</p>'}</section>`;
}
/* Cartas AIP por aeródromo (ENAIRE): páginas incluidas como imagen (ops-cart-<OACI>-<id>.webp). c1 = tarjetas de Pistas (ADC, PDC), c2 = botones de Pistas, v = VAC (la primera, abierta en Mapa; el resto, botones). [id, nombre, título, WEF] */
const DOCS={
 LECU:{c1:[["adc1","ADC 1.1","Plano de aeródromo","25-DEC-25"],["pdc1","PDC 1.1","Estacionam. y atraque","06-AUG-26"]],c2:[["adc2","ADC 1.2","Luces de pista","17-JUN-21"],["pdc2","PDC 1.2","Puestos (1/3)","05-SEP-24"],["pdc3","PDC 1.3","Puestos (2/3)","06-AUG-26"],["pdc4","PDC 1.4","Observaciones","06-AUG-26"]],v:[["vac1","VAC 1.1","Aproximación visual","30-NOV-23"],["vac3","VAC 1.3","Notas VAC","24-MAR-22"],["vac4","VAC 1.4","Notas VAC","12-AUG-21"]]},
 LEAB:{c1:[["adc1","ADC 1.1","Plano de aeródromo","27-NOV-25"],["pdc1","PDC 1","Estacionam. y atraque","14-MAY-26"]],c2:[["adc2","ADC 1.2","Luces de pista","28-NOV-24"],["pdc2","PDC 1 · Puestos","Características","14-MAY-26"]],v:[["vac1","VAC 1.1","Aproximación visual","07-AUG-25"],["vac2","VAC 1.2","Notas VAC","07-AUG-25"],["vac3","VAC 1.2 · Puntos","Notificación","07-AUG-25"],["vac4","VAC 2.1","Reactores militares (uso militar)","07-AUG-25"],["vac5","VAC 2.2","Notas VAC 2","07-AUG-25"]]},
 LEAM:{c1:[["adc1","ADC 1.1","Plano de aeródromo","26-NOV-26"],["pdc1","PDC 1.1","Estacionam. y atraque","03-SEP-26"]],c2:[["pdc2","PDC 1.2","Puestos (1/2)","03-SEP-26"],["pdc3","PDC 1.3","Puestos (2/2)","03-SEP-26"]],v:[["vac1","VAC 1.1","Aproximación visual","03-SEP-26"]]},
 LEAS:{c1:[["adc1","ADC 1.1","Plano de aeródromo","01-OCT-26"],["pdc1","PDC 1.1","Estacionam. y atraque","01-OCT-26"]],c2:[["pdc2","PDC 1.2","Puestos","01-OCT-26"]],v:[["vac1","VAC 1.1","Aproximación visual","19-FEB-26"],["vac2","VAC 1.3","Notas VAC","25-DEC-25"]]},
 LEBA:{c1:[["adc1","ADC 1.1","Plano de aeródromo","16-APR-26"],["pdc1","PDC 1.1","Estacionam. y atraque","01-OCT-26"]],c2:[["pdc2","PDC 1.2","Puestos (1/2)","01-OCT-26"],["pdc3","PDC 1.3","Puestos (2/2)","01-OCT-26"]],v:[["vac1","VAC 1.1","Aproximación visual","16-APR-26"],["vac2","VAC 1.2","Notas VAC","16-APR-26"]]},
 LEBG:{c1:[["adc1","ADC 1.1","Plano de aeródromo","27-NOV-25"],["pdc1","PDC 1.1","Estacionam. y atraque","19-FEB-26"]],c2:[["pdc2","PDC 1.2","Puestos","19-FEB-26"]],v:[["vac1","VAC 1.1","Aproximación visual","27-NOV-25"],["vac2","VAC 1.2","Notas y puntos","09-JUL-26"]]},
 LEBZ:{c1:[["adc1","ADC 1.1","Plano de aeródromo","11-JUN-26"],["pdc1","PDC 1.1","Estacionam. y atraque","27-NOV-25"]],c2:[["adc2","ADC 1.2","Luces de pista","19-MAY-22"],["pdc2","PDC 1.2","Puestos","27-NOV-25"]],v:[["vac1","VAC 1.1","Aproximación visual","16-MAY-24"]]},
 LECH:{c1:[["adc1","ADC 1.1","Plano de aeródromo","06-AUG-26"],["pdc1","PDC 1.1","Estacionam. y atraque","11-JUN-26"]],c2:[["pdc2","PDC 1.2","Puestos (1/2)","11-JUN-26"],["pdc3","PDC 1.3","Puestos (2/2)","11-JUN-26"]],v:[["vac1","VAC 1.1","Aproximación visual","22-JAN-26"],["vac2","VAC 1.2","Notas VAC","22-JAN-26"]]},
 LEGR:{c1:[["adc1","ADC 1.1","Plano de aeródromo","01-OCT-26"],["pdc1","PDC 1.1","Estacionam. y atraque","01-OCT-26"]],c2:[["pdc2","PDC 1.2","Puestos (1/2)","01-OCT-26"],["pdc3","PDC 1.3","Puestos (2/2)","01-OCT-26"]],v:[["vac1","VAC 1.1","Aproximación visual","29-OCT-26"],["vac2","VAC 1.2","Notas VAC","29-OCT-26"]]},
 LELC:{c1:[["adc1","ADC 1.1","Plano de aeródromo","22-JAN-26"],["pdc1","PDC 1.1","Estacionam. y atraque","22-JAN-26"]],c2:[["pdc2","PDC 1.2","Puestos","22-JAN-26"]],v:[["vac1","VAC 1.1","Aproximación visual","22-JAN-26"],["vac2","VAC 1.2","Notas VAC","22-JAN-26"]]},
 LELL:{c1:[["adc1","ADC 1.1","Plano de aeródromo","22-JAN-26"],["pdc1","PDC 1.1","Estacionam. y atraque","26-NOV-26"]],c2:[["pdc2","PDC 1.2","Puestos (1/2)","26-NOV-26"],["pdc3","PDC 1.3","Puestos (2/2)","26-NOV-26"]],v:[["vac1","VAC 1.1","Aproximación visual","22-JAN-26"],["vac2","VAC 1.2","Notas VAC","31-OCT-24"]]},
 LELN:{c1:[["adc1","ADC 1.1","Plano de aeródromo","09-JUL-26"],["pdc1","PDC 1.1","Estacionam. y atraque","09-JUL-26"]],c2:[["pdc2","PDC 1.2","Puestos","09-JUL-26"]],v:[["vac1","VAC 1.1","Aproximación visual","17-APR-25"],["vac2","VAC 1.2","Notas VAC","21-APR-22"]]},
 LELO:{c1:[["adc1","ADC 1.1","Plano de aeródromo","11-JUN-26"],["pdc1","PDC 1.1","Estacionam. y atraque","12-JUN-25"]],c2:[["pdc2","PDC 1.2","Puestos","12-JUN-25"]],v:[["vac1","VAC 1.1","Aproximación visual","01-OCT-26"],["vac3","VAC 1.3","Notas VAC","09-JUL-26"],["vac4","VAC 1.4","Puntos de notificación","09-JUL-26"]]},
 LEPP:{c1:[["adc1","ADC 1.1","Plano de aeródromo","22-JAN-26"],["pdc1","PDC 1.1","Estacionam. y atraque","22-JAN-26"]],c2:[["pdc2","PDC 1.2","Puestos","29-OCT-26"]],v:[["vac1","VAC 1.1","Aproximación visual","22-JAN-26"]]},
 LESA:{np:1,c1:[["adc1","ADC 1.1","Plano de aeródromo","04-SEP-25"]],c2:[],v:[["vac1","VAC 1.1","Aproximación visual","04-SEP-25"],["vac2","VAC 1.2","Notas VAC","18-APR-24"]]},
 LEJR:{c1:[["adc1","ADC 1.1","Plano de aeródromo","19-MAR-26"],["pdc1","PDC 1.1","Estacionam. y atraque","19-MAR-26"]],c2:[["pdc2","PDC 1.2","Puestos (1/2)","06-AUG-26"],["pdc3","PDC 1.3","Puestos (2/2)","11-JUN-26"]],v:[["vac1","VAC 1.1","Aproximación visual","18-APR-24"],["vac2","VAC 1.2","Notas VAC","20-FEB-25"]]},
 LESO:{c1:[["adc1","ADC 1.1","Plano de aeródromo","19-MAR-26"],["pdc1","PDC 1.1","Estacionam. y atraque","10-JUL-25"]],c2:[["pdc2","PDC 1.2","Puestos","16-APR-26"]],v:[["vac1","VAC 1.1","Aproximación visual","30-OCT-25"]]},
 LETL:{c1:[["adc1","ADC 1.1","Plano de aeródromo","09-JUL-26"],["pdc1","PDC 1.1","Estacionam. y atraque","09-JUL-26"]],c2:[["pdc2","PDC 1.2","Puestos","30-OCT-25"],["pdc3","PDC 1.3","Observaciones","30-OCT-25"]],v:[["vac1","VAC 1.1","Aproximación visual","09-JUL-26"],["vac2","VAC 1.2","Notas y puntos","15-JUL-21"]]},
 LEVD:{c1:[["adc1","ADC 1.1","Plano de aeródromo","02-OCT-25"],["pdc1","PDC 1.1","Estacionam. y atraque","31-OCT-24"]],c2:[["pdc2","PDC 1.2","Puestos","31-OCT-24"]],v:[["vac1","VAC 1.1","Aproximación visual","26-NOV-26"],["vac2","VAC 1.2","Notas VAC","26-NOV-26"]]},
 LEXJ:{c1:[["adc1","ADC 1.1","Plano de aeródromo","22-JAN-26"],["pdc1","PDC 1.1","Estacionam. y atraque","10-JUL-25"]],c2:[["pdc2","PDC 1.2","Puestos","28-NOV-24"]],v:[["vac1","VAC 1.1","Aproximación visual","14-MAY-26"],["vac2","VAC 1.2","Notas y puntos","06-AUG-26"]]},
 LEZL:{c1:[["adc1","ADC 1.1","Plano de aeródromo","14-MAY-26"],["pdc1","PDC 1.1","Estacionam. y atraque","14-MAY-26"]],c2:[["pdc2","PDC 1.2","Puestos (1/2)","14-MAY-26"],["pdc3","PDC 1.3","Puestos (2/2)","01-OCT-26"],["pdc4","PDC 1.4","Guía de atraque (VDGS)","14-MAY-26"],["pdc5","PDC 1.5","Interfaz pasarela (1/2)","10-JUL-25"],["pdc6","PDC 1.6","Interfaz pasarela (2/2)","10-JUL-25"]],v:[["vac1","VAC 1.1","Aproximación visual","03-SEP-26"],["vac2","VAC 1.2","Notas y puntos","25-JAN-24"]]}
};
const cartOld=w=>{ const m=/^(\d\d)-([A-Z]{3})-(\d\d)$/.exec(w), MM={JAN:0,FEB:1,MAR:2,APR:3,MAY:4,JUN:5,JUL:6,AUG:7,SEP:8,OCT:9,NOV:10,DEC:11}; return m&&Date.now()-Date.UTC(2000+ +m[3],MM[m[2]],+m[1])>365*864e5; };
const CARTV={"LEAM-adc1":"2612","LELL-pdc1":"2612","LELL-pdc2":"2612","LELL-pdc3":"2612","LEVD-vac1":"2612","LEVD-vac2":"2612"};   // carta regenerada en el AIRAC indicado: evita la copia en caché
const cartImg=(ic,id)=>"ops-cart-"+ic+"-"+id+".webp"+(CARTV[ic+"-"+id]?"?v="+CARTV[ic+"-"+id]:"");
const CNE={"Aproximación visual":"Visual approach","Características":"Characteristics","Estacionam. y atraque":"Parking and docking","Guía de atraque (VDGS)":"Docking guidance (VDGS)","Interfaz pasarela":"Air-bridge interface","Luces de pista":"Runway lighting","Notas VAC":"VAC notes","Notas VAC 2":"VAC notes 2","Notas y puntos":"Notes and points","Notificación":"Reporting","Observaciones":"Remarks","Plano de aeródromo":"Aerodrome chart","Puestos":"Stands","Puntos de notificación":"Reporting points","Reactores militares (uso militar)":"Military jets (military use)"};
const cn=t=>{ if(!EN()) return t; const m=/^(.*?)( \(\d\/\d\))?$/.exec(t); return (CNE[m[1]]||m[1])+(m[2]||""); };
function cartasHTML(mu){
  const d=DOCS[AD.icao]; if(!d) return "";
  const big=d.c1.map(c=>`<button type="button" data-cart="${c[0]}" class="${cartOld(c[3])?"old":""}"><img loading="lazy" alt="${c[1]} ${c[2]}" src="${cartImg(AD.icao,c[0])}"><span><b>${c[1]}</b>${cn(c[2])}<br><small>WEF ${c[3]}</small></span></button>`).join("");
  const sm=d.c2.map(c=>`<button type="button" data-cart="${c[0]}" class="${cartOld(c[3])?"old":""}" title="WEF ${c[3]}">${c[1]} · ${cn(c[2])}</button>`).join("");
  return `<section class="pn cart"${mu?' data-t="pist"':""}><h2>Cartas AIP · ${AD.icao} <small>© ENAIRE</small></h2><div class="bd"><div class="cg">${big}</div>${sm?`<div class="cx">${sm}</div>`:""}<p class="src" style="margin:8px 0 0">AD 2-${AD.icao==="LECU"?"LECU/LEVS":AD.icao}. Copia de las páginas descargadas de la AIP: comprueba siempre la vigente en <a target="_blank" rel="noopener" href="${aipLink()}">AIP ENAIRE ↗</a>. En ámbar, más de un año de antigüedad.</p></div></section>`;
}
function vacHTML(mu){
  const d=DOCS[AD.icao]; if(!d||!d.v.length) return "";
  const v=d.v[0], ex=d.v.slice(1).map(c=>`<button type="button" data-cart="${c[0]}" class="${cartOld(c[3])?"old":""}" title="WEF ${c[3]}">${c[1]} · ${cn(c[2])}</button>`).join("");
  return `<section class="pn vac"${mu?' data-t="map"':""}><h2>Carta VAC · ${AD.icao} <small class="${cartOld(v[3])?"old":""}">WEF ${v[3]} · toca para ampliar</small></h2><div class="bd"><button type="button" class="vacb" data-cart="${v[0]}" aria-label="Ampliar ${v[1]}"><img loading="lazy" alt="${v[1]} Carta de aproximación visual de ${esc(AD.short||AD.name)}" src="${cartImg(AD.icao,v[0])}"></button>${ex?`<div class="cx">${ex}</div>`:""}<p class="src" style="margin:8px 0 0">AD 2-${AD.icao} VAC · © ENAIRE. Copia de la AIP: comprueba siempre la vigente en <a target="_blank" rel="noopener" href="${aipLink()}">AIP ENAIRE ↗</a>.</p></div></section>`;
}
function cartOpen(id){
  const d=DOCS[AD.icao]; if(!d) return; const ic=AD.icao;
  const c=d.c1.concat(d.c2,d.v).find(x=>x[0]===id); if(!c) return;
  const o=document.createElement("div"); o.className="f0cart"; o.setAttribute("role","dialog"); o.setAttribute("aria-label",c[1]+" "+c[2]);
  o.innerHTML=`<header><b>${ic} · ${c[1]} · ${cn(c[2])} <small style="font-weight:500;opacity:.7">WEF ${c[3]}</small></b><a target="_blank" rel="noopener" href="${aipLink()}">AIP ↗</a><button type="button" data-x aria-label="Cerrar">Cerrar ✕</button></header><div class="sc"><img alt="${c[1]} ${c[2]}" src="${cartImg(ic,id)}"></div>`;
  const close=()=>{ o.remove(); document.removeEventListener("keydown",kd); }, kd=e=>{ if(e.key==="Escape") close(); };
  o.addEventListener("click",e=>{ if(e.target.closest("[data-x]")) close(); else if(e.target.tagName==="IMG") o.classList.toggle("z"); });
  document.addEventListener("keydown",kd); document.body.appendChild(o);
}
function radDraw(){ if(!S.root) return; S.root.querySelectorAll(".rad").forEach(r=>{ const c=r.classList.contains("rad-d")?"rad-d":"rad-m"; r.outerHTML=radHTML(c); }); }
const supDay=d=>{ const m=/^(\d\d)\/(\d\d)\/(\d\d)$/.exec(d||""); return m?Date.UTC(2000+ +m[3],+m[2]-1,+m[1]):null; };
const supAct=(x,now)=>{ const f=supDay(x[5]), t=supDay(x[6]); return !(f!=null&&now<f)&&!(t!=null&&now>=t+864e5); };
const supVer=(x,now)=>{ const v=supDay(x[4]); return v!=null&&now-v<=35*864e5; };
const supEnd=d=>{ const m=/^(\d\d)\/(\d\d)\/(\d\d)$/.exec(d||""); return m?new Date(Date.UTC(2000+ +m[3],+m[2]-1,+m[1],23,59)):null; };
const LECU_X={wef:"25-DEC-25",sup:[["SUP 153/26","03/09/26","03/09/27","Grúa balizada en 402204N 0034533W, elevación 713 m AMSL y altura 33 m.","26/12/26"],["SUP 214/26","26/11/26","26/11/27","Dos grúas torre en 402219N 0034429W, elevación 689 m AMSL y altura 40 m.","26/12/26","26/11/26",""]]};
const supLs=()=>{ const c=AD.chart||(AD.icao==="LECU"?LECU_X:null); return (c&&c.sup)||[]; };
const supHTML=()=>{ const now=Date.now(), l=supLs().filter(x=>supAct(x,now)); if(!l||!l.length) return ""; return `<section class="pn sup" data-t="res pist map"><h2>Avisos de la AIP <small><a target="_blank" rel="noopener" href="${aipLink()}">Ver en la AIP ↗</a></small></h2><div class="bd">${l.map(x=>{ const e=supEnd(x[2]), late=e&&e.getTime()<now&&!supVer(x,now); return `<div class="su"><b>${esc(x[0])}</b><span>${esc(x[1])} → ${esc(x[2])} (est.)</span><p>${esc(x[3])}</p>${late?`<p class="sl">Fin estimado superado: sigue vigente hasta que lo cancele un NOTAM, SUP o enmienda AIP.</p>`:""}</div>`; }).join("")}</div></section>`; };
const chartNote=()=>{ const c=AD.chart; return c?`<p class="src mapnote" id="opMapNote">Carta AIP ADC 1.1 · WEF ${c.wef} · © ENAIRE. ${c.nt?c.nt+" ":""}Colocada con los umbrales de la AIP: orientativa. Consulta la vigente en <a target="_blank" rel="noopener" href="${aipLink()}">Cartas AIP ↗</a></p>`:""; };
const wyUrl=()=>"https://embed.windy.com/embed2.html?lat="+AD.lat.toFixed(3)+"&lon="+AD.lon.toFixed(3)+"&detailLat="+AD.lat.toFixed(3)+"&detailLon="+AD.lon.toFixed(3)+"&zoom=8&level=surface&overlay=wind&product=ecmwf&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=true&metricWind=kt&metricTemp=%C2%B0C&radarRange=-1";
const rwyNote=()=>AD.other?"La pista real la fija la torre o el AFIS. Aquí se deduce del tráfico ADS-B y, si no hay, del viento. Horario: AIP AD 2.3 (UTC); fuera de horario, PPR o NOTAM.":"La pista real la fija la torre o el ATIS (118.230). Aquí se deduce del tráfico ADS-B y, si no hay, del viento. AD civil: 08:00 Z-ocaso (invierno), 07:00 Z-ocaso (verano). Cerrado el primer domingo de mes (salvo enero y agosto).";
const STARS=(()=>{ let x=7,o=""; const r=()=>(x=(x*9301+49297)%233280)/233280; for(let i=0;i<34;i++) o+=`<i class="star" style="left:${(r()*100).toFixed(1)}%;top:${(r()*80).toFixed(1)}%;width:${(1+r()*1.6).toFixed(1)}px;height:${(1+r()*1.6).toFixed(1)}px"></i>`; return o; })();
/* ---------- NOTAM (pestaña): /api/notam → réplica de ENAIRE en FAA NOTAM Search ---------- */
const NT_G=[["all","Todos"],["pist","Pista y rodaje"],["luz","Luces"],["ayu","Ayudas"],["proc","Procedimientos"],["esp","Espacio aéreo"],["obs","Obstáculos"],["otr","Otros"]];
const ntGrp=q=>{ const c=(q||"")[1]||""; return c==="M"?"pist":c==="L"?"luz":"IJNGC".includes(c)&&c?"ayu":c==="P"?"proc":"RAWS".includes(c)&&c?"esp":c==="O"?"obs":"otr"; };
const NT_C={LC:"cerrado",AS:"no operativo",AU:"no disponible",CE:"instalado",HW:"obras",AK:"operativo de nuevo",AL:"operativo con limitaciones",LT:"limitado",CA:"activado",CD:"desactivado",LA:"operativo con limitaciones",CH:"cambiado",CC:"completado"};
const ntD=i=>{ const d=new Date(i), p=n=>String(n).padStart(2,"0"); return p(d.getUTCDate())+"/"+p(d.getUTCMonth()+1)+"/"+String(d.getUTCFullYear()).slice(2)+" "+p(d.getUTCHours())+":"+p(d.getUTCMinutes())+" Z"; };
function ntList(r){ const now=Date.now(); return (r.n||[]).map(x=>{ const f=x.from?Date.parse(x.from):0, t=x.to?Date.parse(x.to):Infinity; return Object.assign({},x,{F:f,T:t,act:f<=now&&t>=now,fut:f>now,grp:ntGrp(x.q)}); }).filter(x=>x.T>=now).sort((a,b)=>(b.act-a.act)||(a.act?b.F-a.F:a.F-b.F)); }
function ntHTML(){
  const R=S.nt; if(!R) return `<p class="nt-s">Cargando NOTAM…</p>`;
  if(R.err) return `<div class="nt-e"><b>No se han podido cargar los NOTAM ahora.</b> Consulta la fuente oficial.</div><p class="nt-s"><a target="_blank" rel="noopener" href="https://insignia.enaire.es/">ENAIRE Insignia ↗</a></p>`;
  const L=ntList(R.r), na=L.filter(x=>x.act).length, nf=L.length-na, F=S.ntF||"all", cnt=g=>g==="all"?L.length:L.filter(x=>x.grp===g).length;
  const chips=NT_G.filter(g=>g[0]==="all"||cnt(g[0])).map(g=>`<button type="button" class="ntf${g[0]===F?" on":""}" data-g="${g[0]}">${g[1]} <i>${cnt(g[0])}</i></button>`).join("");
  const V=L.filter(x=>F==="all"||x.grp===F);
  const card=x=>{ const cond=NT_C[(x.q||"").slice(3,5)]||"", gl=(NT_G.find(g=>g[0]===x.grp)||[0,"Otros"])[1];
    const alt=(x.f||x.g)?`<span>Límites: ${esc(x.f||"—")} – ${esc(x.g||"—")}</span>`:"";
    return `<article class="nt ${x.act?"act":"fut"}"><header><b>${esc(x.id)}</b><span class="ch">${esc(gl)}</span>${cond?`<span class="ch c2">${esc(cond)}</span>`:""}<em class="${x.act?"ok":"pr"}">${x.act?"ACTIVO":"PRÓXIMO"}</em></header>
     <p class="nv">${x.from?ntD(x.from):"—"} → ${x.perm?"permanente":(x.to?ntD(x.to)+(x.est?" (est.)":""):"—")}</p>
     <p class="nx">${esc(x.e||"(sin texto)")}</p>${(x.d||alt)?`<p class="nd">${x.d?`<span>Horario: ${esc(x.d)}</span>`:""}${alt}</p>`:""}<footer><code>${esc(x.q||"")}</code>${x.t==="R"?"<span>reemplaza a otro</span>":""}</footer></article>`; };
  return `<div class="nt-sum"><b>${L.length}</b> NOTAM · <span class="ok">${na} activos</span>${nf?` · <span class="pr">${nf} próximos</span>`:""}</div>
   <div class="nt-f">${chips}</div>${V.length?`<div class="nt-l">${V.map(card).join("")}</div>`:`<p class="nt-s">No hay NOTAM vigentes${F==="all"?" para este aeródromo":" en esta categoría"}.</p>`}
   <p class="src nt-src">Fuente: FAA NOTAM Search (copia de los NOTAM de ENAIRE) · actualizado ${ntD(R.r.at||Date.now())} · Horas en UTC. Orientativo: la fuente oficial es <a target="_blank" rel="noopener" href="https://insignia.enaire.es/">ENAIRE Insignia ↗</a>.</p>`;
}
function ntDraw(){ const e=$("#opNt",S.root); if(e) e.innerHTML=ntHTML(); wkDraw(); }
function loadNt(force){
  const f0=S.opt&&S.opt.fetchNt, g=S.gen, ic=AD.icao; if(!f0) return;
  if(!force&&S.nt&&S.nt.ic===ic&&!S.nt.err&&Date.now()-S.nt.t<5*60000) { ntDraw(); return; }
  S.nt=null; ntDraw();
  f0(ic).then(r=>{ if(!r||!r.ok) throw 0; return r; }).then(r=>{ if(g===S.gen&&AD.icao===ic) S.nt={ic,t:Date.now(),r}; }).catch(()=>{ if(g===S.gen&&AD.icao===ic) S.nt={ic,t:0,err:1}; }).then(()=>{ if(S.root&&g===S.gen) ntDraw(); });
}
/* ---------- Aviso semanal AIRAC / NOTAM del aeródromo elegido ----------
   Estructura: ciclos AIRAC cada 28 días (fecha de referencia: AIRAC 2601 = 22-ENE-26; la de 06-AGO-26 cuadra con la AIP citada arriba).
   Por aeródromo: avisos AIP (SUP) de AD.chart.sup con su fin estimado + NOTAM en vivo si el servidor los da.
   El aviso se reinicia cada semana ISO: «Entendido» lo oculta solo hasta el lunes (localStorage, opcional). */
const AIRAC0=Date.UTC(2026,0,22), D28=28*864e5, D1=864e5;
function airac(now){
  const n=Math.floor((now-AIRAC0)/D28), cur=AIRAC0+n*D28, nxt=cur+D28, id=t=>{ const y=new Date(t).getUTCFullYear(), j=Date.UTC(y,0,1), f=AIRAC0+Math.ceil((j-AIRAC0)/D28)*D28; return String(y).slice(2)+pad(Math.floor((t-f)/D28)+1); };
  return {cur,nxt,idC:id(cur),idN:id(nxt),dN:Math.ceil((nxt-now)/D1)};
}
const dmy=t=>{ const d=new Date(t); return pad(d.getUTCDate())+"/"+pad(d.getUTCMonth()+1)+"/"+String(d.getUTCFullYear()).slice(2); };
function isoWeek(now){ const d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())); const dn=d.getUTCDay()||7; d.setUTCDate(d.getUTCDate()+4-dn); const y=d.getUTCFullYear(); return y+"-W"+pad(Math.ceil(((d-Date.UTC(y,0,1))/D1+1)/7)); }
const wkKey=()=>"f0:wk:"+AD.icao+":"+isoWeek(new Date());
const wkSeen=()=>{ try{ return localStorage.getItem(wkKey())==="1"; }catch(e){ return false; } };
function wkData(){
  const now=Date.now(), a=airac(now), out={a,sup:[],late:[],nt:null};
  supLs().forEach(x=>{ const e=supEnd(x[2]); if(!e||!supAct(x,now)) return; const t=e.getTime(); if(t<now){ if(!supVer(x,now)) out.late.push(x[0]); }  else if(t-now<=7*D1) out.sup.push(x[0]+" ("+x[2]+")"); });
  if(S.nt&&S.nt.ic===AD.icao&&!S.nt.err&&S.nt.r){ const L=ntList(S.nt.r); out.nt={act:L.filter(x=>x.act).length, nuevo:L.filter(x=>x.act&&x.F>=now-7*D1).length, prox:L.filter(x=>x.fut&&x.F<=now+7*D1).length, cad:L.filter(x=>x.act&&isFinite(x.T)&&!x.perm&&x.T<=now+7*D1).length}; }
  return out;
}
function wkHTML(){
  const w=wkData(), a=w.a, hot=a.dN<=7, soon=a.dN<=14, ic=AD.icao, wef=AD.chart&&AD.chart.wef;
  const l1=hot?`<b>AIRAC ${a.idN} entra en vigor el ${dmy(a.nxt)}</b> (${a.dN<=1?"mañana":"en "+a.dN+" días"}): repasa cartas, frecuencias y SUP de ${ic}.`
    :`AIRAC <b>${a.idC}</b> vigente · próximo <b>${a.idN}</b> el ${dmy(a.nxt)} (en ${a.dN} días)${soon?": ya puedes ver la enmienda en la AIP.":"."}`;
  const bits=[];
  if(w.sup.length) bits.push(`<span class="wk-w">Caducan esta semana: ${esc(w.sup.join(", "))}</span>`);
  if(w.late.length) bits.push(`<span class="wk-w">Fin estimado superado (sigue vigente hasta que lo cancele un NOTAM): ${esc(w.late.join(", "))}</span>`);
  if(w.nt) bits.push(`<span>NOTAM ${ic}: <b>${w.nt.act}</b> activos${w.nt.nuevo?` · ${w.nt.nuevo} nuevos (7 d)`:""}${w.nt.prox?` · ${w.nt.prox} próximos (7 d)`:""}${w.nt.cad?` · ${w.nt.cad} caducan (7 d)`:""}</span>`);
  else if(!bits.length) bits.push(`<span>Sin avisos AIP que caduquen esta semana. Los NOTAM cambian a diario: mira los vigentes antes de volar.</span>`);
  return `<div class="wk${hot?" hot":soon?" soon":""}" id="opWk" role="note" aria-label="Aviso semanal AIRAC y NOTAM de ${esc(ic)}"><div class="wk-t"><span class="wk-k">Aviso semanal · ${esc(ic)}</span><button type="button" class="wk-x" data-wk="ok" aria-label="Entendido, ocultar hasta la semana que viene">Entendido</button></div><p>${l1}</p><p class="wk-b">${bits.join("")}</p>
   <p class="wk-l"><a target="_blank" rel="noopener" href="${aipLink()}">AIP ${esc(ic)} ↗</a><a target="_blank" rel="noopener" href="https://insignia.enaire.es/">NOTAM · Insignia ↗</a><a target="_blank" rel="noopener" href="https://aip.enaire.es/AIP/">Enmiendas AIRAC ↗</a>${wef?`<small>Carta ADC WEF ${esc(wef)}</small>`:""}</p></div>`;
}
const wkSec=()=>`<section class="pn wkp" data-t="res" id="opWkS">${wkSeen()?"":wkHTML()}</section>`;
function wkDraw(){ const e=S.root&&$("#opWkS",S.root); if(e) e.innerHTML=wkSeen()?"":wkHTML(); }
/* ---------- Panel privado (Stats): estado AIRAC / SUP / WEF de todos los aeródromos cargados ---------- */
/* ---- Comprobación en la AIP de ENAIRE (el 4.º campo "i" de un SUP = solo IFR: aproximaciones RNP/LPV o ILS; se muestra pero no pide acción) (lista de enmiendas y lista de suplementos), hecha a mano en cada ciclo ----
   amdt[ciclo].it[OACI] = [[tipo, qué cambia, fichero de la enmienda en contenido_AMDT o ""]]. Clave interna: LERJ = LELO.
   sup[OACI] = [[número, WEF si aún es futuro, resumen]] tal como figuran en la lista oficial. */
const AIPU="https://aip.enaire.es/AIP/";
const AIPCHK={fecha:"26/12/26",   // 2612 contrastado con la lista oficial de enmiendas (AIRAC 11/26 y AIP 413/26); la 412/26 (WEF 29-OCT-26) ya está en vigor

 amdt:{"2612":{wef:"26-NOV-26",src:"AIRAC AMDT 11/26 y AIP AMDT 413/26",it:{
   LEAM:[["ADC","ADC 1: reimpresión (mismo contenido)","LE_Amdt_A_2026_11_AD_2_LEAM_ADC_1_es.pdf"],["IFR","SID, STAR, IAC y AOC (no afectan al VFR)","LE_Amdt_2026_413_AD_2_LEAM_AOC_1_es.pdf"]],
   LEBA:[["IFR","IAC 1 a 3 (no afectan al VFR)","LE_Amdt_2026_413_AD_2_LEBA_IAC_1_es.pdf"]],
   LEGR:[["AD2","Datos del aeródromo (AD 2): cambios administrativos","LE_Amdt_A_2026_11_AD_2_LEGR_es.pdf","23/11/26"]],
   LELL:[["PDC","PDC 1: nuevo edificio y zonas de parada de helicópteros","LE_Amdt_A_2026_11_AD_2_LELL_PDC_1_es.pdf"],["AD2","Datos del aeródromo (AD 2): coordenadas DEP RWY 31 y rampas","LE_Amdt_A_2026_11_AD_2_LELL_es.pdf","23/11/26"]],
   LEPP:[["AD2","Datos del aeródromo (AD 2): reedición sin cambios de contenido","LE_Amdt_A_2026_11_AD_2_LEPP_es.pdf","23/11/26"],["IFR","SID, STAR e IAC (no afectan al VFR)",""]],
   LEXJ:[["AD2","Datos del aeródromo (AD 2): PPR en SAGA, deshielo y handling","LE_Amdt_A_2026_11_AD_2_LEXJ_es.pdf","23/11/26"]],
   LEVD:[["VAC","VAC 1: límites verticales de la CTA Vitoria","LE_Amdt_2026_413_AD_2_LEVD_VAC_1_es.pdf"]]}},
  "2613":{wef:"24-DEC-26",src:"AIRAC AMDT 12/26",it:{
   LECU:[["AD2","Datos del aeródromo (AD 2): horario de información MET (I 0600-1900, V 0500-2000 UTC)","LE_Amdt_A_2026_12_AD_2_LECU_LEVS_es.pdf","23/11/26"]],
   LELO:[["AD2","Datos del aeródromo (AD 2): solo texto nuevo en 20.7 (plataformas de viraje y back-track) y 20.8 (un solo movimiento en plataforma); pistas, horarios, distancias, frecuencias y ayudas, iguales","LE_Amdt_A_2026_12_AD_2_LERJ_es.pdf","30/11/26"]]}},
  "2701":{wef:"21-JAN-27",src:"AIRAC AMDT 13/26",chk:"27/12/26",it:{   // lista oficial y documentos leídos el 27/12/26
   LEAB:[["PDC","PDC 1.1 y 1.2: reimpresión, sin cambios declarados","LE_Amdt_A_2026_13_AD_2_LEAB_PDC_1_en.pdf"],["AD2","Datos del aeródromo (AD 2): sin cambios detectados en horario, pistas, distancias, frecuencias ni espacio aéreo","LE_Amdt_A_2026_13_AD_2_LEAB_en.pdf","27/12/26"]],
   LEGR:[["AD2","Datos del aeródromo (AD 2): sin cambios detectados en horario, pistas, distancias, frecuencias ni espacio aéreo","LE_Amdt_A_2026_13_AD_2_LEGR_en.pdf","27/12/26"]],
   LELC:[["VAC","VAC 1.1 y 1.2: nota de cambios ilegible; comparar al cargarla","LE_Amdt_A_2026_13_AD_2_LELC_VAC_1_en.pdf"],["AD2","Datos del aeródromo (AD 2): sin cambios detectados en horario, pistas, distancias, frecuencias ni espacio aéreo","LE_Amdt_A_2026_13_AD_2_LELC_en.pdf","27/12/26"]],
   LELN:[["ADC","ADC 1.1: variación magnética y retirada de la RWY 06/24","LE_Amdt_A_2026_13_AD_2_LELN_ADC_1_en.pdf"],["PDC","PDC 1.1 y 1.2: variación magnética","LE_Amdt_A_2026_13_AD_2_LELN_PDC_1_en.pdf"],["VAC","VAC 1.1 y 1.2: variación magnética, rumbos y retirada de la RWY 06/24","LE_Amdt_A_2026_13_AD_2_LELN_VAC_1_en.pdf"],["AD2","Datos del aeródromo (AD 2): retirada de la RWY 06/24 (militar, de tierra) y variación magnética 0° (2025)","LE_Amdt_A_2026_13_AD_2_LELN_en.pdf","27/12/26"],["IFR","SID, STAR, IAC y AOC (no afectan al VFR)",""]],
   LEVD:[["AD2","Datos del aeródromo (AD 2): horario civil igual todos los días (V 0630-1915, I 0730-2015 UTC); la web lo aplica sola ese día","LE_Amdt_A_2026_13_AD_2_LEVD_en.pdf","27/12/26"]],
   LEXJ:[["ADC","ADC 1.1: reimpresión, sin cambios declarados","LE_Amdt_A_2026_13_AD_2_LEXJ_ADC_1_en.pdf"],["PDC","PDC 1.1 y 1.2: reimpresión, sin cambios declarados","LE_Amdt_A_2026_13_AD_2_LEXJ_PDC_1_en.pdf"],["VAC","VAC 1.1 a 1.3: obstáculos","LE_Amdt_A_2026_13_AD_2_LEXJ_VAC_1_en.pdf"],["AD2","Datos del aeródromo (AD 2): sin cambios detectados en horario, pistas, distancias, frecuencias ni espacio aéreo","LE_Amdt_A_2026_13_AD_2_LEXJ_en.pdf","27/12/26"],["IFR","SID, STAR, IAC y AOC (no afectan al VFR)",""]]}}},
 sup:{LEAB:[["176/25","","Riesgo de FOD en APN E-1"]],LEAM:[["235/26","21-JAN-27","Baja temporal del VOR/DME AMR"],["204/26","","Baja temporal del VOR/DME AMR"],["161/26","","RNP APCH con mínimos LPV no utilizables","i"]],
  LEAS:[["209/26","","Luces de obstáculo WDI inutilizables"],["207/26","","Luces de identificación de umbral RWY 11 inutilizables"],["162/26","","RNP APCH con mínimos LPV no utilizables","i"],["095/26","","Área para vuelos de aeronaves no tripuladas"]],
  LEBA:[["163/26","","RNP APCH con mínimos LPV no utilizables","i"],["126/26","","Luces de identificación de umbral RWY 03 y 21 inutilizables"]],
  LEBG:[["164/26","","RNP APCH con mínimos LPV no utilizables","i"],["154/26","","Iluminación controlada por el piloto fuera de servicio"]],
  LECH:[["215/26","","Baja de maniobras RNP APCH con mínimos LPV","i"]],
  LECU:[["214/26","","Grúas torre en las proximidades"],["153/26","","Grúa en las proximidades"]],
  LEJR:[["170/26","","RNP APCH con mínimos LPV no utilizables","i"]],
  LELC:[["085/26","","Categoría reducida del SSEI militar"]],
  LELL:[["226/26","","Grúas en las proximidades"],["213/25","","Luces de identificación de umbral RWY 13 y 31 inutilizables"],["151/26","","Grúas en las proximidades"],["110/26","","Reconfiguración de la plataforma R3"],["097/26","","Grúas en las proximidades"]],
  LELO:[["194/26","","Erratas en letreros de TORA en la RWY 29"],["175/26","","RNP APCH con mínimos LPV no utilizables","i"],["146/26","","Baja temporal de la senda GP del ILS","i"],["096/26","","Precaución al rodar por la TWY A"],["027/26","","PRKG 1H y 4H cerrados"]],
  LEPP:[["237/26","21-JAN-27","Obras en la plataforma, fase I"],["184/26","","Obras de ampliación de franja"],["174/26","","RNP APCH con mínimos LPV no utilizables","i"]],
  LESA:[["217/26","","RWY 07/25 cerrada"],["089/26","","Precaución con el ILS GP RWY 21","i"]],
  LESO:[["177/26","","RNP APCH con mínimos LPV no utilizables","i"],["082/25","","Grúas en las proximidades"]],
  LETL:[["054/26","","Grúas en el aeropuerto"]],
  LEXJ:[["245/26","21-JAN-27","RNP APCH con mínimos LPV no utilizables","i"],["181/26","","RNP APCH con mínimos LPV no utilizables","i"],["040/26","","Grúas en las proximidades"]]}};
const AIPF=ic=>ic==="LECU"?"LECU_LEVS":ic==="LELO"?"LERJ":ic, VACES={LEAB:1,LEAM:1,LEBA:1,LECH:1,LEGR:1};
const aipDoc=(ic,k)=>AIPU+"contenido_AIP/AD/AD2/"+AIPF(ic)+"/LE_AD_2_"+AIPF(ic)+"_"+k+"_1_"+(k==="VAC"&&VACES[ic]?"es":"en")+".pdf";
const supKey=id=>{ const m=/(\d+)\s*\/\s*(\d\d)/.exec(String(id)); return m?(+m[1])+"/"+m[2]:String(id); };
const dW=s=>{ const m=/^(\d\d)-([A-Z]{3})-(\d\d)$/.exec(s||""), MM={JAN:0,FEB:1,MAR:2,APR:3,MAY:4,JUN:5,JUL:6,AUG:7,SEP:8,OCT:9,NOV:10,DEC:11}; return m?Date.UTC(2000+ +m[3],MM[m[2]],+m[1]):null; };
function maint(){
  const now=Date.now(), a=airac(now), rows=[];
  /* Mismos aeródromos que el desplegable del Briefing: LECU (datos propios) + todos los de AEROS. Si falta carta ADC o SUP cargados, la fila lo dice (no se da por «al día»). */
  const ALL=[{icao:"LECU",name:"Madrid / Cuatro Vientos"}].concat(AEROS.filter(o=>CHARTS[o.icao]).map(o=>({icao:o.icao,name:o.name}))).sort((x,y)=>x.icao<y.icao?-1:x.icao>y.icao?1:0);
  const CU=AIPCHK.amdt[a.idC], NX=AIPCHK.amdt[a.idN], NX2=AIPCHK.amdt[String(+a.idN+1)];
  const aipU=ic=>"https://aip.enaire.es/AIP/#"+(ic==="LECU"?"LECU/LEVS":ic==="LELO"?"LERJ":ic);
  ALL.forEach(o=>{ const ic=o.icao, c=CHARTS[ic]||(ic==="LECU"?LECU_X:null);
    if(!c){ rows.push({icao:ic,name:o.name,wef:"Sin carta cargada",old:false,sup:[],nd:"Sin carta ADC ni SUP cargados",aip:aipU(ic)}); return; }
    const sup=(c.sup||[]).filter(x=>{ const t=supDay(x[6]); return !(t!=null&&now>=t+864e5); }).map(x=>{ const e=supEnd(x[2]), t=e?e.getTime():null, f=supDay(x[5]); return {id:x[0],end:x[2],st:f!=null&&now<f?"pend":t==null?"ok":t<now?(supVer(x,now)?"ver":"late"):t-now<=30*D1?"soon":x[4]?"okv":"ok",from:x[5]||"",ver:x[4]||"",to:x[6]||""}; });
    const dc=DOCS[ic], dvw=dc&&dc.v[0]?dc.v[0][3]:"", dpw=dc&&dc.c1[1]?dc.c1[1][3]:"", dx={t:[dpw?"PDC "+dpw:(dc&&dc.np?"Sin PDC en la AIP":""),dvw?"VAC "+dvw:""].filter(Boolean).join(" · "),o:!!((dpw&&cartOld(dpw))||(dvw&&cartOld(dvw)))};
    const m=/^(\d\d)-([A-Z]{3})-(\d\d)$/.exec(c.wef||""), MM={JAN:0,FEB:1,MAR:2,APR:3,MAY:4,JUN:5,JUL:6,AUG:7,SEP:8,OCT:9,NOV:10,DEC:11}, w=m?Date.UTC(2000+ +m[3],MM[m[2]],+m[1]):null;
    // documentos con su fecha cargada, su PDF oficial y si cambian en el próximo ciclo
    const ch=(NX&&NX.it[ic])||[], ch2=(NX2&&NX2.it[ic])||[], nw=NX?dW(NX.wef):null;
    const docs=[["ADC",c.wef||""],["PDC",dc&&dc.np?"np":dpw],["VAC",dvw]].map(d=>{ const k=d[0], cx=ch.find(x=>x[0]===k), lw=dW(d[1]); return {k,d:d[1],u:d[1]==="np"?"":aipDoc(ic,k),chg:!!cx,txt:cx?cx[1]:"",f:cx&&cx[2]?AIPU+"contenido_AMDT/"+cx[2]:"",done:!!(cx&&lw!=null&&nw!=null&&lw>=nw)}; });
    // cartas del ciclo ya vigente que siguen sin cargar: no salen de la lista hasta que su fecha se ponga al día
    ((CU&&CU.it[ic])||[]).forEach(x=>{ const d=docs.find(y=>y.k===x[0]), lw=d&&dW(d.d); if(d&&(lw==null||lw<dW(CU.wef))&&(!d.chg||d.done)) Object.assign(d,{chg:true,done:false,due:CU.wef,txt:x[1]}); });
    const oth=ch.filter(x=>x[0]!=="ADC"&&x[0]!=="PDC"&&x[0]!=="VAC").map(x=>({k:x[0],txt:x[1],f:x[2]?AIPU+"contenido_AMDT/"+x[2]:"",ok:x[3]||""}));
    // suplementos: lista oficial frente a los cargados
    const off=AIPCHK.sup[ic]||[], ld=(c.sup||[]).map(x=>supKey(x[0])), miss=off.filter(x=>!ld.includes(supKey(x[0]))), xtra=(c.sup||[]).filter(x=>!off.some(y=>supKey(y[0])===supKey(x[0]))).map(x=>x[0]);
    rows.push({icao:ic,name:o.name,wef:c.wef||"—",old:w!=null&&now-w>365*D1,sup,ns:c.ns||"",nd:"",ex:dx.t,exOld:dx.o,aip:aipU(ic),docs,oth,ch2:ch2.map(x=>x[1]),off,miss:miss.filter(x=>!x[3]),missI:miss.filter(x=>x[3]),xtra});
  });
  AEROS.filter(o=>!CHARTS[o.icao]).forEach(o=>rows.push({icao:o.icao,name:o.name,vfr:true,sup:[],docs:[],oth:[],off:[],miss:[],missI:[],xtra:[],aip:"https://guiavfr.enaire.es/"}));
  rows.sort((x,y)=>x.icao<y.icao?-1:x.icao>y.icao?1:0);
  const late=rows.filter(r=>r.sup.some(x=>x.st==="late")), act=a.dN<=3||late.length>0;
  return {a:{idC:a.idC,idN:a.idN,nxt:dmy(a.nxt),dN:a.dN},rows,late:late.map(r=>r.icao),nd:rows.filter(r=>r.nd).map(r=>r.icao),act,link:AIPU,
    chk:{fecha:AIPCHK.fecha,nx:NX?{id:a.idN,wef:NX.wef,src:NX.src,chk:NX.chk||""}:null,nx2:NX2?{id:String(+a.idN+1),wef:NX2.wef,src:NX2.src}:null},
    links:{amdt:AIPU+"ENMIENDAS-es.html",sup:AIPU+"Suplementos-es.html",vfr:"https://guiavfr.enaire.es/"}};
}
const TABS=[["res","Resumen"],["pist","Pistas"],["wx","METAR · TAF"],["ntm","NOTAM"],["map","Mapa"]];
function ddHTML(){
  const here=[AD0.lat,AD0.lon], L=[{icao:"LECU",name:"Cuatro Vientos",lat:AD0.lat,lon:AD0.lon,tm:""}].concat(AEROS).sort((x,y)=>x.name.localeCompare(y.name,"es"));
  return `<div class="gp">`+L.map(o=>{ const d=o.icao==="LECU"?"":kmN(here,[o.lat,o.lon])+" NM"; return `<button type="button" class="ar${o.icao===AD.icao?" sel":""}" data-ic="${o.icao}"><b>${o.icao}</b><span>${o.name}</span><em>${d}${o.tm?(d?" · ":"")+o.tm:""}</em></button>`; }).join("")+"</div>"
   ;
}
function showTab(t){
  S.tab=t; const R=S.root; if(!R) return;
  R.querySelectorAll("[data-t]").forEach(x=>{ x.hidden=!x.dataset.t.split(" ").includes(t); });
  R.querySelectorAll("#opTabs [data-tab]").forEach(b=>{ b.classList.toggle("on",b.dataset.tab===t); b.setAttribute("aria-selected",b.dataset.tab===t); });
  if(t==="ntm") loadNt();
  if(t==="res"||t==="wx"){ metDraw(); if(S.wxv==="raw") rawDraw(); }
  if(S.map&&(t==="res"||t==="map")) setTimeout(()=>{ try{ S.map.invalidateSize(); S.fit&&S.fit(); }catch(e){} },30);
}
function pick(ic){ const o=ic==="LECU"?null:AEROS.find(x=>x.icao===ic); AD=o?mkAD(o):AD0; S.mode=null; S.rad={a:0}; S.data=null; S.tr=null; S.act=null; render(S.root,S.opt,true); }
function render(el,opt,keep){
  S.opt=opt||{}; S.root=el; S.tr=null; S.trAt=null; S.skyW=null; S.nt=null; S.ntF="all"; S.gen++;
  const mu=!!S.opt.multi; if(!keep){ AD=AD0; S.tab="res"; }
  const A=AD0.main, wy=wyUrl(), ww=AD.lat.toFixed(3)+"/"+AD.lon.toFixed(3), tb=mu?S.tab||"res":null;
  el.innerHTML=`<style>${CSS}</style><div class="op">
   <header class="op-top${mu?" skyh":""}" id="opTop">${mu?`<div class="sk" id="opSky" aria-hidden="true">${STARS}<div class="orb sun" id="opSun"></div><div class="orb moon" id="opMoon"></div><div class="wx" id="opWx"></div></div>`:""}<div class="id">${mu?`<button type="button" class="idsel" id="opSel" aria-expanded="false" aria-controls="opDD"><b>${AD.icao}<i>▾</i></b><span>${AD.name}</span></button>`:`<b>${AD.icao}</b><span>${AD.name}</span>`}</div><div class="ad closed" id="opAd"><b>AD</b><small>…</small></div><div class="cat" id="opCat"><b>—</b><small>cargando</small></div><div class="tm"><small>HORA UTC (Z)</small><div><b id="opZ">--:--</b><b><i id="opD"></i></b></div></div></header>
   ${mu?`<div class="op-dd" id="opDD" hidden>${ddHTML()}</div>`:""}
   <div class="op-sub" id="opSub"><span>Cargando METAR y TAF…</span></div>
   <div class="op-err" id="opErr" hidden><span><b>No se han podido cargar el METAR y el TAF.</b> Consulta la AEMET.</span><a target="_blank" rel="noopener" href="https://ama.aemet.es/">AEMET</a>${S.opt.allowDemo?'<button type="button" id="opDemo">Ver con datos de ejemplo</button>':""}</div>
   ${mu?`<nav class="op-tabs" id="opTabs" aria-label="Secciones">${TABS.filter(t=>t[0]!=="ntm"||S.opt.fetchNt).map(t=>`<button type="button" data-tab="${t[0]}" class="${t[0]===tb?"on":""}" aria-selected="${t[0]===tb}">${t[1]}</button>`).join("")}<a target="_blank" rel="noopener" href="https://insignia.enaire.es/">Insignia ↗</a><a target="_blank" rel="noopener" href="https://www.windy.com/${ww}?webcams,${AD.lat.toFixed(3)},${AD.lon.toFixed(3)},11">Webcams ↗</a></nav>`:""}
   <div class="op-in">
    ${supHTML()}
    ${wkSec()}
    <section class="pn" data-t="res wx"><div class="bd"><div class="wxv"><span class="wxk">${L("Parte meteorológico","Weather report")}</span><div class="seg" role="group" aria-label="${L("Vista del parte","Report view")}" data-noi18n><button type="button" data-wxv="dec" aria-pressed="${S.wxv!=="raw"}">Decoded</button><button type="button" data-wxv="raw" aria-pressed="${S.wxv==="raw"}">Raw</button></div></div><div id="opDec"${S.wxv==="raw"?" hidden":""}><div class="tiles strip" id="opTiles"></div>
     <div class="wh"><b>METAR</b><span class="hz">${L("OACI crudo + decodificado","ICAO raw + decoded")}</span></div><div class="wl" id="opMet"></div>
     <div class="wh"><b>TAF</b><span class="hz">hora Z</span></div><div class="wl" id="opTaf"></div></div><div id="opRaw" class="rawv"${S.wxv==="raw"?"":" hidden"} data-noi18n></div>
     ${S.opt&&S.opt.fetchWx?`<div class="wh"><b>${L("Otros aeropuertos","Other airports")}</b><span class="hz">${L("METAR/TAF OACI (AEMET)","ICAO METAR/TAF (AEMET)")}</span></div><select class="opxs" id="opXs" aria-label="${L("METAR y TAF de otro aeropuerto","METAR and TAF of another airport")}" data-noi18n><option value="">${L("Añadir un aeropuerto…","Add an airport…")}</option>${XAP.map(a=>`<option value="${a[0]}">${a[0]} · ${a[1]}</option>`).join("")}</select><div class="wl" id="opX"></div>`:""}</div></section>
    <div class="op-hero" data-t="res map">
     <section class="pn op-map"><h2>${AD.short} <small id="opTrSt">tráfico ADS-B…</small></h2><div id="opMap"></div>${mu?chartNote():'<p class="src mapnote" id="opMapNote">AD 2-LECU/LEVS ADC 1.1 (WEF 25-DEC-25, AIRAC AMDT 13/25), parte civil · © ENAIRE. Comprueba siempre la vigente en <a target="_blank" rel="noopener" href="https://aip.enaire.es/AIP/#LECU/LEVS">Cartas AIP ↗</a></p>'}</section>
     <aside class="op-side">
      <section class="pn"><h2>Pista en uso</h2><div class="bd"><div class="rwy" id="opRwy"></div>${mu?"":`<p class="src">${rwyNote()}</p>`}</div></section>
      ${radHTML("rad-d")}
     </aside>
    </div>
    ${vacHTML(mu)}
    ${mu?`<section class="pn" data-t="pist"><h2>Pistas ${AD.icao} <small><a target="_blank" rel="noopener" href="${aipLink()}">Cartas AIP ↗</a></small></h2><div class="bd" id="opPist"></div></section>`:`<section class="pn"><h2>Pista ${A.id} <small><a target="_blank" rel="noopener" href="https://aip.enaire.es/AIP/#LECU/LEVS">Cartas AIP ↗</a></small></h2><div class="bd">
     <table class="tbl rw"><thead><tr><th></th><th><span class="sign sm">${A.a.id}</span></th><th><span class="sign sm">${A.b.id}</span></th></tr></thead><tbody>
      <tr><th>Rumbo magnético</th><td>${A.a.hdg}º</td><td>${A.b.hdg}º</td></tr>
      <tr><th>${L("Elevación umbral","Threshold elevation")}</th><td>${A.a.el} ft</td><td>${A.b.el} ft</td></tr>
      <tr><th>TORA</th><td>${A.a.tora} m</td><td>${A.b.tora} m</td></tr>
      <tr><th>TODA</th><td>${A.a.toda} m</td><td>${A.b.toda} m</td></tr>
      <tr><th>ASDA</th><td>${A.a.asda} m</td><td>${A.b.asda} m</td></tr>
      <tr><th>LDA</th><td>${A.a.lda} m</td><td>${A.b.lda} m</td></tr>
      <tr><th>${L("Zona de parada","Stopway")}</th><td>${A.a.swy} m</td><td>${A.b.swy} m</td></tr></tbody></table></div></section>`}
    ${cartasHTML(mu)}
    ${mu&&S.opt.fetchNt?`<section class="pn" data-t="ntm"><h2>NOTAM ${AD.icao} <small><a target="_blank" rel="noopener" href="https://insignia.enaire.es/">ENAIRE Insignia ↗</a></small></h2><div class="bd" id="opNt"></div></section>`:""}
    <section class="pn" data-t="res"><h2>Mínimos de instrucción <small>SOP.4.1</small></h2><div class="bd" id="opMin"></div></section>
    <section class="pn" data-t="wx"><h2>Viento y tiempo <small><a href="https://www.windy.com/${ww}?wind,8" target="_blank" rel="noopener">Windy ↗</a></small></h2><div class="op-wy"><iframe title="Mapa de viento Windy" src="${wy}" referrerpolicy="no-referrer" allow="fullscreen" loading="lazy"></iframe></div></section>
    ${radHTML("rad-m")}
    <p class="op-note"><a target="_blank" rel="noopener" href="https://ama.aemet.es/">AEMET</a> · <a target="_blank" rel="noopener" href="https://www.flightradar24.com/${AD.lat.toFixed(2)},${AD.lon.toFixed(2)}/12">FlightRadar24</a></p>
    <div class="catlg foot" data-t="res wx" data-noi18n><span class="cc VMC">VMC</span><span>${L("Vis ≥ 5 km · techo ≥ 1 500 ft","Vis ≥ 5 km · ceiling ≥ 1,500 ft")}</span><span class="cc VMCW">VMC ⚠</span><span>${L("Techo 1 000–1 499 ft: en CTR solo VFR especial","Ceiling 1,000–1,499 ft: in a CTR only special VFR")}</span><span class="cc IMC">IMC</span><span>${L("Vis < 5 km o techo < 1 000 ft","Vis < 5 km or ceiling < 1,000 ft")}</span><small>SERA.5001 · 5005(b) · 5010</small></div>
   </div></div>`;
  el.onclick=ev=>{
    if(ev.target.closest("#opDemo")){ S.opt.fetchWx=null; setData(demoData(S.scen)); return; }
    const ct=ev.target.closest("[data-cart]"); if(ct){ cartOpen(ct.dataset.cart); return; }
    const k=ev.target.closest(".rad .key");
    if(k){ const i=+k.dataset.fq; if(i===S.rad.a) return; S.rad.a=i; radDraw(); return; }
    const wv=ev.target.closest("[data-wxv]"); if(wv){ S.wxv=wv.dataset.wxv; lsS("f0:wxview",S.wxv); wxView(); return; }
    const xr=ev.target.closest("[data-xrm]"); if(xr){ xRm(xr.dataset.xrm); return; }
    const rc=ev.target.closest("[data-rwcopy]"); if(rc){ rawCopy(rc); return; }
    if(ev.target.closest("[data-wk]")){ try{ localStorage.setItem(wkKey(),"1"); }catch(e){} wkDraw(); return; }
    const nf=ev.target.closest(".ntf"); if(nf){ S.ntF=nf.dataset.g; ntDraw(); return; }
    if(!S.opt.multi) return;
    const sel=ev.target.closest("#opSel"), ar=ev.target.closest("#opDD .ar"), tab=ev.target.closest("#opTabs [data-tab]"), dd=$("#opDD",el);
    if(sel){ dd.hidden=!dd.hidden; sel.setAttribute("aria-expanded",!dd.hidden); return; }
    if(ar){ if(ar.dataset.ic===AD.icao){ dd.hidden=true; $("#opSel",el).setAttribute("aria-expanded","false"); } else pick(ar.dataset.ic); return; }
    if(tab){ showTab(tab.dataset.tab); return; }
  };
  el.onchange=ev=>{ if(ev.target.id==="opRawT"){ S.rawMode=ev.target.checked; fill(); } if(ev.target.id==="opXs"){ xAdd(ev.target.value); ev.target.value=""; } };
  if(mu) showTab(tb);
  wxView(); S.xs.forEach(ic=>xLoad(ic));
  initMap(); load(); loadTr(); clock(); if(S.opt.fetchNt) loadNt();
  clearInterval(S.clk); S.clk=setInterval(clock,10000); clearInterval(S.t); S.t=setInterval(()=>{ if(S.opt.fetchWx){ load(); S.xs.forEach(ic=>xLoad(ic,1)); } else if(S.data) fill(); },5*60000);
  clearInterval(S.tt); S.tt=setInterval(()=>{ if(!document.hidden) loadTr(); },20000);
}
function leave(){ clearInterval(S.clk); clearInterval(S.t); clearInterval(S.tt); try{ if(S.map) S.map.remove(); }catch(e){} S.map=null; S.lay=null; S.trl=null; S.tile=null; S.img=null; S.imgO=null; if(S.root) S.root.innerHTML=""; S.root=null; }
addEventListener("f0-lang",()=>{ setTimeout(()=>{ const el=S.root, o=S.opt; if(el&&el.isConnected&&o){ try{ leave(); render(el,o,true); }catch(e){} } },40); });   // repinta el Briefing en el idioma elegido
window.F0Ops={fx,brief,render,leave,skyCard,maint,_t:{skyAt,wxOf,parseMetar,parseTaf,evalOne,sun,windOn,wxText,flightCat,infer,adState}};
})();
