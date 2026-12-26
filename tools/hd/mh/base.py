import numpy as np, json
D='/home/claude/mh/m/makehuman/data/'
def load():
    V=[];F=[];G=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f '): F.append([int(x.split('/')[0])-1 for x in l.split()[1:]]); G.append(g)
    V=np.array(V); M=D+'targets/macrodetails/'
    for f,w in (('caucasian-male-young',1),('universal-male-young-averagemuscle-averageweight',.8),('universal-male-young-maxmuscle-averageweight',.2),('proportions/male-young-averagemuscle-averageweight-idealproportions',.35)):
        for l in open(M+f+'.target'):
            if l[0] in '#\n': continue
            a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
    sk=json.load(open(D+'rigs/default.mhskel')); W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
    J={k:V[v].mean(0) for k,v in sk['joints'].items()}
    V=V/10.; J={k:v/10. for k,v in J.items()}; y0=min(V[i][1] for f,g in zip(F,G) if g=='body' for i in f); V[:,1]-=y0
    for k in J: J[k]=J[k]-np.array([0,y0,0])
    # y arriba, z hacia delante → Blender: x, -z, y
    B=lambda a: np.stack([a[...,0],-a[...,2],a[...,1]],-1)
    return B(V),F,G,{k:B(v) for k,v in J.items()},sk,W
