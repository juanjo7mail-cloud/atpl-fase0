const l=require('/home/claude/pw/lib');(async()=>{const b=await l.launch();const S=process.argv[2]||'x';
const open=async(o,pre)=>{const c=await l.ctx(b,o);await c.route(/vendor\/supabase\.js/,r=>r.fulfill({path:'/home/claude/atpl-fase0/vendor/supabase.js',contentType:'application/javascript'}));await c.addInitScript(x=>{if(window.top===window&&!sessionStorage.i){sessionStorage.i=1;for(const k in x)localStorage.setItem(k,x[k])}},Object.assign({'f0:tab':o.tab||'test'},pre||{}));const p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(e.message.slice(0,200)));await p.goto('http://localhost:8080/');await p.waitForTimeout(2500);return p};
const sh=async(p,n)=>p.screenshot({path:`/tmp/z_${n}.png`});
for(const [w,h,lang,plan,n] of [[1180,820,'es','9','a'],[820,1180,'en','9','b'],[1440,900,'en','13','c'],[390,844,'es','9','d']]){
 const p=await open({w,h,lang,plan});await sh(p,n+'home');await p.evaluate(()=>{const v=document.querySelector('#v-test');v.scrollTo(0,99999)});await p.waitForTimeout(700);await sh(p,n+'homeb');
 console.log(n,JSON.stringify(await p.evaluate(()=>{const f=document.querySelector('#v-test .sfoot').getBoundingClientRect();return{login:!$('#login').hidden,foot:Math.round(f.height),over:document.documentElement.scrollWidth-innerWidth,h1:document.querySelectorAll('h1').length}})),p.er);
 for(const k of ['050','021','081']){await p.evaluate(k=>show(k),k);await p.waitForTimeout(4500);const f=p.frames().find(f=>f.url().includes('/s/'+k));await sh(p,n+k);
 await f.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(900);await f.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(500);await sh(p,n+k+'b');
 console.log(n,k,JSON.stringify(await f.evaluate(()=>{const q=document.querySelectorAll('.sfoot');return{n:q.length,h:Math.round(q[0].getBoundingClientRect().height),pp:q[0].querySelector('.sfa a').href,over:document.documentElement.scrollWidth-innerWidth}})),'capa ext:',await p.evaluate(k=>document.querySelectorAll('#v-'+k+' .sfoot').length,k),p.er);}
 await p.context().close();}
const p=await open({w:1180,h:820,lang:'en',plan:'13',tab:'050'});console.log('arranque en 050 (caso del fallo): pies fuera',await p.evaluate(()=>document.querySelectorAll('#v-050 > .sfoot').length),p.er);
await b.close()})()
