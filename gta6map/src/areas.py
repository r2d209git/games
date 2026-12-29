"""구역 경계 어림: 구역 이름이 붙은 공개 위치(건물, 가게)로 땅을 나눈다. 게임의 공식 경계가 아니다.
python3 src/areas.py <Open GTA 6 Map 폴더> <GTA6Help 자료 폴더> <이 폴더>   (numpy, scipy, shapely)
방법: 땅을 16m 칸으로 나누고 칸마다 가까운 이름 3개가 거리 가중으로 투표한다. 섬은 그 섬 안의 이름만 쓴다."""
import sys,json,csv,os,collections
import numpy as np
from scipy.spatial import cKDTree
from scipy import ndimage as ND
import shapely
from shapely.geometry import Polygon,MultiPolygon,box
from shapely.ops import unary_union
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from places import P
OG,GH,OUT=sys.argv[1:4]
# 구역이 아닌 시설과 길, 범위가 너무 넓은 이름: 둘러싼 구역의 자리로만 쓴다
UP={'겔혼 국제 경기장':None,'404번 고속도로':'skip','스탈렛 모텔':'skip','Y 바이스 비치':'워싱턴 비치','델피노 서클':'베이사이드','원아이드 윌리스':'skip','골리앗':'skip','벨빌 유기농 시장':'벨빌','햄릿 교도소':'햄릿','얼라이드 크리스털':'앰브로시아',
 '와일드 호그 비행장':'skip','스위치백 포인트':'skip','노스 비치':'skip','레오니다':'skip','바이스 시티':'skip','레오니다 만':'skip','벅스킨 늪':'벅스킨','솔턴 메모리얼 섬':'skip','카탈란 만':'카탈란 키'}
UP={k:v for k,v in UP.items() if v}
def nm(s):
    for q in (t.strip() for t in (s or '').split(',')):
        if q in P:
            n=UP.get(P[q],P[q])
            if n!='skip': return n
seeds={}
def add(x,y,a):
    n=nm(a)
    if n: seeds.setdefault((round(x,1),round(y,1)),n)
for r in csv.DictReader(open(GH+'/data/map/places.csv')):
    if r['source'] in('gtadb','openmap','gta6help') and r['area']: add((float(r['x'])+16384)/32,(16384-float(r['y']))/32,r['area'])
for q in json.load(open(OG+'/public/data/places.json')): add(q['x'],q['y'],q['area'])
S=np.array(list(seeds));names=sorted(set(seeds.values()));ix={n:i for i,n in enumerate(names)};L=np.array([ix[n] for n in seeds.values()])
cnt=collections.Counter(seeds.values());print('이름 붙은 위치',len(S),'구역',len(names));land=[Polygon(p[0],p[1:]).buffer(0) for p in json.load(open(OG+'/public/data/land.json'))];LAND=unary_union(land)
R=2;x0,y0,x1,y1=[int(v) for v in LAND.bounds];x0-=4;y0-=4;x1+=4;y1+=4;nx,ny=(x1-x0)*R,(y1-y0)*R
gx=x0+(np.arange(nx)+.5)/R;gy=y0+(np.arange(ny)+.5)/R;XX,YY=np.meshgrid(gx,gy);shapely.prepare(LAND)
mask=shapely.contains_xy(LAND,XX,YY);comp,nc=ND.label(mask)
K=3
def vote(S,L,Q,k=None):
    k=k or K
    d,i=cKDTree(S).query(Q,k=k);w=1/(d+.6)**2;V=np.zeros((len(Q),len(names)),np.float32)
    for j in range(k): np.add.at(V,(np.arange(len(Q)),L[i[:,j]]),w[:,j])
    return V,d[:,0]
# 시험: 위치의 10%를 숨기고 맞히기, 다섯 번
rng=np.random.default_rng(1)
for kk in(2,3,5,7):
    acc=[];bal=[]
    for _ in range(5):
        t=rng.random(len(S))<.1;V,_d=vote(S[~t],L[~t],S[t],kk);g=V.argmax(1)==L[t];acc.append(g.mean());bal.append(np.mean([g[L[t]==j].mean() for j in set(L[t])]))
    print(kk,'숨긴 위치의 구역을 맞힌 비율 %.1f%%, 구역별 평균 %.1f%%'%(100*np.mean(acc),100*np.mean(bal)))
Q=np.c_[XX[mask],YY[mask]];V,d0=vote(S,L,Q)
F=np.zeros((len(names),ny,nx),np.float32)
for j in range(len(names)):
    a=np.zeros((ny,nx),np.float32);a[mask]=V[:,j]/V.sum(1);F[j]=ND.gaussian_filter(a,3.5)
lab=F.argmax(0);lab[~mask]=-1
dd=np.full((ny,nx),99.);dd[mask]=d0;REACH=40;lab[mask&(dd>REACH)]=-1
# 작은 섬은 통째로 한 구역
si=np.clip(((S[:,0]-x0)*R).astype(int),0,nx-1),np.clip(((S[:,1]-y0)*R).astype(int),0,ny-1);sc=comp[si[1],si[0]]
sz=ND.sum(mask,comp,range(nc+1))
for c in range(1,nc+1):
    if sz[c]>9000: continue
    m=comp==c;own=L[sc==c];v=lab[m];v=v[v>=0]
    if len(own) and collections.Counter(own).most_common(1)[0][1]>=.6*len(own): lab[m]=collections.Counter(own).most_common(1)[0][0]
    elif sz[c]<1500 and len(v): lab[m]=np.bincount(v).argmax()
# 외딴 조각 없애기: 구역마다 가장 큰 덩어리의 6% 밑이고 이름 붙은 자리가 없으면 이웃에 준다
for _ in range(2):
    drop=np.zeros_like(mask)
    for j in range(len(names)):
        q,n=ND.label(lab==j)
        if n<2: continue
        a=ND.sum(q>0,q,range(1,n+1));has=collections.Counter(q[si[1][L==j],si[0][L==j]].tolist())
        for c in range(n):
            if a[c]<max(a)*.06 and has.get(c+1,0)<3 and a[c]<700: drop|=q==c+1
    if not drop.any(): break
    keep=(lab>=0)&~drop;i=ND.distance_transform_edt(~keep,return_distances=False,return_indices=True);nl=lab[tuple(i)];ok=drop&(comp==comp[tuple(i)]);lab=np.where(ok,nl,lab)
def poly(m):
    B=[];lx,ly=x0,y0
    for r in range(ny):
        e=np.flatnonzero(np.diff(np.r_[0,m[r].view(np.int8),0]))
        for a,b in zip(e[::2],e[1::2]): B.append(box(lx+a/R,ly+r/R,lx+b/R,ly+(r+1)/R))
    return unary_union(B)
out={};tot=0
for j,n in enumerate(names):
    m=lab==j
    if not m.any(): continue
    # 바다 쪽으로 조금 넓힌 뒤 해안선으로 자른다. 톱니는 여닫아 둥글린다
    grow=ND.binary_dilation(m,iterations=3)&(~mask|m)
    g=poly(grow).simplify(.8).buffer(1,quad_segs=3).buffer(-2,quad_segs=3).buffer(1,quad_segs=3).intersection(LAND)
    ps=[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>(1.2 if m.sum()<900 else 4)]
    rs=[]
    for p in ps:
        p=p.simplify(.22)
        for r in [p.exterior,*p.interiors]:
            if Polygon(r).area<1.2: continue
            rs.append([round(v*8) for xy in list(r.coords)[:-1] for v in xy])
    if rs: out[n]=[rs,round(sum(p.area for p in ps)*32*32/1e6,2),cnt[n]];tot+=sum(map(len,rs))/2
# u: 이름 붙은 위치가 여섯 곳도 안 돼 더 어림한 구역(섬은 해안이 곧 경계라 뺀다)
o={n:({'r':v[0],'u':1} if v[2]<6 and not n.endswith(('섬','키','제도')) else {'r':v[0]}) for n,v in out.items()}
json.dump(o,open(OUT+'/app/areas.json','w'),ensure_ascii=False,separators=(',',':'))
print('구역',len(out),'점',int(tot),'바이트',os.path.getsize(OUT+'/app/areas.json'),'이름 없는 땅 %.1f%%'%(100*((lab<0)&mask).sum()/mask.sum()))
# 앱의 핀과 견주기
pins=json.load(open(OUT+'/app/points.json'))
px=np.array([((p['x']+16384)/32,(16384-p['y'])/32) for p in pins]);c=np.clip(((px-[x0,y0])*R).astype(int),0,[nx-1,ny-1]);v=lab[c[:,1],c[:,0]]
pn=[UP.get(p['p'],p['p']) for p in pins];k=[(names[a]==b) for a,b in zip(v,pn) if a>=0 and b in ix];print('핀의 지역 이름과 같은 비율 %.1f%% (%d)'%(100*np.mean(k),len(k)))
# 핀이 그려진 경계 안에 있으면 지역 이름을 그 구역으로 맞춘다. 시설 이름이 붙은 핀은 그대로 둔다
def region(rs):
    g=Polygon()
    for r in rs: g=g.symmetric_difference(Polygon(np.array(r).reshape(-1,2)/8).buffer(0))
    shapely.prepare(g);return g
ch=0
for n,v in o.items():
    g=region(v['r']);hit=shapely.contains_xy(g,px[:,0],px[:,1])
    for i in np.flatnonzero(hit):
        w=pins[i]['p']
        if w!=n and (w in ix or w in('바이스 시티','레오니다 외곽','노스 비치','레오니다 만')) and w not in UP or w in('바이스 시티','레오니다 외곽','노스 비치','레오니다 만'): pins[i]['p']=n;ch+=1
open(OUT+'/app/points.json','w').write('[\n'+',\n'.join(json.dumps(p,ensure_ascii=False,separators=(',',':')) for p in pins)+'\n]')
print('지역 이름을 경계에 맞춘 핀',ch)
if len(sys.argv)>4:
    from PIL import Image
    pal=rng.integers(60,240,(len(names)+1,3)).astype(np.uint8);pal[-1]=(120,180,200);im=pal[lab];im[(lab<0)&mask]=(20,20,20);Image.fromarray(im).save(sys.argv[4])
