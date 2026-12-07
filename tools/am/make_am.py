import json,re,collections
raw=json.load(open('/home/claude/am/raw2.json'))
FIX=[(r'\bUnazonaa\b','Una zona a'),(r'\bConla\b','Con la'),(r'\bConil\b','Con il'),(r'\bSiéè\b','Si è'),(r'\bSiè\b','Si è'),(r'\bSesiè\b','Se si è'),
(r'\bSesi\b','Se si'),(r'\bSessi\b','Se si'),(r'\bSevi\b','Se vi'),(r'\bNonsi\b','Non si'),(r'\bPerla\b','Per la'),(r'\bIncaso\b','In caso'),(r'\bincasodi\b','in caso di'),
(r'\bSustrade\b','Su strade'),(r'\bciclistihanno\b','ciclisti hanno'),(r'\bFermarsia\b','Fermarsi a'),(r'\bLadisattenzione\b','La disattenzione'),(r'\bperlimitare\b','per limitare'),
(r'\bperridurre\b','per ridurre'),(r'\bpuressendo\b','pur essendo'),(r'\bpuòcreare\b','può creare'),(r'\bPuòcreare\b','Può creare'),(r'\bEcomunque\b','E comunque'),(r'\bpheumatici\b','pneumatici'),
(r'\bppeumatico\b','pneumatico'),(r'\bsoccomso\b','soccorso'),(r'\bttam\b','tram'),(r'\bspandament','sbandament'),(r'\b50m\b','50 m'),(r'cmî','cm3'),(r'cm³','cm3'),(r'\b113 0il\b','113 o il'),
(r'\btrascinatrli\b','trascinarli'),(r'^\| ','I '),(r'^[=|]+\s*',''),(r'’',"'")]
out=[];dropped=[]
for q in raw:
    t=q['t']
    if len(re.findall(r"[A-Za-zÀ-ÿ]{3,}",t))<4 and not t.startswith('La fatica'): dropped.append(t);continue
    for a,b in FIX: t=re.sub(a,b,t)
    t=re.sub(r'\s+',' ',t).strip()
    t=t[0].upper()+t[1:]
    q['t']=t;out.append(q)
print(len(out),'domande;',len(dropped),'scartati (residui di intestazione)')
def nice(s):
    s=s.lower().capitalize()
    return s
chs=[];idx={}
for q in out:
    c=nice(q['ch'])
    if c not in idx: idx[c]=len(chs);chs.append(c)
    q['c']=idx[c]
d=[[q['c'],q['t'],q['a'],str(q['fig']) if q['fig'] else ''] for q in out]
data={'v':2014,'c':chs,'d':d}
json.dump(data,open('/home/claude/am/q-am.json','w'),ensure_ascii=False,separators=(',',':'))
# controllo contro la banca B
B=json.load(open('/home/claude/drv/site/q/q.json'))['d']
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
bm=collections.defaultdict(set)
for r in B: bm[n(r[1])].add(r[2])
hit=dis=0;bad=[]
for r in d:
    k=n(r[1])
    if k in bm:
        hit+=1
        if r[2] not in bm[k] or len(bm[k])>1: dis+=1;bad.append(r)
print('uguali a domande della banca B:',hit,'| risposta diversa:',dis);print(bad[:10])
print(chs,collections.Counter(r[0] for r in d).most_common(3),'con figura:',sum(1 for r in d if r[3]))
