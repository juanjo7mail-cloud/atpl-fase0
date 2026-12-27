import json,sys,re; sys.path.insert(0,'/home/claude/lo28'); from q28 import *
R='/home/claude/atpl-fase0/'
J=lambda L:'\n'.join(f'{i+1}) {x}' for i,x in enumerate(L))
for pg,Q in (('010',Q010),('050',Q050),('061',Q062)):
    p=R+f's/{pg}.html'; t=open(p,encoding='utf8').read(); assert 'id="q28"' not in t
    rows=json.dumps([[i,lo,'a',None,s,o,J(es)] for i,lo,s,o,es,en in Q],ensure_ascii=False).replace('</','<\\/')
    s='<script id="q28">/* 27-dic-2026: preguntas difíciles de LOs ya dados. Solo plan ATPL: la Fase Inicial no las ve ni las cuenta. */try{if(localStorage.getItem("f0:plan")==="13"){'+rows+'.forEach(q=>BASE.push(q));buildBank();renderSetup();}}catch(e){console.error("q28",e);}</script>'
    a='<script id="q27">' if '<script id="q27">' in t else ('<script id="q26">' if '<script id="q26">' in t else None)
    if a: i=t.index('</script>',t.index(a))+9
    else: i=t.rindex('<!--/f0addq-->')+len('<!--/f0addq-->')
    t=t[:i]+s+t[i:]; open(p,'w',encoding='utf8').write(t)
    f=R+f'i18n/en/{pg}.json'; raw=open(f,encoding='utf8').read(); d=json.loads(raw)
    for i,lo,s,o,es,en in Q: d['a'][' '.join(J(es).split())]=J(en)
    open(f,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,separators=(',',':') if '": "' not in raw[:300] else None)); print(pg,len(Q))
f=R+'s/qmap.json'; raw=open(f,encoding='utf8').read(); d=json.loads(raw)
for q in Q062: d['061'][q[0]]='062'
open(f,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,separators=(',',':') if '": "' not in raw[:300] else None))
