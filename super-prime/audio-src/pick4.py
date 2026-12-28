import json,glob,numpy as np,collections,re
exec(open('/root/vx/gen4.py').read().split("if __name__")[0].split('H=8')[1].join(['import re\nH=8','']))
A=[json.loads(l) for f in glob.glob('/root/vx/raw4/m*.jsonl') for l in open(f)]
G=collections.defaultdict(list);[G[a['k']].append(a) for a in A]
REF={8:{'외침':150,'버팀':150,'차분':118,'밝음':150}}
def score(a,kind,lo,hi,ref=None):
    s,o,p=a['mos'];q=1.0*p+.5*o+.3*s+3.0*min(a['sim'],1)-3.0-(2*max(0,a['L']-hi)+2*max(0,lo-a['L']));q+=.02*min(a.get('rng',0),14)
    if ref and a['f0']:q-=.10*max(0,abs(12*np.log2(a['f0']/ref))-3)
    return q
if __name__=='__main__':
    for s in(8,9,4,1,2,3,0):
        f=[a['f0'] for a in A if a['s']==s and a['f0']];print('사람',s,'높이 중앙',np.median(f).round() if f else 0,'품질',np.round(np.mean([a['mos'] for a in A if a['s']==s],0),2),len(f))
    for k,(ss,tx,(lo,hi),kind) in L.items():
        for s in ss:
            c=sorted([a for a in G[k] if a['s']==s],key=lambda a:-score(a,kind,lo,hi));print(k,s,len(c),[(a['t'],round(a['L'],2),round(a['sim'],2),round(a['mos'][2],2),round(a['mos'][1],2),round(a['f0'])) for a in c[:3]])
