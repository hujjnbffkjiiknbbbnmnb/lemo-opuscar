import json,re
HEAD=re.compile(r'DOMAN|OMAND|VERI?\b|FALS[EI]?\b')
def qlines(o):
    out=[]
    for l in o['lines']:
        t=l['t'].strip()
        if HEAD.search(t) and len(t)<34: continue
        out.append(l)
    return out
def analyse(o):
    nums=[]
    for l in qlines(o):
        m=re.match(r'^(\d{1,2})\b',l['t'].strip())
        if l['x']<80 and m: nums.append(int(m.group(1)))
    seqs=[];cur=[]
    for n in nums:
        if n==1 and cur: seqs.append(cur);cur=[]
        cur.append(n)
    if cur: seqs.append(cur)
    ok=len(seqs)==2 and all(s==list(range(1,len(s)+1)) for s in seqs)
    return ok,seqs
if __name__=='__main__':
    ocr=json.load(open('ocrB.json'));bad=[]
    for o in ocr:
        ok,s=analyse(o)
        if not ok: bad.append((o['n'],o['page'],s))
    print(len(bad),bad)
    json.dump([b[0] for b in bad],open('bad_idx.json','w'))
