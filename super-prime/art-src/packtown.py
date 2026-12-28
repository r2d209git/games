import json
from PIL import Image
C='/mnt/project-files/characters/town/';O='/root/tac/img/';J=json.load(open(C+'town_npcs.json'));p='/root/tac/meta.js';s=open(p).read();a=s.index('{');b=s.index(';\nif');M=json.loads(s[a:b])
N={'kwak_halmae':'kwak','sol':'sol','kwak_doyun':'dad','docheol':'do','han_jooim':'han'};PPM=405.1569
for f,n in N.items():
    g=J[f]['game'];im=Image.open(C+g['file']).convert('RGBA');k=.42;w,h=round(im.width*k),round(im.height*k);im.resize((w,h),Image.LANCZOS).save(f'{O}n_{n}.webp',quality=88,method=6)
    M['n_'+n]={'w':w,'h':h,'cols':1,'ax':round(g['anchor'][0]*k,1),'ay':round(g['anchor'][1]*k,1),'ppm':round(PPM*k,1)}
    z=700/735;d=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS);d.save(f'{O}d_{n}_idle.webp',quality=88,method=6);M[f'd_{n}_idle']={'w':d.width,'h':d.height,'px':im.height}
    Image.open(f'{C}portraits/{f}_portrait_256.png').convert('RGBA').resize((128,128),Image.LANCZOS).save(f'{O}f_{n}.webp',quality=88)
for n,o in(('hajin',735),('maru',710),('idam',760)):
    for k in M:
        if k.startswith(f'd_{n}_'):M[k]['px']=round(M[k]['h']*o/700)
open(p,'w').write(s[:a]+json.dumps(M,ensure_ascii=False)+s[b:])
