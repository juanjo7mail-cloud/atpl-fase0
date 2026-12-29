# WebKit antes/después con visores 3D incluidos y pantalla táctil simulada (reglas any-pointer:coarse aplicadas a mano)
import sys,time,re; sys.path.insert(0,'/tmp'); from wk import W
css=re.search(r'@media \(any-pointer:coarse\)\{(.*)\}\s*$',open('/home/claude/atpl-fase0/skin.css').read(),re.S).group(1)
w=W(1180,820)
try:
    for n,port,c in (('antes',8094,''),('ahora',8093,css)):
        for sub,lo in (('061','lo-062.02.03'),):
            u=f'http://localhost:{port}/s/{sub}.html'; w.go(u); w.js("localStorage.setItem('f0:devNote','1');localStorage.setItem('f0:lang','en');localStorage.setItem('f0:plan','13')"); w.go(u); time.sleep(4)
            w.js("var s=document.createElement('style');s.textContent=arguments[0];document.head.appendChild(s);var d=document.getElementById(arguments[1]);d.open=true;d.scrollIntoView();window.__d=d",c,lo); time.sleep(2)
            w.js("window.G=[];window.Y=scrollY;window.E=Y+__d.offsetHeight-800;var l=0;(function f(t){if(l)G.push(t-l);l=t;if(Y<E)scrollTo(0,Y+=40);requestAnimationFrame(f)})(performance.now())"); time.sleep(14)
            g=w.js("return G.slice()"); y=w.js("return Y>=E"); s=sorted(g); print(n,sub,'fotogramas en 14 s',len(g),'mediana',round(s[len(s)//2]),'p90',round(s[int(len(s)*.9)]),'peor',round(s[-1]),'s con parón>250ms',round(sum(x for x in g if x>250)/1000,1),'acabó',y,flush=True)
finally: w.end()
