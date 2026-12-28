# Avioneta real: toma vertical 1036x1842 -> 1920x1080, estabilizada, con márgenes del propio paisaje, espejo y bucle
import cv2,numpy as np,subprocess,sys,math
NOCHE='noche' in sys.argv
from numpy.linalg import inv
from scipy.ndimage import gaussian_filter1d as g1
W,H=1920,1080; T,XF=192,30; NN=T+XF; I0=48; S0=1.22; CX,CY=703.,428.
z=np.load('trk2.npz'); A=z['A']; p=np.load('pan.npz'); PAN=p['o']; X0,Y0=int(p['X0']),int(p['Y0']); Hr=p['Hr']; TP=np.float64([[1,0,X0],[0,1,Y0],[0,0,1]]); cv3=lambda M:np.vstack([M,[0,0,1]])
def sim(h):      # giro, tamaño y posición del paisaje lejano (línea del pie de las montañas): horizonte siempre nivelado
    q=[(lambda v:v[:2]/v[2])(h@np.array([x,yh,1.])) for x,yh in((150,330),(850,330))]; m=(q[0]+q[1])/2; d=q[1]-q[0]; a=math.atan2(d[1],d[0]); s=1.
    R=np.float64([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]])*s; M=np.eye(3); M[:2,:2]=R; M[:2,2]=m-R@np.array([500,330.]); return M
SM=np.array([sim(h) for h in Hr]); LC=np.load('cola.npz')['L']; TB=np.float64([[1,0,230],[0,1,110],[0,0,1]]); COLA=lambda i:TB@LC[i-40]@inv(TB); MAT=np.load('mate.npy'); c=np.array([565,305,1.]); AR=np.array([inv(SM[i])@cv3(A[i]) for i in range(270)])     # avión en el paisaje fijo
P=np.array([a@c for a in AR])[:,:2]; esc=np.array([math.sqrt(np.linalg.det(a[:2,:2])) for a in AR]); P,esc=P[I0:I0+NN],esc[I0:I0+NN]
def suave(v,s): v=np.asarray(v,float); k=60; a=2*v[:1]-v[1:k+1][::-1]; b=2*v[-1:]-v[-k-1:-1][::-1]; return g1(np.concatenate([a,v,b]),s,axis=0)[k:-k]
PS=suave(P,11); ES=suave(esc,16)
def cam(k):      # paisaje fijo -> salida (sin espejo)
    s=S0/ES[k]; return np.float64([[s,0,CX-s*PS[k,0]],[0,s,CY-s*PS[k,1]],[0,0,1]])
C=np.array([cam(k) for k in range(NN)]); FO=np.array([C[k]@inv(SM[I0+k]) for k in range(NN)]); AO=np.array([FO[k]@cv3(A[I0+k]) for k in range(NN)])
if __name__=='__main__' and 'info' in sys.argv: print('avión residual px',np.abs(P-PS).max(0)*1.3,'escala',ES[[0,100,-1]])
# ---- rótulos: trazos detectados en la referencia ----
ref=cv2.imread('f/0091.png'); gr=cv2.cvtColor(ref,cv2.COLOR_BGR2GRAY); bh=cv2.morphologyEx(gr,cv2.MORPH_BLACKHAT,np.ones((11,11),np.uint8)); tr=np.zeros_like(gr)
for x0,y0,x1,y1,u in ((541,294,590,312,8),(556,272,590,297,11)): tr[y0:y1,x0:x1]=(bh[y0:y1,x0:x1]>u)*255
tr=cv2.dilate(tr,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); tl=np.zeros_like(gr); tl[304:318,679:735]=255
import cess; im_,w_,base_=cess.texto('EC-SBF',9.,cess.fuente(),700)
xx,yy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); G3=np.stack([xx,yy,np.ones_like(xx)],-1)
def pr(M,G=G3): q=G@M.T.astype(np.float32); return q[...,0]/q[...,2],q[...,1]/q[...,2]
soft=np.zeros((1300,1036),np.float32); q=np.array([(250,230),(440,225),(480,215),(700,155),(880,140),(910,230),(850,345),(620,350),(620,425),(350,440),(300,350),(250,300)],np.int32); cv2.fillPoly(soft,[q],1.); soft=cv2.GaussianBlur(soft,(0,0),22)
gan=None
def capa(k,mapa=None):
    """Fotograma k ya montado en 1920x1080. mapa: afín del avión deseada (para que en el fundido no haya dos aviones)."""
    i=I0+k; f=cv2.imread('f/%04d.png'%(i+1)); m=np.maximum(cv2.warpAffine(tr,A[i],(1036,1300),flags=cv2.INTER_LINEAR),cv2.warpPerspective(tl,cv3(A[i])@COLA(i),(1036,1300),flags=cv2.INTER_LINEAR)); m=(m>90).astype(np.uint8); y,x=np.nonzero(m); a,b,c_,d=max(y.min()-12,0),y.max()+12,max(x.min()-12,0),x.max()+12; f[a:b,c_:d]=cv2.inpaint(f[a:b,c_:d],m[a:b,c_:d],3,cv2.INPAINT_TELEA)
    X,Y=xx,yy
    if mapa is not None:
        u,v=pr(inv(mapa)); w=cv2.remap(soft,u,v,cv2.INTER_LINEAR); X2,Y2=pr(AO[k]@inv(mapa)); X=xx+w*(X2-xx); Y=yy+w*(Y2-yy)
    Q=np.stack([X,Y,np.ones_like(X)],-1); u,v=pr(inv(FO[k]),Q); live=cv2.remap(f,u,v,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    ar_,br_=pr(inv(cv3(A[i])),np.stack([u,v,np.ones_like(u)],-1)); al=cv2.remap(MAT[i-40],ar_-170,br_-110,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT).astype(np.float32)/255
    e=np.minimum(np.minimum(u-3,1032-u)/60,(v-3)/26); w=np.clip(e,0,1); w=np.maximum(w*w*(3-2*w),al)
    if True:
        a,b=pr(inv(TP)@inv(Hr[i])@inv(FO[k]),Q); ext=cv2.remap(PAN,a,b,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        z_=(u>860)&(u<1025)&(v>120); r=live[z_].mean(0)/np.maximum(ext[z_].mean(0),1) if z_.sum()>2000 else np.ones(3); ext=ext*r; zo=(u>880)&(u<1015); pe=(zo*(1-np.clip(al*3,0,1))).astype(np.float32); nu=cv2.GaussianBlur(((live-ext)*pe[...,None]).sum(1)[:,None].astype(np.float32),(1,151),26); de=cv2.GaussianBlur(pe.sum(1)[:,None],(1,151),26); ext=ext+(nu/(de[...,None]+3)*np.exp(-np.clip(u-950,0,None)/320)[...,None]*(lambda q:q*q*(3-2*q))(np.clip((u-250)/600,0,1))[...,None]); ext=np.clip(ext,0,255); live=live*w[...,None]+ext*(1-w[...,None])
    # matrícula legible tras el espejo, sobre la misma zona de la original
    u,v=ar_,br_; ti=pr(inv(COLA(i)),np.stack([u,v,np.ones_like(u)],-1)); u,v=ti; L=48.; tu=(731-u)*(w_/L)+40; tv=base_+(v-(315.2-(u-683)*.012))*w_/L*1.0
    t=cv2.remap(cv2.GaussianBlur(im_,(0,0),4),tu.astype(np.float32),tv.astype(np.float32),cv2.INTER_LINEAR)[...,None]*.62; live=live*(1-t)+np.float32([96,84,80])*t
    live=(live/255)**np.float32([1.16,1.15,1.10])*255; ext=(ext/255)**np.float32([1.16,1.15,1.10])*255      # algo más de densidad
    if NOCHE:
        b=NO.paisaje(sinavion(live,al,ext),a,b); av=NO.avion(live,ar_,br_); return b*(1-al[...,None])+av*al[...,None],al,b
    return live,al,ext
def sinavion(l,a,e):      # paisaje de detrás, con la luz igualada alrededor
    m=(a>.02).astype(np.uint8); m=cv2.dilate(m,cv2.getStructuringElement(2,(13,13))).astype(np.float32); g=cv2.dilate(m,np.ones((61,61)))-m; q=g>0
    e=e*(l[q].mean(0)/np.maximum(e[q].mean(0),1)); m=cv2.GaussianBlur(m,(0,0),3)[...,None]; return l*(1-m)+e*m
if NOCHE: import noche_r as NO
def luces(o,n,M,ps):
    P=[(lambda v:v[:2]/v[2])(M@np.array([*q,1.])) for q in ps]; e={0:1.,1:.45,3:.8,4:.25}.get((n+16)%24,0.)
    def g(q,s,c,k): 
        x,y=int(round(q[0])),int(round(q[1])); R=int(s*3.2)+2; a,b,c0,d=max(y-R,0),min(y+R,H),max(x-R,0),min(x+R,W)
        if a<b and c0<d: o[a:b,c0:d]+=(np.exp(-((xx[a:b,c0:d]-q[0])**2+(yy[a:b,c0:d]-q[1])**2)/(2*s*s))*k)[...,None]*np.float32(c)
    for q,c,f in((P[0],(70,255,70),1.),(P[1],(46,40,255),.95)): g(q,2.0,c,1.15*f*(1-.7*min(e,1))); g(q,2.0,(150,150,150),.5*f*(1-.7*min(e,1))); g(q,8,c,.42*f); g(q,30,c,.10*f)
    if e:
        for q,f in((P[0],1.),(P[1],.7)): g(q,2.6,(255,250,244),2.2*e*f); g(q,11,(255,248,240),.8*e*f); g(q,46,(255,246,238),.24*e*f)
    return o
def dia(n):
    """Devuelve imagen, silueta del avión y paisaje solo (este último para la noche)."""
    if n<XF:
        t=(n+.5)/XF; t=t*t*(3-2*t); M=AO[n+T]*(1-t)+AO[n]*t; la,aa,ea=capa(n+T,M); lb,ab,eb=capa(n,M); ba,bb=sinavion(la,aa,ea),sinavion(lb,ab,eb)
        q=np.clip((n-XF*.5+4)/8,0,1); q=q*q*(3-2*q); b=ba*(1-t)+bb*t if not NOCHE else ea*(1-t)+eb*t; al=aa*(1-q)+ab*q; av=la*aa[...,None]*(1-q)+lb*ab[...,None]*q; return (b*(1-al[...,None])+av if not NOCHE else luces(b*(1-al[...,None])+av,n,M,[x*(1-q)+y*q for x,y in zip(NO.puntas(I0+n+T),NO.puntas(I0+n))])),al
    l,a,e=capa(n); return (luces(l,n,AO[n],NO.puntas(I0+n)) if NOCHE else l),a
def nit(o): return o+.42*(o-cv2.GaussianBlur(o,(0,0),1.5))
GRA=[np.random.default_rng(50+i).normal(0,1,(H,W)).astype(np.float32) for i in range(5)]; GRA=[(lambda q:q/q.std())(cv2.GaussianBlur(q,(0,0),.6)) for q in GRA]
def frame(n): r=np.random.default_rng(n); return np.clip(nit(dia(n)[0])[:,::-1]+np.roll(GRA[n%5],(int(r.integers(H)),int(r.integers(W))),(0,1))[...,None]*(1.0 if NOCHE else .8)+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    ar=[int(a) for a in sys.argv[1:] if a.isdigit()]
    if ar:
        for n in ar: cv2.imwrite(f'/tmp/rw/{"n" if NOCHE else "d"}{n}.png',frame(n))
    elif 'todo' in sys.argv:
        ff=subprocess.Popen(('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -c:v libx264 -preset ultrafast -qp 6 -pix_fmt yuv444p '+('noche' if NOCHE else 'dia')+'.mkv').split(),stdin=subprocess.PIPE)
        for n in range(T): ff.stdin.write(cv2.cvtColor(frame(n),cv2.COLOR_BGR2RGB).tobytes())
        ff.stdin.close(); print(ff.wait())
