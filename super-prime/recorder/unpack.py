# 사용: python3 unpack.py <parts 목록 파일> <내보낼 폴더>  (db_list parts, as_file)
import sys,json,re,base64,os,collections
d=collections.defaultdict(dict)
for l in open(sys.argv[1]):
    i=l.find('{')
    if i<0: continue
    try:o=json.loads(l[i:])
    except Exception:continue
    m=re.fullmatch(r'(\w+?)__(\w+?)_(\d{13})_([sr])_(\d+)',o.get('id',''))
    if m:d[m[1],m[2],m[4],int(m[3])][int(m[5])]=o['data']['b']
last={}
for (s,k,t,at),p in sorted(d.items(),key=lambda x:x[0][3]): last[s,k,t]=p
for (s,k,t),p in last.items():
    b=b''.join(base64.b64decode(p[i]) for i in range(len(p)))
    ext='wav' if t=='s' else ('m4a' if b[4:8]==b'ftyp' else 'webm')
    f=os.path.join(sys.argv[2],k+('' if t=='s' else '_raw')+'.'+ext); open(f,'wb').write(b); print(f,len(b))
