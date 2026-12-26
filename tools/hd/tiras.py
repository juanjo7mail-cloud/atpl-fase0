# Tiras del mar de nubes de takeoff.js. filas css a F=1734: far -14..100, mid -26..270, near -40..290
import subprocess,sys,numpy as np; from PIL import Image
sun=(-.55,.80,.20); COL={'dawn':(1.75,.86,.42,.30,.35,.52),'dusk':(.62,.20,.12,.085,.10,.20)}
LAY={'far':(5200,90000,-14,200,47600,3,1700,560,2200),'mid':(2900,9500,-26,270,14300,5,1300,560,2600),'near':(1150,3100,-40,290,5600,12,700,520,2600)}
q=float(sys.argv[1]) if len(sys.argv)>1 else 1
if __name__=='__main__':
    for m in ('dawn','dusk'):
        T=Image.new('RGB',(1440,430),(150,120,120))
        for n,(d0,d1,y0,y1,per,sd,sc,h,w) in LAY.items():
            W,H=int(w*q),int((y1-y0)*q); subprocess.check_call(['./nube','s',str(W),str(H),*map(str,(d0,d1,y0,y1,1734,h,per,sd,*sun,*COL[m],0,1.,'t.raw',sc))]); a=np.frombuffer(open('t.raw','rb').read(),np.uint8).reshape(H,W,4).copy()
            if n=='far': f=np.clip((np.arange(H)/H)*6,0,1)[:,None,None]; hz=np.array([236,190,152] if m=='dawn' else [150,88,84]); a[...,:3]=a[...,:3]*(.35+.65*f)+hz*(1-(.35+.65*f))
            im=Image.fromarray(a); im.save(f'/home/claude/hero3/out/spr/cl-{n}-{m}.png'); im=im.resize((w,y1-y0)); T.paste(im,(0,169+y0),im)
        T.save(f'/tmp/cl-{m}.png')
