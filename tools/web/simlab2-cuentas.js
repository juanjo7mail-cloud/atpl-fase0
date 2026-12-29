// Simuladores de examen (031, 050, 061): cuentas contra soluciones independientes. node tools/web/simlab2-cuentas.js  (servidor en 8091)
const l=require('/home/claude/pw/lib');(async()=>{const b=await l.launch(),c=await l.ctx(b,{w:1180,h:820,lang:'es',plan:'13'}),p=await c.newPage();
await p.goto('http://localhost:8091/s/061.html');await p.waitForFunction(()=>window.F0EX);
const r=await p.evaluate(()=>{const X=F0EX,E=[],near=(n,a,b,t)=>{if(!(Math.abs(a-b)<=t))E.push(n+': '+a+' ≠ '+b)},R=Math.PI/180;let N=0;
 // 061: vectores en coordenadas este/norte, resueltos aparte
 for(let hd=7;hd<=360;hd+=31)for(const tas of [80,120,250,480])for(let wd=1;wd<=360;wd+=23)for(const k of [0,.2,.6]){const ws=Math.round(tas*k),e=Math.sin(hd*R)*tas-Math.sin(wd*R)*ws,n=Math.cos(hd*R)*tas-Math.cos(wd*R)*ws,gs=Math.hypot(e,n),tk=(Math.atan2(e,n)/R+360)%360,q=X.tri({md:'h',hd,tk:1,tas,wd,ws});N++;near('GS',q.gs,gs,1e-6);near('TRK',Math.abs(((q.tk-tk+540)%360)-180),0,1e-6);near('deriva',Math.sin(q.dr*R)*tas,-q.xw,1e-6);near('GS=TAS·cos−HW',tas*Math.cos(q.dr*R)-q.hw,gs,1e-6);
  const v=X.tri({md:'t',hd:1,tk,tas,wd,ws});if(Math.abs(q.dr)<89){near('HDG vuelta',Math.abs(((v.hd-hd+540)%360)-180),0,1e-6);near('GS vuelta',v.gs,gs,1e-6)}}
 // ejercicios que ya están en los apuntes
 {const q=X.tri({md:'h',hd:123,tas:225,wd:90,ws:30});near('ej 1 TRK 128',q.tk,128,.7);near('ej 1 GS 200',q.gs,200,1.5);const w=X.tri({md:'t',tk:340,tas:110,wd:20,ws:20});near('ej 2 HDG 347',w.hd,347,.6);near('ej 2 GS 94',w.gs,94,.8)}
 // 050: equilibrio de fuerzas y sentido del giro
 for(const h of ['n','s'])for(const m of ['r','l','a'])for(const z of ['hi','up','sea','land','nt'])for(const sp of [150,300,600])for(const la of [15,45,75]){const s={h,m,z,sp,la},w=X.wnd(s),q=X.frc(s,Object.assign({},w,{F:null}),0);N++;near('equilibrio x '+JSON.stringify(s),q.pg[0]+q.cf[0]+q.ce[0],0,1e-9);near('equilibrio y '+JSON.stringify(s),q.pg[1]+q.cf[1]+q.ce[1],0,1e-6);if(m==='l'&&!(w.V<w.Vg))E.push('baja no sub');if(m==='a'&&!(w.V>w.Vg))E.push('alta no super');if(w.F){const f=X.frc(s,w,1);if(!(f.u[1]<0))E.push('no cruza hacia la baja');if(h==='n'?!(w.dir<w.from):!(w.dir>w.from))E.push('giro');near('V sup',f.V,w.V*w.F[0],1e-9);
   // de dónde viene según la flecha dibujada
   near('rumbo flecha',(Math.atan2(-f.u[0],f.u[1])/R+360)%360,w.dir,1e-6)}}
 near('lat 30/60',X.wnd({h:'n',m:'r',z:'up',sp:300,la:30}).Vg/X.wnd({h:'n',m:'r',z:'up',sp:300,la:60}).Vg,1.732,.01);near('FL300',X.wnd({h:'n',m:'r',z:'hi',sp:300,la:45}).Vg/X.wnd({h:'n',m:'r',z:'up',sp:300,la:45}).Vg,2.7,.01);
 // 031: suma directa y mover carga
 for(const k of ['j','l']){const A=X.AC[k];for(let i=0;i<300;i++){const v={};A.st.forEach(s=>v[s.k]=Math.round(Math.random()*s.max));v.t=Math.round(Math.random()*v.f);const C=X.cgx(A,v);let m=A.E[0],M=A.E[0]*A.E[1];A.st.forEach(s=>{const q=v[s.k]*(s.px?84:1);m+=q;M+=q*s.arm});N++;near('TOM',C.TO.m,m,1e-6);near('CG',C.TO.cg,M/m,1e-9);near('LM',C.LD.m,m-v.t,1e-6);near('ZFM',C.Z.m,m-v.f,1e-6);near('MAC',C.TO.p,(M/m-A.LE)/A.MC*100,1e-9);
   const a=A.st.find(s=>s.k===A.mv[0]),b=A.st.find(s=>s.k===A.mv[1]),d=v[a.k]*.5,w=Object.assign({},v);w[a.k]-=d;w[b.k]+=d;near('mover',X.cgx(A,w).TO.cg-C.TO.cg,d*(b.arm-a.arm)/m,1e-9)}}
 return {casos:N,errores:E.length,E:E.slice(0,12)}});console.log(JSON.stringify(r,null,1));await b.close()})()
