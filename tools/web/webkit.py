# cliente WebDriver mínimo para WebKitGTK (sin dependencias)
import json,urllib.request,subprocess,time,base64,os
os.environ.update(NO_PROXY='localhost,127.0.0.1',no_proxy='localhost,127.0.0.1')
class W:
    def __init__(s,w=390,h=844,port=4477,disp=':77'):
        s.x=subprocess.Popen(['Xvfb',disp,'-screen','0','1600x1400x24'],stdout=-3,stderr=-3); time.sleep(1)
        env=dict(os.environ,DISPLAY=disp,WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',LIBGL_ALWAYS_SOFTWARE='1',GDK_BACKEND='x11')
        s.d=subprocess.Popen(['WebKitWebDriver',f'--port={port}'],env=env,stdout=-3,stderr=-3); time.sleep(1); s.u=f'http://127.0.0.1:{port}'
        r=s.q('POST','/session',{'capabilities':{'alwaysMatch':{'browserName':'MiniBrowser','webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation']}}}})
        s.s='/session/'+r['sessionId']; s.cap=r['capabilities']; s.size(w,h)
    def q(s,m,p,b=None):
        rq=urllib.request.Request(s.u+p,json.dumps(b).encode() if b is not None else None,{'Content-Type':'application/json'},method=m)
        o=urllib.request.build_opener(urllib.request.ProxyHandler({}))
        try: return json.load(o.open(rq,timeout=60))['value']
        except urllib.error.HTTPError as e: raise Exception(e.read().decode()[:400])
    def size(s,w,h):
        s.q('POST',s.s+'/window/rect',{'width':w,'height':h}); time.sleep(.3); a=s.js('return [innerWidth,innerHeight]')
        s.q('POST',s.s+'/window/rect',{'width':w+w-a[0],'height':h+h-a[1]}); time.sleep(.3)
    def go(s,u): s.q('POST',s.s+'/url',{'url':u})
    def js(s,c,*a): return s.q('POST',s.s+'/execute/sync',{'script':c,'args':list(a)})
    def shot(s,f): open(f,'wb').write(base64.b64decode(s.q('GET',s.s+'/screenshot')))
    def end(s):
        try: s.q('DELETE',s.s)
        except Exception: pass
        s.d.terminate(); s.x.terminate()
