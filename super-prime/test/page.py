# 정적 화면 배치 미리보기: weasyprint로 HTML/CSS를 그림으로
import sys,re,weasyprint,pypdfium2
from weasyprint.text.fonts import FontConfiguration
html,out,w,h=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
F='/root/tools/node_modules/@expo-google-fonts/'
css=open('/root/game/style.css').read()
css=re.sub(r'clamp\(214px,31%,250px\)',f'{max(214,min(250,h*.31))}px',css);css=re.sub(r'env\([^)]*\)','0px',css).replace('position:fixed','position:absolute').replace('text-wrap:balance','')
css=re.sub(r'min\(400px,72%\)',f'{min(400,h*.72)}px',css);css=re.sub(r'calc\((\d+)px \+ 0px\)',r'\1px',css)
css=re.sub(r'#([0-9a-fA-F]{8})\b',lambda m:'rgba(%d,%d,%d,%.2f)'%(int(m[1][:2],16),int(m[1][2:4],16),int(m[1][4:6],16),int(m[1][6:],16)/255),css)
ff=''.join("@font-face{font-family:'%s';font-weight:%s;src:url(file://%s)}"%(n,wt,F+p) for n,wt,p in[('Black Han Sans','400','black-han-sans/400Regular/BlackHanSans_400Regular.ttf')]+[('IBM Plex Sans KR',str(x),f'ibm-plex-sans-kr/{x}{y}/IBMPlexSansKR_{x}{y}.ttf') for x,y in[(400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold')]])
s=open(html).read().replace('</head>',f'<style>{ff}{css}@page{{size:{w}px {h}px;margin:0}}html,body{{height:{h}px;width:{w}px}}button{{display:inline-block;text-align:center}}</style></head>')
weasyprint.HTML(string=s,base_url='file:///root/game/').write_pdf('/tmp/%s.pdf'%out.replace('/','_'),font_config=FontConfiguration())
pypdfium2.PdfDocument('/tmp/%s.pdf'%out.replace('/','_'))[0].render(scale=2).to_pil().save(out)
