#!/usr/bin/env python3
"""Drivedar: crea le tre versioni (ufficiale, prova, management) e le pagine online.
Uso:  python3 build/build.py [cartella_sito]        (dalla cartella dei sorgenti)
      SB_URL=... SB_KEY=... per un server diverso (i test usano un server finto)."""
import re, base64, io, json, os, sys
from PIL import Image
SB_URL = os.environ.get("SB_URL", "https://zukyunsdujbohfitiocg.supabase.co")
SB_KEY = os.environ.get("SB_KEY", "sb_publishable_kwRar7n6xyJJ3LGWL6Wz9A_VL39Tttr")
SITE = sys.argv[1] if len(sys.argv) > 1 else None
EDITION = os.environ.get("EDITION", "")   # "valenti" = versione solo Autoscuola Valenti
SINGLE = {"name": "Autoscuola Valenti", "city": "Marsala", "phone": "3276943462", "lic": ["AM", "A", "B", "C", "D", "CQC"]}
s0 = open('index.html').read()
css = "".join(open('v3/s%s.css' % x).read() for x in ['', '2', '3', '4', '5', '6'])
RECOLOR = [("#FFD60A","#4DB2E6"),("#FFE04A","#7CC8F0"),("#2E94D6","#2E94D6"),("#FFC300","#2A8FD0"),("#FFE14D","#7CC8F0"),("#FFB800","#1F7FC2"),("#FFD10A","#4DB2E6"),("#FFF0A8","#CDEBFA"),("#FFF3B0","#D6EEFB"),("#FFE9A0","#CDEBFA"),("#FFF8D6","#E8F5FD"),("#FFF4C2","#DDF1FC"),("#FFE36B","#9AD6F3"),("#FFE766","#8FD3F4"),("#FFF6C7","#DDF1FC"),("#7A5B00","#0F3F7A"),("#B98A00","#1B6AAE"),("#B07D00","#1B6AAE"),("#FF9F0A","#1B4F9C"),
 ("rgba(255,214,10","rgba(77,178,230"),("rgba(255,200,0","rgba(46,148,214"),("rgba(200,150,0","rgba(20,80,150"),("rgba(255,190,0","rgba(46,148,214"),("rgba(255,170,60","rgba(27,79,156"),
 ("#2E333B","#12294F"),("#3A3F47","#1B3A6B"),("#22262C","#0F2347"),("#262A31","#132B52"),("#16191E","#0C1B38"),("#0F1114","#0A1730"),("#14171B","#0E1F40"),("#F3F1EA","#EEF3F9"),("#EFEBE1","#E4ECF5")]
def recolor(t):
    out = []
    for line in t.split("\n"):
        if not any(k in line for k in ("lights", "ldot", ".pay ")):
            for a, b in RECOLOR: line = line.replace(a, b)
        out.append(line)
    return "\n".join(out)
EDITION = os.environ.get("EDITION", "")
js_local = "\n".join(open('v3/j%d.js' % i).read() for i in range(1, 11))
js_cloud = js_local + "\n" + open('v3/j11.js').read()
if EDITION == "valenti":
    j12 = "const DD_SINGLE=" + json.dumps(SINGLE) + ";\n" + open('v3/j12.js').read()
    js_local += "\n" + j12; js_cloud += "\n" + j12

qr = open('v3/qr.js').read()
sbjs = open('vendor/supabase.js').read()
assert '</script' not in sbjs.lower()
def ic(p):
    im = Image.open(p).resize((180, 180), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'PNG'); return base64.b64encode(b.getvalue()).decode()
def head(icon, title):
    return f'<link rel="apple-touch-icon" href="data:image/png;base64,{icon}"><link rel="icon" href="data:image/png;base64,{icon}"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{title}"><meta name="apple-mobile-web-app-status-bar-style" content="default">'
iy = ic('assets/logo-valenti.png' if EDITION == 'valenti' else 'assets/logo.png'); ig = ic('assets/logo-valenti-gest.png') if EDITION == 'valenti' else None; ib = ic('assets/drivedar-management-logo.png')
SBCONF = 'const DD_SB=' + json.dumps({"url": SB_URL, "key": SB_KEY}) + ';'
def build(mode):
    s = s0.replace('</style>', css + '</style>', 1)
    if EDITION == "valenti":
        a = s.index('<style>'); b = s.index('</style>', a)
        s = s[:a] + recolor(s[a:b]) + s[b:]
        s = s.replace('<meta name="theme-color" content="#FFD60A">', '<meta name="theme-color" content="#4DB2E6">')
    s = s.replace('</head>', (head(ib, "Management") if mode == "mgmt" else head(ig, "Gestione") if mode in ("gest", "gprova") else head(iy, "Drivedar")) + '</head>', 1)
    cloud = mode in ("ufficiale", "mgmt", "gest")
    if mode == "ufficiale":
        s = s.replace('const KEY="drivedar_v3";', 'const KEY="drivedar_cloud";const DD_OFFICIAL=1;' + SBCONF, 1)
    if mode == "prova":
        seed = open('build/seed.json').read()
        s = s.replace('const KEY="drivedar_v3";', 'const KEY="drivedar_prova";const DD_PROVA=1;try{if(!localStorage.getItem(KEY))localStorage.setItem(KEY,' + json.dumps(seed) + ')}catch(e){}', 1)
        s = s.replace('<title>Drivedar</title>', '<title>Drivedar · Prova</title>')
    if mode == "gest":
        s = s.replace('const KEY="drivedar_v3";', 'const KEY="drivedar_gest";const DD_OFFICIAL=1;const DD_GEST=1;' + SBCONF, 1)
        s = s.replace('<title>Drivedar</title>', '<title>Gestione Autoscuola Valenti</title>')
    if mode == "gprova":
        seed = open('build/seed.json').read()
        s = s.replace('const KEY="drivedar_v3";', 'const KEY="drivedar_gprova";const DD_PROVA=1;const DD_GEST=1;try{if(!localStorage.getItem(KEY))localStorage.setItem(KEY,' + json.dumps(seed) + ')}catch(e){}', 1)
        s = s.replace('<title>Drivedar</title>', '<title>Gestione · Prova</title>')
    if mode == "mgmt":
        s = s.replace('const KEY="drivedar_v3";', 'const KEY="drivedar_management";const DD_MGMT=1;' + SBCONF, 1)
        s = s.replace('<title>Drivedar</title>', '<title>Drivedar Management</title>')
    if cloud:
        s = s.replace('</head>', '<script>\n' + sbjs + '\n</script></head>', 1)
    body = (qr + "\n" if mode == "mgmt" else "") + (js_cloud if cloud else js_local)
    body = body.replace('storageKey:MGMT?"dd_sb_mgmt":"dd_sb"', 'storageKey:(typeof DD_GEST!=="undefined")?"dd_sb_gest":MGMT?"dd_sb_mgmt":"dd_sb"')
    s = s.replace('<!--V3-->', '<script type="application/json" id="claude-artifacts-manifest">{"permissions":["notifications"]}</script>\n<script>\n' + body + '\n</script>')
    return s
SUF = "-valenti" if EDITION == "valenti" else ""
if EDITION == "valenti":
    OUT = {"ufficiale": "drivedar-valenti-app.html", "prova": "drivedar-valenti-prova.html", "gest": "drivedar-valenti-gestione.html", "gprova": "drivedar-valenti-gestione-prova.html"}
else:
    OUT = {"ufficiale": "drivedar-ufficiale.html", "prova": "drivedar-prova.html", "mgmt": "drivedar-management.html"}
MG = "gest" if EDITION == "valenti" else "mgmt"
pages = {m: build(m) for m in OUT}
for m, f in OUT.items():
    open(f, 'w').write(pages[m])
    open('/tmp/all_%s.js' % m, 'w').write("\n".join(re.findall(r'<script>([\s\S]*?)</script>', pages[m])))

# ---- pagine online (GitHub Pages): stessi link e stesse icone di prima
def online(s, mgmt):
    sb = SB_URL.rstrip('/'); wss = re.sub(r'^http', 'ws', sb)
    csp = ("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
           f"img-src 'self' data: blob: {sb}; font-src 'self' data:; connect-src 'self' {sb} {wss}; "
           "worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'")
    extra = '<meta name="robots" content="noindex,nofollow">\n<meta name="referrer" content="no-referrer">\n<script>if(top!==self)top.location=self.location</script>\n' if mgmt else ''
    s = s.replace('<meta charset="utf-8">', f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n{extra}<meta charset="utf-8">', 1)
    s = s.replace('</head>', '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="%s">\n%s</head>' % ("#060607" if mgmt else "#2E94D6", '<meta name="robots" content="noindex,nofollow">\n' if mgmt else ''), 1)
    s = s.replace('<script type="application/json" id="claude-artifacts-manifest">{"permissions":["notifications"]}</script>', '', 1)
    s = s.replace('</body>', '<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{})</script>\n</body>', 1) if '</body>' in s else s + '\n<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{})</script>\n'
    return s
if SITE:
    open(os.path.join(SITE, 'drivedar/index.html'), 'w').write(online(pages["ufficiale"], False))
    open(os.path.join(SITE, 'm-69136f9e/index.html'), 'w').write(online(pages[MG], True).replace("#060607", "#12294F"))
    print("pagine online aggiornate in", SITE)
