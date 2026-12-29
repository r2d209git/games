import os,re
d=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'app','');s=open(d+'app.js').read()
s=re.sub(r"LB=\{.*?\};","LB={"+",".join(f"'{f}':{os.path.getsize(d+f)}" for f in('points.json','base.json','stats.json','areas.json'))+"};",s,count=1);open(d+'app.js','w').write(s)
