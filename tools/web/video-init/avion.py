# Cessna del fotograma 30: máscara, matrícula EC-SBF, distintivo SBF y hélice aparte
import cv2,numpy as np,glob,math
from PIL import Image,ImageDraw,ImageFont
H,W=720,1280
A=cv2.imread('/tmp/c/f0030.png')
PO=[[(561,360.3),(568.7,353.7),(577,350.5),(586,348.7),(591,349),(594,347.5),(602.5,346.2),(610,344),(630,341.9),(650,340),(670,338.7),(676.9,338),(680.6,333),(690,324.4),(700,316.9),(708,312.5),(720,309.4),(731.7,308.3),(740,305.8),(760,299.7),(780,293.7),(800,287),(820,280.8),(840,274.7),(860,268.7),(880,263),(900,257.5),(916.7,252.5),(928.3,249.7),(938.3,247.5),(950,245.3),(960,245.2),(973.3,246.7),(993.3,250),(1006.7,253.3),(1020.3,257.5),(1019,259),(960,286.3),(941.7,293.7),(946.7,296.7),(950.3,299),(940,302),(905,311.2),(855,325),(866.7,328.7),(880,334.7),(900,340),(911.4,340.4),(930,336.7),(960,332.1),(990,327.1),(1010,322.4),(1021.4,318.6),(1028.6,315),(1034.3,308.6),(1042.9,297.1),(1054.3,282.9),(1065.7,268.6),(1075.7,257.1),(1082.1,248.6),(1085.7,247.1),(1090.7,246.5),(1090.7,244.5),(1092.1,242.6),(1095,242.6),(1096.9,244.5),(1097,246.4),(1102.9,245.9),(1114.3,246.9),(1130,248.5),(1132.6,250.8),(1128.6,251.9),(1125.7,257.9),(1123.6,265.7),(1114.3,292.1),(1105.7,319.3),(1094.8,350.9),(1111.4,350.4),(1122.9,349.3),(1134.3,350),(1145.7,351.9),(1160.5,354.7),(1142.9,357.1),(1121.4,359.3),(1104.3,361),(1106.1,367.1),(1100,370),(1084.3,374.3),(1058.6,378.6),(1048.6,380.3),(1028.6,383.6),(1000,387.9),(972.9,391.7),(950,395.3),(930,398.5),(900,403.5),(875,407.1),(850,410.6),(825,414),(803.7,416.1),(792.5,416.3),(786,417.8),(776,419.6),(775,417.8),(762.5,417.3),(728.8,417.4),(728.5,420.4),(720.6,417.8),(700,416),(690,415.6),(670,413.8),(652.5,412.5),(640,411.5),(630,411),(620,408.8),(612.5,405),(605,399.4),(597.5,391.3),(592.5,382.5),(587.5,372.5),(577.5,371.3),(568.8,367.3)],
[(614.4,322.5),(616.3,320.6),(637.5,318.8),(662.5,316.9),(687.5,314.8),(706.3,313.5),(690,326),(682,334),(676.3,331.3),(673,328.6),(660,329),(640,327.3),(620,326),(615.6,324.8)],
[(603.8,443.1),(607.5,438.1),(615,434.4),(625,432.9),(637.5,433.1),(647.5,435.6),(657.5,440),(666.5,446.6),(660,449.4),(642.5,452.8),(640,457.5),(635,461),(629.4,462.1),(623.8,461),(618.1,456.9),(615,450),(608.8,447.5)],
[(622.5,434.5),(623,426),(625,421.9),(630,419.4),(633,414.4),(636,410),(640,410),(639.8,415),(636.3,417.5),(634.4,425),(630,426.5),(629,434.5)],
[(637.5,413.8),(653.8,413.4),(682.5,417.3),(681,413),(684,413),(688,421.7),(675,420.6),(656,418.8),(637.5,416.9)],
[(715.6,441.5),(718.8,435),(726.3,430),(735,428.1),(745,429),(755,431),(765,435),(774,441.6),(766,446.3),(751,451.5),(748.8,455.6),(743.8,458.8),(737.5,460.1),(730.6,458.5),(725,453),(722.5,449.8),(717.5,446.9)],
[(755.6,414),(762,414),(755,431.3),(750,441),(743,445),(748,432)],
[(781.3,443.8),(783.8,437.5),(790,432.5),(798,429.4),(808.8,428.5),(820,429.8),(832.5,433),(848.8,442.8),(838.8,447.5),(822.5,453),(820,458),(815,461.9),(806.9,463.5),(800,462.3),(793.8,458),(790.6,453),(783.8,449.4)],
[(792.3,411),(802.3,411),(804.4,430),(798.1,430)],[(903.2,311),(905,311.4),(893,336),(886.5,335)]]
LI=[((780,294),(797,277.8),.8),((1007.5,236.5),(993.5,250),1.5),((877.5,406),(881.2,412.6),1.2),((970,391),(974.5,398.5),1.5),((1019,257.3),(1030.8,259.8),.9),((956,286.5),(971,289.8),.7),((1053,379),(1064,389),2.4)]
K=8
def mascara():
    m=np.zeros((H*2,W*2),np.uint8)
    big=np.zeros((240*K,620*K),np.uint8); o=np.array([550,230])
    for p in PO: q=np.zeros_like(big); cv2.fillPoly(q,[np.round((np.array(p)-o+.5)*K*16).astype(np.int32)],255,cv2.LINE_AA,4); big=np.maximum(big,q)
    for a,b,w in LI: cv2.line(big,tuple(int(v) for v in (np.array(a)-o+.5)*K),tuple(int(v) for v in (np.array(b)-o+.5)*K),255,max(1,int(round(w*K))),cv2.LINE_AA)
    s=cv2.resize(big,(620,240),interpolation=cv2.INTER_AREA); m=np.zeros((H,W),np.float32); m[230:470,550:1170]=s/255.; return m
def fuente():
    for p in ('RobotoCondensed-BoldItalic','RobotoCondensed-Italic','BarlowCondensed-BoldItalic','BarlowCondensed-SemiBoldItalic','OpenSans-Italic'):
        g=[x for x in glob.glob('/usr/share/fonts/**/*tf',recursive=True) if p in x]
        if g: return g[0]
def texto(t,capx,fp,wght=None):
    f=ImageFont.truetype(fp,int(capx/.711*10)); 
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception as e: print(e)
    w=int(f.getlength(t)); im=Image.new('L',(w+80,int(capx*10*1.5))); ImageDraw.Draw(im).text((40,int(capx*10*1.25)),t,font=f,fill=255,anchor='ls'); return np.asarray(im,np.float32)/255,w,int(capx*10*1.25)
def poner(img,im,w,base,x0,y0,x1,dyx,cap,tinta,alfa,borde=None):
    # letra en coordenadas del fuselaje: línea base con pendiente dyx
    xx,yy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); sx=w/(x1-x0)
    u=(xx-x0)*sx+40; v=base-(y0+dyx*(xx-x0)-yy)*10*1.0
    L=img.mean(2,keepdims=True)
    if borde is not None:
        k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(borde[0]*20)|1,)*2); b=cv2.GaussianBlur(cv2.dilate(im,k),(0,0),5); m=cv2.remap(b,u,v.astype(np.float32),cv2.INTER_LINEAR)[...,None]; img=img*(1-m)+np.float32(borde[1])*m
    m=cv2.remap(cv2.GaussianBlur(im,(0,0),4.5),u,v.astype(np.float32),cv2.INTER_LINEAR)[...,None]*alfa
    return img*(1-m)+np.float32(tinta)*m
def pintada():
    B=A.astype(np.float32).copy(); a,b=886,994; ys=np.arange(H,dtype=np.float32)
    ed=np.array([[352,352],[365.2,366.6],[373.2,375.7],[383.6,384.4]])
    pa=A[:,a-3:a+1].astype(np.float32).mean(1); pb=A[:,b:b+4].astype(np.float32).mean(1)
    for x in range(a,b+1):
        t=(x-a)/(b-a); e=ed[:,0]*(1-t)+ed[:,1]*t; y=np.arange(352,384)
        ya=np.interp(y,e,ed[:,0]); yb=np.interp(y,e,ed[:,1])
        for c in range(3): B[y,x,c]=np.interp(ya,ys,pa[:,c])*(1-t)+np.interp(yb,ys,pb[:,c])*t
    B[352:384,a:b+1]+=np.random.default_rng(3).normal(0,1.2,(32,b-a+1,1))
    fp=fuente(); im,w,base=texto('EC-SBF',22.5,fp,700); cap=22.5
    B=poner(B,im,w,base,893.5,378.3,985.5,.034,cap,(26,9,11),.97,(1.35,(112,113,116)))
    # deriva: se borra la mancha del original y se pone SBF
    q=np.zeros((H,W),np.uint8); q[282:294,1074:1092]=1; q[270:279,1080:1088]=1; i8=cv2.inpaint(B.clip(0,255).astype(np.uint8),q,4,cv2.INPAINT_TELEA).astype(np.float32); B[q>0]=i8[q>0]
    im,w,base=texto('SBF',13,fp,700); B=poner(B,im,w,base,1053,304,1081.5,-.01,13,(62,26,20),.93)
    return B,fp
if __name__=='__main__':
    B,fp=pintada(); print(fp); m=mascara(); G=np.full_like(B,(200,90,200)); o=(B*m[...,None]+G*(1-m[...,None])).clip(0,255).astype(np.uint8)
    cv2.imwrite('/tmp/m1.png',cv2.resize(o[232:468,552:1168],None,fx=3.2,fy=3.2,interpolation=cv2.INTER_CUBIC)); cv2.imwrite('/tmp/m2.png',cv2.resize(B[240:402,850:1165].clip(0,255).astype(np.uint8),None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC))
