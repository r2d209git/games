import json,re
F=json.load(open('/root/vx/final4.json'));p='/root/tac/story.js';s=open(p).read()
fix=lambda t:t.replace('피 제로가','P0이').replace('잡았다길래, 와','잡았다길래 와').replace('등급이, 올','등급이 올').replace('물 아래를, 봐라','물 아래를 봐라')
said={k:fix(v['t']) for k,v in F.items()}
# 이야기 자막을 실제로 읽는 말과 맞춰요
def rep(m):
    w,mood,t,v=m.groups();
    if v not in said:return m.group(0)
    pre='크윽... ' if v=='va_low1' else ''
    return f"[{w}, '{mood}', '{pre}{said[v]}', '{v}']"
s=re.sub(r"\[([a-z']+), '([^']*)', '([^']*)', '(va?_[a-z0-9_]+)'\]",rep,s)
s=re.sub(r"\n  /\* 목소리 자막 \*/.*?;\n","\n",s,flags=re.S)
s=s.replace("\n  const X = {","\n  /* 목소리 자막 */ const SAID = "+json.dumps(said,ensure_ascii=False)+";\n  const X = {",1)
s=re.sub(r"const X = \{[^}]*\}","const X = { S, WHO, CHAT, SAID }",s)
open(p,'w').write(s);print(re.findall(r"\[[^\[\]]*'va?_[a-z0-9_]+'\]",s))
