# Librea «SBF»: las tres plumas rojas del logotipo en la deriva y las letras en el fuselaje delantero (coordenadas del fotograma 61).
# Los trazados salen de index.html (#sbfMark), así que el avión lleva exactamente el emblema de la web.
import cv2,numpy as np,re,os
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..')); H,W=1080,1920; K=6
def trazos(d):   # M L H V Q z absolutos -> lista de polígonos
    t=re.findall(r'[MLHVQz]|-?\d*\.?\d+',d); o=[];i=0;c=None;p=(0,0)
    while i<len(t):
        if t[i].isalpha(): c=t[i]; i+=1
        if c=='z': o[-1]=np.array(o[-1]); continue
        f=lambda n:[float(x) for x in t[i:i+n]]
        if c=='M': p=tuple(f(2)); i+=2; o.append([p]); c='L'
        elif c=='L': p=tuple(f(2)); i+=2; o[-1].append(p)
        elif c=='H': p=(f(1)[0],p[1]); i+=1; o[-1].append(p)
        elif c=='V': p=(p[0],f(1)[0]); i+=1; o[-1].append(p)
        elif c=='Q':
            a,b,x,y=f(4); i+=4
            for s in np.linspace(.1,1,10): o[-1].append(((1-s)**2*p[0]+2*s*(1-s)*a+s*s*x,(1-s)**2*p[1]+2*s*(1-s)*b+s*s*y))
            p=(x,y)
    return [np.array(q) for q in o]
G=re.search(r'<g id="sbfMark">(.*?)</g>',open(R+'/index.html').read(),re.S).group(1); ALA,_,LET=re.findall(r'<path d="([^"]+)"',G)
def llena(polis,f):   # f: coordenadas del logotipo -> píxel del avión
    m=np.zeros((H*K//2,W*K//2),np.uint8); q=K//2   # con sobremuestreo ×3
    cv2.fillPoly(m,[np.round((f(z)+.5)*q*16-8).astype(np.int32) for z in polis],255,cv2.LINE_8,4)
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def ala(x=379.,y=320.,alto=120.,sesgo=.45):   # centro del emblema en la deriva
    k=alto/31.
    def f(z): u=(z[:,0]-17.6)*k; v=(z[:,1]-20)*k; return np.stack([x+u+v*sesgo,y+v],1)
    return llena(trazos(ALA),f)
def letras(x=1391.,y=484.,alto=62.):
    k=alto/15.96; s=-.0418   # paralelas a las ventanillas; el casco se curva hacia abajo
    def f(z): u=(z[:,0]-55.6)*k; v=(z[:,1]-20)*k; return np.stack([x+u,y+u*s+v],1)
    m=llena(trazos(LET),f); a=np.array([[34.5,31.2],[75.4,31.2],[74.9,33.2],[33.9,33.2]]); return m,llena([a],f)
def pinta(A,noche=False,**o):
    A=A.astype(np.float32); L=cv2.GaussianBlur(A.mean(2),(0,0),2.2)[...,None]
    m=ala(**o.get('ala',{}))[...,None]; n,g=(z[...,None] for z in letras(**o.get('let',{})))
    if noche: rojo=np.float32([52,30,196])*np.clip(.62+L/190,.6,1.05); tinta=np.float32([66,34,14])*np.clip(L/150,.5,1.2)+4; oro=np.float32([58,146,186])*np.clip(L/150,.5,1.1)
    else: rojo=np.float32([44,22,196])*np.clip(.70+L/170,.7,1.12); tinta=np.float32([64,30,10])*(L/118.)+A*.06; oro=np.float32([44,150,206])*np.clip(L/135,.6,1.1)
    A=A*(1-m*.96)+rojo*m*.96; A=A*(1-n*.95)+tinta*n*.95; return A*(1-g*.95)+oro*g*.95
