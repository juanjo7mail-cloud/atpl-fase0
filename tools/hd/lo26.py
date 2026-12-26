# -*- coding: utf-8 -*-
"""Pulido de LOs 26-dic: tablas, reglas y claves que faltaban en 010, 050 y 062. Solo plan ATPL (data-ph=atpl). Un recuadro por tipo y LO. Ejecutar una vez."""
import re
R='/home/claude/atpl-fase0/s/'; A=[]
def bi(x): return x if isinstance(x,str) else f'<span class="es">{x[0]}</span><span class="en">{x[1]}</span>'
H={'t':('flag f16t','⚠️ Trampas de examen','⚠️ Exam traps',3),'r':('mnemo','🧠 Regla nemotécnica','🧠 Memory rule',4),'k':('profe f0ck f0gen','★ Clave','★ Key point',5)}
def caja(p,lo,k,es,en):
    c,a,b,d=H[k]; o=OB[lo]+d; m=' class="mt"' if k=='r' else ''; A.append((p,lo[:9],lo,k,f'<div class="{c} b2" data-ph="atpl" data-noi18n data-o="{o}"><b{m}>{bi((a,b))}</b><ul><li>{bi((es,en))}</li></ul></div>'))
def tabla(p,lo,cap,cab,fil,o=None):
    o=o or OB[lo]+2; A.append((p,lo[:9],lo,'T',f'<div class="scroll b2" data-ph="atpl" data-noi18n data-lo4="{lo}" data-o="{o}"><table><caption>{bi(cap)}</caption><tr>'+''.join(f'<th>{bi(c)}</th>' for c in cab)+'</tr>'+''.join('<tr>'+''.join(f'<td>{bi(c)}</td>' for c in f)+'</tr>' for f in fil)+'</table></div>'))
OB={}
def base():   # orden real de cada tarjeta de LO en la página
    for p in ('010','050','061'):
        for m in re.finditer(r'<div class="loCard" id="lo4-([\d-]+)" data-o="(\d+)"',open(R+p+'.html',encoding='utf8').read()): OB[m.group(1).replace('-','.')]=int(m.group(2))
base(); M='050'; N='061'; L='010'
# ================= 050 METEOROLOGÍA
caja(M,'050.02.05.01','r','<b>Onda lisa, rotor bestia</b>: dentro de la onda se sube y baja suave; la paliza está debajo, en el rotor.','<b>Smooth wave, rough rotor</b>: inside the wave you go up and down gently; the beating is below, in the rotor.')
caja(M,'050.02.05.01','k','Tres ingredientes: viento <b>casi perpendicular</b> a la sierra, que <b>aumenta con la altura</b>, y capa <b>estable</b> a la altura de las cimas. El temario pide <b>más de 15 kt</b>; si la pregunta da 20 kt o más, también se cumple.','Three ingredients: wind <b>almost perpendicular</b> to the ridge, <b>increasing with height</b>, and a <b>stable</b> layer at summit level. The syllabus asks for <b>more than 15 kt</b>; a question giving 20 kt or more also meets it.')
caja(M,'050.02.06.03','r','<b>CAT = Cold side</b>: la C te dice el lado. Lado <b>frío</b> del chorro, el polar.','<b>CAT = Cold side</b>: the C tells you the side. The <b>cold</b>, polar side of the jet.')
caja(M,'050.02.06.03','k','Sin nubes y sin eco de radar: la CAT se evita con el <b>mapa SIGWX y los avisos de otros aviones</b>, y se sale de ella <b>cambiando de nivel</b>.','No cloud and no radar echo: CAT is avoided with the <b>SIGWX chart and pilot reports</b>, and left by <b>changing level</b>.')
tabla(M,'050.05.02.01',('Qué cae de cada nube','What falls from each cloud'),[('Nube','Cloud'),('Precipitación','Precipitation'),('Cómo cae','How it falls')],[
 ['St',('Llovizna (DZ), cinarra (SG)','Drizzle (DZ), snow grains (SG)'),('Continua y débil','Continuous and light')],
 ['Ns',('Lluvia (RA), nieve (SN)','Rain (RA), snow (SN)'),('Continua, horas','Continuous, for hours')],
 ['As',('Lluvia o nieve','Rain or snow'),('Continua, de débil a moderada','Continuous, light to moderate')],
 ['Cu (TCU)',('Chubascos (SHRA, SHSN)','Showers (SHRA, SHSN)'),('Empieza y acaba de golpe','Starts and stops suddenly')],
 ['Cb',('Chubascos fuertes, granizo (GR), granizo pequeño (GS)','Heavy showers, hail (GR), small hail (GS)'),('Violenta y corta, con tormenta (TS)','Violent and short, with thunderstorm (TS)')]])
caja(M,'050.05.02.01','r','<b>Capas, continua; torres, chubasco.</b> Estratiformes = constante. Cumuliformes = a golpes.','<b>Layers, continuous; towers, showers.</b> Stratiform = steady. Cumuliform = in bursts.')
caja(M,'050.05.02.01','k','<b>FZRA</b> y <b>PL</b> (hielo granulado) cuentan lo mismo: hay una <b>capa cálida por encima</b> del aire helado. Es típico <b>por delante del frente cálido</b>.','<b>FZRA</b> and <b>PL</b> (ice pellets) tell the same story: there is a <b>warm layer above</b> the freezing air. Typical <b>ahead of the warm front</b>.')
tabla(M,'050.06.01.01',('Las masas que llegan a Europa','The air masses that reach Europe'),[('Masa','Air mass'),('De dónde','From'),('Qué trae','What it brings')],[
 [('Ártica marítima (Am)','Arctic maritime (Am)'),('Océano Ártico','Arctic Ocean'),('Mucho frío, inestable, chubascos de nieve','Very cold, unstable, snow showers')],
 [('Polar marítima (Pm)','Polar maritime (Pm)'),('Groenlandia y Atlántico norte','Greenland and North Atlantic'),('Fresca, inestable: Cu, Cb, chubascos y buena visibilidad','Cool, unstable: Cu, Cb, showers and good visibility')],
 [('Polar continental (Pc)','Polar continental (Pc)'),('Rusia y Siberia','Russia and Siberia'),('En invierno, muy fría y seca','In winter, very cold and dry')],
 [('Tropical marítima (Tm)','Tropical maritime (Tm)'),('Azores','Azores'),('Cálida, húmeda, estable: St, llovizna, niebla de advección','Warm, moist, stable: St, drizzle, advection fog')],
 [('Tropical continental (Tc)','Tropical continental (Tc)'),('Norte de África','North Africa'),('Cálida y seca: calima y polvo','Warm and dry: haze and dust')]])
caja(M,'050.06.01.01','r','Lee las dos letras por separado: la <b>primera es la temperatura</b> (A, P, T) y la <b>segunda la humedad</b> (m de mar, c de continente).','Read the two letters separately: the <b>first is temperature</b> (A, P, T) and the <b>second is moisture</b> (m for maritime, c for continental).')
caja(M,'050.06.01.02','r','<b>Fuego debajo, hierve; hielo debajo, se duerme.</b> Calentada por abajo = inestable. Enfriada por abajo = estable.','<b>Fire below, it boils; ice below, it sleeps.</b> Heated from below = unstable. Cooled from below = stable.')
caja(M,'050.06.01.02','k','Lo que decide es el <b>suelo que pisa</b>, no lo fría que sea: aire polar sobre mar más cálido da <b>chubascos</b>; aire tropical sobre mar más frío da <b>niebla</b>.','What decides is the <b>surface below</b>, not how cold the air is: polar air over a warmer sea gives <b>showers</b>; tropical air over a colder sea gives <b>fog</b>.')
tabla(M,'050.07.02.01',('Dos anticiclones muy distintos','Two very different anticyclones'),['',('Cálido','Warm'),('Frío','Cold')],[
 [('Ejemplo','Example'),('Azores (subtropical)','Azores (subtropical)'),('Siberia en invierno','Siberia in winter')],
 [('Altura','Height'),('Profundo: llega a niveles altos','Deep: reaches upper levels'),('Somero: se debilita con la altura','Shallow: weakens with height')],
 [('Origen','Cause'),('Subsidencia de la circulación general','Subsidence of the general circulation'),('Suelo muy frío: aire denso','Very cold ground: dense air')],
 [('Duración','Duration'),('Casi permanente','Almost permanent'),('Estacional o de paso','Seasonal or transient')]])
caja(M,'050.07.02.01','r','<b>Frío = bajito.</b> El aire frío se encoge: la presión cae rápido con la altura y la alta desaparece arriba.','<b>Cold = short.</b> Cold air is compressed: pressure drops fast with height and the high vanishes aloft.')
caja(M,'050.07.02.01','k','Subsidencia → aire que baja y se calienta → <b>inversión</b> → la suciedad y la humedad quedan atrapadas debajo.','Subsidence → sinking air warms up → <b>inversion</b> → dirt and moisture are trapped below.')
caja(M,'050.07.03.01','r','<b>Térmica = tierra caliente. Orográfica = tras la montaña. Polar = mar templado.</b> El nombre ya te dice la causa.','<b>Thermal = hot land. Orographic = behind the mountain. Polar = milder sea.</b> The name gives you the cause.')
caja(M,'050.07.04.01','t','La calma del <b>ojo</b> no es el final: después el viento vuelve <b>del lado contrario</b> y con la misma fuerza.','The calm of the <b>eye</b> is not the end: the wind returns <b>from the opposite side</b> and just as strong.')
caja(M,'050.07.04.01','r','<b>34 y 64</b>: por debajo de 34 kt, depresión; de 34 a 63, <b>tormenta con nombre</b>; desde 64, huracán.','<b>34 and 64</b>: below 34 kt, depression; 34 to 63, <b>named storm</b>; from 64, hurricane.')
caja(M,'050.07.04.01','k','Se debilita al entrar en <b>tierra o agua fría</b>: pierde el vapor que lo alimenta.','It weakens over <b>land or cold water</b>: it loses the vapour that feeds it.')
tabla(M,'050.07.04.02',('Nombre, zona y época','Name, area and season'),[('Nombre','Name'),('Zona','Area'),('Época','Season')],[
 [('Huracán','Hurricane'),('Atlántico norte y Pacífico nordeste','North Atlantic and north-east Pacific'),('Junio a noviembre','June to November')],
 [('Tifón','Typhoon'),('Pacífico noroeste','North-west Pacific'),('Todo el año; máximo de julio a noviembre','All year; peak July to November')],
 [('Ciclón','Cyclone'),('Índico norte (golfo de Bengala)','North Indian Ocean (Bay of Bengal)'),('Antes y después del monzón: mayo y octubre-noviembre','Before and after the monsoon: May and October–November')],
 [('Ciclón','Cyclone'),('Índico sur y Australia','South Indian Ocean and Australia'),('Diciembre a abril','December to April')]])
caja(M,'050.08.02.03','t','La ITCZ no es una línea fija ni continua: hay <b>huecos entre las células</b>. Y sobre el Atlántico se queda <b>al norte del ecuador</b> casi todo el año.','The ITCZ is neither fixed nor continuous: there are <b>gaps between cells</b>. And over the Atlantic it stays <b>north of the equator</b> nearly all year.')
caja(M,'050.08.02.03','r','<b>La ITCZ persigue al sol y llega tarde.</b> Julio, al norte. Enero, al sur.','<b>The ITCZ chases the sun and arrives late.</b> July, north. January, south.')
caja(M,'050.08.02.03','k','Se mueve <b>mucho sobre los continentes</b> y poco sobre el mar, que se calienta despacio.','It moves <b>a lot over the continents</b> and little over the sea, which heats up slowly.')
caja(M,'050.08.02.04','r','<b>Summer = SouthWest</b>: S con S. El de verano viene del mar (lluvia); el de invierno, del nordeste y seco.','<b>Summer = SouthWest</b>: S with S. The summer one comes from the sea (rain); the winter one is north-easterly and dry.')
caja(M,'050.08.02.04','k','Monzón = <b>cambio de viento según la estación</b>. La lluvia es la consecuencia, no la definición.','Monsoon = <b>seasonal change of wind</b>. Rain is the consequence, not the definition.')
caja(M,'050.09.02.01','t','Moderada: cambian altitud y actitud, pero <b>siempre controlas</b>. Severa: <b>pierdes el control por momentos</b>. Esa frase separa las dos.','Moderate: altitude and attitude change, but you <b>stay in control</b>. Severe: <b>momentary loss of control</b>. That phrase separates them.')
caja(M,'050.09.02.01','k','Pon la <b>velocidad de penetración en turbulencia</b> del manual, <b>mantén la actitud</b> y no persigas la altitud.','Set the manual’s <b>turbulence penetration speed</b>, <b>hold the attitude</b> and do not chase altitude.')
caja(M,'050.09.02.02','t','El radar meteorológico <b>no ve la CAT</b>: no hay gotas que devuelvan eco.','Weather radar <b>cannot see CAT</b>: there are no drops to return an echo.')
caja(M,'050.09.09.01','r','<b>Mil es la frontera</b>: por debajo de 1.000 m, niebla (FG); de 1.000 a 5.000 m, neblina (BR). Agua las dos.','<b>One thousand is the border</b>: below 1,000 m, fog (FG); 1,000 to 5,000 m, mist (BR). Both are water.')
caja(M,'050.10.02.01','r','<b>ISOL, OCNL, FRQ</b> van de menos a más: menos del <b>50 %</b> · del 50 al 75 % · más del <b>75 %</b> de la zona.','<b>ISOL, OCNL, FRQ</b> go from less to more: under <b>50 %</b> · 50 to 75 % · over <b>75 %</b> of the area.')
caja(M,'050.10.02.03','r','<b>A mitad de presión, unos 18.000 ft</b>: 500 hPa. Desde ahí, 700 y 850 quedan debajo; 300 y 200, encima.','<b>Half the pressure, about 18,000 ft</b>: 500 hPa. From there, 700 and 850 are below; 300 and 200, above.')
caja(M,'050.10.02.03','k','Isohipsa = <b>altura</b> a la que está esa presión. Isohipsas altas = aire <b>cálido</b>; el viento va casi <b>paralelo</b> a ellas.','Contour = <b>height</b> of that pressure level. High contours = <b>warm</b> air; the wind blows almost <b>parallel</b> to them.')
caja(M,'050.10.03.01','r','<b>BEcoming se queda; TEMpo se va.</b> BECMG cambia y ya no vuelve. TEMPO vuelve antes de una hora.','<b>BEcoming stays; TEMpo leaves.</b> BECMG changes for good. TEMPO goes back within an hour.')
caja(M,'050.10.03.01','k','Anexo 3 de la OACI: el TAF vale <b>de 9 a 30 h</b>. Los de menos de 12 h salen cada 3 h; los de 12 a 30 h, cada 6 h. Si la opción dice 9 a 24 h, es la cifra antigua.','ICAO Annex 3: a TAF is valid for <b>9 to 30 h</b>. Those under 12 h are issued every 3 h; those of 12 to 30 h, every 6 h. An option saying 9 to 24 h is the old figure.')
# ================= 062 RADIONAVEGACIÓN
caja(N,'062.03.01.01','r','<b>PRF alta, vista corta</b>: pregunta tan seguido que el eco lejano llega tarde. <b>Impulso largo, ciego de cerca</b>: aún emite cuando vuelve el eco.','<b>High PRF, short sight</b>: it asks so often that the far echo arrives late. <b>Long pulse, blind up close</b>: it is still transmitting when the echo returns.')
caja(N,'062.03.02.01','r','<b>P de primario, P de pasivo</b>: el avión solo refleja, no hace nada.','<b>P for primary, P for passive</b>: the aircraft only reflects, it does nothing.')
caja(N,'062.03.03.01','t','Más frecuencia = antena pequeña y haz fino, pero <b>más atenuación</b>. Por eso la banda X se queda ciega detrás de la lluvia fuerte.','Higher frequency = small antenna and narrow beam, but <b>more attenuation</b>. That is why X band goes blind behind heavy rain.')
caja(N,'062.03.03.01','r','<b>El radar ve gotas, no nubes.</b> Mojado y grande, buen eco. Seco o diminuto, casi nada.','<b>Radar sees drops, not clouds.</b> Wet and large, strong echo. Dry or tiny, almost nothing.')
caja(N,'062.03.03.01','k','Mejor eco: <b>granizo mojado</b>, después lluvia. Peor: nieve seca y cristales de hielo.','Best echo: <b>wet hail</b>, then rain. Worst: dry snow and ice crystals.')
tabla(N,'062.03.03.05',('Altura de la tormenta con el tilt','Storm height using tilt'),[('Paso','Step'),('Ejemplo','Example')],[
 [('Sube el tilt hasta que el eco desaparece','Raise the tilt until the echo disappears'),('Vas a FL 350, eco a 50 NM, desaparece a +3°','You are at FL 350, echo at 50 NM, it disappears at +3°')],
 [('Resta medio ancho de haz','Subtract half the beam width'),('Haz de 4°: 3° − 2° = <b>1°</b>','4° beam: 3° − 2° = <b>1°</b>')],
 [('Distancia × ángulo × 100','Range × angle × 100'),('50 × 1 × 100 = 5.000 ft por encima de ti: cima a <b>FL 400</b>','50 × 1 × 100 = 5,000 ft above you: top at <b>FL 400</b>')]])
caja(N,'062.03.03.05','r','<b>NM × grados × 100 = pies.</b> Es la regla 1 en 60 en versión rápida.','<b>NM × degrees × 100 = feet.</b> It is the 1-in-60 rule, quick version.')
caja(N,'062.03.03.05','k','No olvides <b>restar medio haz</b>: el eco desaparece cuando deja de tocarlo el borde de <b>abajo</b>, no el centro.','Do not forget to <b>subtract half the beam</b>: the echo disappears when the <b>lower</b> edge leaves it, not the centre.')
caja(N,'062.03.04.01','t','La tierra pregunta en <b>1030</b> y el avión contesta en <b>1090 MHz</b>. El TCAS usa las mismas dos frecuencias, de avión a avión.','The ground asks on <b>1030</b> and the aircraft replies on <b>1090 MHz</b>. TCAS uses the same two frequencies, aircraft to aircraft.')
caja(N,'062.03.04.01','r','<b>Tierra abajo, avión arriba</b>: 1030 es el número bajo y sale del suelo; 1090 es el alto y sale del avión.','<b>Ground low, aircraft high</b>: 1030 is the low number and comes from the ground; 1090 is the high one and comes from the aircraft.')
tabla(N,'062.03.04.02',('Los tres modos','The three modes'),[('Modo','Mode'),('Separación P1–P3','P1–P3 spacing'),('Contesta','Replies')],[
 ['A','8 µs',('Código de 4 cifras: 4.096 combinaciones','4-digit code: 4,096 combinations')],
 ['C','21 µs',('Altitud de presión en pasos de 100 ft','Pressure altitude in 100 ft steps')],
 ['S',('Interroga a un avión concreto','Interrogates one specific aircraft'),('Dirección de 24 bits, altitud en pasos de 25 ft y datos','24-bit address, altitude in 25 ft steps and data')]])
caja(N,'062.03.04.02','r','<b>5 rehén · 6 silencio · 7 socorro</b>: 7500, 7600, 7700.','<b>5 hijack · 6 silent radio · 7 help</b>: 7500, 7600, 7700.')
caja(N,'062.06.01.01','r','<b>24-6-55</b>: 24 satélites, 6 planos, 55° de inclinación.','<b>24-6-55</b>: 24 satellites, 6 planes, 55° inclination.')
caja(N,'062.06.01.02','r','<b>Tres para el sitio, el cuarto para el reloj.</b> El reloj del receptor es barato; el cuarto satélite lo corrige.','<b>Three for the place, the fourth for the clock.</b> The receiver clock is cheap; the fourth satellite corrects it.')
tabla(N,'062.06.01.03',('Cada error y cómo se reduce','Each error and how it is reduced'),['Error',('Se reduce con','Reduced by')],[
 [('Ionosfera (el mayor)','Ionosphere (largest)'),('Dos frecuencias (L1 y L2/L5) o SBAS','Two frequencies (L1 and L2/L5) or SBAS')],
 [('Troposfera','Troposphere'),('Modelo en el receptor; evitar satélites muy bajos','Receiver model; avoid very low satellites')],
 [('Reloj y órbita del satélite','Satellite clock and orbit'),('Correcciones del segmento de control','Corrections from the control segment')],
 [('Multitrayecto','Multipath'),('Situación de la antena, encima del fuselaje','Antenna position, on top of the fuselage')],
 [('Geometría (DOP)','Geometry (DOP)'),('Satélites muy separados entre sí','Satellites well spread out')]])
caja(N,'062.06.01.03','r','<b>Satélites juntos, malo; separados, bueno.</b> Como dos líneas: si se cruzan casi paralelas, el corte es borroso.','<b>Satellites bunched, bad; spread, good.</b> Like two lines: if they cross almost parallel, the intersection is blurred.')
tabla(N,'062.06.02.01',('Las tres aumentaciones, de un vistazo','The three augmentations at a glance'),['','GBAS','SBAS','ABAS'],[
 [('Quién ayuda','Who helps'),('Estación en el aeropuerto','Station at the airport'),('Satélites geoestacionarios','Geostationary satellites'),('El propio avión','The aircraft itself')],
 [('Por dónde llega','How it arrives'),('VHF (VDB), 108–118 MHz','VHF (VDB), 108–118 MHz'),('Misma banda que el GPS (L1)','Same band as GPS (L1)'),('No necesita señal extra','No extra signal needed')],
 [('Cobertura','Coverage'),('Unas 20 NM','About 20 NM'),('Un continente','A continent'),('Donde haya satélites','Wherever there are satellites')],
 [('Corrige la posición','Corrects position'),('Sí','Yes'),('Sí','Yes'),('No: solo vigila','No: monitoring only')],
 [('Ejemplo','Example'),('Aproximación GLS','GLS approach'),('EGNOS, LPV','EGNOS, LPV'),('RAIM, AAIM','RAIM, AAIM')]])
caja(N,'062.06.02.01','r','La primera letra es quién ayuda: <b>G</b>round, <b>S</b>atellite, <b>A</b>ircraft.','The first letter says who helps: <b>G</b>round, <b>S</b>atellite, <b>A</b>ircraft.')
caja(N,'062.06.02.02','r','<b>LPV = la V de Vertical</b>, y la pone el SBAS. En Europa, EGNOS.','<b>LPV = V for Vertical</b>, and SBAS provides it. In Europe, EGNOS.')
caja(N,'062.06.02.04','t','El RAIM <b>no mejora la precisión</b>: solo te dice si te puedes fiar.','RAIM <b>does not improve accuracy</b>: it only tells you whether you can trust it.')
caja(N,'062.06.02.04','r','<b>4 sitúa, 5 avisa, 6 expulsa.</b> Cuatro satélites dan posición, cinco detectan el fallo y seis apartan al que falla.','<b>4 fixes, 5 warns, 6 expels.</b> Four satellites give position, five detect the fault and six exclude the faulty one.')
caja(N,'062.07.01.01','r','<b>«¿Es exacto? ¿Me fío? ¿Aguanta? ¿Está?»</b> = precisión, integridad, continuidad y disponibilidad.','<b>“Is it accurate? Can I trust it? Will it last? Is it there?”</b> = accuracy, integrity, continuity and availability.')
caja(N,'062.07.01.02','r','<b>Tres N</b>: Navaid (la ayuda), NavSpec (lo que se exige al avión) y Navigation application (dónde se usa).','<b>Three Ns</b>: Navaid (the aid), NavSpec (what is required of the aircraft) and Navigation application (where it is used).')
caja(N,'062.07.02.01','t','RNAV 1 y RNP 1 tienen <b>la misma precisión</b>: 1 NM. Lo que cambia es el <b>aviso a bordo</b>.','RNAV 1 and RNP 1 have <b>the same accuracy</b>: 1 NM. What changes is the <b>on-board alert</b>.')
caja(N,'062.07.02.01','r','<b>P de RNP = Pita</b>: si no cumples, te avisa.','<b>P in RNP = Prompts you</b>: if you fall outside, it alerts you.')
caja(N,'062.07.02.03','r','<b>Cuanto más cerca del suelo, menor el número</b>: 10 en el océano, 5 en ruta, 1 en terminal, 0,3 en final.','<b>The closer to the ground, the smaller the number</b>: 10 oceanic, 5 en route, 1 terminal, 0.3 on final.')
caja(N,'062.07.03.03','r','<b>By = al lado; over = por encima.</b> En el dibujo, el fly-over lleva un <b>círculo</b> alrededor del punto.','<b>By = beside; over = overhead.</b> On the chart, a fly-over has a <b>circle</b> around the waypoint.')
tabla(N,'062.07.04.01',('Los cuatro mínimos de una carta RNP','The four minima on an RNP chart'),[('Mínimo','Minima'),('Guía vertical','Vertical guidance'),('Necesita','Needs'),('Tipo','Type')],[
 ['LNAV','No','GNSS','2D'],['LP','No','SBAS','2D'],['LNAV/VNAV',('Barométrica (o SBAS)','Barometric (or SBAS)'),('Baro-VNAV o SBAS','Baro-VNAV or SBAS'),'3D'],['LPV',('Geométrica','Geometric'),'SBAS','3D']])
caja(N,'062.07.04.01','r','<b>Busca la V</b>: LNAV/<b>V</b>NAV y LP<b>V</b> tienen guía vertical. LNAV y LP, no.','<b>Look for the V</b>: LNAV/<b>V</b>NAV and LP<b>V</b> have vertical guidance. LNAV and LP do not.')
caja(N,'062.07.04.01','k','El LPV <b>no depende de la temperatura</b> porque su senda es geométrica. El baro-VNAV, sí.','LPV <b>does not depend on temperature</b> because its path is geometric. Baro-VNAV does.')
caja(N,'062.07.04.03','t','Si pierdes la capacidad RNP, <b>avisa al ATC cuanto antes</b> y propón alternativa. No sigas esperando a que vuelva.','If you lose RNP capability, <b>tell ATC as soon as possible</b> and propose an alternative. Do not carry on hoping it returns.')
caja(N,'062.07.05.05','r','<b>1 · 1 · 0,3 · 1</b>: inicial, intermedia, final y frustrada. Solo la final aprieta.','<b>1 · 1 · 0.3 · 1</b>: initial, intermediate, final and missed. Only the final is tight.')
tabla(N,'062.07.05.07',('Todas las especificaciones en una tabla','All the specifications in one table'),[('Especificación','Specification'),('Dónde','Where'),('Precisión 95 %','95 % accuracy'),('¿Alerta a bordo?','On-board alert?')],[
 ['RNAV 10 (RNP 10)',('Océano','Oceanic'),'10 NM','No'],['RNAV 5',('Ruta continental','Continental en route'),'5 NM','No'],['RNAV 2 · RNAV 1',('Ruta y terminal','En route and terminal'),'2 · 1 NM','No'],
 ['RNP 4',('Océano','Oceanic'),'4 NM',('Sí','Yes')],['RNP 2',('Océano, remoto y ruta','Oceanic, remote and en route'),'2 NM',('Sí','Yes')],['RNP 1',('SID y STAR','SID and STAR'),'1 NM',('Sí','Yes')],
 ['RNP APCH',('Aproximación','Approach'),('1 NM; 0,3 en final','1 NM; 0.3 on final'),('Sí','Yes')],['RNP AR APCH',('Aproximación con autorización','Approach with authorisation'),('Hasta 0,1 NM','Down to 0.1 NM'),('Sí','Yes')]])
# ================= 010 DERECHO AÉREO
caja(L,'010.06.03.01','r','<b>2,5 + 0,8 = 3,3 %</b>: superficie de obstáculos más margen. En la práctica, unos <b>200 ft por NM</b>.','<b>2.5 + 0.8 = 3.3 %</b>: obstacle surface plus margin. In practice, about <b>200 ft per NM</b>.')
caja(L,'010.06.04.01','r','<b>91 · 121 · 141 · 166</b>: la velocidad a la que empiezan B, C, D y E. Un A320 suele ser <b>C</b>.','<b>91 · 121 · 141 · 166</b>: the speed at which B, C, D and E begin. An A320 is usually <b>C</b>.')
caja(L,'010.06.04.03','r','<b>300, la mitad, y en final depende</b>: inicial 300 m, intermedia 150 m, final según la ayuda.','<b>300, half of it, and on final it depends</b>: initial 300 m, intermediate 150 m, final according to the aid.')
caja(L,'010.06.04.05','t','Si pierdes la vista en el circuito, el primer viraje es <b>hacia la pista</b>, subiendo. No hacia fuera, aunque te parezca más seguro.','If you lose sight while circling, the first turn is <b>towards the runway</b>, climbing. Not away from it, even if that feels safer.')
caja(L,'010.06.07.01','r','<b>1035 · 915 · 760</b>: independientes, dependientes y salidas. Cuanta más libertad de acercarse a la vez, más separación.','<b>1035 · 915 · 760</b>: independent, dependent and departures. The more freely two aircraft approach at once, the more spacing.')
caja(L,'010.07.01.06','r','<b>I · A · D</b>: Incertidumbre, Alerta, Peligro (<i>Distress</i>). De menos a más grave.','<b>U · A · D</b>: Uncertainty (INCERFA), Alert (ALERFA), Distress (DETRESFA). From less to more serious.')
caja(L,'010.09.02.02','k','Desde noviembre de 2024 el Anexo 14 usa <b>ACR/PCR</b> en lugar de ACN/PCN. La regla no cambia: el número del avión no debe superar al del pavimento.','Since November 2024 Annex 14 uses <b>ACR/PCR</b> instead of ACN/PCN. The rule is the same: the aircraft number must not exceed the pavement number.')
caja(L,'010.09.02.03','r','<b>Clearway suma al despegue; stopway suma a la parada.</b> C de <i>climb</i>, S de <i>stop</i>.','<b>Clearway adds to take-off; stopway adds to stopping.</b> C for climb, S for stop.')
tabla(L,'010.09.05.02',('Luces de obstáculo del Anexo 14','Annex 14 obstacle lights'),[('Intensidad','Intensity'),('Tipo','Type'),('Color y modo','Colour and mode')],[
 [('Baja','Low'),'A · B',('Roja fija','Fixed red')],[('Baja (vehículos)','Low (vehicles)'),'C · D',('Amarilla o azul de destellos','Flashing yellow or blue')],
 [('Media','Medium'),'A',('Blanca de destellos','Flashing white')],[('Media','Medium'),'B',('Roja de destellos','Flashing red')],[('Media','Medium'),'C',('Roja fija','Fixed red')],[('Alta','High'),'A · B',('Blanca de destellos','Flashing white')]])
caja(L,'010.09.07.01','r','<b>Dos quiero, tres no paso</b>: objetivo 2 minutos, máximo 3.','<b>Two is the aim, three is the limit</b>: 2 minutes as the objective, never more than 3.')
caja(L,'010.13.02.01','r','<b>Investiga donde cae</b>: el Estado del suceso. Los demás mandan un representante.','<b>Where it falls, they investigate</b>: the State of occurrence. The others send a representative.')
if __name__=='__main__':
    import collections; n=0
    for p in ('010','050','061'):
        t=open(R+p+'.html',encoding='utf8').read(); by=collections.OrderedDict()
        for a in A:
            if a[0]==p: by.setdefault(a[1],[]).append(a)
        for sub,items in by.items():
            i=t.index(f'data-lo="{sub}"'); i=t.rfind('<details',0,i); j=t.find('<details class="lo',i+20); j=j if j>0 else len(t); e=t.index('</details>',i); 
            while t.count('<details',i+5,e)>t.count('</details>',i+5,e): e=t.index('</details>',e+5)
            seg=t[i:e]; q=re.search(r'<div class="body"',seg).start(); d=0; k=None   # cierre real de .body
            for m in re.finditer(r'<(/?)div\b',seg[q:]):
                d+=-1 if m.group(1) else 1
                if d==0: k=q+m.start(); break
            for a in items:   # no duplicar un recuadro que ya exista en ese LO
                o=re.search(r'data-o="(\d+)"',a[4]).group(1); cls={'t':'flag','r':'mnemo','k':'(?:profe|key)'}.get(a[3])
                if cls and re.search(r'<div class="'+cls+r'[^>]*data-o="'+o+'"(?![^>]*data-mg)',seg): print('YA HAY',a[2],a[3])
            t=t[:i]+seg[:k]+'\n'.join(a[4] for a in items)+'\n'+seg[k:]+t[e:]; n+=len(items)
        open(R+p+'.html','w',encoding='utf8').write(t)
    print('añadidos',n)
