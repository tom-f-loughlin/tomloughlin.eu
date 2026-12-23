import re,json
m=open('../public/index.html',encoding='utf8').read()
b={};k=None
for l in open('strings.txt',encoding='utf8').read().split('\n'):
    if l.startswith('@'):k=l[1:];b[k]=[]
    elif l:b[k].append(l)
assert len({len(v) for v in b.values()})==1
L=m[m.index("const L={en:["):];L=L[:L.index("]};")+3]
hi=dict(re.findall(r"(?:\{|\n )(\w\w):\['([^']+)'",L))
assert set(hi)==set(b)|{'cs'},(set(hi)^set(b))
zone=m[m.index("const ZONE={"):];zone=zone[:zone.index("};")+2]
reg=re.search(r"const regionOf=.*",m).group(0)
hello=re.search(r"const HELLO=(\{.*?\});",m).group(1)
t=open('local.tpl.js',encoding='utf8').read()
for a,c in[('__S__',json.dumps(b,ensure_ascii=False,separators=(',',':'))),('__HI__',json.dumps(hi,ensure_ascii=False)),('__HELLO__',hello),('__ZONE__',zone),('__REGION__',reg)]:t=t.replace(a,c,1)
open('../public/local.js','w',encoding='utf8').write(t)
print(len(t.encode()),list(hi))
