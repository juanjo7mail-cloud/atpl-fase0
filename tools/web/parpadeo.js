// Graba todos los fotogramas que pinta el navegador en la cabecera y mide saltos. node parpadeo.js puerto [carpeta]
const l=require(process.env.PWLIB||'/home/claude/pw/lib'),fs=require('fs');const [,,port='8091',dir='/tmp/film'+port]=process.argv;fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await l.launch();for(const [n,w,h,plan,m] of [['pc-atpl-claro',1440,900,'13','light'],['pc-init-oscuro',1440,900,'9','dark'],['ipad-init-claro',820,1180,'9','light'],['iphone-atpl-oscuro',390,844,'13','dark']]){
const c=await l.ctx(b,{w,h,lang:'es',plan});await c.addInitScript(()=>{localStorage.setItem('f0:devNote','1');const f=()=>{const s=document.createElement('style');s.textContent='.sheet,dialog{display:none!important}';(document.head||document.documentElement).append(s)};document.documentElement?f():new MutationObserver((m,o)=>{if(document.documentElement){o.disconnect();f()}}).observe(document,{childList:true})});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.emulateMedia({colorScheme:m});const s=await c.newCDPSession(p);
await s.send('Network.enable');await s.send('Network.emulateNetworkConditions',{offline:false,latency:60,downloadThroughput:2.5e6,uploadThroughput:1e6});
let F=[],tag='';s.on('Page.screencastFrame',e=>{F.push([tag,e.metadata.timestamp,e.data]);s.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})});await s.send('Page.startScreencast',{format:'jpeg',quality:80,everyNthFrame:1,maxWidth:720,maxHeight:900});
const css=()=>p.addStyleTag({content:'.sheet,dialog{display:none!important}'}).catch(()=>{});
tag='1abrir';await p.goto('http://localhost:'+port+'/',{waitUntil:'commit'});await p.waitForTimeout(3500);
tag='2asignatura';await p.evaluate(()=>show('010'));await p.waitForTimeout(2200);
tag='3inicio';await p.evaluate(()=>show('test'));await p.waitForTimeout(2200);
tag='4plan';await p.evaluate(q=>setPlan(q,true),plan==='13'?'9':'13');await p.waitForTimeout(2500);
tag='5recarga';await p.reload({waitUntil:'commit'});await p.waitForTimeout(3000);
await s.send('Page.stopScreencast');const o=dir+'/'+n;fs.rmSync(o,{recursive:true,force:true});fs.mkdirSync(o);F.forEach((f,i)=>fs.writeFileSync(o+'/'+String(i).padStart(4,'0')+'_'+f[0]+'_'+Math.round((f[1]-F[0][1])*1000)+'.jpg',Buffer.from(f[2],'base64')));console.log(n,F.length,'fotogramas');await c.close()}await b.close()})()
