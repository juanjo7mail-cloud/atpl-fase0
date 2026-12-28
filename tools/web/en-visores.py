#!/usr/bin/env python3
"""Inglés de las explicaciones largas que montan los simuladores de 021, 061, 050 y 090 (Fase Inicial y ATPL).
Escribe en i18n/en/<asignatura>.json: k = frase fija, t = plantilla con cifras (# en español, {n} en inglés). Se puede ejecutar las veces que haga falta."""
import json,re,itertools,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','i18n','en')
NUM=re.compile(r'\d+(?:[.,]\d+)?')
K={'021':{},'061':{},'050':{},'090':{},'viz':{}}; T={k:{} for k in K}
def k(p,es,en): K[p][es]=en
def t(p,es,en):
    """es y en llevan §1 §2… en las cifras variables; las cifras fijas van tal cual"""
    # se numeran todas las cifras del español en orden; el inglés las recoge por posición
    order=[]; 
    def f(m):
        order.append(m.group(0)); return '#'
    key=re.sub(r'§\d+|\d+(?:[.,]\d+)?',f,es)
    def g(m):
        x=m.group(0); 
        return '{%d}'%order.index(x) if x in order else x
    T[p][key]=re.sub(r'§\d+',g,en)

# ---------- 021 ----------
p='021'
k(p,"<b>Yoke LEFT</b> → alerón izquierdo <b>ARRIBA</b> (menos curvatura → menos L) y derecho <b>ABAJO</b> (más curvatura → más L) → <b>ROLL LEFT</b> sobre el eje longitudinal. Ojo: el ala derecha, con más L, tiene más resistencia inducida → <b>adverse yaw a la derecha</b> → se corrige con pie izquierdo.",
 "<b>Yoke LEFT</b> → left aileron <b>UP</b> (less camber → less lift) and right aileron <b>DOWN</b> (more camber → more lift) → <b>ROLL LEFT</b> about the longitudinal axis. Watch out: the right wing, with more lift, has more induced drag → <b>adverse yaw to the right</b> → corrected with left rudder.")
k(p,"<b>Yoke RIGHT</b> → alerón derecho <b>ARRIBA</b> (menos L) y izquierdo <b>ABAJO</b> (más L) → <b>ROLL RIGHT</b>. El ala izquierda, que sube, tiene más resistencia inducida → <b>adverse yaw a la izquierda</b> → pie derecho.",
 "<b>Yoke RIGHT</b> → right aileron <b>UP</b> (less lift) and left aileron <b>DOWN</b> (more lift) → <b>ROLL RIGHT</b>. The rising left wing has more induced drag → <b>adverse yaw to the left</b> → right rudder.")
k(p,"<b>PULL</b> → elevator <b>ARRIBA</b> → la cola genera fuerza hacia <b>ABAJO</b> (flecha roja) → la cola baja y el <b>morro SUBE</b> (pitch up) sobre el eje lateral. El morro va hacia donde apunta el borde de salida del elevator.",
 "<b>PULL</b> → elevator <b>UP</b> → the tail produces a <b>DOWNWARD</b> force (red arrow) → the tail goes down and the <b>nose RISES</b> (pitch up) about the lateral axis. The nose goes where the elevator trailing edge points.")
k(p,"<b>PUSH</b> → elevator <b>ABAJO</b> → más curvatura en la cola → fuerza hacia <b>ARRIBA</b> → la cola sube y el <b>morro BAJA</b> (pitch down).",
 "<b>PUSH</b> → elevator <b>DOWN</b> → more camber at the tail → <b>UPWARD</b> force → the tail rises and the <b>nose DROPS</b> (pitch down).")
k(p,"<b>LEFT pedal</b> → rudder a la <b>IZQUIERDA</b> → fuerza lateral en la cola hacia la <b>DERECHA</b> → la cola va a la derecha y el <b>morro a la IZQUIERDA</b> (yaw left) sobre el eje normal.",
 "<b>LEFT pedal</b> → rudder to the <b>LEFT</b> → side force on the tail to the <b>RIGHT</b> → the tail moves right and the <b>nose moves LEFT</b> (yaw left) about the normal axis.")
k(p,"<b>RIGHT pedal</b> → rudder a la <b>DERECHA</b> → fuerza en la cola hacia la <b>IZQUIERDA</b> → la cola va a la izquierda y el <b>morro a la DERECHA</b> (yaw right).",
 "<b>RIGHT pedal</b> → rudder to the <b>RIGHT</b> → force on the tail to the <b>LEFT</b> → the tail moves left and the <b>nose moves RIGHT</b> (yaw right).")
k(p,"izq.","left"); k(p,"der.","right")
k(p,"tab IZQ. → rudder DCHA.","tab LEFT → rudder RIGHT"); k(p,"tab DCHA. → rudder IZQ.","tab RIGHT → rudder LEFT")
k(p,"<b>Trim nose UP</b>: la rueda de compensación baja la <b>tab</b> → el aire la empuja hacia <b>arriba</b> → el elevator se queda <b>ARRIBA</b> → morro arriba sin tirar del mando.",
 "<b>Trim nose UP</b>: the trim wheel lowers the <b>tab</b> → the airflow pushes it <b>up</b> → the elevator stays <b>UP</b> → nose up without pulling on the controls.")
k(p,"<b>Trim nose DOWN</b>: la tab sube → el aire la empuja hacia <b>abajo</b> → el elevator se queda <b>ABAJO</b> → morro abajo sin empujar.",
 "<b>Trim nose DOWN</b>: the tab goes up → the airflow pushes it <b>down</b> → the elevator stays <b>DOWN</b> → nose down without pushing.")
k(p,"<b>Rudder tab a la IZQUIERDA</b> → el aire la empuja a la derecha → sostiene el <b>rudder a la DERECHA</b> → morro a la derecha sin pisar el pedal.",
 "<b>Rudder tab to the LEFT</b> → the airflow pushes it to the right → it holds the <b>rudder to the RIGHT</b> → nose right without pressing the pedal.")
k(p,"<b>Rudder tab a la DERECHA</b> → el aire la empuja a la izquierda → sostiene el <b>rudder a la IZQUIERDA</b> → morro a la izquierda.",
 "<b>Rudder tab to the RIGHT</b> → the airflow pushes it to the left → it holds the <b>rudder to the LEFT</b> → nose left.")
k(p,"se ESTIRA y adelgaza","it STRETCHES and gets thinner"); k(p,"se ACORTA y engorda","it SHORTENS and gets thicker")
k(p,"las chapas tiran en sentidos opuestos → CORTAN el remache","the sheets pull in opposite directions → they SHEAR the rivet"); k(p,"remache (rivet)","rivet"); k(p,"remaches (rivets)","rivets")
k(p,"se RETUERCE: tracción en el borde exterior, compresión en el centro","it TWISTS: tension on the outer edge, compression in the centre")
k(p,"C: arriba se encoge","C: the top shortens"); k(p,"T: abajo se estira","T: the bottom stretches"); k(p,"+ cortante a través de la pieza","+ shear across the part")
k(p,"<b>Tension (tracción)</b>: tira de los extremos y la pieza se alarga. Piezas pensadas para esto: <b>ties</b>. En el avión: cables, y el <b>intradós del ala</b> cuando se dobla hacia arriba.",
 "<b>Tension</b>: it pulls on the ends and the part gets longer. Parts designed for it: <b>ties</b>. On the aircraft: cables, and the <b>lower wing skin</b> when the wing bends upwards.")
k(p,"<b>Compression (compresión)</b>: empuja los extremos y la pieza se acorta. Piezas: <b>struts</b>. En el avión: la pata del tren al tocar, y el <b>extradós del ala</b> cuando se dobla hacia arriba.",
 "<b>Compression</b>: it pushes on the ends and the part gets shorter. Parts: <b>struts</b>. On the aircraft: the landing gear leg at touchdown, and the <b>upper wing skin</b> when the wing bends upwards.")
k(p,"<b>Shear (cortante, cizalladura)</b>: una cara se desliza sobre la de al lado, como unas tijeras. <b>Los remaches (riveted joints) se diseñan para cortante</b>: no se estiran, se cortan por el plano donde se tocan las chapas (línea roja).",
 "<b>Shear</b>: one face slides over the next, like a pair of scissors. <b>Riveted joints are designed for shear</b>: rivets do not stretch, they are cut along the plane where the sheets touch (red line).")
k(p,"<b>Torsion (torsión)</b>: dos pares de giro opuestos. Produce <b>tracción en el borde exterior</b> (pregunta tipo examen), compresión en el centro y cortante. En el avión: el eje del motor, el ala con los alerones deflectados.",
 "<b>Torsion</b>: two opposite torques. It produces <b>tension on the outer edge</b> (exam-style question), compression in the centre, and shear. On the aircraft: the engine shaft, the wing with the ailerons deflected.")
k(p,"<b>Bending (flexión)</b>: combina las tres básicas. El lado que se estira, <b>tracción</b>; el que se encoge, <b>compresión</b>; y cortante a través. En el avión: el <b>larguero (spar)</b> con la sustentación.",
 "<b>Bending</b>: it combines the three basic loads. The side that stretches is in <b>tension</b>; the side that shortens, in <b>compression</b>; with shear across the part. On the aircraft: the <b>spar</b> under lift.")
CAT=[("Aerobatic",6,3),("Utility",4.4,1.76),("Normal",3.8,1.52)]
def falta(c,a,b): return f"{c[0]} (le falta {'+%s'%c[1] if a else ''}{' y ' if a and b else ''}{'−%s'%c[2] if b else ''})", f"{c[0]} (short of {'+%s'%c[1] if a else ''}{' and ' if a and b else ''}{'−%s'%c[2] if b else ''})"
seen=set()
for pp in [x/10 for x in range(10,81)]:
    for n in [x/100 for x in range(50,451,2)]:
        cat=next((c for c in CAT if pp>=c[1] and n>=c[2]),None); F=tuple((c[0],pp<c[1],n<c[2]) for c in CAT if not(pp>=c[1] and n>=c[2])); s=(cat and cat[0],F)
        if s in seen: continue
        seen.add(s); fs=[falta(next(c for c in CAT if c[0]==a),b,d) for a,b,d in F]
        e1=(f"Con <b>+§1 / −§2 G</b> entra como mucho en <b>{cat[0]}</b>." if cat else "Con +§1 / −§2 G <b>no llega ni a Normal</b>.")+(f" No entra en {' ni en '.join(f[0] for f in fs)}." if fs else "")+"<br>Si +§3 G es su <b>carga límite (DLL)</b>, debe aguantar <b>+§4 G</b> sin colapsar (<b>DUL = DLL × §5</b>)."
        e2=(f"With <b>+§1 / −§2 G</b> the highest category it meets is <b>{cat[0]}</b>." if cat else "With +§1 / −§2 G it <b>does not even meet Normal</b>.")+(f" It does not meet {' or '.join(f[1] for f in fs)}." if fs else "")+"<br>If +§3 G is its <b>design limit load (DLL)</b>, it must withstand <b>+§4 G</b> without collapsing (<b>DUL = DLL × §5</b>)."
        t(p,e1,e2)
cap=" Capacidad en <b>ampere-hours</b>: Ah ÷ consumo = horas (en teoría; con frío, menos)."; cen=" Capacity is in <b>ampere-hours</b>: Ah ÷ current drawn = hours (in theory; less when cold)."
k(p,"<b>Paralelo</b>: misma tensión (12 V), se <b>suman los Ah</b>."+cap,"<b>Parallel</b>: same voltage (12 V), the <b>Ah add up</b>."+cen)
k(p,"<b>Serie</b>: se <b>suman los voltios</b> (24 V), mismos Ah."+cap,"<b>Series</b>: the <b>volts add up</b> (24 V), same Ah."+cen)
k(p,"En paralelo (si no, en serie)","In parallel (otherwise in series)")
t(p,"Alternador ON: el <b>amperímetro de cero central</b> marca <b>+</b> (la batería se carga); el <b>loadmeter</b> marca lo que da el alternador (§1 A).","Alternator ON: the <b>centre-zero ammeter</b> reads <b>+</b> (the battery is charging); the <b>loadmeter</b> shows the alternator output (§1 A).")
t(p,"Alternador OFF: la <b>batería alimenta todo</b>: cero central en <b>− §1 A</b> (descarga) y loadmeter a §2. Desconecta lo no esencial: la batería dura poco.","Alternator OFF: the <b>battery feeds everything</b>: the centre-zero ammeter reads <b>− §1 A</b> (discharge) and the loadmeter reads zero. Switch off non-essential loads: the battery will not last long.")
k(p,"Ala en la marca L = <b>3 °/s</b> (360° en 2 min). Bola centrada: coordinado. Alabeo necesario ≈ TAS/10 + 7.","Wing on the L mark = <b>3 °/s</b> (360° in 2 min). Ball centred: coordinated. Bank required ≈ TAS/10 + 7.")
k(p,"La bola cae hacia <b>dentro</b> del viraje (derecha): demasiado alabeo para el régimen o poco pie. <b>Pisa la bola</b>: más pie derecho.","The ball falls to the <b>inside</b> of the turn (right): too much bank for the rate of turn, or not enough rudder. <b>Step on the ball</b>: more right rudder.")
k(p,"La bola sale hacia <b>fuera</b> (izquierda): demasiado pie derecho. Pisa la bola: pie izquierdo (menos derecho).","The ball moves to the <b>outside</b> (left): too much right rudder. Step on the ball: left rudder (less right).")
k(p,"Sin alabeo, la fuerza centrífuga lleva la bola hacia <b>fuera</b>: <b>avión a la derecha, bola a la izquierda</b> (pregunta del trial 9).","With no bank, centrifugal force carries the ball to the <b>outside</b>: <b>needle right, ball left</b> (trial 9 question).")
for h,b,x,e in [("Resbale (slip) en viraje a la derecha","Slip in a right turn","La bola cae",0),]: pass
def cab(es,en):
    for src,dst in list(K['021'].items()):
        if src.startswith(es[1]): k(p,f"<b>{es[0]}.</b> {src}",f"<b>{en}.</b> {dst}")
cab(("Resbale (slip) en viraje a la derecha","La bola cae"),"Slip in a right turn"); cab(("Derrape (skid) en viraje a la derecha","La bola sale"),"Skid in a right turn"); cab(("En tierra, virando a la derecha","Sin alabeo, la"),"On the ground, turning right"); cab(("Viraje coordinado rate 1 a la izquierda","Ala en la marca L"),"Coordinated rate 1 turn to the left")
t(p,"Ángulo de pala §1° · ángulo de la hélice (helix) §2° · AoA §3°","Blade angle §1° · helix angle §2° · AoA §3°")
t(p,"Ángulo de pala §1° · ángulo de la hélice (helix) §2° · AoA -§3°","Blade angle §1° · helix angle §2° · AoA −§3°")
k(p,"<b>En bandera</b>: palas casi a 90°, de canto al aire: sin tracción y la mínima resistencia; la hélice deja de girar. Tras un fallo de motor en un bimotor.","<b>Feathered</b>: blades at almost 90°, edge-on to the airflow: no thrust and minimum drag; the propeller stops turning. Used after an engine failure on a twin.")
t(p,"<b>Velocidad constante</b>: el governor mantiene <b>§1 rpm</b> cambiando el paso: a más TAS, paso más grueso (§2°); el AoA se queda en ≈ §3°. La potencia se fija con el <b>MAP</b>.","<b>Constant speed</b>: the governor holds <b>§1 rpm</b> by changing the pitch: the higher the TAS, the coarser the pitch (§2°); the AoA stays at ≈ §3°. Power is set with the <b>MAP</b>.")
for es,en in [("AoA muy alto: <b>demasiado grueso</b>, la pala casi entra en pérdida (despegue con hélice de crucero).","Very high AoA: <b>too coarse</b>, the blade is close to stalling (take-off with a cruise propeller)."),("AoA <b>negativo</b>: la hélice no tira, molinea y puede embalarse (picado).","<b>Negative</b> AoA: the propeller produces no thrust, it windmills and can overspeed (dive)."),("AoA cerca del óptimo (§2–§3°): eficiente. Solo pasa a <b>una</b> combinación de TAS y rpm, normalmente la de crucero.","AoA close to optimum (§2–§3°): efficient. This happens at only <b>one</b> combination of TAS and rpm, normally cruise."),("AoA por encima del óptimo: poco eficiente.","AoA above optimum: inefficient.")]:
    t(p,"<b>Paso fijo</b> (§1°): el AoA depende de la <b>TAS y las rpm</b>. "+es,"<b>Fixed pitch</b> (§1°): the AoA depends on <b>TAS and rpm</b>. "+en)
mx=" Al subir sin tocar la mezcla, el aire es menos denso → la mezcla se va hacia la <b>izquierda (rica)</b>."; me=" If you climb without adjusting the mixture, the air is less dense → the mixture moves to the <b>left (rich)</b>."
for es,en in [("<b>Demasiado rica</b>: casi no arde (límite ~8:1).","<b>Too rich</b>: it hardly burns (limit ~8:1)."),("<b>Rica</b> (exceso de combustible): el combustible sobrante <b>enfría</b> el cilindro; se usa a más del 75 % de potencia y en el despegue.","<b>Rich</b> (excess fuel): the surplus fuel <b>cools</b> the cylinder; used above 75 % power and for take-off."),("<b>Rica, cerca de best power</b> (~12,5:1): la potencia máxima.","<b>Rich, near best power</b> (~12.5:1): maximum power."),("<b>Químicamente correcta</b> (~15:1): la <b>EGT es máxima</b>. Por eso la EGT sirve para ajustar la mezcla.","<b>Chemically correct</b> (~15:1): <b>EGT is at its peak</b>. That is why EGT is used to set the mixture."),("<b>Pobre</b> (exceso de aire): menos consumo, más temperatura de cilindro y riesgo de detonación a mucha potencia.","<b>Lean</b> (excess air): lower fuel consumption, higher cylinder temperature and a risk of detonation at high power."),("<b>Demasiado pobre</b>: casi no arde (límite ~20:1).","<b>Too lean</b>: it hardly burns (limit ~20:1).")]: k(p,es+mx,en+me)
for es,en in [("<b>Hielo formándose</b> en el venturi y la mariposa: las rpm caen poco a poco (paso fijo) o cae el MAP (velocidad constante). Pulsa «Aplicar carb heat».","<b>Ice forming</b> in the venturi and at the throttle valve: rpm drops slowly (fixed pitch) or MAP drops (constant speed). Press “Apply carb heat”."),
 ("Sin hielo: rpm estables. Pulsa «Aplicar carb heat» para ver qué pasa.","No ice: steady rpm. Press “Apply carb heat” to see what happens."),
 ("<b>Con hielo</b>: al aplicar la calefacción las rpm <b>caen primero</b> (aire caliente menos denso y agua del hielo fundido) y <b>luego suben</b> al limpiarse el carburador. Al quitarla, vuelven a las rpm normales.","<b>With ice</b>: when carb heat is applied, rpm <b>drops first</b> (less dense hot air plus water from the melted ice) and <b>then rises</b> as the carburettor clears. When it is removed, rpm returns to normal."),
 ("<b>Sin hielo</b>: las rpm <b>caen y se quedan bajas</b> (aire caliente, menos denso: menos potencia). Por eso no se deja puesta y se quita para despegar y en final, por si hay go-around.","<b>No ice</b>: rpm <b>drops and stays low</b> (hot, less dense air: less power). That is why it is not left on, and it is removed for take-off and on final in case of a go-around."),
 ("Las dos agujas en verde. Presión y temperatura van unidas: si una se mueve, mira la otra.","Both needles in the green. Pressure and temperature go together: if one moves, check the other."),
 ("<b>Sube primero la temperatura</b>: menos aceite hace el mismo trabajo. La presión aguanta… hasta que el nivel es crítico y <b>cae de golpe</b>.","<b>Temperature rises first</b>: less oil does the same work. Pressure holds… until the level is critical and it <b>drops suddenly</b>."),
 ("<b>Presión ↓ y temperatura ↑</b>: los dos síntomas de pérdida de aceite. Si además la presión <b>fluctúa</b>: problema en la lubricación. <b>Aterrizar lo antes posible</b>.","<b>Pressure ↓ and temperature ↑</b>: the two symptoms of oil loss. If the pressure also <b>fluctuates</b>: a lubrication problem. <b>Land as soon as possible</b>."),
 ("Presión baja pero <b>temperatura normal y estable</b>: casi seguro es el indicador o el sensor. Vigila las dos y aterriza para revisarlo.","Low pressure but <b>normal, steady temperature</b>: almost certainly the gauge or the sensor. Monitor both and land to have it checked."),
 ("<b>Mucha potencia y poca velocidad</b> con OAT alta: temperatura de aceite y CHT altas. Baja el morro (más velocidad), reduce potencia, enriquece y abre cowl flaps.","<b>High power and low speed</b> with a high OAT: high oil temperature and CHT. Lower the nose (more speed), reduce power, enrich the mixture and open the cowl flaps."),
 ("La presión debe subir en unos <b>30 s</b>. Si no sube: <b>parar el motor</b> y avisar al mecánico.","Pressure must rise within about <b>30 s</b>. If it does not: <b>shut down the engine</b> and tell the mechanic."),
 ("<b>Fino</b> (β pequeño): la pala está casi plana respecto al plano de giro, como la <b>1ª marcha</b> o una rosca fina: <b>avanza poco por vuelta</b> y deja subir las rpm. Con poca TAS el viento relativo llega casi plano (φ pequeño), así que un β pequeño deja un AoA de ≈ 4°. <b>Despegue, ascenso y final.</b>","<b>Fine</b> (small β): the blade is almost flat relative to the plane of rotation, like <b>1st gear</b> or a fine thread: it <b>advances little per turn</b> and lets the rpm rise. At low TAS the relative airflow is almost flat (small φ), so a small β gives an AoA of ≈ 4°. <b>Take-off, climb and final.</b>"),
 ("<b>Grueso</b> (β grande): la pala está más inclinada, como la <b>5ª marcha</b> o una rosca gruesa: <b>avanza mucho por vuelta</b>. Con TAS alta el viento relativo llega más inclinado (φ grande), así que hace falta un β grande para seguir con ≈ 4° de AoA. <b>Crucero y picado.</b>","<b>Coarse</b> (large β): the blade is set at a steeper angle, like <b>5th gear</b> or a coarse thread: it <b>advances a lot per turn</b>. At high TAS the relative airflow arrives at a steeper angle (large φ), so a large β is needed to keep an AoA of ≈ 4°. <b>Cruise and dive.</b>"),
 ("<b>En bandera</b> (β ≈ 90°): la pala queda <b>de canto</b> al viento (AoA ≈ 0): ni tracción ni resistencia. Se ve de frente como una línea. Se usa tras un fallo de motor en un bimotor; sin bandera la pala iría a fino y molinearía.","<b>Feathered</b> (β ≈ 90°): the blade is <b>edge-on</b> to the airflow (AoA ≈ 0): no thrust and minimum drag. Seen from the front it looks like a line. Used after an engine failure on a twin; without feathering, the blade would go to fine pitch and windmill.")]: k(p,es,en)
# visores 3D de sistemas
TY={"clear":("Clear ice","Las gotas tardan en congelarse y el agua corre hacia atrás: hielo transparente, duro, pesado, con <b>cuernos</b> que destrozan el flujo.","The droplets freeze slowly and the water runs back: clear, hard, heavy ice with <b>horns</b> that wreck the airflow."),"rime":("Rime ice","Las gotas se hielan al momento y atrapan aire: hielo blanco, quebradizo, en punta en el borde de ataque.","The droplets freeze instantly and trap air: white, brittle ice, pointed at the leading edge."),"mixed":("Mixed ice","Mezcla de claro y opaco.","A mix of clear and rime.")}
J={}
v='viz'
for sg in ('-',''):
  for n,es,en in TY.values():
    for a,b in (("gotas pequeñas","small droplets"),("gotas grandes","large droplets"),("gotas muy grandes (SLD / lluvia engelante)","very large droplets (SLD / freezing rain)")):
      for s1,s2 in (("ligero","light"),("moderado","moderate"),("severo","severe")):
        sld=a.startswith("gotas muy"); t(v,f"<b>{n}</b> a {sg}§1 °C con {a}: engelamiento {s1}. {es}"+(" Las gotas grandes impactan <b>más atrás</b>, incluso fuera de la zona protegida." if sld else ""),f"<b>{n}</b> at {sg}§1 °C with {b}: {s2} icing. {en}"+(" Large droplets strike <b>further back</b>, even beyond the protected area." if sld else ""))
for e,g in (("",""),("Está en el tope de paso corto."," It is on the fine-pitch stop."),("Está en el tope de paso largo."," It is on the coarse-pitch stop.")):
    for m in ('','-'):
        for tx,te in ((" Tracción <b>§8 %</b> de la estática en paso corto."," Thrust is <b>§8 %</b> of static thrust in fine pitch."),("","")):
            t(v,"<b>Gobernador</b>: mantiene §1 rpm y ajusta el ángulo de pala para que α ≈ §2°. Al subir la TAS, φ crece y el gobernador <b>alarga el paso</b> (más β); al bajar, lo acorta. α = β − φ = §3° − §4° = <b>"+m+"§5°</b>."+(" "+e if e else "")+tx,"<b>Governor</b>: it holds §1 rpm and adjusts the blade angle so that α ≈ §2°. As TAS rises, φ grows and the governor <b>coarsens the pitch</b> (more β); as TAS falls, it fines it off. α = β − φ = §3° − §4° = <b>"+m+"§5°</b>."+g+te)
for w,we in (("",""),(' <b style="color:#ff8a80">¡Por encima de la VMO!</b>',' <b style="color:#ff8a80">Above VMO!</b>'),(' <b style="color:#ff8a80">¡Por encima del MMO!</b>',' <b style="color:#ff8a80">Above MMO!</b>')):
  for lim in ("VMO §5 kt","MMO §5"):
    for cc,ce in (("",""),(" → <b>coffin corner</b> muy cerca"," → <b>coffin corner</b> very close")):
      for s in ('-',''):
        for q,qe in ((" qc/Ps = §9: el mecanismo divide qc por Ps, por eso no necesita la temperatura."," qc/Ps = §9: the mechanism divides qc by Ps, so it does not need the temperature."),*[(f" <b>{f}</b> desde §9 ft: indica <b>M §10</b> (real §11) → {r}.",f" <b>{fe}</b> from §9 ft: it reads <b>M §10</b> (actual §11) → {re_}.") for f,fe in (("Estática obstruida","Static blocked"),("Pitot obstruido","Pitot blocked")) for r,re_ in (("marca de menos","under-reads"),("marca de más","over-reads"),("igual","same"))]):
          t(v,f"FL§0 · IAS <b>§1 kt</b> · <b>M §2</b> · TAS §3 kt · SAT {s}§4 °C.{w} Límite que manda aquí: {lim} (cruce a §6 ft). Margen de buffet: M §7 – §8{cc}.{q}",f"FL§0 · IAS <b>§1 kt</b> · <b>M §2</b> · TAS §3 kt · SAT {s}§4 °C.{we} Limiting speed here: {lim} (crossover at §6 ft). Buffet margin: M §7 – §8{ce}.{qe}")
for h in 'NS': t(v,f"Latitud magnética <b>§1° {h}</b>: tg dip = §2 × tg §3° → <b>dip §4°</b>. La brújula solo usa la componente horizontal <b>H</b> (verde), que aquí es el <b>§5 %</b> de la del ecuador: cuanto más cerca del polo, menos fuerza directriz y más errores.",f"Magnetic latitude <b>§1° {h}</b>: tan dip = §2 × tan §3° → <b>dip §4°</b>. The compass uses only the horizontal component <b>H</b> (green), which here is <b>§5 %</b> of its value at the equator: the closer to the pole, the weaker the directive force and the larger the errors.")
k(v,"sen(dip) = 2·sen(latitud)","sin(dip) = 2·sin(latitude)"); k(v,'<span class="v3l">Motor</span>','<span class="v3l">Engine</span>')

# ---------- 061 / 062 ----------
p='061'
t(p,"§1 NM volados · TKE §2°","§1 NM flown · TKE §2°")
for a,b in (("IZQUIERDA","LEFT"),("DERECHA","RIGHT")):
    al,bl=a.lower(),b.lower()
    t(p,f"TKE = §1 × §2 ÷ §3 = <b>§4°</b> · CA = §5 × §6 ÷ §7 = <b>§8°</b>. Viras siempre hacia el track: a la <b>{a}</b>.",f"TKE = §1 × §2 ÷ §3 = <b>§4°</b> · CA = §5 × §6 ÷ §7 = <b>§8°</b>. You always turn towards the track: to the <b>{b}</b>.")
    t(p,f"<b>Paralelo:</b> viras <b>§1° a la {al}</b> (= TKE). Dejas de separarte, pero sigues §2 NM fuera.",f"<b>Parallel:</b> turn <b>§1° {bl}</b> (= TKE). You stop diverging, but you are still §2 NM off track.")
    d=f"<b>Doble TKE:</b> viras <b>§1° a la {al}</b>. Recuperas el track en otras §2 NM (el mismo tiempo que tardaste en salir) y entonces viras §3° al otro lado."; de=f"<b>Double TKE:</b> turn <b>§1° {bl}</b>. You regain the track after another §2 NM (the same time it took to drift off) and then turn §3° the other way."
    t(p,d,de); t(p,d+" <b>Ojo:</b> ya has pasado la mitad del tramo, no llegarías antes de B: usa TKE + CA.",de+" <b>Watch out:</b> you are already past the halfway point and would not regain track before B: use TKE + CA.")
    t(p,f"<b>Directo a B:</b> viras <b>TKE + CA = §1 + §2 = §3° a la {al}</b>.",f"<b>Direct to B:</b> turn <b>TKE + CA = §1 + §2 = §3° {bl}</b>.")
t(p,"A §1° la misma diferencia de longitud mide un §2 % de lo que mide en el ecuador.","At §1° the same change of longitude is §2 % of its length at the equator.")
k(p,"Muy cerca del polo los meridianos casi se tocan: muchos grados son muy pocas millas.","Very close to the pole the meridians almost touch: many degrees are very few miles.")
k(p,"En el ecuador, 1° de longitud = 60 NM (es el único paralelo que es great circle).","At the equator, 1° of longitude = 60 NM (it is the only parallel that is a great circle).")
for a,b in (("Viento de cara: GS &lt; TAS","Headwind: GS &lt; TAS"),("Viento de cola: GS &gt; TAS","Tailwind: GS &gt; TAS"),("Sin viento: GS = TAS","No wind: GS = TAS")): k(p,a+" · en altura la TAS es mayor que la IAS",b+" · at altitude TAS is higher than IAS")
t(p,"§1 kt de cola","§1 kt tailwind"); t(p,"§1 kt de cara","§1 kt headwind")
for a,b in (("",""),(' · <b class="fail">más empinado que §10°</b>',' · <b class="fail">steeper than §10°</b>'),(" · más suave que §10°"," · shallower than §10°")):
    t(p,"§1 NM a §2 NM/min = <b>§3 min</b> · §4 ft ÷ §5 = <b>§6 ft/min</b>. Gradiente ≈ (§7 ÷ §70) ÷ §8 = <b>§9°</b>"+a+". Para §11° a §12 kt: ROD ≈ GS × §13 = §14 ft/min.","§1 NM at §2 NM/min = <b>§3 min</b> · §4 ft ÷ §5 = <b>§6 ft/min</b>. Gradient ≈ (§7 ÷ §70) ÷ §8 = <b>§9°</b>"+b+". For §11° at §12 kt: ROD ≈ GS × §13 = §14 ft/min.")
k(p,"+ poco giro extra hasta ver el Sol","+ a little extra rotation until the Sun is back"); k(p,"+ mucho giro extra hasta ver el Sol","+ more extra rotation until the Sun is back")
k(p,"avance por la órbita en un día: pequeño (va lento)","distance along the orbit in one day: small (slow)"); k(p,"avance por la órbita en un día: grande (va rápido)","distance along the orbit in one day: large (fast)")
k(p,"<b>Julio (afelio):</b> avanza menos → el giro extra es pequeño → el día solar aparente es <b>más corto</b> que la media. Por eso se usa el día solar medio (24 h fijas).","<b>July (aphelion):</b> the Earth moves less along its orbit → the extra rotation is small → the apparent solar day is <b>shorter</b> than the mean. That is why the mean solar day (a fixed 24 h) is used.")
k(p,"<b>Enero (perihelio):</b> la Tierra avanza más por la órbita en un día → tiene que girar <b>más</b> de 360° para volver a ver el Sol en el meridiano → el día solar aparente es <b>MÁS LARGO</b> que la media.","<b>January (perihelion):</b> the Earth moves further along its orbit in one day → it must rotate <b>more</b> than 360° to bring the Sun back to the meridian → the apparent solar day is <b>LONGER</b> than the mean.")
for f1,f2 in (("§2","§2"),("§2.§4","§2.§4")):
  for u in ("m","cm"): t(p,"λ = c ÷ f = §1 ÷ "+f1+" MHz = <b>§3 "+u+"</b>. Cuanto <b>más alta</b> la frecuencia, <b>más corta</b> la onda (y más energía).","λ = c ÷ f = §1 ÷ "+f2+" MHz = <b>§3 "+u+"</b>. The <b>higher</b> the frequency, the <b>shorter</b> the wavelength (and the more energy).")
US=[("SSR: interrogación","SSR: interrogation"),("SSR: respuesta del transpondedor","SSR: transponder reply"),("NDB alto / radio AM","high NDB / AM radio"),("—","—"),("NDB (190–1.750 kHz)","NDB (190–1,750 kHz)"),("VOR / ILS (108–117,975)","VOR / ILS (108–117.975)"),("radar","radar"),("DME","DME"),("comunicaciones de largo alcance","long-range communications"),("radio FM (88–108)","FM radio (88–108)"),("VHF COM (118–136,975)","VHF COM (118–136.975)")]
MO=[("AM: cambia la AMPLITUD, la frecuencia fija","AM: the AMPLITUDE changes, the frequency is fixed"),("FM: cambia la FRECUENCIA, la amplitud fija","FM: the FREQUENCY changes, the amplitude is fixed"),("Pulsos: la portadora se interrumpe","Pulses: the carrier is switched on and off"),("portadora sin modular","unmodulated carrier")]
src=open(os.path.join(R,'..','..','s','061.html'),encoding='utf8').read()
for a,b in US:
    for c,d in MO: k(p,f"· uso: {a} · {c}",f"· use: {b} · {d}")
k(p,"▶ DME: slant range (la hipotenusa) y la GS","▶ DME: slant range (the hypotenuse) and GS")
for a,b in ((" — <b>grande</b>: estás alto y cerca."," — <b>large</b>: you are high and close."),(" — despreciable: lejos de la estación vale como distancia horizontal."," — negligible: far from the station it can be used as horizontal distance.")):
    t(p,"Slant = √(§1² + §2²) = <b>§3 NM</b>. Error frente a la distancia real: §4 NM"+a,"Slant = √(§1² + §2²) = <b>§3 NM</b>. Error compared with the true distance: §4 NM"+b)
t(p,"<b>Encima de la estación:</b> el DME marca §1 NM, que es tu <b>altura</b> (§2 ft ÷ §3). ★ Pregunta típica.","<b>Overhead the station:</b> the DME reads §1 NM, which is your <b>height</b> (§2 ft ÷ 6,080). ★ Typical question.")
for a,b in (("Lejos: casi exacto ✔","Far away: almost exact ✔"),("Cerca y alto: la lectura <b>cae</b> porque la distancia oblicua ya casi no cambia ✘","Close and high: the reading <b>drops</b> because the slant range hardly changes ✘")):
    t(p,"Vuelas <b>directo hacia</b> la estación a §1 kt de GS real. El DME calcula <b>§2 kt</b>. "+a,"You fly <b>directly towards</b> the station at a true GS of §1 kt. The DME computes <b>§2 kt</b>. "+b)
t(p,"Vuelas un <b>arco DME</b> a §1 kt de GS real: la distancia a la estación <b>no cambia</b>, así que el DME calcula <b>§2 kt</b>. ★ En un arco DME la GS del DME <b>no vale</b>.","You fly a <b>DME arc</b> at a true GS of §1 kt: the distance to the station <b>does not change</b>, so the DME computes <b>§2 kt</b>. ★ On a DME arc the DME GS is <b>not valid</b>.")

# ---------- 050 (METAR/TAF) ----------
k(v,"<b>NSW</b>: se acaba el tiempo significativo.","<b>NSW</b>: the significant weather ends.")
k(v,"<b>BECMG</b>: cambio <b>gradual y duradero</b>; lo que sigue se queda al final del periodo.","<b>BECMG</b>: a <b>gradual, lasting</b> change; what follows prevails from the end of the period.")
k(v,"<b>Pronóstico</b> de aeródromo (TAF).","Aerodrome <b>forecast</b> (TAF).")
for a,b in (("máxima","Maximum"),("mínima","Minimum")):
    for s in ('','-'): t(v,f"Temperatura <b>{a} de {s}§1 °C</b> prevista el día §2 a las §3:§4 UTC.",f"<b>{b} temperature {s}§1 °C</b> forecast on day §2 at §3:§4 UTC.")
# ---------- 090 ----------
p='090'
for a,b in (("§2 NM menos de lo real","§2 NM less than the actual range"),("igual porque h1 = 0","the same because h1 = 0")):
    t(p,"Error típico: olvidar la antena de tierra. Con solo 1.23√h2 saldrían <b>§1 NM</b>, "+a+". Atajo sin antena: 12 × √FL§4 ≈ §5 NM.","Typical mistake: forgetting the ground antenna. With 1.23√h2 alone you would get <b>§1 NM</b>, "+b+". Shortcut without the antenna: 12 × √FL§4 ≈ §5 NM.")
t(p,"1,23 × (√§1 + √§2) = 1,23 × (§3 + §4) = §5 NM. Trampas: solo la antena del avión (§6), raíz de la suma (§7), olvidar el 1,23 (§8). Las dos alturas en pies AMSL; se suman las raíces, no las alturas.","1.23 × (√§1 + √§2) = 1.23 × (§3 + §4) = §5 NM. Traps: aircraft antenna only (§6), root of the sum (§7), forgetting the 1.23 (§8). Both heights in feet AMSL; add the roots, not the heights.")
for a,b,c in (("pass","en alcance","in range"),("fail","fuera","out of range")):
    x='§1 × (√§2 + √§3) = §4 × (§5 + §6) = <span style="color:var(--magenta)">§7 NM</span> · %s a §8 NM: <span class="'+a+'">%s</span>'; t(p,x%("avión",b),x.replace(" · %s a §8"," · aircraft at §8").replace("%s",c))
k(p,"fuera: bajo el horizonte","out of range: below the horizon"); k(p,"te oyen","they hear you")
for r in ("¡Perfecto!",): pass
for i,o in ((2,"2nd"),(3,"3rd"),(4,"4th"),(5,"5th"),(6,"6th")): k(p,f"Bien. Ahora la {i}.ª.",f"Correct. Now the {o}.")
for i,o,n in ((1,"1st","Distress"),(2,"2nd","Urgency"),(3,"3rd","Direction finding"),(4,"4th","Flight safety"),(5,"5th","Meteorological"),(6,"6th","Flight regularity")): k(p,f"No: la {i}.ª es {n}.",f"No: the {o} is {n}.")
k(p,"(hacia abajo: no siempre se redondea hacia arriba)","(down: it is not always rounded up)"); k(p,"ATC dirá:","ATC will say:")
P90=[["· ★ Atajo: 12 × √FL = 12 × √{} = 12 × {} = {} NM (sale de 1,23 × √(FL × 100)).","· ★ Shortcut: 12 × √FL = 12 × √$1 = 12 × $2 = $3 NM (it comes from 1.23 × √(FL × 100))."],["· 1,23 × (√{} + √{}) = 1,23 × ({} + {}) = {} NM. Trampas: solo la antena del avión ({}), raíz de la suma ({}), olvidar el 1,23 ({}). Las dos alturas en pies AMSL; se suman las raíces, no las alturas.","· 1.23 × (√$1 + √$2) = 1.23 × ($3 + $4) = $5 NM. Traps: aircraft antenna only ($6), root of the sum ($7), forgetting the 1.23 ($8). Both heights in feet AMSL; add the roots, not the heights."],["· Al medio minuto más próximo: {}:{}:{} → {s}.","· To the nearest half minute: $1:$2:$3 → $4."]]
k(p,"EC-XYZ, incorpórese a viento en cola derecha pista 27, QNH 1015.","EC-XYZ, join right-hand downwind runway 27, QNH 1015.")
k(p,"Viento en cola derecha pista 27, QNH 1015, EC-XYZ.","Right-hand downwind runway 27, QNH 1015, EC-XYZ.")
k(p,"Ejemplo Torre, EC-XYZ, sobre November, 2.000 pies, información Bravo, para aterrizar.","Example Tower, EC-XYZ, over November, 2000 feet, information Bravo, for landing.")
k(p,"Bien. Ahora la 2.ª.","Correct. Now the 2nd."); k(p,"No: la 1.ª es Distress.","No: the 1st is Distress."); k(p,"No: la 2.ª es Urgency.","No: the 2nd is Urgency.")

if __name__=='__main__':
    for f in K:
        P=os.path.join(R,f+'.json'); raw=open(P,encoding='utf8').read(); d=json.loads(raw); a=len(d.get('k',{})),len(d.get('t',{}))
        d.setdefault('k',{}).update(K[f]); d.setdefault('t',{}).update(T[f])
        # frases sin etiquetas: también como texto suelto (títulos, rótulos de dibujos)
        d.setdefault('a',{}).update({x:y for x,y in K[f].items() if '<' not in x and '&' not in x})
        if f=='090': d['p']=[x for x in d.get('p',[]) if x[0] not in [y[0] for y in P90]]+P90
        ind=1 if raw.startswith('{\n') else None
        open(P,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')) if ind is None else json.dumps(d,ensure_ascii=False,indent=ind))
        print(f,'k',a[0],'→',len(d['k']),'· t',a[1],'→',len(d['t']))
    # frases y preguntas de los visores (tools/web/en-frases.json): "s" = trozos de frase para las dos fases, "viz" = frases enteras, "0xx" = de una asignatura
    F=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'en-frases.json'),encoding='utf8'))
    for f,D in F.items():
        P=os.path.join(R,('atpl' if f=='s' else f)+'.json'); d=json.load(open(P,encoding='utf8')); sec='s' if f=='s' else 'k'; n=len(d.setdefault(sec,{})); d[sec].update(D)
        if f!='s': d.setdefault('a',{}).update({x:y for x,y in D.items() if '<' not in x and '&' not in x})
        open(P,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,separators=(',',':'))); print(f,sec,n,'→',len(d[sec]))
