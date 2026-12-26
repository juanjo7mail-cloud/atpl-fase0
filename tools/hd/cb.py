import subprocess,sys,time; from PIL import Image
q=float(sys.argv[1]); 
C={'dawn':((-.72,-.42,.30),(2.0,1.15,.66),(.34,.40,.58)),'dusk':((-.86,.10,.10),(.62,.22,.16),(.10,.12,.24))}
for m,(s,c,a) in C.items():
    t=time.time(); W,H=int(1300*q),int(560*q)
    subprocess.check_call(['./nubec','c',str(W),str(H),*map(str,(16000,52000,-285,275,1290,6000,0,11,*s,*c,*a,0,1.,'cb.raw'))]); im=Image.frombytes('RGBA',(W,H),open('cb.raw','rb').read()); im.save(f'../out/cab/cb-{m}.png'); print(m,time.time()-t)
