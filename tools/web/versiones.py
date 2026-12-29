# Versiones de la web: escribe el ?v= de cada js/css, la marca f0v de las asignaturas, files.json (huella de cada archivo, la usa sw.js), F0_BUILD y version.json.
# Pasar SIEMPRE antes de cada commit: python3 -I tools/web/versiones.py
import re,hashlib,glob,json,os,subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
S=lambda b:hashlib.sha256(b).hexdigest()
H=lambda f:S(open(f,'rb').read())
R=lambda f:open(f,encoding='utf8',newline='').read()
def W(f,t):
    if R(f)!=t: open(f,'w',encoding='utf8',newline='').write(t); print('actualizado',f)
J=['efb.css','progreso.js','fluido.js','fluido.css','stats.js','labs.js','takeoff.js','home.css','i18n.js','viz16.js','viz3d.js','canvas-en.js','nav.js','qmapa.js','panel.js','marsh.js','std.js','r3d.js','r3d2.js','r3d3.js','r3d4.js','simlab.js','simlab2.js','simlab3.js','r3d5.js','r3d6.js','r3d7.js','r3d8.js','r3d9.js','vis28.js','vis26.js','vis27.js','skin.css']
HJ={j:H(j)[:8] for j in J}
tag=lambda t:re.sub(r'(?<![\w-])('+'|'.join(map(re.escape,sorted(J,key=len,reverse=True)))+r')\?v=[0-9a-f]+',lambda m:m.group(1)+'?v='+HJ[m.group(1)],t)
MARK=re.compile(r'<meta name="f0v" content="[0-9a-f]*">')
HT={}
for f in sorted(glob.glob('s/*.html')):
    t=MARK.sub('',tag(R(f))); h=S(t.encode())[:8]; t,n=re.subn(r'(<meta charset="?utf-?8"?\s*/?>)',lambda m:m.group(1)+f'<meta name="f0v" content="{h}">',t,count=1,flags=re.I); assert n==1,f; W(f,t); HT[f]=h
idx=re.sub(r'const ICAO_V="[0-9a-f]+"','const ICAO_V="%s"'%H('icao.js')[:8],tag(R('index.html')))
NO=re.compile(r'^(tools/|\.|worker\.js$|sw\.js$|index\.html$|privacidad\.html$|version\.json$|files\.json$|wrangler)|\.(mp4|webm|md|txt|xml)$|LICENSE')
F=subprocess.run(['git','ls-files','-co','--exclude-standard','-z'],capture_output=True).stdout.decode().split('\0')
M={f:HT.get(f) or H(f)[:8] for f in sorted(F) if f and not NO.search(f) and os.path.exists(f)}
fijo=re.sub(r'window\.F0_BUILD="[0-9a-f]+"','',idx)   # sin su propia versión: el resultado no depende de cuántas veces se pase
b=S((fijo+json.dumps(M)+H('sw.js')).encode())[:12]
W('index.html',re.sub(r'window\.F0_BUILD="[0-9a-f]+"','window.F0_BUILD="%s"'%b,idx))
open('version.json','w').write(json.dumps({"v":b})); open('files.json','w').write(json.dumps({"v":b,"f":M},separators=(',',':'),ensure_ascii=False))
print(len(M),'archivos'); print(b)
