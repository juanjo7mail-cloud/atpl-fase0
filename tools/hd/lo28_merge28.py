import re,sys
sys.path.insert(0,'/home/claude/lo28'); import lo28
R='/home/claude/atpl-fase0/s/'; p=R+'061.html'; t=open(p,encoding='utf8').read()
# un solo recuadro por tipo y LO: lo nuevo entra en el que ya había
for lo,k,o in (('062.01.01.03','t','33'),('062.01.02.02','t','23'),('062.01.03.06','k','65'),('062.02.01.03','t','33'),('062.02.02.04','t','43'),('062.02.04.02','t',None),('062.02.04.02','k',None)):
    a=[x[4] for x in lo28.A if x[2]==lo and x[3]==k]; assert len(a)==1 and t.count(a[0])==1,(lo,k); t=t.replace(a[0]+'\n','',1) if a[0]+'\n' in t else t.replace(a[0],'',1)
    if not o: continue
    li=re.search(r'<ul>(<li>.*</li>)</ul>',a[0]).group(1).replace('<li>','<li data-noi18n>',1)
    i=t.index(f'data-lo="{lo[:9]}"'); j=t.find('<details class="lo"',i); cls='flag f16t' if k=='t' else 'profe'
    m=re.compile(r'<div class="'+cls+r'[^"]*" data-ph="atpl" data-o="'+o+r'">.*?</ul></div>',re.S).search(t,i,j); assert m,lo
    e=m.end()-len('</ul></div>'); t=t[:e]+li+t[e:]; print('unido',lo,k)
open(p,'w',encoding='utf8').write(t)
# LO exacto de las preguntas nuevas cuando la regla general apunta a otro
OV={'010':{'010.07.01':[['010.07.01.06','estimated time of landing is 14:22']],'010.04.02':[['010.04.02.02','rosters a 63-year-old captain']],'010.07.02':[['010.07.02.13','Two aircraft depart from the same runway and will follow the same track']]},
'050':{'050.02.07':[['050.02.07.02','crosses the polar front jet stream from south to north']],'050.01.03':[['050.01.03.04','strong surface high forms in winter']],'050.06.02':[['050.06.02.08','cold front will catch the warm front after']]},
'061':{'062.01.01':[['062.01.01.06','The bandwidth occupied by the carrier']],'062.02.04':[['062.02.04.01','receives the reply 1,286']],'062.02.02':[['062.02.02.03','transmitting 400 W']],'062.02.01':[['062.02.01.03','passes overhead a VDF station at 1,600']]}}
import json
for pg,d in OV.items():
    f=R+pg+'.html'; t=open(f,encoding='utf8').read(); i=t.index('<script id="loJs"'); j=t.index('  function lo4(sub,txt)',i)
    t=t[:j]+'  var OV='+json.dumps(d,ensure_ascii=False)+'; for(var ok in OV) if(R[ok]) R[ok]=OV[ok].concat(R[ok]);   /* preguntas del 27-dic */\n'+t[j:]; open(f,'w',encoding='utf8').write(t)
