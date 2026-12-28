# 가로 화면 배치 미리보기 (브라우저 아님): python pg.py w h 이름...
import sys,re,weasyprint,pypdfium2
from weasyprint.text.fonts import FontConfiguration
w,h=int(sys.argv[1]),int(sys.argv[2]);F='/root/tools/node_modules/@expo-google-fonts/'
def ev(s):
    s=re.sub(r'env\([^)]*\)','0px',s)
    for _ in range(4):
        def f(m):
            v=[]
            for a in m[2].split(','):
                a=a.strip();q=re.match(r'^(-?[\d.]+)(px|%|cqh)?$',a)
                if not q:return m[0]
                x=float(q[1]);v.append(x if q[2]!='%' and q[2]!='cqh' else x*(w if q[2]=='%' else h)/100)
            return f"{(min if m[1]=='min' else max)(v):.1f}px"
        s=re.sub(r'\b(min|max)\(([^()]*)\)',f,s)
        s=re.sub(r'calc\(([\d.]+)px \+ ([\d.]+)px\)',lambda m:f'{float(m[1])+float(m[2])}px',s)
    s=re.sub(r'#([0-9a-fA-F]{8})\b',lambda m:'rgba(%d,%d,%d,%.2f)'%(int(m[1][:2],16),int(m[1][2:4],16),int(m[1][4:6],16),int(m[1][6:],16)/255),s)
    return s.replace('position:fixed','position:absolute').replace('inset:0','left:0;top:0;right:0;bottom:0')
ff=''.join("@font-face{font-family:'%s';font-weight:%s;src:url(file://%s)}"%(n,wt,F+p) for n,wt,p in[('Black Han Sans','400','black-han-sans/400Regular/BlackHanSans_400Regular.ttf')]+[('IBM Plex Sans KR',str(x),f'ibm-plex-sans-kr/{x}{y}/IBMPlexSansKR_{x}{y}.ttf') for x,y in[(400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold')]])
for n in sys.argv[3:]:
    s=open(f'/root/g/{n}.html').read();s=re.sub(r'<(/?)button',r'<\1div',s).replace('currentColor','#e8d9b0');s=ev(s).replace('</head>',f'<style>{ff}@page{{size:{w}px {h}px;margin:0}}html,body{{height:{h}px;width:{w}px}}button{{display:inline-block;text-align:center}}#sk,#tr,.tabs,.fb,.pur{{display:flex}}.cd,.pin{{display:flex}}.un,.sq{{display:grid}}.sb{{display:flex}}.sb .ic{{height:26px}}[hidden]{{display:none!important}}#tr{{width:190px;justify-content:flex-end}}#story .sk{{width:86px;line-height:42px;text-align:center}}.pin{{width:104px}}#end{{line-height:44px}}#act{{padding-top:22px;text-align:center}}.bt{{line-height:42px;text-align:center}}#sk{{width:420px}}.ic{{fill:none;stroke-width:2}}#info{{width:300px}}#undo{{width:90px;line-height:42px}}</style></head>')
    weasyprint.HTML(string=s,base_url='file:///root/tac/').write_pdf(f'/tmp/{n}.pdf',font_config=FontConfiguration());pypdfium2.PdfDocument(f'/tmp/{n}.pdf')[0].render(scale=2).to_pil().convert('RGB').save(f'/root/g/{n}.png')
