import math,json,difflib,re,datetime
from q28 import *
r=math.sqrt; D=datetime.date
print('ja01',5+5,'ja02',3000+min(1700,1500),3100,2700,'ja06',D(2027,7,15)-datetime.timedelta(56),D(2027,7,15)-datetime.timedelta(42),D(2027,7,15)-datetime.timedelta(28),'ja07',2700-1950,'ja08',7000-18*27-6000)
print('jb01',1e4*150/6076,1e4*80/6076,'jb03',130-25-30,'jb05',12/5,'jb10',180/(45-30),180/45,180/30)
print('jc01',2*1020,'jc02',(1286-50)/12.36,1286/12.36,(1286+50)/12.36,'jc03',420*math.cos(math.pi/4),420/math.cos(math.pi/4),'jc04',300/120/2,'jc05',round((4000+270)/100)*100,'jc06',3e8*1e-6,'jc07',60*12/10,'jc08',400*1.5**2,'jc09',3e8*2e-6/2,'jc10',1.23*(15+40)/2,1.23*40/2,1.23*r(1825)/2,55/2)
A=Q010+Q050+Q062; assert len(Q010)==len(Q050)==len(Q062)==10 and len({q[0] for q in A})==30
B=[]
for s in('010','050','061'): B+=[(q['id'],q['q'] or '') for q in json.load(open(f'/tmp/d-{s}-13.json'))['bank']]
ids={b[0] for b in B}; assert not ids&{q[0] for q in A}
W=lambda x:set(re.findall(r'[a-z]{4,}',x.lower()))
for q in A:
    assert len(set(q[3]))==4 and len(q[4])==len(q[5]),q[0]
    L=len(q[3][0]); m=sum(map(len,q[3][1:]))/3
    if L>1.3*m and L>25: print('LARGA',q[0],L,m)
    b=max(B,key=lambda b:difflib.SequenceMatcher(None,q[2].lower(),b[1].lower()).ratio()); x=difflib.SequenceMatcher(None,q[2].lower(),b[1].lower()).ratio()
    j=max(B,key=lambda b:len(W(q[2])&W(b[1]))/max(1,len(W(q[2])|W(b[1])))); y=len(W(q[2])&W(j[1]))/max(1,len(W(q[2])|W(j[1])))
    if x>.55 or y>.35: print('PARECIDA',q[0],round(x,2),b[1][:100],'|',round(y,2),j[1][:110])
