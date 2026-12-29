"""merged.json + data/ko/*.txt -> app/points.json, app/base.json, app/meta.json
python3 -I build.py <merged.json> <openmap dir> <gta6-map dir>"""
import json,re,sys,collections,glob,math,os
fl=lambda v:float(v) if re.fullmatch(r'[\d.]+',v or '') else None
M,OM,ROOT=sys.argv[1:4]
sys.path.insert(0,ROOT+'/src')
from cats import CATS,GROUPS
from places import P
import stats
from kinds import vpic,wpic,PK,PN,WN
from names import ko as hangul
D=OM+'/public/data/'
m=json.load(open(M))
# ---------- 한국어 글
PAT=[r"Open it with the Cut-Off Tool\.?",r"No code needed\.?",r"Can contain (?:a|an|the)? ?[^.]*?\bcards?(?: \([^)]*\))?\.",r"; ?[A-Z][A-Za-z ]{2,20}: [^;]*",r"^Code: ?\d+\.?"]
def clean(d):
    for p in PAT: d=re.sub(p,'',d)
    return re.sub(r'\s+',' ',d).strip(' ;.')
KO=collections.defaultdict(dict);cat=None
for f in sorted(glob.glob(ROOT+'/data/ko/d*.txt')):
    for l in open(f):
        l=l.rstrip('\n')
        if l.startswith('##'): cat=l[2:].strip()
        elif l.strip():
            a=l.split('|');KO[cat][int(a[0])]=a[1:]
IDX=collections.defaultdict(dict)
for x in m:
    c=clean(x['desc'])
    if c: IDX[x['cat']].setdefault(c,len(IDX[x['cat']]))
loc=json.load(open(D+'locations.json'))
ev=list(collections.OrderedDict.fromkeys(l['name'] for l in loc if l['kind']=='event'));EV={}
for f in('event1','event2','event3'):
    for l in open(f'{ROOT}/data/ko/{f}.txt'):
        a=l.rstrip('\n').split('|')
        if len(a)>=3: EV[ev[int(a[0])-1]]=a[1:3]
CONF={l['id'] for l in loc if l.get('confidence')=='community'}
GO={ # GTAVIMap에만 있는 이벤트. 이름으로 알 수 있는 것만 적는다
'Attempted Carjacking':['차량 강탈 시도','누군가 내 차를 빼앗으려 해요. 다가오는 사람을 조심하고 차 안에서 바로 출발할 준비를 하세요.'],
'Bud the Alien Hunter':['외계인 사냥꾼 버드','외계인을 믿는 버드를 만나요. 이야기를 끝까지 들어 보세요.'],
'Haunted Road':['귀신 들린 길','밤에 유령 같은 일이 벌어지는 길이에요. 자정 앞뒤로 천천히 지나가 보세요.'],
'Polar Bear Protest':['북극곰 시위','동물 보호 시위대가 곰을 풀어 주라고 외쳐요. 가까이 가서 상황을 보세요.'],
'Bear Encounter':['곰과의 만남','곰이 사람을 쫓아요. 멀리서 곰을 쫓거나 사람을 도우세요.'],
'Jet Ski Dog Destination':['제트 스키 강아지의 목적지','선글라스 낀 강아지의 제트 스키를 따라가면 닿는 곳이에요.'],
'Kolt & Associates Ambush':['콜트 일당의 매복','콜트 일당이 길을 막고 기다려요. 속도를 유지하고 엄폐할 준비를 하세요.'],
'Informal Target Practice':['즉석 사격 연습','사람들이 물건을 세워 놓고 총을 쏴요. 함께 쏘거나 구경할 수 있어요.'],
'Hunting Accident':['사냥 사고','다친 사냥꾼을 병원에 데려다주세요. 특별 저격총을 받았다는 제보가 있어요.'],
'Overpass Vandals':['육교의 말썽꾼','육교 위에서 차로 물건을 던져요. 지나갈 때 위를 보세요.'],
'Drive-Thru Argument':['드라이브스루 말다툼','햄버거 가게 드라이브스루에서 손님이 소란을 피워요.'],
'Suspicious Abandoned Car':['수상한 버려진 차','길가에 빈 차가 있어요. 밤에 다가가면 이상한 일이 벌어진다는 제보가 있어요.'],
'Broken-Down Car':['고장 난 차','멈춘 차 옆에서 도움을 청해요. 돕거나 그냥 지나칠 수 있어요.'],
'Couch Trap':['소파 함정','소파를 옮겨 달라는 부탁은 함정일 수 있어요. 무기를 준비하고 가세요.'],
'Corrupt Police Shakedown':['부패 경찰의 갈취','경찰이 운전자의 돈을 뜯어요. 끼어들면 수배가 붙을 수 있어요.'],
'Bridge Jumpers':['다리에서 뛰는 사람들','사람들이 다리에서 물로 뛰어내려요. 함께 뛸 수 있어요.'],
'Banana Holdup':['바나나 강도','바나나를 총처럼 든 강도가 가게를 털어요.'],
'Influencer on the Bridge':['다리 위의 인플루언서','방송을 찍는 사람이 다리 위에서 위험한 짓을 해요.'],
'Drive-By Shooting':['지나가며 쏘는 총격','차를 탄 사람들이 총을 쏘고 달아나요. 엄폐부터 하세요.'],
'Street Ambush':['거리의 습격','길에서 갑자기 공격을 받아요. 주변 사람을 살피며 다가가세요.'],
'Escape from a Police Stop':['검문에서 달아나기','경찰에게 잡힌 사람이 달아나려 해요.'],
'Sobriety Test':['음주 측정','경찰이 운전자의 음주를 측정해요. 도우면 수배가 붙을 수 있어요.'],
'Roadside Arrest':['길가의 체포','경찰이 길가에서 사람을 체포해요. 집중 모드로 상황을 보세요.'],
'Tow Truck Scuffle':['견인차 다툼','견인차 기사와 차 주인이 싸워요.'],
'Police Pursuit of the Fox':['여우를 쫓는 경찰','경찰이 여우 분장을 한 체이스를 쫓아요. 구하면 비밀 임무로 이어진다는 제보가 있어요.'],
'Smash and Grab':['진열장 털이','도둑들이 가게를 부수고 달아나요. 뒤쫓아 물건을 가로챌 수도 있어요.'],
'Burning Car Crash':['불타는 사고 차','사고 난 차에 불이 붙어요. 터지기 전에 떨어지세요.'],
'Skunk Ape Traces':['스컹크 유인원의 흔적','늪에서 괴물의 흔적을 찾아요. 밤에 소리를 따라가 보세요.'],
'Van Stuck in the Mud':['진흙에 빠진 밴','진흙에 빠진 밴을 차로 밀어 달라고 부탁해요.']}
CATN={c['id']:c['name'] for c in CATS}
# ---------- 지역
def pk(s):
    for q in [t.strip() for t in s.split(',')]:
        if q in P: return P[q]
    return ''
lab=[(x['x'],x['y'],pk(x['near'])) for x in m if x['near'] and pk(x['near']) and x['near']!='Leonida']
for q in json.load(open(D+'places.json')):
    n=pk(q['area'] or '')
    if n and n!='레오니다': lab.append((q['x']*32-16384,16384-q['y']*32,n))
grid=collections.defaultdict(list)
for t in lab: grid[(int(t[0]//600),int(t[1]//600))].append(t)
def place(x):
    n=pk(x['near'])
    if n and n!='레오니다': return n
    gx,gy=int(x['x']//600),int(x['y']//600);b=None
    for i in range(-3,4):
        for j in range(-3,4):
            for t in grid.get((gx+i,gy+j),()):
                d=(t[0]-x['x'])**2+(t[1]-x['y'])**2
                if b is None or d<b[0]: b=(d,t[2])
    return b[1] if b and b[0]<1700**2 else '레오니다 외곽'
# ---------- 제목
W={'Baseball Bat':'야구 방망이','Aluminum Bat':'알루미늄 방망이','Molotov':'화염병','Sledgehammer':'큰 망치','Hammer':'망치','Pipe Wrench':'파이프 렌치','Wrench':'렌치','Sticky Bomb':'점착 폭탄','Shovel':'삽','Spade':'삽','Golf Club':'골프채','Crowbar':'쇠지레','Machete':'마체테','Grenade Launcher':'유탄 발사기','Frag Grenade':'수류탄','Rocket Launcher':'로켓 발사기','Body Armor':'방탄복','Flare Gun':'신호총','Pool Cue':'당구 큐','Cleaver':'식칼','Vegetable Knife':'부엌칼','Brass Knuckles':'너클','Jerry Can':'휘발유 통','Gas Can':'휘발유 통','Fuel':'휘발유','Flashbang':'섬광탄','Tennis Racket':'테니스 라켓','Football':'미식축구공','Whee Disc':'원반','Weapon Stash':'무기 보관실','Weapons in Two':'무기가 실린 차 두 대','Gun Stash House':'무기 창고 집','Speargun':'작살총'}
W0={'Sniper Rifle':'저격총','Knife':'칼','Pipe':'쇠파이프','Machete':'마체테'}
SP=[('Purple Drank','보라 음료'),('Shroom','환각버섯'),('Weed','대마'),('Cocaine','코카인'),('Crystal','필로폰'),('Meth','필로폰'),('Acid','애시드'),('Pill','알약'),('Adrenaline','아드레날린'),('Jewel','보석'),('Cash','현금'),('Money','현금'),('Marked Bills','마크된 지폐'),('Wallet','지갑'),('Clutch','작은 가방'),('Parachute','낙하산'),('Cigar','시가'),('Vape','베이프'),('Drug','마약'),('Narcotic','마약'),('Ammo','탄약'),('Rocket','로켓 발사기'),('Mailbox','우편함'),('Lockbox','잠긴 상자'),('Portable Toilet','임시 화장실'),('Hanging Sofa','매달린 소파'),('Toilet','변기'),('Safe','금고'),('Duffel','돈 가방'),('Bag','가방')]
ANI={'Albino American Alligator':'백색 아메리카악어','Albino Alligator':'백색 악어','Albino Gators':'백색 악어들','Blue Axanthic and Super Red Iguanas':'파란 이구아나와 붉은 이구아나','Blue Axanthic Iguana':'파란 이구아나','Super Red Iguana':'붉은 이구아나','Northern Albino Raccoon':'백색 너구리','Spotted Wild Boar':'점박이 멧돼지','Mosaic Mottled Duck':'모자이크 얼룩오리','Mutated Mottled Duck':'돌연변이 얼룩오리','Leonida Black Bobcat':'검은 보브캣','Leonida Bobcat':'레오니다 보브캣','Piebald Whitetail Buck':'얼룩 흰꼬리수사슴','White-tailed Buck':'흰꼬리수사슴','Whitetail Doe':'흰꼬리암사슴','Leonida Black Panther':'흑표범','Legendary Gang Panther':'조직의 전설 표범','Unique Panther':'특별한 표범','Unique Rabbit':'얼룩 솜꼬리토끼','Soot-Spotted Cottontail':'얼룩 솜꼬리토끼','Humpback Whale':'혹등고래','Legendary Deer':'전설의 사슴','Mutant American Crocodile':'돌연변이 크로커다일','Mutated American Crocodile':'돌연변이 크로커다일','Unique Crocodile':'특별한 크로커다일','Unique Swamp Alligator':'특별한 늪 악어','Unique Bear':'특별한 곰','Tiger in a Cage':'우리 속 호랑이','Mutated American Herring Gull':'돌연변이 갈매기','Karkinos':'거대 게 카르키노스','Unique wild hog':'특별한 멧돼지','White River Otter':'흰 수달','Blue Peacocks':'푸른 공작들','Indian Peacock':'인도공작','Pelican Valley Hunting':'펠리컨 밸리 사냥터','Mutant Pelican':'돌연변이 펠리컨','Eastern Brown Pelican':'돌연변이 갈색펠리컨','Burmese Python':'버마왕뱀(차 트렁크)','Great Horned Owl':'큰뿔부엉이','Silver Coyote':'은빛 코요테','Unique Coyote':'특별한 코요테','Unique White Fox':'특별한 흰여우','Golden Fox':'금빛 여우','Gomez':'특별한 고양이 고메즈','Manatees':'매너티들','Bob-Cut Maltese':'단발 몰티즈','Festive Poodle':'꾸민 푸들','Blotched Tabby':'얼룩 고양이','White Tom':'흰 수고양이','Box Turtle':'상자거북','Balinese':'발리니즈 고양이','Bengal':'벵골 고양이','Bullworth Longhair':'불워스 장모 고양이','Bottlenose Dolphin':'큰돌고래','House Mouse':'집쥐','Bald Eagle':'흰머리수리','Big Brown Bat':'큰갈색박쥐',
'Grassrivers Hunting':'그래스리버스 사냥터','Big Pine Hunting':'빅 파인 사냥터','Bobcat Key Hunting':'밥캣 키 사냥터','Gellhorn Hunting':'겔혼 사냥터','Grayson Hunting':'그레이슨 사냥터','Moreau Hunting':'모로 사냥터'}
FISH={'Tiger Grouper':'호랑이무늬 그루퍼','Black Grouper':'검은 그루퍼','Hogfish':'호그피시','Largemouth Bass':'큰입배스','Stoplight Parrotfish':'스톱라이트 파랑비늘돔','Black Drum':'블랙 드럼','Sea Rock Bass':'바위 농어','Channel Catfish':'찬넬동자개','Yellowfin Tuna':'황다랑어','Atlantic Spadefish':'대서양 활치','Redfin Pickerel':'붉은지느러미 피커럴','Cobia':'날쌔기','Mahi-Mahi':'만새기','Common Snook':'스누크','Florida Gar':'플로리다가아','Salt Fish':'솔트 피시','Candy Fish':'캔디 피시','Yellowtail Snapper':'노랑꼬리 스내퍼','Red Northern Snapper':'붉은 스내퍼','Northern Red Snapper':'붉은 스내퍼','Green Moray Eel':'초록 곰치','Red Lionfish':'붉은 쏠배감펭','Great Barracuda':'큰꼬치고기','Spanish Mackerel':'스페인 고등어','Littlehead Porgy':'작은머리 도미','Redbreast Sunfish':'붉은가슴 선피시','Blue Striped Grunt':'푸른줄 그런트','Atlantic Herring':'대서양 청어','Lake Chubsucker':'처브서커','Striped Bass':'줄무늬 농어','Greater Amberjack':'잿방어','Spotted Moray Eel':'점박이 곰치','Permit':'퍼밋','American Eel':'아메리카 뱀장어','Bluegill':'블루길','Atlantic Tarpon':'타폰'}
SEA={'Wrecked Submarine':'부서진 잠수함','Freighter Wreck':'화물선 잔해','Aquatic Bones':'바닷속 뼈','Sailboat Wreck':'돛단배 잔해','Wrecked Galleon':'부서진 범선','Submerged Fishing Boat':'가라앉은 낚싯배','Downed Private Jet':'추락한 전용기','Bobcat Key Carcass':'밥캣 키 사체','Leonida Bay Carcass':'레오니다 만 사체','Capri Sound Carcass':'카프리 해협 사체','Underwater Hotel':'해저 호텔','Kraken Sculpture':'크라켄 조각','Trolley Car Reefs':'전차 암초','Wrecked Sailing Ship':'부서진 돛배','Sunken Helicopter':'가라앉은 헬기','Sunken Fishing Vessel':'가라앉은 어선','Selfie Circle':'셀피 서클','Sunken Fighter Plane':'가라앉은 전투기','Old Shipwreck':'오래된 난파선','Coral Farm':'산호 농장','Sunken Yacht':'가라앉은 요트','Sunken Passenger Jet':'가라앉은 여객기'}
MED={'Swamp':'늪','Jason':'제이슨의 집','Smooth Sand':'고운 모래','Worn Stone':'닳은 돌','Red Rocks':'붉은 바위','Water Wheel':'물레방아','Jutting Cliff':'튀어나온 절벽','Waterfall':'폭포','Seaside':'바닷가','Ascent':'산꼭대기','Meditation Spot':'명상 자리'}
ART={'Wheel':'바퀴','Pallet':'받침대','Mattress':'매트리스','Cone':'교통콘','Fridge':'냉장고','Containers':'컨테이너','Container':'컨테이너','Buckets':'양동이','Armchair':'안락의자','Chair':'의자','TV':'TV','Tires':'타이어'}
SIDE=[('Hit \'n\' Run meet','히트 앤 런 경주 모임'),('Car Meet: ','튜닝카 모임 · '),('Car meet: ','튜닝카 모임 · '),('Car Meet','튜닝카 모임'),('LPL Substation','LPL 변전소'),('Reactor 2','2호 원자로(포털 마지막 단계)'),('Sisters of the Sea','바다의 자매들'),("President Russo's Bunkers",'루소 대통령의 벙커'),('Defeat Satan','사탄 물리치기'),('Skunk Apeology','스컹크 유인원학 개론'),('Check Out McKittrick Farm','매키트릭 농장'),("Gellhorn's Missing Tourists",'겔혼의 사라진 관광객'),('UFO Abduction','UFO 납치'),('Manhunt','사냥당하는 밤'),('The Final Flush','마지막 물 내림'),('Badger R&D Tower','배저 연구 탑(포털 시작)')]
CL=[('scuba gear','잠수 장비'),('Changing Bag','수영복 가방'),('Surg','수술용 마스크'),('Half-Respirator','방독 마스크'),('Luchador','레슬러 가면'),('Mask','가면'),('Sunglasses','선글라스'),('Aviators','선글라스'),('Shades','선글라스'),('Glasses','안경'),('Helmet','헬멧'),('Hat','모자'),('Cap','모자'),('Tank Top','민소매'),('Shirt','셔츠'),('Bracelet','팔찌')]
TRE={}
def pick(tab,n):
    for k,v in (tab.items() if isinstance(tab,dict) else tab):
        if k.lower() in n.lower(): return v
def num(n):
    a=re.search(r'#(\d+)|\b(\d+)(?:/\d+)?\)?$',n);return a and (a.group(1) or a.group(2))
def title(x,ko):
    c,n=x['cat'],x['name'];q=''
    if c=='event':
        return EV[n][0] if n in EV else GO[n][0]
    if c in('easteregg','treasure') and ko and len(ko)>1 and ko[0]: return ko[0]
    if c=='easteregg' and x['gcat']=='kirk-effigies': return '커크의 짚 인형 '+(num(n) or '')
    if c in('safe','towatm','scoop','loot','flamingo','kittylab','doubloon','meteorite','bottle'):
        b={'safe':'금고','towatm':'끌고 가는 인출기','scoop':'SCOOP 컨테이너','loot':'노란 상자','flamingo':'코카인 홍학','kittylab':'키티 리터 실험실','doubloon':'금화','meteorite':'운석 조각','bottle':'병 속의 편지 '+(num(n) or '')}[c]
        if c=='scoop' and re.search(r'crate|box',n,re.I): b='SCOOP 나무 상자'
        if c=='loot' and 'mailbox' in n.lower(): b='우편함'
        if c=='loot' and re.search(r'phone',n,re.I): b='노란 전화 상자'
        return b
    if c=='weapon':
        v=pick(W,n) or W0.get(re.sub(r' \(.*','',n).strip()); return v or n
    if c=='package':
        v=[b for a,b in SP if a.lower() in n.lower()][:2]; v=[t for t in v if not(t=='가방' and len(v)>1)]
        return ', '.join(dict.fromkeys(v)) or '숨은 꾸러미'
    if c=='hunting' or (c=='side' and x['type'] in('Animal Spawn',None) and pick(ANI,n)):
        a=re.match(r'Target Deck (\d+)',n)
        return f'브렛의 표적 목록 {a[1]}' if a else (pick(ANI,n) or n)
    if c=='fishing': return (FISH.get(n.replace('Hotspot - ',''),n.replace('Hotspot - ','')))+' 낚시터'
    if c=='underwater': return SEA.get(n) or (('버그 해저 시설 '+n[-1]) if n.startswith('Burg') else n)
    if c=='meditation': v=pick(MED,n); return v if v=='명상 자리' else f'{v} 명상'
    if c=='streetart': v=pick(ART,n); return f'아홀 {v or "거리 작품"} {num(n) or ""}'.strip()
    if c=='bookswap': return '책 교환함 '+n[-1] if n.startswith('Book Swap') else n
    if c=='mural': return '1010 벽화 · '+n.split(': ')[-1]
    if c=='hoop': return '농구 골대 '+re.search(r'\d+',n)[0]
    if c=='side':
        for a,b in SIDE:
            if a in n:
                r=n.replace(a,'').strip(' :');r=re.sub(r"\((Kirk's flyer|woman with a couch|#NoFlushers QR code|abandoned car|Dodos Rising protesters|Circles of Hell house|Kyle's flyer|Missing Persons poster|Jose Bermudez)\)",'',r).strip()
                return (b+(' · ' if r and not r[0].isdigit() and not b.endswith('· ') else ' ')+r).strip() if r else b
        return n
    if c=='clothing': v=pick(CL,n);return v if v=='잠수 장비' or v=='수영복 가방' else (f'{v} · {n}' if v else n)
    if c=='stunt': return re.sub(r' ?Stunt Jump ?','',n)+' 스턴트 점프'
    if c=='bridge': r=re.sub(r'Under the Bridge:? ?','',n); return (r+' 다리 아래 비행') if r else '다리 아래 비행'
    if c=='knife': return n.replace('Knife Flight','나이프 비행')
    if c=='basejump':
        if 'arachute' in n: return '낙하산'
        return n.replace('Base Jump','베이스 점프')
    if c=='drone': return n.replace('Top Fun Drones - ','')+' 드론 경주'
    if c=='race': return n.replace(' - ',' · ')
    if c=='range': return n
    if c=='gang': return n.replace('Robbery Opportunity - ','강도 기회 · ')
    if c=='waink': return re.sub(r'Manhole Tags?:? ?','맨홀 태그 ',n) if 'Manhole' in n else n
    if c=='playlist': return n
    if c=='arcade':
        n=n.replace('Opponent Pool - ','당구(상대 있음) · ').replace('Pool - ','당구 · ')
        return {'Pool tables':'당구대','Arcade machines':'오락기','Bang For Your Buck':'오락기 · Bang For Your Buck','Street Trash 3: Dezombifier':'오락기 · Street Trash 3','Tiki Touchdown':'오락기 · Tiki Touchdown'}.get(n,n if '당구' in n else '미니 골프 · '+n)
    if c=='card':
        a=re.match(r'(.*?) card: (.*)',n);return a[2] if a else n
    return n
# ---------- 정보 조각
LV={'High':'높음','Medium':'보통','Low':'낮음','Very low':'아주 낮음'}
CH={'Chapter 1':'1장','Chapter 2':'2장','Chapter 3':'3장','Chapter 4':'4장','Chapter 5':'5장','Final chapter':'마지막 장'}
SEEN2={'6823','0300','6969','1965','8046','1122','1886','1819','2121','7777','4444','9256','5800','789987','031462','010317','2975'}
SET={'Ripped & Shredded':'개조 머슬','Pedal Power':'자전거','Retro':'레트로','Law & Order':'경찰','All-Terrain':'험지','Leonida Man':'레오니다 맨','Lowriders':'로라이더','Fine Art':'예술','DriveShaft Famous':'드라이브섀프트 잡지','Topper':'지붕 광고','Patriot':'애국','Blinged Up':'번쩍이는 장식','Clout Chaser':'인기 좇기','Chopper':'초퍼','Street Racer':'거리 경주','Hot Rods':'핫로드','Donks':'돈크','Swamp Style':'늪','Ultra-Luxe':'초고급','Girlypop':'핑크','Race Bikes':'경주 오토바이','Throwback':'추억','Mudder':'진흙','Stock Car':'스톡카','Demolition Derby':'충돌 경기'}
def facts(x):
    d=x['desc'];F=[];c=x['cat']
    g=lambda k:(re.search(r'(?:^|; ?)'+k+r': ?([^;]*)',d) or [None,None])[1]
    v=g('Take value');v and F.append(['예상 수익',v.replace(' - ','~').strip('. ')])
    v=g('Security');v and LV.get(v.strip('. ')) and F.append(['경비',LV[v.strip('. ')]])
    v=g('Unlocked')
    if v:
        k=v.strip('. ');u=next((CH[t] for t in CH if k.startswith(t)),None);r=re.search(r'\(([^)]*)\)',k)
        if u: F.append(['해금',u+(f' ({r[1]})' if r else '')])
    v=g('Robbery');v and F.append(['방식',{'Teller':'창구 강도','Vault':'금고실 작전'}.get(v.strip('. '),v)])
    if c=='gang':
        v=g('Gang');v and F.append(['조직',{'Independent':'소속 없음','Other Criminals':'그 밖의 범죄자'}.get(v.strip('. '),v.strip('. '))])
        v=g('Key valuables');v and F.append(['핵심 전리품',v.split('. ')[0].strip('. ')])
    if c in('safe','card'):
        s=re.findall(r'(?:Code|code)[: ]+(?:is )?(\d[\d-]{3,})',d+' ; '+x['note'])
        if s and c=='safe':
            s=list(dict.fromkeys(t.strip('-') for t in s));F.append(['금고 번호',', '.join(s)+(' (안내 글 두 곳 확인)' if all(t in SEEN2 for t in s) else ' (한 곳 제보)')])
        a=re.search(r'one of: ([\d, ]+)',d); a and F.append(['번호 후보',a[1].strip(', ')])
        if c=='safe' and 'No code needed' in d: F.append(['번호','없이 열려요'])
    if c=='fence':
        for k,t in(('Narcotics','마약 값'),('Jewelry','보석 값'),('Marked bills','지폐 값')):
            v=g(k);v and LV.get(v.strip('. ')) and F.append([t,LV[v.strip('. ')]])
    if c=='gun':
        v=g('Inventory');v and F.append(['상품',{'Standard':'기본','Expanded':'다양함','Hunting':'사냥용','Limited':'적음'}.get(v.strip('. '),v)])
    if c=='vehicle':
        a=re.match(r'Set: ([^;]+)',d); a and F.append(['세트',SET.get(a[1].strip(' .'),a[1].strip(' .'))])
        if x['gcat']=='contact-cars' or x['type']=='Vehicle request': F.append(['주문차','랜디 등이 찾는 차'])
        if x['type']=='Wyman Car': F.append(['주문차','와이먼에게 맡기는 차'])
    if c=='card':
        a=re.match(r'(.*?) card: ',x['name']); a and F.append(['세트',a[1]])
    if 'Cut-Off Tool' in d or (c=='scoop' and title(x,None)=='SCOOP 컨테이너' and not re.search('crate',d,re.I)): F.append(['필요한 것','절단기(3장)'])
    a=re.search(r"Can contain (?:a|an|the)? ?([^.]*?\bcards?(?: \([^)]*\))?)\.",d)
    if a and c!='loot': F.append(['나올 수 있는 카드',a[1]])
    if re.search('issable',d+x['name']): F.append(['주의','놓치면 다시 못 얻을 수 있어요'])
    if x['ult']: F.append(['조건','얼티밋 에디션 전용'])
    return F
def guide(x,ko):
    c,n,d=x['cat'],x['name'],x['desc']
    if c=='event': return EV[n][1] if n in EV else GO[n][1]
    if ko: t=ko[-1]
    else:
        a=re.search(r'about (\d+) ?m under',d);t=''
        if c=='doubloon' and a: t=f'바다 밑 바닥의 금화예요. 깊이는 약 {a[1]}m예요.'
        elif c=='meteorite' and a: t=f'물속 바닥의 운석 조각이에요. 깊이는 약 {a[1]}m예요.'
    if c=='loot' and re.search('andom contents|Contents are random|Random loot|Random Item',d) and '무작위' not in t and '열 때마다' not in t: t=(t+' 내용은 열 때마다 달라요.').strip()
    return t
app=ROOT+'/app/';os.makedirs(app,exist_ok=True)
SD=ROOT+'/data/stats/';VB,VR,vmodel,rarepin=stats.vehicles(SD);WB,WV,wpin=stats.weapons(SD)
VID={b['n']:'v%d'%i for i,b in enumerate(VB)};RID={r['n']:'r%d'%i for i,r in enumerate(VR)};WID={b['n']:'w%d'%i for i,b in enumerate(WB)};UID={v['n']:'u%d'%i for i,v in enumerate(WV)}
SPEC=re.compile(r'custom|livery|wrap|\bgold|golden|unique|\brare\b|special|graffiti|tribute|flag\b|lowrider|stars and stripes|plates?\)|kraken|skull|tide zilla|casino|rally|paint',re.I)
def gear(x,g):
    if x['cat']=='vehicle':
        r=rarepin(x)
        if r: return 'r',RID[r['n']],r['n']
        b=vmodel(x['name']);k=b and VID[b['n']]
        if x['type'] in('Wyman Car','Vehicle request') or x['gcat']=='contact-cars': return 'm',k,None
        if x['desc'].startswith('Set:') or x['gcat']=='standout-vehicles' or SPEC.search(x['name']+' '+x['desc']): return 'u',k,None
        return 'c',k,None
    v,b=wpin(x)
    if v: return 'r',UID[v['n']],v['n']
    if x['type']=='Unique Weapon' or x['gcat']=='unique-weapons' or re.search(r'legendary|unique|\bgold',x['name']+' '+x['desc'],re.I): return 'u',b and WID[b['n']],None
    return 'c',b and WID[b['n']],None
def vmethod(g):
    if re.search('작전',g): return '강도 작전'
    if re.search('보상|선물|모두 |임무|이벤트|이스터에그',g): return '임무나 도전 보상'
    return '정해진 자리' if g else ''
NOP=[];PCN=collections.Counter();PINS=collections.defaultdict(list);TIER=collections.Counter()
out=[];miss=collections.Counter();unm=[]
FAR={'drone':150,'race':150,'stunt':100,'bridge':150,'waink':100,'meditation':100,'underwater':120,'streetart':60}
for x in m:
    c=x['cat'];k=clean(x['desc']);ko=KO[c].get(IDX[c].get(k)) if k else None
    t=re.sub(r'\s+',' ',title(x,ko)).strip();g=guide(x,ko)
    if x['desc'] and not g and c!='event': miss[c]+=1
    if d0:=x['d'] is not None: s=0 if x['d']>FAR.get(c,60) else 2
    else: s=1
    if c=='doubloon' and s==2: s=1
    note=''
    if 'pproximate' in x['note']: s=0;note='대략적인 위치예요.'
    if 'Search area' in x['note'] or c=='hunting' and x['type']!='Target deck': s=0 if s==1 else s;note='동물이 움직여 핀 주변을 찾아야 해요.'
    if x['ver'] in('screenshot_derived','description_derived'): s=0;note='사진이나 설명으로 짐작한 위치예요.'
    if x['d'] is not None and s==0 and not note: note=f'두 자료의 위치가 약 {round(x["d"])}m 달라요.'
    r=dict(i=x['oid'] or x['gid'],c=c,x=x['x'],y=x['y'],t=t,p=place(x),s=s)
    if x['name']!=t: r['e']=x['name']
    if x['gname'] and x['gname'].lower()!=x['name'].lower() and c=='event': r['n']=x['gname']
    if g: r['g']=g
    f=facts(x)
    if f: r['f']=f
    if note: r['o']=note
    if x['d'] is not None: r['d']=x['d'];r['q']='og'
    else: r['q']='o' if x['oid'] else 'g'
    if c in('vehicle','weapon') and not re.search('[가-힣]',t):
        a=hangul(t)
        if a and a!=t: r['a']=a
    if c in('vehicle','weapon'):
        h,k,nm=gear(x,g);r['h']=h;TIER[c,h]+=1
        pc=vpic(nm or x['name']) or (vpic(VB[int(k[1:])]['n'],VB[int(k[1:])]['k']) if k and k[0]=='v' else '') or (vpic(x['name'],(VR[int(k[1:])]['m'] or {}).get('k','')) if k and k[0]=='r' else '') if c=='vehicle' else wpic(nm or x['name']) or wpic(t)
        if pc: r['g0']=pc;PCN[c]+=1
        else: NOP.append(t)
        if k: r['k']=k;PINS[k].append(r['i'])
        if h=='r':
            if c=='vehicle': w=vmethod(g)
            else:
                v=WV[int(k[1:])];w=stats.method(g,v['m'])
                if v['l']: r['l']=v['l']
                f=[q for q in r.get('f',[]) if q[0]!='주의'];r.pop('f',None)
                if f: r['f']=f
            if w: r['w']=w
        if h!='r' and any(q[0]=='주의' for q in r.get('f',[])): r['l']='놓치면 다시 못 얻을 수 있어요'
    out.append(r)
ids=collections.Counter(r['i'] for r in out);assert max(ids.values())==1,[k for k,v in ids.items() if v>1][:5]
open(app+'points.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in out)+'\n]')
# ---------- 성능표
J=[]
def rec(id,**k):
    if k['t']=='v':
        g0=vpic(k['n'],k.get('k','') or '');k['g0']=g0
        if not k.get('k') and g0: k['k']=PK[g0]
    else: k['g0']=wpic(k['n'])
    k['a']=hangul(k['n']);k['ab']=hangul(k['b']) if k.get('b') else ''
    k={a:b for a,b in k.items() if b not in(None,'',[]) and not(isinstance(b,list) and all(q is None for q in b))};J.append(dict(id=id,p=len(PINS[id]),**k))
for q in VB: rec(VID[q['n']],t='v',n=q['n'],b=q['b'],k=q['k'],v=q['v'],r=q['r'],m=q['m'],q=q['q'])
for q in VR:
    o=q['o'];b0=q['m'];pr=q['p'];own=[fl(o[3]) if o and len(o)>3 else None,None,None,None,None] if o else None
    rec(RID[q['n']],t='v',h=1,n=q['n'],b=q['b'],k=b0['k'] if b0 else '',s=q['s'],v=own,r=[fl(o[1]),fl(o[2])] if o else None,m=[fl(pr[1]),fl(pr[2])] if pr else None,lk=pr[3] if pr else '',d=VID[b0['n']] if b0 else '',q='w' if o else '')
for q in WB: rec(WID[q['n']],t='w',n=q['n'],k=q['k'],v=q['v'],g=q['g'],m=[q['m']],x=q['x'],q='w')
for q in WV: rec(UID[q['n']],t='w',h=1,n=q['n'],k=q['k'],v=q['v'],g=q['g'],m=[q['m']],d=WID.get(q['b'],''),l=q['l'],q='w' if q['v'][0] is not None else '')
open(app+'stats.json','w').write('[\n'+',\n'.join(json.dumps(j,ensure_ascii=False,separators=(',',':')) for j in J)+'\n]')
has=lambda j:any(q is not None for q in j.get('v',[])+j.get('r',[]))
print('그림 없음 모델',[j['n'] for j in J if not j.get('g0')])
GR=dict(tier={f'{a}_{t}':n for (a,t),n in TIER.items()})
for t in 'vw':
    A=[j for j in J if j['t']==t];R=[j for j in A if j.get('h')]
    GR[t]=dict(models=len(A)-len(R),modelStat=sum(has(j) for j in A if not j.get('h')),rare=len(R),rarePin=sum(j['p']>0 for j in R),rareStat=sum(has(j) for j in R),rareBase=sum((not has(j)) and bool(j.get('d')) for j in R),missing=[j['n'] for j in R if not j['p']],noStat=[j['n'] for j in R if not has(j) and not j.get('d')])
c0=[r for r in out if r['c'] in('vehicle','weapon')];SJ={j['id']:j for j in J}
for c in('vehicle','weapon'): GR[c+'PinStat']=sum(1 for r in c0 if r['c']==c and r.get('k') and (has(SJ[r['k']]) or SJ[r['k']].get('d')))
print('그림 없는 핀',NOP);GR['pic']=dict(vm=sum(1 for j in J if j['t']=='v' and j.get('g0')),wm=sum(1 for j in J if j['t']=='w' and j.get('g0')),vp=PCN['vehicle'],wp=PCN['weapon'],vk=len({j.get('g0') for j in J if j['t']=='v'}),wk=len({j.get('g0') for j in J if j['t']=='w'}));GR['pn']=dict(PN,**WN)
GR['missable']=sum(1 for j in J if j.get('l'))
print(json.dumps(GR,ensure_ascii=False))
print('base fallback',[(j['n'],SJ[j['d']]['n']) for j in J if j['t']=='v' and j.get('h') and not has(j) and j.get('d')])
print('u weapons',[r['t'] for r in out if r['c']=='weapon' and r['h']=='u']);print('u veh',[r['t'] for r in out if r['c']=='vehicle' and r['h']=='u'])
print('methods',collections.Counter((r['c'],r.get('w','')) for r in out if r.get('h')=='r'))
# ---------- 바탕 지도
def rdp(p,e):
    if len(p)<3: return p
    ax,ay=p[0];bx,by=p[-1];L=math.hypot(bx-ax,by-ay);best=0;bi=0
    for i in range(1,len(p)-1):
        q=p[i];d=abs((bx-ax)*(ay-q[1])-(ax-q[0])*(by-ay))/L if L else math.hypot(q[0]-ax,q[1]-ay)
        if d>best: best,bi=d,i
    return rdp(p[:bi+1],e)[:-1]+rdp(p[bi:],e) if best>e else [p[0],p[-1]]
sys.setrecursionlimit(20000)
f=lambda p:[round(v*10) for q in p for v in q]
def ring(r,e):
    if len(r)>3:
        h=len(r)//2;s=rdp(r[:h+1],e)[:-1]+rdp(r[h:],e)
        return s if len(s)>3 else None
base=[]
for poly in json.load(open(D+'land.json')):
    R=[q for q in (ring(r,.12) for r in poly) if q]
    if R: base.append(['land',[f(q) for q in R]])
def area(r): return abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r))))/2
for ft in json.load(open(D+'surface.json'))['features']:
    l=ft['properties']['layer']
    if l not in('sand','urban','park','shallow'): continue
    G=ft['geometry'];PL=[G['coordinates']] if G['type']=='Polygon' else G['coordinates']
    for poly in PL:
        if area(poly[0])<(1.5 if l!='shallow' else 3): continue
        R=[q for q in (ring(r,.25) for r in poly if area(r)>1) if q]
        if R: base.append([l,[f(q) for q in R]])
for ft in json.load(open(D+'roads.json'))['features']:
    k=ft['properties']['kind'];G=ft['geometry'];LS=[G['coordinates']] if G['type']=='LineString' else G['coordinates']
    for ln in LS:
        q=rdp(ln,.08 if k in('highway','main') else .12)
        if k in('minor',) and sum(math.dist(q[i],q[i-1]) for i in range(1,len(q)))<1.2: continue
        base.append([k,[f(q)]])
for ft in json.load(open(D+'rails.json'))['features']:
    base.append(['rail',[f(rdp(ft['geometry']['coordinates'],.12))]])
open(app+'base.json','w').write('[\n'+',\n'.join(json.dumps(b,separators=(',',':')) for b in base)+'\n]')
# ---------- 이름표와 종류
LB=collections.defaultdict(list)
for x,r in zip(m,out):
    if x['near'] and r['p']!='레오니다 외곽': LB[r['p']].append((x['x'],x['y']))
labels=[]
for n,v in LB.items():
    if len(v)<4 or n in('레오니다','겔혼 국제 경기장','404번 고속도로'): continue
    v.sort();xs=sorted(a for a,_ in v);ys=sorted(b for _,b in v);labels.append([n,xs[len(xs)//2],ys[len(ys)//2],len(v)])
big={'바이스 시티','바이스 비치','포트 겔혼','앰브로시아','햄릿','카프리','키 렌토','왓슨 베이','웨이닝 샌즈'}
labels=[l+[0 if l[0] in big else 1 if l[3]>40 else 2] for l in labels]
cnt=collections.Counter(r['c'] for r in out);st=collections.Counter(r['s'] for r in out)
meta=dict(gear=GR,built='2026-12-29',total=len(out),status={str(k):v for k,v in st.items()},src=dict(collections.Counter(r['q'] for r in out)),nog=sum('g' not in r for r in out),groups=GROUPS,cats=[dict(c,n=cnt[c['id']]) for c in CATS],labels=labels)
open(app+'meta.js','w').write('window.META='+json.dumps(meta,ensure_ascii=False,indent=0).replace('<','\\u003c')+';\n')
print('points',len(out),os.path.getsize(app+'points.json'),'base',len(base),os.path.getsize(app+'base.json'),'meta',os.path.getsize(app+'meta.js'))
print('status',st,'src',meta['src'],'guide missing though desc',miss,'no guide',collections.Counter(r['c'] for r in out if 'g' not in r))
print('english titles',collections.Counter(r['c'] for r in out if not re.search('[가-힣]',r['t'])))
print('labels',len(labels),collections.Counter(r['p'] for r in out).most_common(12))
