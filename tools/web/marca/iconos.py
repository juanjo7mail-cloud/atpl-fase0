# Favicon e iconos de la app a partir del emblema SBF de index.html (ala de tres plumas + letras + filo dorado).
# Versión cuadrada: el emblema apaisado se queda en 12 px de alto en una pestaña y no se lee.
# Uso: python3 tools/web/marca/iconos.py   → favicon.svg/.ico/-32/-96, apple-touch-icon, icon-192/512 y icon-mask-512
import re,subprocess,os,json,io
from PIL import Image
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))
G=re.search(r'<g id="sbfMark">(.*?)</g>',open(R+'/index.html').read(),re.S).group(1)
LET=re.findall(r'<path d="([^"]+)"[^>]*>',G)[2]
def svg(rx=0,k=1.0):
    f=''
    for i,(xl,xr) in enumerate([(7.5,56.5),(15.7,54.1),(23.9,51.7)]):
        y=8.6+i*7; h=4.8; f+=f'M{xl} {y:.1f}H{xr}L{xr-h*.32:.1f} {y+h:.1f}H{xl+h*1.05:.1f}z'
    kl=49/43; a=f'translate({32-55.6*kl:.2f} {42.6-20*kl:.2f}) scale({kl:.4f})'
    t=f' transform="translate({32-32*k:.2f} {32-32*k:.2f}) scale({k})"' if k!=1 else ''
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B4A75"/><stop offset="1" stop-color="#0A2440"/></linearGradient></defs>'
     f'<rect width="64" height="64"{f" rx=\"{rx}\"" if rx else ""} fill="url(#g)"/><g{t}><path d="{f}" fill="#E8203C"/><path d="{LET}" fill="#fff" transform="{a}"/><path d="M8.6 55.2H53.6" stroke="#EDBE50" stroke-width="2.2"/></g></svg>')
S={'fav':svg(13),'app':svg(0),'mask':svg(0,.8)}
open(R+'/favicon.svg','w').write(S['fav'])
J=[('fav',16),('fav',32),('fav',48),('fav',96),('app',180),('app',192),('app',512),('mask',512)]
js="const l=require('/home/claude/pw/lib');(async()=>{const S=%s,J=%s,b=await l.launch(),o=[];for(const [k,w] of J){const p=await (await b.newContext({viewport:{width:w,height:w},deviceScaleFactor:1})).newPage();await p.setContent('<style>*{margin:0}svg{display:block;width:'+w+'px;height:'+w+'px}</style>'+S[k]);await p.screenshot({path:'/tmp/ico_'+k+w+'.png',omitBackground:true});}await b.close()})()"%(json.dumps(S),json.dumps(J))
open('/tmp/_ico.js','w').write(js); subprocess.run(['node','/tmp/_ico.js'],check=True)
I=lambda n:Image.open(f'/tmp/ico_{n}.png')
I('fav32').save(R+'/favicon-32.png',optimize=True)
I('fav96').save(R+'/favicon-96.png',optimize=True)   # Google: PNG de más de 48 px; no admite SVG. URL fija, sin ?v=
I('fav48').save(R+'/favicon.ico',sizes=[(16,16),(32,32),(48,48)],append_images=[I('fav16'),I('fav32')])
for n,o in (('app180','apple-touch-icon'),('app192','icon-192'),('app512','icon-512'),('mask512','icon-mask-512')): I(n).convert('RGB').save(f'{R}/{o}.png',optimize=True)
