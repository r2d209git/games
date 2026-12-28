#!/bin/bash
# sheet.sh W H 결과 이름... : 미리보기 여러 장을 한 장으로
W=$1;H=$2;O=$3;shift 3;cd ~/tools;python3 pg.py $W $H "$@" 2>/dev/null
python3 - "$O" "$@" <<'P'
import sys
from PIL import Image
L=[Image.open(f'/root/g/{n}.png') for n in sys.argv[2:]];w=1000;L=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in L];h=max(i.height for i in L);S=Image.new('RGB',(w*2,h*-(-len(L)//2)))
for k,i in enumerate(L):S.paste(i,(k%2*w,k//2*h))
S.save('/root/g/'+sys.argv[1]+'.png')
P
