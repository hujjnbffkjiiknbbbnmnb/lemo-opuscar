import re,json,sys
txt=open('/tmp/am.txt',encoding='utf-8').read()
pages=txt.split('\f')
out=[]
for pi,pg in enumerate(pages,1):
    lines=[l.rstrip() for l in pg.split('\n')]
    hdr=[l.strip() for l in lines if l.strip() and not re.search(r'Blocco:|^Figura \d+|^\s*\d+\s*$',l.strip()) ]
    blocks=[]
    cur=None
    for l in lines:
        m=re.search(r'^(.*?)\s{2,}Blocco:\s*(\d+)\s*$',l) or re.search(r'^(.*?)\s+Blocco:\s*(\d+)\s*$',l)
        if m:
            cur={'t':m.group(1).strip(),'id':m.group(2),'fig':None};blocks.append(cur);continue
        f=re.match(r'^\s*Figura\s+(\d+)\s*$',l)
        if f and cur is not None: cur['fig']=int(f.group(1))
    out.append({'p':pi,'hdr':hdr[:3],'blocks':blocks})
json.dump(out,open('/home/claude/am/pages.json','w'),ensure_ascii=False,indent=0)
n=sum(len(p['blocks']) for p in out);print('pagine',len(out),'blocchi',n)
for p in out[:6]+out[60:64]: print(p['p'],p['hdr'],[(b['id'],b['fig'],b['t'][:30]) for b in p['blocks']])
