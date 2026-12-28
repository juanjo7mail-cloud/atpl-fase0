/* ATPL Fase 0 · CHAT «Online pilots» — solo en la web con cuenta.
   Burbuja flotante abajo a la derecha: lista de compañeros en línea y mensajes privados 1 a 1.
   Supabase Realtime (broadcast + presence). Los mensajes NO se guardan: viven en memoria y se pierden al recargar.
   API: F0Chat.start({sb,user,name}) · F0Chat.leave() · F0Chat.unread() · F0Chat.state() */
(function(){
"use strict";
const MAXLEN=500, GAP=500, KEEP=200, TTL=60*60*1000, GRACE=10*60*1000, RESEND=4000, READ_TTL=5*60*1000, DAY=24*60*60*1000, MAXFILE=2*1024*1024, EXT=/\.(pdf|docx?|xlsx?|pptx?|txt|csv|rtf|png|jpe?g)$/i;   // gracia: tras desconectarse, un compañero sigue «en línea» 10 min y le llegan los mensajes al volver   // los mensajes duran 60 min (solo en este dispositivo)
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const C={dmTo:"", dmText:"", people:[], sms:false, smsErr:"", pAt:0, dch:null, fAt:0, deps:null, ch:null, uid:"", status:"off", peers:{}, rooms:{}, unread:{}, active:null, open:false, last:0, seen:new Set(), retry:0, root:null, shown:0, names:{}, title:"", pruneT:0, out:{}, outT:0, nt:{ready:false,q:[],tm:0,hide:0}};

const PLANE='<path d="M10 1c.9 0 1.4.9 1.4 2v4.6l7 4.2v1.8l-7-2v3.6l1.8 1.4V19L10 18l-3.2 1v-2.4l1.8-1.4v-3.6l-7 2v-1.8l7-4.2V3C8.6 1.9 9.1 1 10 1z"/>';
const ICON='<svg viewBox="0 0 32 32" aria-hidden="true"><path class="bb" d="M16 3C8.8 3 3 8 3 14.2c0 3.3 1.7 6.3 4.4 8.3-.2 1.9-1 3.6-2.2 5 2.6-.3 4.8-1.3 6.4-2.6 1.4.4 2.9.6 4.4.6 7.200 0 13-5 13-11.300S23.200 3 16 3z"/><g class="pl" transform="translate(16 14) rotate(-45) scale(.82) translate(-10 -10)">'+PLANE+'</g></svg>';

/* ---------- estilos ---------- */
function css(){
  if($("#f0chat-css")) return;
  const s=document.createElement("style"); s.id="f0chat-css";
  s.textContent=`
.f0c{position:fixed;z-index:30;right:max(14px,env(safe-area-inset-right,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));font-family:var(--body)}
.f0c-fab{display:flex;align-items:center;gap:9px;border:0;cursor:pointer;color:#fff;background:linear-gradient(135deg,#0E7C86,#14304A);border-radius:999px;padding:7px 16px 7px 8px;box-shadow:0 6px 22px rgba(10,23,36,.4),0 1px 0 rgba(255,255,255,.18) inset;font:700 14px var(--body);position:relative;transition:transform .15s}
.f0c-fab:hover{transform:translateY(-2px)}
.f0c-fab:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 5px var(--accent)}
.f0c-fab svg{width:38px;height:38px;flex:none;display:block}
.f0c-fab .bb{fill:#fff}.f0c-fab .pl{fill:#0E7C86}
.f0c-fab span{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;text-align:left}
.f0c-fab small{font:600 11px var(--body);opacity:.9;display:flex;align-items:center;gap:5px}
.f0c-fab small i{width:8px;height:8px;border-radius:50%;background:#6ee7a1;box-shadow:0 0 0 2px rgba(110,231,161,.3)}
.f0c-fab.off small i{background:#c0c9d0;box-shadow:none}
.f0c-fab .n{position:absolute;top:-7px;right:-4px;min-width:24px;height:24px;padding:0 6px;border-radius:12px;background:#FF3B30;color:#fff;font:700 14px/24px var(--body);text-align:center;border:2px solid var(--bg);box-shadow:0 2px 6px rgba(0,0,0,.3)}
.f0c.open .f0c-fab{display:none}
.f0c-pan{display:none;flex-direction:column;width:min(370px,calc(100vw - 28px));height:min(560px,calc(100dvh - 90px));background:#0C1B29;color:#E3ECF2;border:1px solid #2B3F50;border-radius:18px;box-shadow:0 14px 44px rgba(0,0,0,.5);overflow:hidden}
.f0c.open .f0c-pan{display:flex;animation:f0cin .2s ease-out}
@keyframes f0cin{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
@keyframes f0cpu{0%{box-shadow:0 0 0 2px #12263A,0 0 0 4px #3FBF86,0 0 0 4px rgba(63,191,134,.55)}100%{box-shadow:0 0 0 2px #12263A,0 0 0 4px #3FBF86,0 0 0 10px rgba(63,191,134,0)}}
@media (prefers-reduced-motion:reduce){.f0c.open .f0c-pan{animation:none}.f0c-fab{transition:none}.f0c-p.on .av{animation:none!important}}
.f0c-hd{display:flex;align-items:center;gap:10px;padding:12px 12px;background:linear-gradient(180deg,#183B5A,#0C1B29);border-bottom:1px solid #2B3F50;color:#fff}
.f0c-hd .t{flex:1;min-width:0}
.f0c-hd h2{margin:0;font:700 21px/1.1 var(--display);letter-spacing:.1em;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.f0c-hd small{display:flex;align-items:center;gap:6px;font:600 12px var(--body);letter-spacing:.07em;text-transform:uppercase;color:#7FD6C2;margin-top:2px}
.f0c-hd small i{flex:none;width:8px;height:8px;border-radius:50%;background:#3FBF86}
.f0c-hd.err small i,.f0c-hd.off small i{background:#f0827d}
.f0c-hd button{flex:none;border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:10px;min-width:34px;height:34px;padding:0 9px;font:700 18px var(--body);cursor:pointer}
.f0c-hd button:hover{background:rgba(255,255,255,.24)}
.f0c-hd button:focus-visible{outline:2px solid #fff;outline-offset:1px}
.f0c-body{flex:1;min-height:0;display:flex;flex-direction:column}
.f0c-list{flex:1;overflow:auto;padding:4px 10px 8px;display:flex;flex-direction:column;gap:7px}
.f0c-list h3{margin:12px 2px 0;font:700 13px var(--display);letter-spacing:.14em;text-transform:uppercase;color:#7FD6C2;display:flex;align-items:center;gap:8px}
.f0c-list h3.nw{color:#E8BF45}
.f0c-list h3:after{content:"";flex:1;height:1px;background:currentColor;opacity:.25}
.f0c-p{display:flex;align-items:center;gap:11px;width:100%;text-align:left;border:1px solid #223A50;background:#12263A;color:#E3ECF2;font:600 15px var(--body);padding:9px 10px;border-radius:14px;cursor:pointer;transition:transform .12s,background .12s;flex:none}
.f0c-p:hover,.f0c-p:focus-visible{background:#183049;transform:translateX(3px);outline:none}
.f0c-p:focus-visible{box-shadow:0 0 0 2px #E8BF45}
.f0c-p .av{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#173A4F;color:#9CCBF3;font:700 15px var(--display);letter-spacing:.04em}
.f0c-p.on .av{box-shadow:0 0 0 2px #12263A,0 0 0 4px #3FBF86;animation:f0cpu 2.2s infinite}
.f0c-p.away .av{box-shadow:0 0 0 2px #12263A,0 0 0 4px #E8BF45}
.f0c-p.gone .av{opacity:.6}
.f0c-p .nm{flex:1;min-width:0;font:600 16px/1.2 var(--body);overflow-wrap:anywhere}
.f0c-p small{display:block;margin-top:1px;font:500 13px var(--body);color:#9FB3C4;opacity:.9}
.f0c-p .u{flex:none;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#FF3B30;color:#fff;font:700 13px/22px var(--body);text-align:center}
.f0c-empty{margin:auto;text-align:center;padding:20px 22px;color:#9FB3C4;font:500 14px/1.5 var(--body)}
.f0c-empty svg{width:54px;height:54px;display:block;margin:0 auto 8px;opacity:.7}.f0c-empty .bb{fill:none;stroke:#7FD6C2;stroke-width:1.5}.f0c-empty .pl{fill:#7FD6C2}
.f0c-note{margin:0;padding:6px 14px 10px;font:500 11.5px/1.4 var(--body);color:#8FA6B8;background:#10223A}
.f0c-msgs{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:6px;background:#0C1B29}
.f0c-m{max-width:82%;padding:8px 12px;border-radius:15px 15px 15px 4px;background:#16314A;color:#E3ECF2;font:15px/1.4 var(--body);overflow-wrap:anywhere;white-space:pre-wrap}
.f0c-m time{display:block;font:500 10.5px var(--body);color:#9FB3C4;margin-top:2px;text-align:right}
.f0c-m.me{align-self:flex-end;background:linear-gradient(135deg,#0E7C86,#14A3A0);color:#fff;border-radius:15px 15px 4px 15px}.f0c-m.me time{color:rgba(255,255,255,.8)}
.f0c-sys{align-self:center;text-align:center;font:500 12px/1.4 var(--body);color:#9FB3C4;max-width:290px}
.f0c-form{display:flex;gap:8px;padding:9px;border-top:1px solid #2B3F50;background:#10223A}
.f0c-form input,.f0c-dm input{flex:1;min-width:0;font:16px var(--body);color:#E3ECF2;background:#0C1B29;border:1px solid #2B3F50;border-radius:12px;padding:10px 12px}
.f0c-form input:focus,.f0c-dm input:focus{outline:2px solid #E8BF45;outline-offset:1px}
.f0c-form button,.f0c-dm button.go{flex:none;width:44px;border:0;border-radius:50%;background:linear-gradient(#F4D26A,#E0AD2A);color:#14304A;cursor:pointer;display:grid;place-items:center;transition:transform .12s}
.f0c-form button:active,.f0c-dm button.go:active{transform:scale(.9) rotate(-8deg)}
.f0c-form button svg,.f0c-dm button.go svg{width:20px;height:20px;fill:currentColor}
.f0c-form button.at{width:40px;background:#16314A;color:#9CCBF3;border:1px solid #2B3F50}
.f0c-form button.at svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.f0c-form button.at:hover{background:#1D3E5E}.f0c-form button.at:focus-visible{outline:2px solid #E8BF45;outline-offset:1px}
.f0c-att{display:block;margin-top:6px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.18);color:inherit;border-radius:10px;padding:8px 12px;font:600 14px var(--body);cursor:pointer;text-align:left}
.f0c-att:hover{background:rgba(0,0,0,.3)}.f0c-att:focus-visible{outline:2px solid #E8BF45;outline-offset:1px}.f0c-att:disabled{opacity:.6;cursor:wait}
.f0c-m .ft{display:block;font:500 12px var(--body);opacity:.85;margin-top:2px}
.f0c-pan{width:min(318px,calc(100vw - 24px));height:min(430px,calc(100dvh - 110px));border-radius:10px;border:1px solid #06090d;background:#0d1822;box-shadow:0 22px 48px rgba(0,0,0,.55),0 4px 10px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12)}
.f0c-hd{padding:8px 10px;background:linear-gradient(180deg,#2e3945,#18202a);border-bottom:1px solid #06090d;box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}
.f0c-hd h2{font-size:16px;letter-spacing:.14em}.f0c-hd small{font-size:10.5px;margin-top:1px}
.f0c-hd button{min-width:28px;height:28px;border-radius:6px;font-size:15px;background:linear-gradient(180deg,#3a4654,#232d39);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 1px 2px rgba(0,0,0,.4)}
.f0c-list{padding:2px 8px 6px;gap:5px}.f0c-list h3{font-size:11.5px;margin-top:9px}
.f0c-p{padding:6px 8px;border-radius:7px;gap:9px;font-size:14px;background:#122232;border-color:#1f3347}
.f0c-p .av{width:32px;height:32px;font-size:12.5px}.f0c-p .nm{font-size:14px}.f0c-p small{font-size:11.5px}
.f0c-msgs{padding:9px;gap:5px;background:#0d1822}
.f0c-m{font-size:14px;padding:6px 10px;border-radius:9px 9px 9px 3px;max-width:86%}.f0c-m.me{border-radius:9px 9px 3px 9px}
.f0c-note{font-size:10.5px;padding:5px 10px 7px}
.f0c-form{padding:7px;gap:6px;background:#111e2b}.f0c-form input,.f0c-dm input{border-radius:7px;padding-top:7px;padding-bottom:7px}
.f0c-form button,.f0c-dm button.go{width:38px;height:38px}.f0c-form button.at{width:34px;height:38px;border-radius:7px}
.f0c-dm{padding:7px 7px 0}.f0c-dm .dd-b{min-height:40px;border-radius:7px}
.f0c-fab{padding:5px 13px 5px 6px;box-shadow:0 6px 18px rgba(10,23,36,.4),0 1px 0 rgba(255,255,255,.18) inset}.f0c-fab svg{width:32px;height:32px}
@media (max-width:640px){.f0c-pan{height:min(400px,calc(100dvh - 120px))}}
.f0c-err{margin:0;padding:6px 12px;background:#3A1D22;color:#FFB4AE;font:600 13px var(--body);border-top:1px solid #5A2A30}
#f0cView{position:fixed;inset:0;z-index:2147483000;background:rgba(3,8,13,.96);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;-webkit-user-select:none;user-select:none}
#f0cView img{max-width:100%;max-height:calc(100dvh - 120px);object-fit:contain;border-radius:8px;-webkit-touch-callout:none;pointer-events:none}
#f0cView p{margin:0;color:#9FB3C4;font:500 13px var(--body);text-align:center}
#f0cView button{border:0;border-radius:12px;background:linear-gradient(#F4D26A,#E0AD2A);color:#14304A;font:700 16px var(--body);padding:11px 26px;min-height:44px;cursor:pointer}
#f0cView button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.f0c-form button:disabled,.f0c-form input:disabled,.f0c-dm input:disabled,.f0c-dm button.go:disabled{opacity:.45;cursor:not-allowed}
.f0c-dm{display:flex;flex-direction:column;gap:7px;padding:9px 9px 0;border-top:1px solid #2B3F50;background:#10223A}
.f0c-dm .t{font:700 13px var(--display);letter-spacing:.14em;text-transform:uppercase;color:#E8BF45;margin:0 4px}
.f0c-dm .dd{position:relative}
.f0c-dm .dd-b{width:100%;display:flex;align-items:center;gap:10px;min-height:48px;padding:5px 12px 5px 7px;border-radius:14px;border:1.5px solid #2B3F50;background:#0C1B29;color:#E3ECF2;font:600 16px var(--body);text-align:left;cursor:pointer;transition:border-color .15s,background .15s}
.f0c-dm .dd-b:hover{border-color:#3B5874;background:#102233}
.f0c-dm .dd-b[aria-expanded="true"],.f0c-dm .dd-b:focus-visible{border-color:#E8BF45;outline:none;box-shadow:0 0 0 3px rgba(232,191,69,.18)}
.f0c-dm .dd-b .v{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.f0c-dm .dd-b .v.ph{color:#9FB3C4;font-weight:500}
.f0c-dm .dd-b .cv{flex:none;width:18px;height:18px;fill:none;stroke:#E8BF45;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}
.f0c-dm .dd-b[aria-expanded="true"] .cv{transform:rotate(180deg)}
.f0c-dm .dd .av{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#173A4F;color:#9CCBF3;font:700 13px var(--display);letter-spacing:.04em;box-shadow:0 0 0 2px #0C1B29,0 0 0 3.5px #4A6178}
.f0c-dm .dd .av.away{box-shadow:0 0 0 2px #0C1B29,0 0 0 3.5px #E8BF45}
.f0c-dm .dd .av.pick{background:transparent;box-shadow:none;border:1.5px dashed #E8BF45;color:#E8BF45}
.f0c-dm .dd .av.pick svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.f0c-dm .dd-l{position:absolute;left:0;right:0;bottom:calc(100% + 8px);max-height:min(252px,42dvh);overflow:auto;overscroll-behavior:contain;padding:5px;border-radius:16px;border:1px solid #3B5874;background:#10223A;box-shadow:0 -12px 34px rgba(0,0,0,.55);z-index:6;transform-origin:50% 100%}
.f0c-dm .dd-l.anim{animation:f0cdd .18s cubic-bezier(.2,.9,.3,1.1) both}
@keyframes f0cdd{from{opacity:0;transform:translateY(8px) scale(.97)}}
.f0c-dm .dd-l[hidden]{display:none}
.f0c-dm .dd-o{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:6px 10px 6px 7px;border:0;border-radius:11px;background:none;color:#E3ECF2;text-align:left;cursor:pointer;font:600 15px/1.2 var(--body)}
.f0c-dm .dd-o:hover,.f0c-dm .dd-o:focus-visible{background:#183049;outline:none}
.f0c-dm .dd-o:focus-visible{box-shadow:inset 0 0 0 2px #E8BF45}
.f0c-dm .dd-o .nm{flex:1;min-width:0;overflow-wrap:anywhere}
.f0c-dm .dd-o small{display:block;margin-top:1px;font:500 12.5px var(--body);color:#9FB3C4}
.f0c-dm .dd-o .ck{flex:none;width:18px;height:18px;fill:none;stroke:#E8BF45;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;opacity:0}
.f0c-dm .dd-o[aria-selected="true"]{background:rgba(232,191,69,.1)}
.f0c-dm .dd-o[aria-selected="true"] .ck{opacity:1}
@media (prefers-reduced-motion:reduce){.f0c-dm .dd-l.anim{animation:none}.f0c-dm .dd-b .cv{transition:none}}
.f0c-dm .hint{margin:0 4px;font:500 13px var(--body);color:#9FB3C4}
.f0c-dm .r{display:flex;gap:8px}
@media (max-width:560px){
 .f0c{right:max(10px,env(safe-area-inset-right,0px));bottom:max(10px,env(safe-area-inset-bottom,0px))}
 .f0c-fab{padding:5px;gap:0}.f0c-fab svg{width:36px;height:36px}
 /* en el teléfono, solo el icono: el punto verde y los avisos se quedan; el nombre lo sigue leyendo el lector de pantalla */
 .f0c-fab>span{position:absolute;right:1px;bottom:1px;width:12px;height:12px;overflow:hidden;font-size:0}.f0c-fab>span small{font-size:0;gap:0;display:block}.f0c-fab>span small i{display:block;width:12px;height:12px;border:2px solid #14304A;box-sizing:border-box;box-shadow:none}
 .f0c.open{left:0;right:0;bottom:0}
 .f0c-pan{width:100%;height:min(80dvh,620px);border-radius:18px 18px 0 0;border-width:1px 0 0}
}
.f0c-toast{width:max-content;position:absolute;right:0;bottom:calc(100% + 10px);display:flex;align-items:center;gap:8px;max-width:min(300px,calc(100vw - 28px));border:1px solid #3B5874;border-radius:14px;padding:8px 12px;background:#10223A;color:#E3ECF2;font:600 13.5px/1.25 var(--body);box-shadow:0 8px 24px rgba(10,23,36,.4);cursor:pointer;animation:f0tin .28s cubic-bezier(.2,1.2,.4,1) both;text-align:left}
.f0c-toast i{width:9px;height:9px;border-radius:50%;flex:none;background:#6ee7a1;box-shadow:0 0 0 3px rgba(110,231,161,.28)}
.f0c-toast::after{content:"";position:absolute;right:26px;bottom:-6px;width:10px;height:10px;background:#10223A;border-right:1px solid #3B5874;border-bottom:1px solid #3B5874;transform:rotate(45deg)}
.f0c-toast.out{animation:f0tout .25s ease-in both}
@keyframes f0tin{from{opacity:0;transform:translateY(10px) scale(.92)}}
@keyframes f0tout{to{opacity:0;transform:translateY(6px)}}
.f0c.open .f0c-toast{display:none}
.f0c-opt{display:flex;align-items:center;gap:8px;margin:8px 0 0;font-size:12.5px;color:#94A9BA;cursor:pointer}.f0c-opt input{width:16px;height:16px;flex:none;accent-color:#0E7C86}
@media (prefers-reduced-motion:reduce){.f0c-toast,.f0c-toast.out{animation:none}}
@media print{.f0c{display:none}}`;
  document.head.appendChild(s);
}

/* ---------- persistencia 60 min (localStorage de este dispositivo) ---------- */
const SK=()=>"f0:chat:"+C.uid;
function save(){
  if(!C.uid) return;
  try{
    const rooms={}; Object.keys(C.rooms).forEach(k=>{ if(C.rooms[k].length) rooms[k]=C.rooms[k]; });
    if(!Object.keys(rooms).length){ localStorage.removeItem(SK()); return; }
    localStorage.setItem(SK(),JSON.stringify({rooms,unread:C.unread,names:C.names}));
  }catch(e){}
}
function prune(){
  const lim=Date.now()-TTL; let ch=false;
  Object.keys(C.rooms).forEach(k=>{
    const a=C.rooms[k], b=a.filter(m=>(m.k==="file"&&!m.me)?m.t>Date.now()-DAY:(m.k==="photo"&&!m.me)?(m.v?m.v>Date.now()-READ_TTL:m.t>Date.now()-DAY):(m.s&&!m.me)?(!m.rd||m.rd>Date.now()-READ_TTL):m.t>lim);
    if(b.length!==a.length){ ch=true; C.rooms[k]=b; }
    if(!b.length){ delete C.rooms[k]; delete C.unread[k]; if(C.active===k&&!C.peers[k]) C.active=null; }
    else if((C.unread[k]||0)>b.filter(m=>!m.me).length) C.unread[k]=b.filter(m=>!m.me).length;
  });
  return ch;
}
function load(){
  try{
    const d=JSON.parse(localStorage.getItem(SK())||"null"); if(!d||!d.rooms) return;
    C.rooms=d.rooms||{}; C.unread=d.unread||{}; C.names=d.names||{};
    prune();
    Object.values(C.rooms).forEach(a=>a.forEach(m=>C.seen.add(m.id)));
    save();
  }catch(e){}
}
function tick(){ if(prune()){ save(); update(); } try{ const k=C.root&&$("#f0cClk",C.root); if(k) k.textContent=hhmm(Date.now()); }catch(e){} if(C.sms&&document.visibilityState==="visible"&&Date.now()-C.fAt>55000) fetchInbox(); }

/* ---------- canal ---------- */
function myName(){ try{ return String((C.deps&&C.deps.name&&C.deps.name())||"Alumno").trim().slice(0,60)||"Alumno"; }catch(e){ return "Alumno"; } }
function join(priv){
  const d=C.deps; if(!d||!d.sb||!d.user||typeof d.sb.channel!=="function") return;
  leaveChannel(); C.uid=d.user.id; C.status="conn"; update();
  let ch;
  try{ ch=d.sb.channel("f0:chat",{config:{broadcast:{self:false,ack:false},presence:{key:C.uid},private:!!priv}}); }
  catch(e){ C.status="err"; update(); return; }
  C.ch=ch;
  ch.on("broadcast",{event:"m"},m=>onMsg(m.payload||m)).on("broadcast",{event:"a"},m=>onAck(m.payload||m)).on("presence",{event:"sync"},syncPeers);
  ch.subscribe(st=>{
    if(C.ch!==ch) return;
    if(st==="SUBSCRIBED"){ C.status="on"; C.retry=0; try{ ch.track({n:myName()}); }catch(e){} update(); }
    else if(st==="CHANNEL_ERROR"||st==="TIMED_OUT"){
      if(!priv){ join(true); return; }
      C.status="err"; update();
      if(C.retry++<3) setTimeout(()=>{ if(C.deps&&C.status==="err") join(false); },4000*C.retry);
    } else if(st==="CLOSED"&&C.status==="on"){ C.status="err"; update(); if(C.retry++<3) setTimeout(()=>{ if(C.deps&&C.status==="err") join(false); },3000); }
  });
}
function leaveChannel(){ C.nt.ready=false; if(C.ch){ try{ C.deps.sb.removeChannel(C.ch); }catch(e){} C.ch=null; } C.peers={}; }
/* ---------- burbuja «se ha conectado» ---------- */
const NT_GAP=30*60*1000, NT_KEY="f0:conn-toast", NT_SEEN="f0:conn-seen";
const ntOn=()=>{ try{ return localStorage.getItem(NT_KEY)!=="0"; }catch(e){ return true; } };
function ntSeen(){ try{ return JSON.parse(localStorage.getItem(NT_SEEN)||"{}")||{}; }catch(e){ return {}; } }
function ntBusy(){ try{ return !!(C.deps&&typeof C.deps.busy==="function"&&C.deps.busy()); }catch(e){ return false; } }
function announce(cur){   // «cur» = presentes ahora (sin mí). Solo avisa de los que NO estaban en la lista anterior.
  const N=C.nt; if(!N.ready){ N.ready=true; N.t0=Date.now(); return; }
  if(Date.now()-N.t0<5000) return;                               // los primeros 5 s tras unirse aún llega la lista de los que ya estaban          // primera sincronización = quienes ya estaban: sin aviso
  if(!ntOn()) return;
  const now=Date.now(), seen=ntSeen(); let ch=false;
  Object.keys(cur).forEach(k=>{
    if(C.peers[k]) return;                                       // ya estaba (o vuelve de la gracia): no es nuevo
    if(seen[k]&&now-seen[k]<NT_GAP) return;                      // ya avisado hace menos de 30 min
    seen[k]=now; ch=true; if(!N.q.some(x=>x.id===k)) N.q.push({id:k,n:cur[k].n});
  });
  if(ch){ Object.keys(seen).forEach(k=>{ if(now-seen[k]>DAY) delete seen[k]; }); try{ localStorage.setItem(NT_SEEN,JSON.stringify(seen)); }catch(e){} }
  ntFlush();
}
function ntFlush(){
  const N=C.nt; clearTimeout(N.tm); if(!N.q.length||!C.root) return;
  if(C.open){ N.q=[]; return; }                                  // con el chat abierto ya ves la lista
  if(ntBusy()||document.visibilityState!=="visible"){ N.tm=setTimeout(ntFlush,3000); return; }   // en un test (o pestaña oculta) se guarda para después
  const q=N.q.splice(0), f=q[0].n.split(/\s+/)[0]||"Un compañero";
  const txt=q.length===1?esc(f)+" se ha conectado":esc(f)+" y "+(q.length-1)+(q.length===2?" más":" más")+" se han conectado";
  ntHide(true);
  const t=document.createElement("button"); t.type="button"; t.className="f0c-toast"; t.setAttribute("role","status"); t.innerHTML="<i></i><span>"+txt+"</span>";
  t.addEventListener("click",()=>{ ntHide(true); setOpen(true); });
  C.root.appendChild(t); N.hide=setTimeout(()=>ntHide(false),4000);
}
function ntHide(now){
  clearTimeout(C.nt.hide); const t=C.root&&$(".f0c-toast",C.root); if(!t) return;
  if(now){ t.remove(); return; } t.classList.add("out"); setTimeout(()=>t.remove(),260);
}
function syncPeers(){
  const now=Date.now(), cur={}; let back=[];
  try{ const st=C.ch.presenceState(); Object.keys(st).forEach(k=>{ const m=st[k]&&st[k][0]; if(m&&k!==C.uid) cur[k]={n:String(m.n||"Alumno").slice(0,60)}; }); }catch(e){}
  const o=Object.assign({},cur);
  try{ announce(cur); }catch(e){}
  Object.keys(C.peers).forEach(k=>{
    const p=C.peers[k];
    if(cur[k]){ if(p.away) back.push(k); return; }
    if(p.away){ if(p.until>now) o[k]=p; }                                   // sigue en su minuto de gracia
    else o[k]={n:p.n,away:true,until:now+GRACE};                              // acaba de desaparecer: gracia de 60 s
  });
  C.peers=o; back.forEach(flush); update();
}
function expire(){   // quita a los que han agotado la gracia y gestiona el reenvío de pendientes
  const now=Date.now(); let ch=false;
  Object.keys(C.peers).forEach(k=>{ const p=C.peers[k]; if(p.away&&p.until<=now){ delete C.peers[k]; ch=true; } });
  Object.keys(C.out).forEach(id=>{
    const e=C.out[id], p=C.peers[e.to];
    if(now-e.t0>GRACE+30000){ delete C.out[id]; mark(e.to,id,2); ch=true; return; }   // no se ha podido entregar
    if(p&&!p.away&&now-e.last>=RESEND){ e.last=now; xmit(e.m); }
  });
  if(ch){ save(); update(); }
}
function xmit(m){ try{ C.ch&&C.ch.send({type:"broadcast",event:"m",payload:m}); }catch(e){} }
function flush(k){ const now=Date.now(); Object.keys(C.out).forEach(id=>{ const e=C.out[id]; if(e.to===k){ e.last=now; xmit(e.m); } }); }
function mark(room,id,v){ const a=C.rooms[room]; if(!a) return; const m=a.find(x=>x.id===id); if(m){ if(v) m.p=v; else delete m.p; } }
function total(){ return Object.values(C.unread).filter(n=>n>0).length; }   // personas que te han escrito (como el globo de iPhone)
function msgs(){ return Object.values(C.unread).reduce((a,b)=>a+b,0); }
function clean(x){ return String(x==null?"":x).replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g,"").trim().slice(0,MAXLEN); }
function viewing(room){ return C.open && C.active===room && document.visibilityState==="visible"; }
function push(room,m){
  const a=C.rooms[room]||(C.rooms[room]=[]); a.push(m); if(a.length>KEEP) a.shift();
  if(!m.me && !viewing(room)) C.unread[room]=(C.unread[room]||0)+1;
  save();
}
function ack(p){ try{ C.ch&&C.ch.send({type:"broadcast",event:"a",payload:{id:p.id,to:p.f}}); }catch(e){} }
function onAck(p){ if(!p||p.to!==C.uid||!C.out[p.id]) return; const e=C.out[p.id]; delete C.out[p.id]; mark(e.to,p.id,0); save(); update(); }
function onMsg(p){
  if(!p||!p.id||!p.to||p.to!==C.uid||p.f===C.uid) return;   // solo mensajes privados dirigidos a mí
  if(C.seen.has(p.id)){ ack(p); return; }                    // reenvío: ya lo tengo, solo confirmo
  const x=clean(p.x); if(!x) return;
  C.seen.add(p.id); if(C.seen.size>2000) C.seen=new Set([...C.seen].slice(-500));
  const room=String(p.f);
  C.names[room]=String(p.n||"Alumno").slice(0,60);
  if(!C.peers[room]) C.peers[room]={n:C.names[room]};
  push(room,{id:p.id,n:String(p.n||"Alumno").slice(0,60),t:+p.t||Date.now(),x,me:false});
  ack(p); update();
}
function send(text,toArg){
  const to=toArg||C.active, x=clean(text); if(!x||!to) return false;
  const live=C.status==="on"&&C.peers[to]&&!C.peers[to].away;
  if(!live&&C.sms) return sendSms(to,x);                                   // sin conexión: se guarda y le llega siempre
  if(C.status!=="on"||!C.peers[to]) return false;
  const now=Date.now(); if(now-C.last<GAP) return false; C.last=now;
  const m={id:C.uid.slice(0,6)+now.toString(36)+Math.random().toString(36).slice(2,6),f:C.uid,n:myName(),to,t:now,x};
  try{ C.ch.send({type:"broadcast",event:"m",payload:m}); }catch(e){ return false; }
  C.out[m.id]={m,to,t0:now,last:now};                                      // se reenvía hasta que el otro confirme (o pasen ~90 s)
  C.seen.add(m.id); C.names[to]=nameOf(to); push(to,{id:m.id,n:m.n,t:now,x,me:true,p:1}); update(); return true;
}

/* ---------- mensajes sin conexión (como un SMS): se guardan en Supabase, llegan siempre y se borran 5 min tras leerlos ---------- */
const dbErr=e=>{ const m=String((e&&(e.message||e.code))||""); return /42P01|PGRST|does not exist|schema cache|not found|404|function/i.test(m); };
async function loadPeople(){
  const d=C.deps; if(!d||!d.sb||typeof d.sb.rpc!=="function") return;
  C.pAt=Date.now();
  try{
    const r=await d.sb.rpc("chat_people");
    if(!r||r.error||!Array.isArray(r.data)){ C.sms=false; C.smsErr=String((r&&r.error&&(r.error.code||r.error.message))||"sin datos").slice(0,60); update(); return; }
    C.smsErr="";
    C.people=r.data.map(x=>({id:String(x.user_id),n:String(x.full_name||"Alumno").slice(0,60)})).filter(x=>x.id!==C.uid);
    C.people.forEach(x=>{ C.names[x.id]=x.n; }); C.sms=true;
  }catch(e){ C.sms=false; C.smsErr=String((e&&(e.code||e.message))||"error").slice(0,60); }
  update();
}
function subDb(){
  const d=C.deps; if(!d||!d.sb||typeof d.sb.channel!=="function"||C.dch) return;
  try{
    C.dch=d.sb.channel("f0:chatdb:"+C.uid).on("postgres_changes",{event:"INSERT",schema:"public",table:"chat_messages",filter:"to_id=eq."+C.uid},p=>{ if(p&&p.new) onSms(p.new); });
    C.dch.subscribe(()=>{});
  }catch(e){ C.dch=null; }
}
async function probeAtt(){
  const d=C.deps; C.att=false; if(!d||!d.sb||typeof d.sb.rpc!=="function") return;
  try{ const r=await d.sb.rpc("chat_attach_ok"); C.att=!!(r&&!r.error&&r.data===true); }catch(e){ C.att=false; }
  update();
}
function smsInit(){ loadPeople().then(async()=>{ if(C.sms){ await probeAtt(); fetchInbox(); subDb(); } }); }
async function fetchInbox(){
  const d=C.deps; if(!d||!C.sms||C.fetching) return; C.fetching=true; C.fAt=Date.now();
  try{
    let q=d.sb.from("chat_messages").select(C.att?"id,from_id,from_name,body,created_at,read_at,kind,fname,fsize":"id,from_id,from_name,body,created_at,read_at").eq("to_id",C.uid);
    q=C.att?q.or("read_at.is.null,kind.eq.file"):q.is("read_at",null);
    const r=await q.order("created_at",{ascending:true}).limit(100);
    if(r&&!r.error&&Array.isArray(r.data)) r.data.forEach(onSms);
  }catch(e){}
  C.fetching=false;
}
function onSms(row){
  const kd=row&&(row.kind==='photo'||row.kind==='file')?row.kind:"";
  if(!row||!row.id||String(row.to_id||C.uid)!==C.uid||(row.read_at&&kd!=="file")) return;
  const id="s"+row.id, room=String(row.from_id); if(room===C.uid) return;
  const x=clean(row.body); if(!x) return;
  if(C.seen.has(id)) return;
  C.seen.add(id); if(C.seen.size>2000) C.seen=new Set([...C.seen].slice(-500));
  C.names[room]=String(row.from_name||C.names[room]||"Alumno").slice(0,60);
  push(room,kd?{id,n:C.names[room],t:+new Date(row.created_at)||Date.now(),x:kd==="photo"?"Foto":x,me:false,s:1,sid:String(row.id),k:kd,fs:+row.fsize||0}:{id,n:C.names[room],t:+new Date(row.created_at)||Date.now(),x,me:false,s:1,sid:String(row.id)});
  if(viewing(room)) markRead(room);
  update();
}
function markRead(room){
  const d=C.deps, a=C.rooms[room]; if(!d||!a) return;
  const ms=a.filter(m=>m.s&&!m.me&&!m.rd&&m.sid&&!m.k); if(!ms.length) return;
  const now=Date.now(); ms.forEach(m=>{ m.rd=now; }); save();
  try{
    Promise.resolve(d.sb.from("chat_messages").update({read_at:new Date().toISOString()}).in("id",ms.map(m=>m.sid)).is("read_at",null)).then(r=>{
      if(r&&r.error){ ms.forEach(m=>{ delete m.rd; }); save(); }
    },()=>{ ms.forEach(m=>{ delete m.rd; }); save(); });
  }catch(e){ ms.forEach(m=>{ delete m.rd; }); save(); }
}
function sendSms(to,x){
  const d=C.deps; if(!d||!d.sb||typeof d.sb.from!=="function") return false;
  const now=Date.now(); if(now-C.last<GAP) return false; C.last=now;
  const id="m"+C.uid.slice(0,6)+now.toString(36)+Math.random().toString(36).slice(2,6);
  C.seen.add(id); C.names[to]=nameOf(to);
  push(to,{id,n:myName(),t:now,x,me:true,s:1,p:1}); update();
  const fail=()=>{ mark(to,id,2); save(); update(); };
  try{
    Promise.resolve(d.sb.from("chat_messages").insert({to_id:to,body:x})).then(r=>{ if(r&&r.error){ if(dbErr(r.error)) C.sms=false; fail(); } else { mark(to,id,3); save(); update(); } },fail);
  }catch(e){ fail(); }
  return true;
}

/* ---------- fotos (se ven una sola vez) y archivos (24 h) ---------- */
const b64of=blob=>new Promise((ok,ko)=>{ const f=new FileReader(); f.onload=()=>ok(String(f.result).split(",")[1]||""); f.onerror=()=>ko(f.error); f.readAsDataURL(blob); });
const fmtSize=n=>n>=1048576?(n/1048576).toFixed(1).replace(".",",")+" MB":Math.max(1,Math.round(n/1024))+" KB";
function toast(t){ C.err=t; update(); clearTimeout(C.errT); C.errT=setTimeout(()=>{ C.err=""; update(); },6000); }
async function packPhoto(file){
  if(!/^image\//.test(file.type||"")) throw new Error("Elige una imagen");
  let bmp; try{ bmp=await createImageBitmap(file,{imageOrientation:"from-image"}); }catch(e){ throw new Error("Formato de imagen no compatible"); }
  const sc=Math.min(1,1280/Math.max(bmp.width,bmp.height)), c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(bmp.width*sc)); c.height=Math.max(1,Math.round(bmp.height*sc));
  const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(bmp,0,0,c.width,c.height); if(bmp.close) bmp.close();
  let blob=null; for(const q of [.74,.62,.5,.4]){ blob=await new Promise(r=>c.toBlob(r,"image/jpeg",q)); if(blob&&blob.size<=1100000) break; }
  if(!blob||blob.size>1250000) throw new Error("La foto es demasiado grande");
  return {data:await b64of(blob),name:"Foto",mime:"image/jpeg",size:blob.size};
}
async function sendAtt(to,kind,file){
  const d=C.deps; if(!d||!to||!file) return;
  if(!C.att||typeof d.sb.rpc!=="function") return toast("Los adjuntos aún no están activados");
  const now=Date.now(); if(now-C.last<GAP) return; C.last=now;
  let pk;
  try{
    if(kind==="photo") pk=await packPhoto(file);
    else{
      if(!EXT.test(file.name||"")) throw new Error("Tipo no permitido. Admite PDF, Word, Excel, PowerPoint, TXT, CSV, PNG y JPG");
      if(file.size>MAXFILE) throw new Error("El archivo pesa más de 2 MB");
      pk={data:await b64of(file),name:String(file.name).replace(/[\\/:*?"<>|\u0000-\u001F]/g,"_").slice(0,80),mime:String(file.type||"").slice(0,80),size:file.size};
    }
  }catch(e){ return toast(e.message||"No se pudo preparar el archivo"); }
  const id="a"+C.uid.slice(0,6)+now.toString(36)+Math.random().toString(36).slice(2,6);
  C.seen.add(id); C.names[to]=nameOf(to);
  push(to,{id,n:myName(),t:now,x:pk.name,me:true,s:1,k:kind,fs:pk.size,p:1}); update();
  let ok=false, why="";
  try{ const r=await d.sb.rpc("chat_send_attachment",{p_to:to,p_kind:kind,p_name:pk.name,p_mime:pk.mime,p_data:pk.data}); ok=!!(r&&!r.error&&r.data); if(r&&r.error) why=String(r.error.message||""); }catch(e){}
  mark(to,id,ok?3:2); save(); update();
  if(!ok) toast(why&&/demasiad|permitido|grande|JPEG/i.test(why)?why:"No se ha podido enviar");
}
function findMsg(sid){ for(const k of Object.keys(C.rooms)){ const m=C.rooms[k].find(x=>x.sid===sid&&x.k); if(m) return m; } return null; }
async function takePhoto(sid){
  const m=findMsg(sid), d=C.deps; if(!m||m.v||m.busy||!d) return;
  m.busy=1; update(); let data=null;
  try{ const r=await d.sb.rpc("chat_take_photo",{p_id:sid}); data=r&&!r.error&&r.data||null; }catch(e){}
  delete m.busy;
  if(!data){ m.v=Date.now(); save(); update(); return toast("La foto ya no está disponible"); }
  m.v=Date.now(); save(); update();
  const ov=document.createElement("div"); ov.id="f0cView"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true"); ov.setAttribute("aria-label","Foto de "+nameOf(Object.keys(C.rooms).find(k=>C.rooms[k].includes(m))||""));
  const im=new Image(); im.alt="Foto recibida"; im.draggable=false; im.src="data:image/jpeg;base64,"+data; data=null;
  const t=document.createElement("p"); t.textContent="Esta foto se ve una sola vez. Al cerrar desaparece.";
  const b=document.createElement("button"); b.type="button"; b.textContent="Cerrar";
  const close=()=>{ im.src=""; ov.remove(); document.removeEventListener("keydown",key,true); const x=$("#f0cIn",C.root); if(x) x.focus(); };
  const key=e=>{ if(e.key==="Escape"){ e.stopPropagation(); close(); } };
  ov.addEventListener("contextmenu",e=>e.preventDefault()); b.addEventListener("click",close); document.addEventListener("keydown",key,true);
  ov.append(im,t,b); document.body.appendChild(ov); b.focus();
}
async function getFile(sid){
  const m=findMsg(sid), d=C.deps; if(!m||m.busy||!d) return;
  m.busy=1; update(); let row=null;
  try{ const r=await d.sb.rpc("chat_get_file",{p_id:sid}); row=r&&!r.error&&Array.isArray(r.data)&&r.data[0]||null; }catch(e){}
  delete m.busy; update();
  if(!row||!row.data) return toast("El archivo ya no está disponible (se borra a las 24 h)");
  const bin=atob(row.data), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
  const url=URL.createObjectURL(new Blob([u],{type:"application/octet-stream"})), a=document.createElement("a");
  a.href=url; a.download=String(row.name||m.x||"archivo").replace(/[\\/:*?"<>|\u0000-\u001F]/g,"_"); document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),30000);
}

/* ---------- interfaz ---------- */
const hhmm=t=>{ const d=new Date(t); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); };
const ini=n=>n.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?";
const sign=n=>{ const w=String(n).trim().split(/\s+/).filter(Boolean); let g=w.slice(0,3).map(x=>x[0]).join(""); if(g.length<3&&w[0]) g=(g+w[0].slice(1)).slice(0,3); return (g||"???").toUpperCase(); };
const nameOf=r=>(C.peers[r]&&C.peers[r].n)||C.names[r]||(C.rooms[r]&&C.rooms[r].find(m=>!m.me)&&C.rooms[r].find(m=>!m.me).n)||"Compañero";
function setOpen(v){
  C.open=!!v; if(!C.root) return; if(v){ C.nt.q=[]; ntHide(true); }
  if(!v){ C.active=null; } else if(C.active){ C.unread[C.active]=0; markRead(C.active); }
  save();
  update();
  if(v){ const t=$("#f0cIn",C.root)||$(".f0c-p",C.root)||$("#f0cX",C.root); t&&t.focus(); } else { const f=$(".f0c-fab",C.root); f&&f.focus(); }
}
function openRoom(r){ C.active=r; C.unread[r]=0; save(); markRead(r); update(); const i=$("#f0cIn",C.root); if(i&&!i.disabled) i.focus(); }
function build(){
  if(C.root) return; css();
  C.title=String(document.title||"").replace(/^\(\d+\)\s*/,"");
  const r=document.createElement("aside"); r.className="f0c"; r.setAttribute("aria-label","Chat con compañeros");
  r.innerHTML='<button class="f0c-fab" type="button" aria-expanded="false" aria-haspopup="dialog"></button><section class="f0c-pan" role="dialog" aria-label="Pilotos en línea"></section><input type="file" id="f0cPh" accept="image/*" hidden tabindex="-1"><input type="file" id="f0cFl" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf,.png,.jpg,.jpeg" hidden tabindex="-1">';
  document.body.appendChild(r); C.root=r;
  r.addEventListener("change",e=>{ if(e.target&&e.target.id==="f0cNt"){ try{ localStorage.setItem(NT_KEY,e.target.checked?"1":"0"); }catch(x){} if(!e.target.checked){ C.nt.q=[]; ntHide(true); } } });
  r.addEventListener("click",e=>{
    if(e.target.closest(".f0c-fab")) return setOpen(true);
    if(e.target.closest("#f0cX")) return setOpen(false);
    if(e.target.closest("#f0cBack")){ C.active=null; return update(); }
    if(e.target.closest("#f0cPhB")){ const i=$("#f0cPh",r); i.value=""; i.click(); return; }
    if(e.target.closest("#f0cFlB")){ const i=$("#f0cFl",r); i.value=""; i.click(); return; }
    const ph=e.target.closest("[data-ph]"); if(ph) return takePhoto(ph.dataset.ph);
    const fl=e.target.closest("[data-fl]"); if(fl) return getFile(fl.dataset.fl);
    if(e.target.closest("#f0cDd")){ C.dmOpen=!C.dmOpen; C.dmAnim=C.dmOpen; update(); if(C.dmOpen){ const o=$(".dd-o[aria-selected=true]",r)||$(".dd-o",r); if(o) o.focus({preventScroll:false}); } return; }
    const ch=e.target.closest("[data-dm]"); if(ch){ C.dmTo=ch.dataset.dm; C.dmOpen=false; update(); const di=$("#f0cDmIn",r); if(di&&!di.disabled) di.focus(); return; }
    if(C.dmOpen&&!e.target.closest(".dd")){ C.dmOpen=false; update(); }
    const b=e.target.closest(".f0c-p"); if(b) openRoom(b.dataset.room);
  });
  r.addEventListener("input",e=>{ if(e.target.id==="f0cDmIn") C.dmText=e.target.value; });
  r.addEventListener("change",e=>{ const t=e.target; if(t.id!=="f0cPh"&&t.id!=="f0cFl") return; const f=t.files&&t.files[0]; t.value=""; if(f&&C.active) sendAtt(C.active,t.id==="f0cPh"?"photo":"file",f); });
    r.addEventListener("submit",e=>{
    if(e.target.closest("#f0cDm")){ e.preventDefault(); const i=$("#f0cDmIn",r); if(!i) return;
      const to=C.dmTo, v=i.value; if(!to){ return; } if(!clean(v)){ i.focus(); return; }
      if(send(v,to)){ C.dmText=""; C.dmTo=""; openRoom(to); } return; }
    if(!e.target.closest("#f0cForm")) return; e.preventDefault(); const i=$("#f0cIn",r); if(!i) return; const v=i.value; i.value=""; if(!send(v)) i.value=v; });
  r.addEventListener("keydown",e=>{
    if(C.dmOpen&&e.target.closest&&e.target.closest(".dd")){
      if(e.key==="Escape"){ e.stopPropagation(); C.dmOpen=false; update(); const b=$("#f0cDd",r); if(b) b.focus(); return; }
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); const os=[...r.querySelectorAll(".dd-o")], i=os.indexOf(document.activeElement); const n=os[e.key==="ArrowDown"?Math.min(os.length-1,i+1):Math.max(0,i<0?0:i-1)]; if(n) n.focus(); return; }
    }
    if(e.key==="Escape"&&C.open){ e.stopPropagation(); setOpen(false); } });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&C.open&&C.root&&C.root.contains(document.activeElement)) setOpen(false); });
  update();
}
const TL=(es,en)=>window.F0i18n&&window.F0i18n.get&&window.F0i18n.get()==="en"?en:es;
addEventListener("f0-lang",()=>setTimeout(()=>{ if(C.root) update(); },40));
function update(){
  const r=C.root; if(!r) return;
  const online=Object.keys(C.peers).sort((a,b)=>C.peers[a].n.localeCompare(C.peers[b].n,"es"));
  const un=total(), n=online.length, on=C.status==="on";
  const fab=$(".f0c-fab",r); fab.setAttribute("data-noi18n","");
  fab.className="f0c-fab"+(on?"":" off"); fab.setAttribute("aria-expanded",String(C.open));
  fab.setAttribute("aria-label",TL("Pilotos en línea","Online pilots")+": "+(on?n+TL(" en línea"," online"):TL("sin conexión","offline"))+(un?", "+(un===1?TL("1 persona te ha escrito","1 person has written to you"):un+TL(" personas te han escrito"," people have written to you")):""));
  fab.innerHTML=ICON+`<span>${TL("Pilotos en línea","Online pilots")}<small><i></i>${on?n+TL(" en línea"," online"):(C.status==="conn"?TL("conectando…","connecting…"):TL("sin conexión","offline"))}</small></span>${un?`<b class="n" data-k="${un}">${un>9?"9+":un}</b>`:""}`;
  if(un>C.shown&&!matchMedia("(prefers-reduced-motion: reduce)").matches){ const b=$(".f0c-fab .n",r); if(b) b.animate([{transform:"scale(.3)"},{transform:"scale(1.3)"},{transform:"scale(1)"}],{duration:320,easing:"ease-out"}); }
  C.shown=un;
  r.classList.toggle("open",C.open);
  try{ document.title=(un?"("+un+") ":"")+C.title; }catch(e){}
  const pan=$(".f0c-pan",r); if(!C.open){ pan.innerHTML=""; return; }
  const stTxt={on:n===1?TL("1 compañero en línea","1 classmate online"):n+TL(" compañeros en línea"," classmates online"),conn:TL("Conectando…","Connecting…"),err:TL("Sin conexión. Reintentando…","Offline. Retrying…"),off:TL("Desconectado","Disconnected")}[C.status];
  const room=C.active;
  const keep=$("#f0cIn",r)?{v:$("#f0cIn",r).value,f:document.activeElement===$("#f0cIn",r)}:null;
  const ddF=document.activeElement&&document.activeElement.classList&&document.activeElement.classList.contains("dd-o")?document.activeElement.dataset.dm:null;
  const dmI=$("#f0cDmIn",r), dmKeep=dmI&&document.activeElement===dmI?{a:dmI.selectionStart,b:dmI.selectionEnd}:null, dmSelFocus=document.activeElement===$("#f0cTo",r);
  const mm=$("#f0cMsgs",r), atEnd=!mm||mm.scrollHeight-mm.scrollTop-mm.clientHeight<60;
  if(!room){
    if(Date.now()-C.pAt>(C.sms?30000:8000)) loadPeople();
    const offIds=[...new Set([...C.people.map(x=>x.id),...Object.keys(C.rooms)])].filter(k=>!C.peers[k]);
    offIds.sort((a,b)=>nameOf(a).localeCompare(nameOf(b),"es"));
    const offl=C.people.filter(x=>!C.peers[x.id]||C.peers[x.id].away);
    const canDm=C.sms&&offl.length>0;
    const first=x=>String(x.n).split(/\s+/)[0];
    const dmHint=!C.sms?("No disponible"+(C.smsErr?" · "+C.smsErr:"")):(offl.length?"":"Todos están en línea");
    offl.sort((a,b)=>String(a.n).localeCompare(String(b.n),"es"));
    if(C.dmTo&&!offl.some(x=>x.id===C.dmTo)) C.dmTo="";
    if(!canDm||!offl.length) C.dmOpen=false;
    const sel=offl.find(x=>x.id===C.dmTo), stOf=x=>C.peers[x.id]&&C.peers[x.id].away?"away":"off";
    const ddOpt=x=>`<button type="button" class="dd-o" role="option" data-dm="${esc(x.id)}" aria-selected="${x.id===C.dmTo}"><span class="av ${stOf(x)}">${esc(ini(x.n))}</span><span class="nm">${esc(x.n)}<small>${stOf(x)==="away"?"ausente · le llegará al volver":"sin conexión · le llegará"}</small></span><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`;
    const dd=`<div class="dd"><button type="button" class="dd-b" id="f0cDd" aria-haspopup="listbox" aria-expanded="${!!C.dmOpen}" aria-controls="f0cDdL">${sel?`<span class="av ${stOf(sel)}">${esc(ini(sel.n))}</span><span class="v">${esc(sel.n)}</span>`:`<span class="av pick"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.6-3.7 3.6-5.6 7-5.6s6.400 1.900 7 5.600"/></svg></span><span class="v ph">Elegir compañero…</span>`}<svg class="cv" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><div class="dd-l${C.dmAnim?" anim":""}" id="f0cDdL" role="listbox" aria-label="Compañeros sin conexión" ${C.dmOpen?"":"hidden"}${C.dmAnim?"":""}>${offl.map(ddOpt).join("")}</div></div>`;
    const dm=`<form class="f0c-dm" id="f0cDm" autocomplete="off"><div class="t">Mensaje sin conexión</div>${canDm?dd:`<p class="hint">${esc(dmHint)}</p>`}<div class="r"><input id="f0cDmIn" maxlength="${MAXLEN}" placeholder="${C.dmTo&&canDm?"Escribe para "+esc(first({n:nameOf(C.dmTo)}))+"…":"Elige un compañero…"}" aria-label="Mensaje sin conexión" ${canDm&&C.dmTo?"":"disabled"}><button type="submit" class="go" aria-label="Enviar" ${canDm&&C.dmTo?"":"disabled"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></button></div></form>`;
    const sub=(k,st)=>C.unread[k]?"mensaje nuevo":st==="on"?"toca para escribir":st==="away"?"ausente un momento · le llegará al volver":(C.sms?"sin conexión · le llegará":"ya no está en línea");
    const row=(k,st)=>`<button class="f0c-p ${st}${st==="off"?" gone":""}" data-room="${esc(k)}"><span class="av">${esc(ini(nameOf(k)))}</span><span class="nm">${esc(nameOf(k))}<small>${esc(sub(k,st))}</small></span>${C.unread[k]?`<b class="u">${C.unread[k]}</b>`:""}</button>`;
    const lastT=k=>{ const a=C.rooms[k]||[]; return a.length?(a[a.length-1].t||0):0; };
    const nw=[...new Set([...online,...offIds])].filter(k=>C.unread[k]>0).sort((x,y)=>lastT(y)-lastT(x));   // con mensaje nuevo: arriba del todo, el más reciente primero
    const stK=k=>C.peers[k]?(C.peers[k].away?"away":"on"):"off";
    const onl=online.filter(k=>!(C.unread[k]>0)), ofl=offIds.filter(k=>!(C.unread[k]>0));
    const list=(online.length||offIds.length)?`<div class="f0c-list">${nw.length?'<h3 class="nw">Mensajes nuevos</h3>'+nw.map(k=>row(k,stK(k))).join(""):""}${onl.length?"<h3>En frecuencia</h3>"+onl.map(k=>row(k,stK(k))).join(""):""}${ofl.length?"<h3>Fuera de frecuencia</h3>"+ofl.map(k=>row(k,"off")).join(""):""}</div>`
      :`<div class="f0c-empty">${ICON}${on?"Ahora mismo no hay nadie más conectado.<br>Cuando entre un compañero aparecerá aquí.":"No se ha podido conectar el chat."}</div>`;
    pan.innerHTML=`<header class="f0c-hd ${C.status}"><div class="t"><h2>${TL("Pilotos en línea","Online pilots")}</h2><small><i></i>${TL("FREC","FREQ")} 122.800 · ${esc(stTxt)}</small></div><button id="f0cX" type="button" aria-label="Cerrar chat">✕</button></header><div class="f0c-body">${list}${dm}<p class="f0c-note">Mensajes privados en tiempo real. Se conservan 60 minutos${C.att?" · Fotos: se ven una vez · Archivos: 24 h":""}</p><label class="f0c-opt"><input type="checkbox" id="f0cNt"${ntOn()?" checked":""}> Avisar cuando se conecte un compañero</label></div>`;
    C.dmAnim=false; const ti=$("#f0cDmIn",r); if(ti) ti.value=C.dmText;
    if(ddF&&C.dmOpen){ const o=[...r.querySelectorAll(".dd-o")].find(x=>x.dataset.dm===ddF); if(o) o.focus(); }
    if(dmKeep&&ti){ ti.focus(); try{ ti.setSelectionRange(dmKeep.a,dmKeep.b); }catch(e){} }
  } else {
    const live=on&&C.peers[room]&&!C.peers[room].away, off=!live&&!C.sms&&(!C.peers[room]||!on);
    const attBody=m=>{
      if(m.k==="photo") return m.me?"Foto enviada<span class=\"ft\">Se ve una sola vez</span>":m.v?"Foto vista<span class=\"ft\">Ya no está disponible</span>":`Foto<span class="ft">Se ve una sola vez</span><button type="button" class="f0c-att" data-ph="${esc(m.sid)}" ${m.busy?"disabled":""}>${m.busy?"Abriendo…":"Ver foto"}</button>`;
      const left=Math.max(1,Math.ceil((DAY-(Date.now()-m.t))/3600000)), sz=m.fs?" · "+fmtSize(m.fs):"";
      return `<b>${esc(m.x)}</b>${sz}<span class="ft">${m.me?"Archivo enviado · el destinatario lo tiene 24 h":"Caduca en "+left+" h"}</span>`+(m.me?"":`<button type="button" class="f0c-att" data-fl="${esc(m.sid)}" ${m.busy?"disabled":""}>${m.busy?"Descargando…":"Descargar"}</button>`);
    };
    const msgs=(C.rooms[room]||[]).map(m=>`<div class="f0c-m${m.me?" me":""}">${m.k?attBody(m):esc(m.x)}<time>${hhmm(m.t)}${m.p===1?" · enviando…":m.p===2?" · no entregado":m.p===3?" · enviado":""}</time></div>`).join("");
    pan.innerHTML=`<header class="f0c-hd ${C.peers[room]?C.status:"off"}"><button id="f0cBack" type="button" aria-label="Volver a la lista">‹</button><div class="t"><h2>${esc(nameOf(room))}</h2><small><i></i>${C.peers[room]?(C.peers[room].away?"ausente un momento":"en línea"):(C.sms?"sin conexión · le llegará":"no está en línea")}</small></div><button id="f0cX" type="button" aria-label="Cerrar chat">✕</button></header><div class="f0c-body"><div class="f0c-msgs" id="f0cMsgs" role="log" aria-live="polite"><div class="f0c-sys">Chat privado con ${esc(nameOf(room))}. ${C.sms?(live?"":"Si no está en línea, le llega igualmente (como un SMS) y se borra 5 minutos después de leerlo."):"Se entrega si está en línea o vuelve en menos de 10 minutos."}</div>${msgs}</div>${C.err?`<p class="f0c-err" role="alert">${esc(C.err)}</p>`:""}<form class="f0c-form" id="f0cForm" autocomplete="off">${C.att?`<button type="button" class="at" id="f0cPhB" aria-label="Enviar foto (se ve una sola vez)" title="Foto · se ve una sola vez" ${off?"disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.800L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg></button><button type="button" class="at" id="f0cFlB" aria-label="Enviar archivo (24 h)" title="Archivo · 24 h" ${off?"disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.500l-7.800 7.800a5 5 0 0 1-7-7L13 4.500a3.400 3.400 0 0 1 4.800 4.800l-7.800 7.800a1.800 1.800 0 0 1-2.500-2.500L14.500 8"/></svg></button>`:""}<input id="f0cIn" maxlength="${MAXLEN}" placeholder="${off?"No está en línea":(live?"Escribe un mensaje…":"Mensaje sin conexión…")}" aria-label="Mensaje" ${off?"disabled":""}><button type="submit" aria-label="Enviar" ${off?"disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></button></form></div>`;
    const ni=$("#f0cIn",r); if(keep&&ni){ ni.value=keep.v; if(keep.f&&!ni.disabled) ni.focus(); }
    const nm=$("#f0cMsgs",r); if(nm&&(atEnd||!keep)) nm.scrollTop=nm.scrollHeight;
  }
}
function start(deps){
  const fresh=C.status==="off"||C.uid!==deps.user.id;
  C.deps=deps; build();
  if(fresh){ C.rooms={}; C.unread={}; C.names={}; C.seen=new Set(); C.active=null; C.open=false; C.uid=deps.user.id; C.nt={ready:false,q:[],tm:0,hide:0}; load(); clearInterval(C.pruneT); C.pruneT=setInterval(tick,30000); clearInterval(C.outT); C.outT=setInterval(expire,2000); C.out={}; C.people=[]; C.sms=false; C.att=false; C.err=""; C.pAt=0; C.fAt=0; join(false); smsInit(); }
}
function leave(){
  try{ if(C.uid) localStorage.removeItem(SK()); }catch(e){}   // al cerrar sesión se borra el chat de este dispositivo
  clearInterval(C.pruneT); clearInterval(C.outT); C.out={}; try{ if(C.title) document.title=C.title; }catch(e){}
  clearTimeout(C.nt.tm); clearTimeout(C.nt.hide); C.nt={ready:false,q:[],tm:0,hide:0}; leaveChannel(); if(C.dch){ try{ C.deps.sb.removeChannel(C.dch); }catch(e){} C.dch=null; } C.people=[]; C.sms=false; C.att=false; C.status="off"; C.rooms={}; C.unread={}; C.names={}; C.seen=new Set(); C.active=null; C.open=false; C.deps=null; C.uid="";
  if(C.root){ C.root.remove(); C.root=null; }
}
function wake(){   // al volver a la pestaña (o recuperar red): si el canal se cayó, se reconecta; si no, se vuelve a anunciar la presencia
  if(!C.deps) return;
  if(C.sms) fetchInbox(); else if(Date.now()-C.pAt>30000) smsInit();
  if(!C.ch||C.status==="err"||C.status==="off"){ C.retry=0; join(false); } else retrack();
}
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible"){ wake(); if(C.active&&C.unread[C.active]){ C.unread[C.active]=0; save(); update(); } if(C.active&&viewing(C.active)) markRead(C.active); } });
addEventListener("pageshow",wake); addEventListener("online",wake);
function retrack(){ if(C.ch&&C.status==="on"){ try{ C.ch.track({n:myName()}); }catch(e){} } }
window.F0Chat={start, leave, retrack, unread:total, _drop(){ if(C.ch){ try{ C.deps.sb.removeChannel(C.ch); }catch(e){} C.ch=null; C.status="err"; update(); } }, _wake:wake, _expire:expire, _peers:()=>C.peers, _out:()=>Object.keys(C.out).length, _setGrace(ms){ Object.keys(C.peers).forEach(k=>{ if(C.peers[k].away) C.peers[k].until=Date.now()+ms; }); }, state:()=>({status:C.status,peers:C.peers,active:C.active,open:C.open,rooms:Object.fromEntries(Object.entries(C.rooms).map(([k,v])=>[k,v.length]))}), _send:send, _open:openRoom, _toggle:setOpen};
})();
