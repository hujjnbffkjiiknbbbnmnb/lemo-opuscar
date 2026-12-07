import re, json, sys
txt=open('/tmp/cqc.txt',encoding='utf-8').read()
pages=txt.split('\f')
Q=[]  # (section, macro, text, ans)
sec=None
for pg in pages:
    if 'Blocco:' not in pg: continue
    lines=pg.split('\n')
    m=re.search(r'\b(COMUNE|MERCI|PERSONE)\s+-\s+\d+',pg)
    if m: sec=m.group(1)
    macro=None
    for l in lines:
        s=l.strip()
        if s:
            macro=s;break
    cur=None;mode=None
    def flush():
        global cur
        if cur: Q.append((sec,macro,cur[0],cur[1])); cur=None
    for l in lines:
        s=l.strip()
        if not s: continue
        if re.match(r'^DOMANDE VERE',s): flush();mode=1;continue
        if re.match(r'^DOMANDE FALSE',s): flush();mode=0;continue
        if 'Blocco:' in s: flush();mode=None;continue
        mm=re.match(r'^(\d+)\s•\s(.*)$',s)
        if mm and mode is not None:
            flush();cur=[mm.group(2).strip(),mode];continue
        if re.match(r'^(COMUNE|MERCI|PERSONE)\s+-\s+\d+',s): flush();continue
        if cur and not re.match(r"^[A-ZÀÈÉÌÒÙ0-9 ,.'’\-–/()&]+$",s):
            t=cur[0]
            if t.endswith('-') and s[:1].islower(): cur[0]=t[:-1]+s
            else: cur[0]=t+' '+s
        elif cur and re.match(r"^[A-ZÀÈÉÌÒÙ0-9 ,.'’\-–/()&]+$",s): flush()
    flush()
print(len(Q), file=sys.stderr)
json.dump(Q,open('/home/claude/cqc/raw.json','w'),ensure_ascii=False)
