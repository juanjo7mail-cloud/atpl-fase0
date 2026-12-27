const l=require('/home/claude/pw/lib');(async()=>{const b=await l.launch();
const V=c=>c.route(/vendor\/supabase\.js/,r=>r.fulfill({path:'/home/claude/atpl-fase0/vendor/supabase.js',contentType:'application/javascript'}));
const open=async(o,ls)=>{const c=await l.ctx(b,Object.assign({w:1180,h:820,lang:'es',plan:'9'},o));await V(c);await c.addInitScript(x=>{if(window.top===window&&!sessionStorage.i){sessionStorage.i=1;for(const k in x)localStorage.setItem(k,x[k])}},ls||{});const p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(e.message.slice(0,200)));await p.goto('http://localhost:8080/');await p.waitForTimeout(2500);await p.evaluate(()=>{window.L=()=>!$('#login').hidden;window.W=t=>new Promise(r=>setTimeout(r,t));setInterval(uAct,500)});return p};
let p=await open({});
console.log('inicio',JSON.stringify(await p.evaluate(async()=>{const o={login:L(),guest:guest(),avisos:['#news','#icaoGo','#devNote','#simGo'].filter(q=>$(q)&&!$(q).hidden)};GS.s=179;await W(2500);o.portadaTras3min=L();GS.s=0;show('poh');await W(200);o.poh=[L(),$('#lgWhy').textContent,$('#lgOut').textContent];$('#lgOut').click();o.cierra=!L();o.vista=current;$('#saveBtn').click();await W(100);o.entrar=[L(),$('#lgWhy').textContent];$('#lgOut').click();return o})),p.er);
await p.screenshot({path:'/tmp/g1.png'});
// test completo en 040
console.log('test',JSON.stringify(await p.evaluate(async()=>{const o={};show('040',{tab:'test',mode:'adaptive'});for(let i=0;i<60&&gsQuiz()!=='run';i++)await W(250);o.q=gsQuiz();GS.s=400;await W(2500);o.enMitad=L();return o})));
await p.screenshot({path:'/tmp/g2.png'});
const f=p.frames().find(f=>f.url().includes('/s/040'));
console.log('fin',await f.evaluate(async()=>{document.querySelectorAll('#quiz .q').forEach(q=>{const r=q.querySelector('input[type=radio]');if(r)r.click()});const b=document.getElementById('finishBtn');b.click();await new Promise(r=>setTimeout(r,900));if(document.getElementById('result').hidden)b.click();await new Promise(r=>setTimeout(r,900));return !document.getElementById('result').hidden}));
console.log(JSON.stringify(await p.evaluate(async()=>{const o={};await W(4000);o.leyendoCorreccion=L();o.n=GS.n;return o})));await p.screenshot({path:'/tmp/g3.png'});
await f.evaluate(()=>document.getElementById('againBtn').click());await p.waitForTimeout(1800);
console.log('2.º test',JSON.stringify(await p.evaluate(async()=>{const o={l:L(),t:$('#lgWhy').textContent,b:$('#lgOut').textContent};F0i18n.set('en');await W(300);o.en=[$('#lgT').textContent,$('#lgWhy').textContent,$('#lgOut').textContent,$('#lgIn').textContent,$('#lgUp').textContent];return o})));await p.screenshot({path:'/tmp/g4.png'});
console.log(JSON.stringify(await p.evaluate(async()=>{const o={};$('#login').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await W(300);o.portada=current==='test'&&!L();show('010');o.bloq=L();lgClose();
 // al registrarse se conserva lo hecho
 o.guardado=!!localStorage.getItem('f0:040');sb.rpc=()=>Promise.resolve({data:null,error:null});webRemote=()=>({getAll:async()=>({}),get:async()=>null,set:async(k,v)=>{(window.UP=window.UP||[]).push(k+':'+((v&&v.attempts||[]).length))}});await signedIn({id:'u1',email:'a@b.c',created_at:new Date().toISOString()},true).catch(e=>o.e=e.message);await W(1500);o.sube=window.UP;o.guest=guest();o.gin=$('#saveBtn').hidden;o.acct=!$('#acct').hidden;o.gs=localStorage.getItem('f0:guest');return o})),p.er);await p.context().close();
p=await open({},{'f0:tab':'021'});console.log('3 min leyendo',JSON.stringify(await p.evaluate(async()=>{const o={v:current};GS.s=178;await W(4500);o.login=L();return o})),p.er);await p.context().close();
p=await open({},{'f0:uid':'x','f0:tab':'021'});console.log('ya tenía cuenta',await p.evaluate(()=>[L(),$('#lgWhy').textContent,$('#lgOut').textContent]));await p.context().close();
// sueltas
const c=await l.ctx(b,{w:820,h:1180,lang:'en',plan:'13'});await V(c);p=await c.newPage();await p.goto('http://localhost:8080/s/050.html');await p.waitForTimeout(3500);await p.screenshot({path:'/tmp/g5.png'});await p.click('[data-tab="test"]');await p.waitForTimeout(1500);console.log('suelta→',p.url());await p.goto('http://localhost:8080/s/sop.html');await p.waitForTimeout(1500);console.log('sop→',p.url());
await b.close()})()
