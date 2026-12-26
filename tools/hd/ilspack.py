import cv2,numpy as np,glob
O='/home/claude/hero3/out/'; D='/home/claude/atpl-fase0/s/img/'
b=cv2.imread(O+'cab/062p-dawn.png')[...,:3].astype(np.float32); l=np.clip(b-205,0,60)/60; hot=b*(l.max(2,keepdims=True)>.55)
m=np.zeros(b.shape[:2],np.uint8); m[600:940]=1; hot*=m[...,None]     # solo luces de pista, no el cielo
for s,k in((5,.9),(16,.55),(40,.30)): b=255-(255-b)*(1-np.clip(cv2.GaussianBlur(hot,(0,0),s)*k*2.2/255,0,1))
b=np.clip((b-128)*1.06+128,0,255).astype(np.uint8); cv2.imwrite(D+'ils-path.webp',b,[cv2.IMWRITE_WEBP_QUALITY,80]); cv2.imwrite('/tmp/bg.png',b)
sh=np.zeros((5*340,2*520,4),np.uint8)
for i in range(10): a=cv2.imread(O+f'ils/a{i+1:02d}.png',-1); y,x=(i//2)*340,(i%2)*520; sh[y:y+340,x:x+520]=a
cv2.imwrite(D+'ils-a320.webp',sh,[cv2.IMWRITE_WEBP_QUALITY,86]); cv2.imwrite('/tmp/sh.png',sh)
