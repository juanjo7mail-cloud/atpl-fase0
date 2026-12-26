# -*- coding: utf-8 -*-
"""Montaje final de las cabeceras: out/cab/*.png → s/img/cab-XXX-(dawn|dusk).webp (1760×520)."""
import sys,json,os,cv2,numpy as np
C='/home/claude/hero3/out/cab/'; S='/home/claude/hero3/out/spr/'; D='/home/claude/atpl-fase0/s/img/'; W,H=1760,520
def rd(p,w=W,h=H):
    a=cv2.imread(p,-1); 
    if a.shape[2]==4: a=a.astype(np.float32); a[...,:3]*=a[...,3:]/255.   # premultiplicada
    a=cv2.resize(a.astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC if a.shape[1]<w else cv2.INTER_AREA); return a
def over(b,a,x=0,y=0,k=1.):   # a premultiplicada sobre b
    h,w=a.shape[:2]; x0,y0=max(0,x),max(0,y); x1,y1=min(b.shape[1],x+w),min(b.shape[0],y+h); q=a[y0-y:y1-y,x0-x:x1-x]; b[y0:y1,x0:x1]=q[...,:3]*k+b[y0:y1,x0:x1]*(1-q[...,3:]/255.*k)
def glow(b,x,y,r,c,k): yy,xx=np.mgrid[0:H,0:W].astype(np.float32); d=np.hypot(xx-x,yy-y)/r; g=(np.exp(-d*d*9)*.9+.10/(1+(d*7)**2)*np.clip(1.6-d,0,1))[...,None]*k; b[:]=255-(255-b)*(1-np.clip(g*np.array(c[::-1],np.float32)/255,0,1))
def cielo(m,ofs,h,esc=1.):   # cielo HDR ya pintado de la portada
    a=cv2.imread(S+m+'-skyh.png').astype(np.float32); f=a.shape[1]/2400.; a=cv2.resize(a,(int(2400*esc),int(620*esc))); return a[ofs:ofs+h]
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mar(b,m,hz,lay=(('far',1.),('mid',1.)),dx=0,esc=1.):
    y0={'far':-14,'mid':-26,'near':-40}; hh={'far':214,'mid':296,'near':330}
    for n,k in lay:
        a=cv2.imread(S+f'cl-{n}-{m}.png',-1).astype(np.float32); a[...,:3]*=a[...,3:]/255.; w=int({'far':2200}.get(n,2600)*esc); t_=int(hh[n]*esc); y_=int(hz+y0[n]*esc); t_=max(t_,H-y_+6) if n=='near' else t_; a=cv2.resize(a,(w,t_)); a=np.roll(a,-dx,1); over(b,a[:,:W],0,int(hz+y0[n]*esc),k)
def noche(n):   # cabina de noche con un resto de luz del crepúsculo
    a=rd(C+n+'-night.png'); d=rd(C+n+'-day.png'); a[...,:3]+=d[...,:3]*np.array((.30,.22,.20),np.float32); return a
def hacer(x,m):
    dn=m=='dawn'; v='day' if dn else 'night'
    if x in('010','031'): b=rd(C+f'{x}-{m}.png')[...,:3]
    elif x in('061','090'):
        b=rd(C+f'{x}-{m}.png')[...,:3]; 
        for p in json.load(open(C+f'{x}-{m}.json'))['land']: glow(b,p[0]*W,p[1]*H,46 if x=='061' else 20,(255,238,205),.95)
    elif x=='070':
        b=rd(C+f'{x}-{m}.png')[...,:3]; q=np.random.default_rng(5); (nx,ny),(tx,ty)=[(p[0]*W,p[1]*H) for p in json.load(open(C+f'{x}-{m}.json'))['noz']]; L=np.zeros((H,W),np.float32)
        for i in range(1500):
            t=q.random()**.8; s=q.normal(0,1); r=2+30*t; px=nx+(tx-nx)*t+s*r*.45; py=ny+(ty-ny)*t+40*t*(1-t)*-.6+q.normal(0,1)*r*.45; cv2.circle(L,(int(px*16),int(py*16)),int(16*(1.2+r*.42*q.random())),float(.05+.10*(1-t)),-1,cv2.LINE_AA,4) if 0 else None
            M=max(1.2,r*.5*q.random()); x0,x1,y0,y1=int(px-M*2),int(px+M*2)+1,int(py-M*2),int(py+M*2)+1
            if x0<0 or y0<0 or x1>=W or y1>=H: continue
            yy,xx=np.mgrid[y0:y1,x0:x1]; L[y0:y1,x0:x1]+=np.exp(-((xx-px)**2+(yy-py)**2)/(M*M))*(.05+.16*(1-t))
        for i in range(260):   # salpicadura al tocar el ala
            px=tx+q.normal(0,60); py=ty-abs(q.normal(0,26)); M=q.uniform(5,18); x0,x1,y0,y1=int(px-M*2),int(px+M*2)+1,int(py-M*2),int(py+M*2)+1
            if x0<0 or y0<0 or x1>=W or y1>=H: continue
            yy,xx=np.mgrid[y0:y1,x0:x1]; L[y0:y1,x0:x1]+=np.exp(-((xx-px)**2+(yy-py)**2)/(M*M))*.035
        L=(1-np.exp(-L*1.1))[...,None]*.85; b=b*(1-L)+np.array((178,226,250) if dn else (150,190,215),np.float32)*L
        for i in range(420):   # nieve
            z=q.random()**2; cv2.circle(b,(int(q.random()*W*8),int(q.random()*H*8)),int(8*(.7+2.0*z)),(235,232,230),-1,cv2.LINE_AA,3) if q.random()<.75 else None
    elif x=='021':
        p=rd(C+'panel-day.png') if dn else noche('panel'); p=p[...,:3] if p.shape[2]==4 else p; e=rd(C+f'021m-{m}.png')[...,:3]
        k=.86; p=cv2.resize(p,(int(W*k),int(H*k))) if 0 else p
        b=p.copy(); Pm=np.float32([[1,0,PX_],[0,1,0]]); b=cv2.warpAffine(p,Pm,(W,H),borderMode=cv2.BORDER_REPLICATE); e=cv2.warpAffine(e,np.float32([[1,0,EX_],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
        xx=np.arange(W,dtype=np.float32)[None,:,None]; yy=np.arange(H,dtype=np.float32)[:,None,None]; g=smooth(MX_-70,MX_+70,xx+(yy-260)*.35); b=e*(1-g)+b*g
    elif x=='040':
        b=np.zeros((H,W,3),np.float32); hz=150; b[:]=(120,130,165) if dn else (62,48,62); k=cielo(m,620-hz-60,hz+60)[:,200:200+W]; b[:k.shape[0]]=k; mar(b,m,hz,(('far',1.),('mid',1.),('near',1.)),300); over(b,rd(C+'vuelo-day.png') if dn else noche('vuelo'))
    elif x=='081':
        b=np.zeros((H,W,3),np.float32); hz=205; k=cielo(m,620-hz-20,hz+20)[:,500:500+W]; b[:k.shape[0]]=k; b[k.shape[0]:]=(150,165,205) if dn else (70,54,72); mar(b,m,hz,(('far',1.),('mid',1.),('near',1.)),500); over(b,rd(C+f'081-{m}.png'))
    elif x=='050':
        b=np.zeros((H,W,3),np.float32); hz=345; k=cielo(m,620-hz-20,hz+20)[:,640:640+W]; b[:]=(150,165,205) if dn else (70,54,72); b[:hz+20]=k*(.86 if dn else .9); mar(b,m,hz,(('far',1.),('mid',1.)),900,.9)
        a=rd(C+f'cb-{m}.png',1300,560); xo,yo=640,hz-285-40
        if not dn:   # relámpago interior
            yy,xx=np.mgrid[0:560,0:1300].astype(np.float32)
            for cx,cy,r,q_ in ((590,300,120,1.),(690,390,80,.8),(520,210,60,.45)): g=np.exp(-((xx-cx)**2+((yy-cy)*1.1)**2)/(r*r))[...,None]*q_*a[...,3:]/255.; L_=a[...,:3].mean(2,keepdims=True); det=np.clip(L_/(cv2.GaussianBlur(L_,(0,0),22)[...,None]+1),.5,1.6)**2.2; a[...,:3]=np.minimum(a[...,:3]*(1+g*.45)+g*np.array((235,190,182),np.float32)*.42*det,250*a[...,3:]/255.)
        over(b,a,xo,yo); mar(b,m,hz+118,(('near',1.),),1500,.8)
        p=rd(C+f'050-{m}.png',560,258); over(b,p,745,150)
    return np.clip(b,0,255).astype(np.uint8)
PX_,EX_,MX_=0,-610,1000
if __name__=='__main__':
    os.makedirs('/tmp/cab',exist_ok=True)
    for x in (sys.argv[1].split(',') if len(sys.argv)>1 else ('010','021','031','040','050','061','070','081','090')):
        for m in (sys.argv[2].split(',') if len(sys.argv)>2 else ('dawn','dusk')):
            i=hacer(x,m); cv2.imwrite(f'/tmp/cab/{x}-{m}.png',i); cv2.imwrite(D+f'cab-{x}-{m}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,80]); print(x,m,os.path.getsize(D+f'cab-{x}-{m}.webp')//1024,'KB')
