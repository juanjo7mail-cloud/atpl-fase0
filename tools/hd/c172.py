"""Cessna 172P (FlightGear c172p, GPLv2) -> r3d/c172.bin/json + c172*.webp. Superficies de mando por separado. Uso: python3 c172.py <carpeta con c.ac y png>"""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
S=sys.argv[1]; OUT='/home/claude/atpl-fase0/r3d/'
# --- texturas: sin matrícula ni marcas; EC-SBF es ficticia
f,w,t=[cv2.imread(f'{S}/{n}.png') for n in('fuselage','wing','tail')]
def fill(im,x0,y0,x1,y1,pad=14):
    """borra un rectángulo interpolando entre sus bordes de izquierda y derecha"""
    a=im[y0:y1,x0-pad:x0].mean(1); b=im[y0:y1,x1:x1+pad].mean(1); u=np.linspace(0,1,x1-x0)[None,:,None]; im[y0:y1,x0:x1]=(a[:,None]*(1-u)+b[:,None]*u)
def fillv(im,x0,y0,x1,y1,pad=8):
    a=im[y0-pad:y0,x0:x1].mean(0); b=im[y1:y1+pad,x0:x1].mean(0); u=np.linspace(0,1,y1-y0)[:,None,None]; im[y0:y1,x0:x1]=(a[None]*(1-u)+b[None]*u)
k=2048/700
R=lambda im,x0,y0,x1,y1,g=fill:g(im,*[int(v*k) for v in(x0,y0,x1,y1)])
R(f,450,99,542,128); R(f,102,478,190,505); R(w,52,46,96,174); R(w,52,524,96,650)
R(t,324,95,372,107); R(t,391,28,405,48); R(t,72,314,90,334); R(t,106,380,152,392)
def reg(im,x,y,h,c,rot=None):
    F=cv2.FONT_HERSHEY_DUPLEX; s=h/22; (tw,th),_=cv2.getTextSize('EC-SBF',F,s,int(h/9)); m=np.zeros((th+20,tw+20),np.uint8); cv2.putText(m,'EC-SBF',(10,th+8),F,s,255,int(h/9),cv2.LINE_AA)
    if rot is not None: m=cv2.rotate(m,rot)
    H,W=m.shape; y0=int(y-H/2); x0=int(x-W/2); a=m[...,None]/255.; im[y0:y0+H,x0:x0+W]=im[y0:y0+H,x0:x0+W]*(1-a)+np.array(c)*a
B=(96,44,12)
reg(f,495*k,113*k,52,B); reg(f,146*k,491*k,52,B); reg(w,75*k,110*k,96,B,cv2.ROTATE_90_CLOCKWISE); reg(w,75*k,588*k,96,B,cv2.ROTATE_90_CLOCKWISE)
import subprocess
for n,im,s in(('c172',f,1024),('c172w',w,256),('c172t',t,512)):
    p=f'/tmp/{n}.png'; cv2.imwrite(p,cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA)); 
    from PIL import Image; Image.open(p).save(OUT+n+'.webp',quality=88,method=6); print(n,os.path.getsize(OUT+n+'.webp'))
import export
G=dict(leftaileron='ali',rightaileron='ald',flaps='flap',elevatorleft='pri',elevatorright='prd',elevatortrim='trim',rudder_1='dir',Propeller='heli',Spinner='cono')
def g(n):
    if n in G: return G[n]
    if n in('glas','leftwindow','rightwindow'): return 'cris'
    if n in('hstab','vstab.001'): return 'cola'
    if n in('LeftWheel','RightWheel','NoseWheel','LeftWheelStrut','RightWheelStrut','NoseWheelStrut','fairing1','fairing2','fairing3','TopLink','BottomLink','fuselage','fuselage_cowling','fuselage_cowling_top','leftdoor','rightdoor','baggagedoorexterior','oildoor','windowframeleftext','windowframerightext','Exhaust','fuselageexhausthole','radi_box','radiator','vent','airvent','BeaconOff','BeaconMount','RearNavLight','LeftNavLight','RightNavLight','PitotTube','wing_0','landinglight','PropellerCowlPlugs','Antenna_VOR'): return 'fus' if n not in('PropellerCowlPlugs','landinglight') else None
    if n in('wing_1C','wing_1Ledge','wing_1Redge') or n.startswith(('wing_center','wing_l','wing_r')): return 'ala' if n!='wing_1C' else None
export.go('c172',[(S+'/c.ac',(0,0,0))],g,{'LeftWheel':.5,'RightWheel':.5,'NoseWheel':.5,'PitotTube':.4})
