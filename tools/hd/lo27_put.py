import json,sys,re; sys.path.insert(0,'/home/claude/lo27'); from q27 import *
R='/home/claude/atpl-fase0/'
J=lambda L:'\n'.join(f'{i+1}) {x}' for i,x in enumerate(L))
for pg,Q in (('061',Q061),('021',Q021),('031',Q031),('040',Q040)):
    p=R+f's/{pg}.html'; t=open(p,encoding='utf8').read(); assert 'id="q27"' not in t; assert 'function buildBank' in t and 'function renderSetup' in t,pg
    rows=json.dumps([[i,lo,'a',None,s,o,J(es)] for i,lo,s,o,es,en in Q],ensure_ascii=False).replace('</','<\\/')
    s='<script id="q27">/* 27-dic-2026: preguntas de nivel examen real. Solo plan ATPL: la Fase Inicial no las ve ni las cuenta. */try{if(localStorage.getItem("f0:plan")==="13"){'+rows+'.forEach(q=>BASE.push(q));buildBank();renderSetup();}}catch(e){console.error("q27",e);}</script>'
    m='<!--/f0addq-->' if '<!--/f0addq-->' in t else None
    if m: t=t.replace(m,m+s,1)
    else: i=t.rindex('</body>'); t=t[:i]+s+'\n'+t[i:]
    open(p,'w',encoding='utf8').write(t)
    f=R+f'i18n/en/{pg}.json'; raw=open(f,encoding='utf8').read(); d=json.loads(raw)
    for i,lo,s,o,es,en in Q: d['a'][' '.join(J(es).split())]=J(en)
    sep=(',',':') if '": "' not in raw[:300] else None; out=json.dumps(d,ensure_ascii=False,separators=sep); print(pg,len(Q),len(raw),len(out)); open(f,'w',encoding='utf8').write(out)
p=R+'skin.css'; t=open(p,encoding='utf8').read()
t+='\n/* explicaciones paso a paso: un paso por línea */\nhtml.p13 .expl .es{white-space:pre-line}\n'; open(p,'w',encoding='utf8').write(t)
