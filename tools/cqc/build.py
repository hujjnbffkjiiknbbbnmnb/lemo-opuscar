import json,re,collections
Q=json.load(open('raw.json'))
SKIP={'LISTATO CQC'}
def fixmacro(m):
    m=m.replace('ATIVITÀ','ATTIVITÀ')
    if m=='INFORTUNI SUL LAVORO E INCIDENTI': m='INFORTUNI E PREVENZIONE'
    return m
# macro fix: titles pages -> need next line; recompute from raw text pages
txt=open('/tmp/cqc.txt',encoding='utf-8').read()
pages=[p for p in txt.split('\f') if 'Blocco:' in p]
# rebuild macro per page: first uppercase line not a title page marker
TITLES={'LISTATO CQC','PARTE COMUNE','MERCI','PARTE PERSONE'}
def macro_of(pg):
    ls=[l.strip() for l in pg.split('\n') if l.strip()]
    for s in ls:
        if s in TITLES: continue
        return s
# re-run parse with corrected macro by redoing parse quickly
import importlib.util,sys
spec=importlib.util.spec_from_file_location('p','parse.py')
src=open('parse.py').read().replace("macro=s;break","macro=s;break")
# simpler: patch macro in raw by recomputing from pages sequence
seq=[macro_of(p) for p in pages]
out=[];i=0
# counts per page needed: reparse with same logic but using seq
import re as _re
sec=None;res=[]
for pg,mac in zip(pages,seq):
    m=_re.search(r'\b(COMUNE|MERCI|PERSONE)\s+-\s+\d+',pg)
    if m: sec=m.group(1)
    cur=None;mode=None
    def flush():
        global cur
        if cur: res.append((sec,mac,cur[0],cur[1])); cur=None
    UP=r"^[A-ZÀÈÉÌÒÙ0-9 ,.'’\-–/()&]+$"
    for l in pg.split('\n'):
        s=l.strip()
        if not s: continue
        if _re.match(r'^DOMANDE VERE',s): flush();mode=1;continue
        if _re.match(r'^DOMANDE FALSE',s): flush();mode=0;continue
        if 'Blocco:' in s: flush();mode=None;continue
        mm=_re.match(r'^(\d+)\s•\s(.*)$',s)
        if mm and mode is not None: flush();cur=[mm.group(2).strip(),mode];continue
        if _re.match(r'^(COMUNE|MERCI|PERSONE)\s+-\s+\d+',s): flush();continue
        if cur and not _re.match(UP,s):
            t=cur[0]
            cur[0]=(t[:-1]+s) if (t.endswith('-') and s[:1].islower()) else t+' '+s
        elif cur and len(s)<=8: cur[0]=cur[0]+' '+s
        elif cur: flush()
    flush()
res=[(s,fixmacro(m),t,a) for s,m,t,a in res if m not in SKIP and m.upper()!='MODALITÀ DI ESAME']
# the 'Capitolo' sample page: first page contains 'Capitolo' sample -> macro 'LISTATO CQC' skipped already
seen={};clean=[]
for s,m,t,a in res:
    t=re.sub(r'\s+',' ',t).strip()
    k=t.lower()
    if k in seen: continue
    seen[k]=1;clean.append((s,m,t,a))
print('totale',len(clean),collections.Counter(s for s,*_ in clean))
bad=[x for x in clean if len(x[2])<25 or x[2][-1] in ',;:' ]
print('sospette',len(bad));[print(b) for b in bad[:15]]
def pretty(m):
    r=m[0]+m[1:].lower()
    for a,b in (' its',' ITS'),(' rca',' RCA'),(' adas',' ADAS'):
        r=r.replace(a,b)
    return r
def make(sections,name,fn):
    chs=[];d=[]
    for s,m,t,a in clean:
        if s not in sections: continue
        c=pretty(m)
        if c not in chs: chs.append(c)
        d.append([chs.index(c),t,a,''])
    json.dump({'v':2026,'c':chs,'d':d},open(fn,'w'),ensure_ascii=False,separators=(',',':'))
    print(name,len(d),len(chs))
make({'COMUNE','MERCI'},'CQC merci','q-cqm.json')
make({'COMUNE','PERSONE'},'CQC persone','q-cqp.json')
