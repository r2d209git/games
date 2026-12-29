"""차량과 총기의 희귀 구분, 성능 수치, 핀 연결. build.py가 불러 쓴다."""
import re,unicodedata,collections
def rows(f):
    for l in open(f):
        l=l.rstrip('\n')
        if l and l[0]!='#': yield l.split('|')
def fl(v):
    try: return float(v)
    except ValueError: return None
def toks(s):
    s=unicodedata.normalize('NFKD',s.replace('ß','ss')).encode('ascii','ignore').decode().lower()
    s=re.sub(r"['’]s\b",'s',s);s=re.sub(r"\b19(\d\d)\b",r'\1',s)
    return re.findall(r'[a-z0-9]+(?:-[a-z0-9]+)*',s.replace("'",' '))
YR=re.compile(r'^\d\d$')
BR={'albany','ubermacht','dundreary','dinka','obey','annis','fathom','karin','vapid','willard','ascot','maibatsu','imponte','benefactor','emperor','buckingham','declasse','invetero','bravado','classique','schyster','sirius','ocelot','coil','bf','pfister','grotti','progen','piccia','pegassi','truffade','granforma','canis','gallivanter','brute','osprey','principe','lcc','nagasaki','western','avalanche','calder','shitzu','lapwing','mer-can','reynolds','bottcher','jobuilt','rugger','seashark','airgator','lure','predator','del','perro','tuff','walter'}
# ---- 차량
VAL={ # 핀 이름 -> 세트 이름 (철자가 다른 것)
'Vapid Golfer Infernale':"Brimstone Golfer",'Cheetah (1010 Murals reward)':'1010 Cheetah','Reynolds Kit Car':'Revival Kit Car','Kit Car (project car)':'Revival Kit Car','Invetero Coquette Classic (Raul\'s)':"Raul's Coquette Classic",'Pfister Growler (Vanessa\'s)':"Vanessa's Growler",'Imponte Ruiner Turbo':'Turbo Ruiner','Albany Manana (Scarface car)':'','Dinka "She\'s All That" Blista':"She's All That Blista",'Pegassi Tempesta (Off-Road Kit)':'','Buckingham Maverick (Lacewing)':'Lacewing Maverick','MER-CAN Outlaw Love Buggy':'Love Buggy Outlaw','Nagasaki Hung Carbos RS':'Hung Carbon RS','Pfister Pink-Licorice-Astron':'Pink Licorice Astron'}
def vehicles(D):
    base=[]
    for r in rows(D+'vehicles.txt'):
        v=[fl(x) for x in r[3:]];base.append(dict(n=r[0],b=r[1],k=r[2],v=v[:5],r=v[5:7],m=v[7:9],q='w'))
    for r in rows(D+'vehicles_mit.txt'):
        base.append(dict(n=r[0],b=r[1],k=r[2],v=[fl(r[3]),None,None,None,None],r=[None,None],m=[None,None],q='g'))
    own={r[0].lower():r for r in rows(D+'variants.txt')}
    for b in base:
        t=toks(b['n']);b['t']=[x for x in t if not YR.match(x)];b['y']=[x for x in t if YR.match(x)]
    names=collections.Counter(' '.join(b['t']) for b in base if not b['y'])
    def model(s):
        t=toks(s);Y=[x for x in t if YR.match(x)];best=None
        for b in base:
            if not all(x in t for x in b['t']): continue
            if b['n']=='Sultan' and 'sultan' not in t: continue
            if b['y']:
                if b['y'][0] in Y: sc=2
                elif Y or ' '.join(b['t']) in names: continue
                else: sc=.5
            else: sc=-.5 if Y else 1
            if not b['y'] and Y: continue
            sc+=2*len(b['t'])
            if b['b'] and toks(b['b'])[0] in t: sc+=.6
            if best is None or sc>best[0]: best=(sc,b)
        return best and best[1]
    rare=[]
    for l in open(D+'standout.txt'):
        if l[0]=='#': continue
        s,L=l.strip().split(': ',1)
        for full in L.split('; '):
            w=full.split(' ');n=full
            if full.startswith('Lure Predator '): n=full[14:];b='Lure Predator'
            elif full.startswith('Del Perro '): n=full[10:];b='Del Perro'
            elif full=='Avalanche Supervolito': b='Buckingham'
            else: b=w[0];n=' '.join(w[1:])
            o=own.get(n.lower());m=None if 'Stanier' in n else model(n)
            rare.append(dict(n=n,b=b,s=s,o=o,m=m,t=set(toks(n))))
    pr={r[0]:r for r in rows(D+'rare_price.txt')}
    for r in rare: r['p']=pr.pop(r['n'],None)
    if pr: print('값이 세트 이름과 안 맞음',list(pr))
    miss=set(own)-{r['n'].lower() for r in rare}
    if miss: print('자체 수치가 세트 이름과 안 맞음',miss)
    def rarepin(x):
        nm=x['name']
        if nm in VAL: 
            return next((r for r in rare if r['n']==VAL[nm]),None)
        for src in (nm,x.get('gname') or ''):
            t=set(toks(src));c=[r for r in rare if r['t']<=t]
            if c: return max(c,key=lambda r:len(r['t']))
    return base,rare,model,rarepin
# ---- 총기
WAL={'Assassin Pistol':'Assassin Nipper .38','Black Eagle Import Kalinga .50':'Black Eagle Import Kalinga .50','M306 TMR Rifle (Black Eagle Import)':'Black Eagle Import M306 TMR','Scraper VF5C':'Scrapper VF5C','Bat Batesaurio':'Buntosaurus Bat','Hobo Shotgun (Marabunta Grande warehouse)':'Marabunta Grande Hobo',"President Russo's Pistol":"Russo's 1922",'Iron & Oak WCR-1':'Iron & Oak WCR1','ES9 (Quarter Mile)':'Quarter Mile ES9','Money Bag & Deadringer 1922 Pistols':'Money Bag 1922',"Hunter's Sniper Rifle (reward)":"Hunter's Laird 350",'Laird 350 Longarm Rifle (Hunters event reward)':"Hunter's Laird 350",'Gun Nut House: SMS-01':'Gun Nut SMS-01','Gun Nut House: SM-01':'Gun Nut SMS-01','Gun Nut House':'Gun Nut SMS-01','Cursed Knife: sunken wreck':'Cursed Knife','Kingfishers Laird 350 (Legendary Sniper Rifle)':'Kingfishers Laird 350','Comshot':'Unpacked Comshot 12?'}
BAL=[('kz-59','Kozlov KZ-59'),('w-22','Wortham W-22'),('small hunting rifle','Wortham W-22'),('h-at','Hauners H-AT'),('laird 350','Fortune & Son Laird 350'),('sm-69','Shrewsbury SM-69'),('sm69','Shrewsbury SM-69'),('ff-sr','Fairview FF-SR'),('nipper','Scorpio Nipper .38'),('wcr-1','Wortham WCR1'),('wcr1','Wortham WCR1'),('m350','ADB M350'),('lmg 6','Goodwin LMG 6'),('556','Duke 556'),('duke arms 1922','Duke 1922'),('mustang','Duke Mustang .357'),('kalinga','Fairview Kalinga .50'),('es9','Girardi ES9'),('m306 tmr','Hillinger M306 TMR'),('mediator','Hawk & Little Mediator'),('vatra','BZI Vatra'),('dw-9','Schlamm DW-9'),('gorse','Fortune & Son Gorse 425'),('moreland','Fortune & Son Moreland 850'),('comshot','Goodwin Comshot 12'),('longshot','Mason & Keen Longshot'),('hobo','Shrewsbury Hobo'),('boomer','Hillinger Boomer'),('type 9','Zhang Wu Type 9'),('w-10','Wortham W-10'),('w-14','Wortham W-14'),('h&l .38','Hawk & Little .38'),('sms-01','Shrewsbury SMS-01')]
MISS={ # PowerPyx의 놓칠 수 있는 무기 표시를 우리말로 정리
"Gil's Kalinga .50":'본편 임무와 이어져 있어 때를 놓치면 못 얻을 수 있어요',"DWNPLY's K17":'4장 Headliners 임무 중에만',"Monty's 1922":'본편 The Missing Link 전후에만',"Donnie's H&L .38":'도니의 트레일러로 가는 동안에만','Furry DW-9':'비밀 임무 끝의 선택에서 총을 골라야','Little Friend W-10':'나오는 때가 정해져 있어요','Marabunta Grande Hobo':'무작위 이벤트에서만',"Pete's KZ-59":'피트의 임무 The Last Mile 중에만',"Francisco's LMG 6":'4장 VCIA Takedown 임무 중에만','Island Poacher FF-50':'하이드 섬 사냥 게임 끝에 바로 챙겨야','CPD Moreland 850':'비밀 임무 탈출 때 챙겨야 하고, 놓치면 다시 못 얻을 수 있어요'}
def weapons(D):
    base=[dict(n=r[0],k=r[1],v=[fl(x) for x in r[2:6]],g=fl(r[6]),m=fl(r[7]),x=r[8] if len(r)>8 else '') for r in rows(D+'weapons.txt')]
    B={b['n']:b for b in base}
    var=[dict(n=r[0],b=r[1],v=[fl(x) for x in r[2:6]],g=fl(r[6]),m=fl(r[7]),l=MISS.get(r[0],'')) for r in rows(D+'weapon_variants.txt')]
    V={v['n'].lower():v for v in var}
    for v in var:
        if v['b'] in B: v['k']=B[v['b']]['k']
        elif 'GLR40' in v['n']: v['k']='중화기'
        else: v['k']='근접 무기'
    def pin(x):
        n=x['name'];a=WAL.get(n,n).lower()
        for k in sorted(V,key=len,reverse=True):
            if k in a or k.replace('the ','') in a: return V[k],None
        if ',' in n or ' and ' in n.lower(): return None,None
        for k,b in BAL:
            if k in n.lower(): return None,B[b]
        return None,None
    return base,var,pin
def method(g,price):
    if price or re.search('에서만 팔|살 수 있|파는 특수|에서 팔아요|에서만 살',g): return '구매'
    if '작전에서' in g or '작전이에요' in g: return '강도 작전'
    if re.search('본편|임무|장 .*중에만',g): return '임무'
    if re.search('이벤트|보상|이스터에그|선물|도전',g): return '이벤트 보상'
    return '찾기' if g else ''
