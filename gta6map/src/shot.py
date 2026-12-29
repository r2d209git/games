"""test.mjs가 남긴 화면을 그림으로. python3 shot.py <폴더> <모은 그림.png> <이름...>  (weasyprint, pymupdf)"""
import sys,json,re,base64
from weasyprint import HTML
import fitz
d,out,names=sys.argv[1],sys.argv[2],sys.argv[3:]
pages=[]
for n in names:
    J=json.load(open(f'{d}/{n}.json'));h=J['html'];dk=J['dark']
    h=re.sub(r'<link[^>]*>','',h);css=re.search(r'<style>(.*?)</style>',h,re.S)[1]
    c=re.sub(r'light-dark\(([^,()]+),([^()]+)\)',lambda m:m[2] if dk else m[1],css)
    v=dict((a,b) for a,b in re.findall(r'--([a-z]+):(#\w+)',c)[::-1])
    rv=dict(v,paint='#ff6f83' if dk else '#c4203f',shade='#c23c52' if dk else '#8a0f2a')
    def svg(m):
        i,r=m[1],m[2];vb,body=J['S'][i];q=rv if r else v
        st=re.sub(r'var\(--(\w+)\)',lambda k:q[k[1]],''.join(re.findall(r'\.(?:p\d|s\d|hole)\{[^}]*\}',c)))
        col='currentColor'
        s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><style>{st}</style>{body}</svg>'
        return s
    # 아이콘 색은 글자색을 따라야 해서 자리마다 계산하지 못한다: 칸 안이면 흰색, 아니면 잉크색
    def rep(m):
        pre=h[max(0,m.start()-160):m.start()];i=m[3]
        s=svg(re.match(r'(.*?)\|(.*)',i+'|'+m[4]))
        color='#fff' if 'class="g"' in pre[-90:] or 'btn p' in pre[-120:] and not dk else v['ink']
        s=s.replace('<svg ',f'<svg fill="{color}" ',1) if i.startswith('i-') else s
        return f'<div class="{m[1]}" style="{m[2]}"><img style="display:block;width:100%;height:100%" src="data:image/svg+xml;base64,{base64.b64encode(s.encode()).decode()}"></div>'
    h=re.sub(r'<span class="\w+X (\w+)" style="([^"]*)" data-svg="([\w-]+)" data-rare="(1?)"></span>',rep,h)
    c=re.sub(r'@media\(max-width:(\d+)px\)\{((?:[^{}]*\{[^{}]*\})*)\}',lambda m:m[2] if J['w']<=int(m[1]) else '',c)
    c=re.sub(r'@media\(min-width:(\d+)px\)\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}',lambda m:m[2] if J['w']>=int(m[1]) else '',c)
    c=re.sub(r"'IBM Plex Sans KR'|'Noto Sans KR'|'Do Hyeon'","'Pretendard'",c).replace('claude-header{','claude-header{height:60px;')
    H=J['h'];c+=f'@page{{size:{J["w"]}px {H}px;margin:0}}html,body{{height:{H}px;width:{J["w"]}px}}#find{{position:absolute}}.ctl,.pb,.view,#fr{{overflow:hidden}}select{{appearance:none;line-height:40px}}.f{{line-height:40px}}input{{appearance:none}}'
    h=h.replace(css,c)
    h=re.sub(r'<select[^>]*?(class="[^"]*")?>(.*?)</select>',lambda m:f'<button class="{(m[1] or "").replace("class=","").strip(chr(34))}">'+re.sub('<[^>]+>','',m[2].split('</option>')[0])+' ▾</button>',h,flags=re.S)
    h=re.sub(r'<button','<div',h).replace('</button>','</div>')
    if 'id="find" role="dialog" aria-label="찾기" class="on"' in h or re.search(r'id="find"[^>]*class="on"',h) or re.search(r'class="on"[^>]*id="find"',h): h=re.sub(r'<claude-header>.*?</claude-header>|<main>.*?</main>|<nav .*?</nav>','',h,flags=re.S).replace('</style>','#find{position:static!important;height:100%;display:block!important}body{display:block!important}</style>',1)
    h=h.replace('</style>','.g,.rb,.tile .b,.zoom div{display:block!important;text-align:center}.g>.ic{margin:9px auto}.rb>.ic,.zoom .ic{margin:10px auto!important}.zoom div{height:48px}.tile{display:block!important}.tile .b>*{margin:0 auto}.tile .pic{margin-top:4px!important}.k .g,.row .g{margin:0}.f,.ctl>div{line-height:42px}.btn{line-height:1.25}.grip{display:block!important}.grip::before{display:block!important;margin:10px auto}</style>',1)
    h=h.replace('font-variant-numeric:tabular-nums','')
    p=HTML(string=h).render();doc=fitz.open(stream=p.copy(p.pages[:1]).write_pdf(),filetype='pdf');pages.append(doc[0].get_pixmap(dpi=96))
W=sum(p.width+16 for p in pages);H=max(p.height for p in pages)
from PIL import Image
im=Image.new('RGB',(W,H),'#888');x=0
for p in pages: im.paste(Image.frombytes('RGB',(p.width,p.height),p.samples),(x,0));x+=p.width+16
im.save(out)
