"""두 공개 자료를 한 좌표계(게임 미터, x 동쪽+, y 북쪽+)로 맞춰 합친다. python3 -I merge.py <openmap dir> <gta6help dir> <out.json>"""
import json,csv,math,collections,re,sys
OM,GH,OUT=sys.argv[1:4]
R=32768
loc=json.load(open(OM+'/public/data/locations.json'))
rows=[r for r in csv.DictReader(open(GH+'/data/map/places.csv')) if r['source'] in('gtavimap','gta6help')]
# 우리 분류: key -> (openmap kind 또는 type 조건, gtavimap category 목록, 짝짓기 거리 m)
def k(*a): return lambda x:x['kind'] in a
def t(*a): return lambda x:x['type'] in a
CARDS=[r['category'] for r in rows if r['category'].startswith('cards-')]
C=[
('event',k('event'),['random-events'],60),
('side',t('Side Mission','Vice City Portal','Car Meet','Animal Spawn'),['car-meets','rare-animals'],60),
('gang',k('gang'),['illegal-operations','criminal-compounds'],60),
('bank',k('bank'),['banks'],60),('smash',k('smash'),['jewelry-stores','pawn-shops'],60),('payday',k('payday'),['payday-loans'],60),
('store',k('store'),['convenience-stores','liquor-stores'],40),('towatm',k('towatm'),['towable-atms'],40),
('safe',k('safe'),['safes'],25),('kittylab',k('kittylab'),['kitty-litter-labs'],100),
('card',k('card'),sorted(set(CARDS)),40),('flamingo',k('flamingo'),['cocaine-flamingos'],50),
('scoop',k('scoop'),['scoop-containers'],40),('loot',k('loot'),[],25),('package',k('package'),[],25),
('meteorite',k('meteorite'),['meteorites'],50),('doubloon',k('doubloon'),['doubloons'],40),
('watch',k('watch'),['luxury-watches'],50),('treasure',lambda x:x['kind']=='treasure' or x['type']=='Shipwreck',['kenton-relics','kenton-treasures'],60),
('underwater',k('underwater'),['underwater'],60),('magazine',k('magazine'),['reading','style-magazines','tattoo-magazines'],40),
('bookswap',k('bookswap'),['book-swaps'],40),('waink',lambda x:x['kind']=='waink' or x['type']=='Waink Noflusher',['waink-scans'],80),
('streetart',k('streetart'),['ahol-street-art'],40),('mural',k('mural'),['murals'],80),('playlist',k('playlist'),['playlists'],60),
('meditation',k('meditation'),['meditations'],60),('bottle',k('bottle'),['messages-in-bottles'],60),
('weapon',lambda x:x['kind']=='weapon' or x['type']=='Armor Spawn',['unique-weapons'],40),
('vehicle',lambda x:x['kind']=='vehicle' or x['type']=='Wyman Car',['standout-vehicles','contact-cars'],50),
('clothing',k('clothing'),[],25),('easteregg',k('easteregg'),['easter-eggs','kirk-effigies'],60),
('stunt',k('stunt'),['stunt-jumps'],100),('bridge',k('bridge'),['under-the-bridge'],100),('knife',k('knife'),['knife-flights'],100),
('basejump',k('basejump'),['base-jumps'],100),('race',k('race'),['races','race-challenges'],60),('drone',k('drone'),['drone-races'],60),
('hoop',k('hoop'),['basketball'],40),('range',k('range'),['shooting-ranges'],40),('arcade',k('arcade'),['arcade','pool','mini-golf'],40),
('hunting',lambda x:x['kind'] in('hunting','bret'),[],25),('fishing',k('fishing'),['fishing'],60),
('fence',k('fence'),['pay-n-spray','contacts'],60),('gun',t('Ammu-Nation'),['gun-stores'],60),
]
WIDE=dict(meditation=200,underwater=200,bridge=260,stunt=150,streetart=100,waink=150,drone=0,race=0)
def norm(n):
    n=n.lower().replace('top fun drones - ','').replace("'n'",'n').replace(' races','').replace(' stunt jump','')
    n=re.sub(r'^.*?: ','',n) if n.startswith(('curios','landm','sculpt')) else n
    return re.sub(r'[^a-z0-9]+',' ',n).strip()
used=set(); out=[]
def rec(cat,o,g,d):
    x,y=((float(g['x']),float(g['y'])) if g else (o['x']*32-16384,16384-o['y']*32))
    return dict(cat=cat,x=round(x),y=round(y),oid=o and o['id'],gid=g and g['key'],d=d,
      name=o['name'] if o else g['name'],gname=g and g['name'],type=o and o['type'],gcat=g and g['category'],
      desc=(o['description'] if o else ''),note=(g['note'] if g else ''),ver=g and g['verification'],
      near=(g['near'] or g['area']) if g else '',areas=o.get('areas') if o else None,ult=bool(o and o.get('edition')=='ultimate'))
stat=[]
for cat,f,gc,rad in C:
    O=[x for x in loc if f(x) and x['id'] not in used]; used|={x['id'] for x in O}
    G=[r for r in rows if r['category'] in gc]
    pairs=[]
    for i,o in enumerate(O):
        ox,oy=o['x']*32-16384,16384-o['y']*32
        for j,g in enumerate(G):
            d=math.hypot(ox-float(g['x']),oy-float(g['y']))
            if d<=rad: pairs.append((d,i,j))
    pairs.sort(); mo={};mg={}
    for d,i,j in pairs:
        if i in mo or j in mg: continue
        mo[i]=(j,d);mg[j]=i
    # 개수가 정해진 종류는 이름이 같거나 더 넓은 거리 안의 짝을 한 번 더 찾는다 (멀면 뒤에서 '위치 불일치'로 표시)
    if cat in WIDE:
        far=[]
        for i,o in enumerate(O):
            if i in mo: continue
            for j,g in enumerate(G):
                if j in mg: continue
                d=math.hypot(o['x']*32-16384-float(g['x']),16384-o['y']*32-float(g['y']))
                a,b=norm(o['name']),norm(g['name'])
                same=a==b or (cat=='race' and b and b in a and len(b)>12)
                if same or (d<=WIDE[cat]): far.append((0 if same else 1,d,i,j))
        for _,d,i,j in sorted(far):
            if i in mo or j in mg: continue
            mo[i]=(j,d);mg[j]=i
    if cat=='race': G=[g for j,g in enumerate(G)]
    for i,o in enumerate(O):
        out.append(rec(cat,o,G[mo[i][0]] if i in mo else None,round(mo[i][1],1) if i in mo else None))
    for j,g in enumerate(G):
        if cat=='race' and j not in mg and any(math.hypot(o['x']*32-16384-float(g['x']),16384-o['y']*32-float(g['y']))<450 for o in O): continue # 같은 경기장
        if j not in mg: out.append(rec(cat,None,g,None))
    stat.append((cat,len(O),len(G),len(mo),len(O)+len(G)-len(mo)))
json.dump(out,open(OUT,'w'),ensure_ascii=False)
for s in stat: print(*s)
print('TOTAL',len(out),'both',sum(1 for x in out if x['d'] is not None))
