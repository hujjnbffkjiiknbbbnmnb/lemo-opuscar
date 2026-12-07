import json,re,collections,unicodedata
ocr=json.load(open('ocrB.json'));pg=json.load(open('pages.json'));o2={}
HEAD=re.compile(r'DOMAN|OMAND|VERI?\b|FALS[EI]?\b')
blocks=[]
for p in pg:
    for b in p['blocks']: blocks.append({**b,'page':p['p'],'hdr':p['hdr']})
raw=[];log=[]
for i,(b,o) in enumerate(zip(blocks,ocr)):
    lines=o2.get(str(i),o['lines'])
    cur=None
    for l in sorted(lines,key=lambda l:l['y']):
        t=l['t'].strip()
        if not t: continue
        if HEAD.search(t) and len(t)<34: continue
        if l['x']<80:
            m=re.match(r'^(.{0,8}?)[\*»▪•·]+\s*(.*)$',t)
            txt=m.group(2) if m else re.sub(r'^\d{1,2}\s*','',t)
            r,g,_=l['rgb']
            cur={'bid':b['id'],'ch':b['hdr'][1],'mac':b['hdr'][0],'fig':b['fig'],'t':txt.strip(),'a':1 if g>r else 0};raw.append(cur)
        else:
            if cur is None: log.append(('fuori',b['id'],t));continue
            cur['t']+=' '+t
for q in raw: q['t']=re.sub(r'\s+',' ',q['t']).strip()
print(len(raw),'domande',sum(q['a'] for q in raw),'vere',log[:5])
json.dump(raw,open('raw2.json','w'),ensure_ascii=False)
