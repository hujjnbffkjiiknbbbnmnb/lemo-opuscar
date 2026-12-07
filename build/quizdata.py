#!/usr/bin/env python3
"""Prepara i dati del quiz per il sito: python3 build/quizdata.py <repo dataset> <cartella sito>
Dataset: Ed0ardo/QuizPatenteB (licenza MIT), edizione 2023."""
import json, os, sys, shutil
src, site = sys.argv[1], sys.argv[2]
d = json.load(open(os.path.join(src, 'quizPatenteB2023.json')))
chs, rows, seen = [], [], set()
for c, subs in d.items():
    chs.append(c.replace('-', ' ').capitalize()); ci = len(chs) - 1
    for s, qs in subs.items():
        for q in qs:
            k = (q['q'].strip(), bool(q['a']))
            if k in seen: continue
            seen.add(k)
            img = os.path.splitext(os.path.basename(q['img']))[0] if q.get('img') else ''
            rows.append([ci, k[0], 1 if q['a'] else 0, img])
out = os.path.join(site, 'q'); os.makedirs(os.path.join(out, 'i'), exist_ok=True)
used = {r[3] for r in rows if r[3]}
for i in used:
    f = os.path.join(src, 'img_sign', i + '.png')
    if os.path.exists(f): shutil.copy(f, os.path.join(out, 'i', i + '.png'))
json.dump({"v": "2023", "c": chs, "d": rows}, open(os.path.join(out, 'q.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
shutil.copy(os.path.join(src, 'LICENSE'), os.path.join(out, 'LICENSE-QuizPatenteB.txt'))
print(len(rows), 'domande,', len(chs), 'argomenti,', len(used), 'immagini')
