import cv2,numpy as np
from multiprocessing import Pool
from numpy.linalg import inv
z=np.load('trk2.npz');A=z['A'];p=np.load('pan.npz');PAN=p['o'];Hr=p['Hr'];TP=np.float64([[1,0,int(p['X0'])],[0,1,int(p['Y0'])],[0,0,1]]); L0=np.load('cola.npz')['L']
OX,OY,CW,CH=170,110,800,350; T=np.float64([[1,0,OX],[0,1,OY],[0,0,1]]); cv3=lambda M:np.vstack([M,[0,0,1]])
S_=np.float64([[1,0,-60],[0,1,0],[0,0,1]]); L=np.array([inv(S_)@l@S_ for l in L0])     # deformación de la cola en esta zona
KF=[48,75,100,130,165,205,235,262]
ALA=np.array([ # borde de ataque raíz, T1, cima, T2, T3, raíz inferior
[(263,143.5),(511,84),(560,80),(605,80.6),(518.5,102),(318,150)],[(261,147),(532,75),(554,73.5),(598,81),(510,103.5),(317,151)],[(259,146.5),(522,78),(552,74.5),(593,83.5),(511,104),(318.5,151)],[(261,145),(539,81),(568,80),(597,81),(506,107),(317,150)],
[(263,143.5),(530,81),(560,79),(592.6,79),(515,105),(318,151)],[(265,146.5),(550,75),(590,73),(630,79),(572,99),(317,151)],[(263,151),(592.6,67),(630,64),(670,68.7),(607,93),(318,158)],[(261,148.7),(595,68),(635,64),(678,67),(580,93),(317,158)]],np.float32)
LEJ=np.array([[(70,143.5),(230,141),(200,154),(70,151)],[(75,160),(250,149),(195,163),(75,166)],[(75.5,156),(237,148),(196,161),(75.5,163)],[(74,148),(235.5,143),(198.5,154),(74,155)],[(63,154.6),(230,147),(200,157),(63,160.5)],[(29.6,164),(235.5,151),(198.5,160.5),(29.6,169.4)],[(-30,180),(230,148.7),(200,162),(-30,186)],[(-40,176),(235.5,149),(191,163.5),(-40,182)]],np.float32)
def key(K,i): return np.stack([[np.interp(i,KF,K[:,a,b]) for b in(0,1)] for a in range(K.shape[1])])+[60,0]
R=lambda P:np.array(P,np.float32)-[OX,OY]
CAB=R([(350,318),(372,303),(400,293),(424,288),(446,263),(476,252),(500,253),(545,260),(580,276),(612,296),(640,301),(640,322),(600,332),(560,346),(505,356),(470,357),(430,356),(380,349),(360,336)])
COL=R([(600,293),(660,302),(757,303),(766,272),(779,214),(819,214),(819,303),(800,322),(775,319),(690,315),(640,322),(600,332)]); EST=R([(735,223),(790,200),(866,194),(866,203),(822,214),(760,227)])
RUE=[R([(373,392),(395,388),(400,362),(416,362),(412,390),(430,398),(429,408),(405,419),(383,417),(374,406)]),R([(460,388),(482,384),(486,358),(492,358),(491,385),(520,389),(518,402),(494,413),(472,411),(460,400)]),R([(524,376),(531,374),(515,351),(530,349),(546,374),(588,383),(585,397),(556,410),(538,411),(526,398)])]
def pol(ps):
    m=np.zeros((CH,CW),np.uint8)
    for q in ps: cv2.fillPoly(m,[np.round(np.array(q)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    return m
def una(i):
    cv2.setNumThreads(1); M=cv3(A[i])@T; f=cv2.warpPerspective(cv2.imread('f/%04d.png'%(i+1)),M,(CW,CH),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); b=cv2.warpPerspective(PAN,inv(TP)@inv(Hr[i])@M,(CW,CH),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
    l=L[i-40]; t=lambda q:np.asarray(q)@l[:2,:2].T+l[:2,2]
    nuc=pol([CAB,t(COL)]); ala=pol([key(ALA,i),key(LEJ,i)]); otr=pol([t(EST)]+RUE); E=lambda m,n:cv2.erode(m,cv2.getStructuringElement(2,(n,n))); Dl=lambda m,n:cv2.dilate(m,cv2.getStructuringElement(2,(n,n)))
    core=np.maximum(np.maximum(E(nuc,5),E(ala,7)),E(otr,9))>128; lim=np.maximum(np.maximum(Dl(nuc,9),Dl(ala,13)),Dl(otr,11))>128
    ff=f.astype(np.float32); w=(~(Dl(np.maximum(np.maximum(nuc,ala),otr),19)>0)).astype(np.float32); lo=lambda q,s:cv2.GaussianBlur(q,(0,0),s); den=lo(w,30)+1e-3; b=np.clip(b*(lo(ff*w[...,None],30)/den[...,None]+2)/(lo(b*w[...,None],30)/den[...,None]+2),0,255)
    k=np.ones((5,5),np.uint8); d=(np.maximum(0,ff-cv2.dilate(b,k))+np.maximum(0,cv2.erode(b,k)-ff)).sum(2); d=d+np.clip(ff.min(2)-cv2.dilate(b,k).min(2)-4,0,30)*2.2
    return lo(d.astype(np.float32),.6),core,lim,f
if __name__=='__main__':
    with Pool(2) as P: r=P.map(una,range(40,270),chunksize=8)
    m=[]
    for k in range(len(r)):
        d=np.median([r[j][0] for j in range(max(0,k-1),min(len(r),k+2))],axis=0); e=((d>30)&r[k][2])|r[k][1]; e=cv2.morphologyEx(e.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); e=cv2.morphologyEx(e,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(3,3)))|r[k][1].astype(np.uint8)
        n,l,st,_=cv2.connectedComponentsWithStats(1-e,connectivity=4)
        for q in range(1,n):
            if st[q,4]<150: e[l==q]=1
        m.append(cv2.GaussianBlur(e.astype(np.float32),(0,0),1.0))
    m=np.array(m); m=np.array([m[max(0,k-1):k+2].mean(0) for k in range(len(m))]); m=np.clip((m-.2)/.62,0,1); np.save('mate.npy',(m*255).astype(np.uint8))
    o=[]
    for i in(48,60,90,130,165,205,235,262): f=r[i-40][3]; q=m[i-40][...,None]; o.append((f*q+np.float32([200,40,200])*(1-q)).astype(np.uint8)[40:340])
    cv2.imwrite('mt.jpg',np.vstack([np.hstack(o[j:j+2]) for j in(0,2,4,6)]))
