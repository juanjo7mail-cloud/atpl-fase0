# Hojas webp de takeoff.js a partir de hdrspr2.py, skyln.py y skyhero.py; escribe META en takeoff.js. Uso: topack.py pa28 a320 fondo
import numpy as np,json,re,sys,math
from PIL import Image
S='/home/claude/hero3/out/spr/'; R='/home/claude/atpl-fase0/'; I=R+'s/img/'
def grade(a,m):
    c=a[...,:3].astype(np.float32)/255
    if m=='dawn': c=np.clip((c-.03)*1.10,0,1); c=c*c*(3-2*c)*.45+c*.55; c*=np.array([1.03,1.,.965],np.float32)
    else: c=np.clip(c-.02,0,1)**1.08*.94; c*=np.array([1.0,.97,1.03],np.float32)
    a[...,:3]=np.clip(c*255,0,255); return a
def lift(a,k): a[...,:3]=np.clip(a[...,:3]*k,0,255); return a
def bb(L): m=np.max([x[...,3] for x in L],0)>6; y=np.where(m.any(1))[0]; x=np.where(m.any(0))[0]; return x[0]-3,x[-1]+4,y[0]-3,y[-1]+4
f=R+'takeoff.js'; t=open(f).read(); M=json.loads(re.search(r'var META=(?:/\*META\*/)?(.*?);\n',t).group(1))
for ac in sys.argv[1:]:
    if ac in('fondo','nubes'): continue
    J=json.load(open(f'{S}{ac}.json')); P=J['f']; n=len(P); nr={'pa28':7,'a320':10,'a320b':7}[ac]; g0=6 if ac=='pa28' else 9; r0=7 if ac=='a320b' else 0; box=rb=None
    for m in ('dawn','dusk'):
        A=[np.array(Image.open(f'{S}{ac}-{m}-{k:02d}.png').convert('RGBA')) for k in range(n)]; Q=[np.array(Image.open(f'{S}{ac}-{m}-r{k+r0:02d}.png').convert('RGBA'))[::-1] for k in range(nr)]
        if box is None: b=bb(A); r=bb(Q); x0,x1=max(0,min(b[0],r[0])),max(b[1],r[1]); x1=x0+((x1-x0+1)//2)*2; box=(max(0,b[2]),b[3]); rb=(max(0,r[2]),min(r[3],89+int(9.5*J['D']/85*J['px'])))
        w,h,rh=x1-x0,box[1]-box[0],rb[1]-rb[0]; sh=np.zeros((math.ceil(n/2)*h+math.ceil(nr/2)*rh,2*w,4),np.uint8)
        for k in range(n): y=(k>>1)*h; sh[y:y+h,(k%2)*w:(k%2)*w+w]=lift(grade(A[k][box[0]:box[1],x0:x1].copy(),m).astype(np.float32),1.28 if m=='dusk' and ac=='pa28' else 1.)
        for k in range(nr):
            q=grade(Q[k][rb[0]:rb[1],x0:x1].copy(),m); fa=np.clip(1-(np.arange(rb[0],rb[1])-89)/(9.5*J['D']/85*J['px']),0,1)[:,None]; q[...,3]=q[...,3]*fa; y=math.ceil(n/2)*h+(k>>1)*rh; sh[y:y+rh,(k%2)*w:(k%2)*w+w]=q
        Image.fromarray(sh).save(f'{I}to-{ac}-{m}.webp',quality=80,alpha_quality=88,method=6); print(ac,m,sh.shape)
    rd=lambda v:round(v,3); M[ac]=dict(px=J['px'],cw=int(w),ch=int(h),rh=int(rh),ox=int(J['w']/2-x0),oy=int(J['y0']-box[0]),ry=int(89-rb[0]),n=n,nr=nr,g0=g0,r0=r0,f=[dict(p=q['p'],**{k:[rd((v[0]-J['w']/2)/J['px']),rd((v[1]-J['y0'])/J['px'])] for k,v in q.items() if isinstance(v,list)}) for q in P])
if 'fondo' in sys.argv:
    for m in ('dawn','dusk'):
        for n_,src in (('sky-','sky'),('sky-h-','skyh')):
            a=np.array(Image.open(f'{S}{m}-{src}.png').convert('RGB')).astype(np.float32)/255; g=np.linspace(0,1,a.shape[0])[:,None,None]; a=np.clip(a*(1.12 if m=='dawn' else .92),0,1); l=a.mean(-1,keepdims=True); a=np.clip(l+(a-l)*1.2,0,1); a*=1-(1-g)*(.40 if src=='sky' else .30)*(1-np.array([.42,.66,1.])); Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(f'{I}to-{n_}{m}.webp',quality=86,method=6)
        a=np.array(Image.open(f'{S}line-{m}.png').convert('RGBA')).astype(np.float32); h=a.shape[0]; hz=np.array([[186,160,146],[74,56,72]][m=='dusk'],np.float32); k=(np.clip(1-(h-np.arange(h))/70,0,1)*.42+.10)[:,None,None]; a[...,:3]=a[...,:3]*(1-k)+hz*k*1.; Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'{I}to-line-{m}.webp',quality=84,method=6)
if 'nubes' in sys.argv:
    for m in ('dawn','dusk'):
        for n_ in ('far','mid','near'): Image.open(f'{S}cl-{n_}-{m}.png').save(f'{I}to-cl-{n_}-{m}.webp',quality=80,alpha_quality=84,method=6)
t=re.sub(r'var META=.*?;\n',lambda _:'var META='+json.dumps(M,separators=(',',':'))+';\n',t,count=1); open(f,'w').write(t)
