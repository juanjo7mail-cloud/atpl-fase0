const l=require('/home/claude/pw/lib');(async()=>{const b=await l.launch();const er=[];
const st=p=>p.evaluate(()=>{const v=document.querySelector('video.tov');const c=[...document.querySelectorAll('#toHero,#toBar')].map(c=>c.id+' '+c.width+'x'+c.height);return JSON.stringify({i:F0Takeoff.info().video,n:F0Takeoff.perf.n,v:document.querySelectorAll('video').length,src:v&&v.currentSrc.split('/').pop(),host:v&&v.parentNode.className,t:v&&+v.currentTime.toFixed(1),p:v&&v.paused,op:v&&getComputedStyle(v).opacity,c})});
const close=p=>p.evaluate(()=>{const s=document.createElement("style");s.textContent="dialog,.wm,[role=dialog]{display:none!important}";document.head.append(s);document.querySelectorAll("dialog[open]").forEach(d=>d.close())});
for(const [port,plan,scheme,w,h] of [[8090,'13','light',1180,820],[8090,'9','dark',390,750],[8091,'13','light',1180,820]]){const c=await l.ctx(b,{w,h,lang:'en',plan,port});const p=await c.newPage();p.on('pageerror',e=>er.push(e.message));const con=[];p.on('response',r=>r.status()==404&&con.push(r.url()));await p.emulateMedia({colorScheme:scheme});
await p.goto('http://localhost:'+port+'/');await p.waitForTimeout(5000);await close(p);console.log('\n',port,plan,scheme,w,await st(p));await p.screenshot({path:`/tmp/hv_${port}_${plan}.png`});
await p.evaluate(()=>show('ops'));await p.waitForTimeout(2500);console.log('briefing',await st(p));await p.screenshot({path:`/tmp/hv_${port}_${plan}b.png`});
await p.evaluate(()=>show('010'));await p.waitForTimeout(4000);console.log('010',await st(p));
await p.evaluate(()=>show('test'));await p.waitForTimeout(1500);if(port==8090&&plan=='13'){await p.emulateMedia({colorScheme:'dark'});await p.waitForTimeout(2500);console.log('noche',await st(p));
 await p.evaluate(()=>{document.querySelector('video.tov').src='s/video/nada.mp4'});await p.waitForTimeout(3500);console.log('falla',await st(p))}
if(con.length)console.log('404',con);await c.close()}
await b.close();console.log('ERR',er)})()
