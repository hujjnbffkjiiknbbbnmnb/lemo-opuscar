#!/usr/bin/env python3
"""Drivedar: crea le tre versioni (ufficiale, prova, management) e le pagine online.
Uso:  python3 build/build.py [cartella_sito]        (dalla cartella dei sorgenti)
      SB_URL=... SB_KEY=... per un server diverso (i test usano un server finto)."""
import re, base64, io, json, os, sys
from PIL import Image
SB_URL = os.environ.get("SB_URL", "https://zukyunsdujbohfitiocg.supabase.co")
SB_KEY = os.environ.get("SB_KEY", "sb_publishable_kwRar7n6xyJJ3LGWL6Wz9A_VL39Tttr")
SITE = sys.argv[1] if len(sys.argv) > 1 else None
s0 = open('index.html').read()
css = "".join(open('v3/s%s.css' % x).read() for x in ['', '2', '3', '4', '5', '6'])
js_local = "\n".join(open('v3/j%d.js' % i).read() for i in range(1, 11))
js_cloud = js_local + "\n" + open('v3/j11.js').read()
qr = open('v3/qr.js').read()
sbjs = open('vendor/supabase.js').read()
assert '</script' not in sbjs.lower()
def ic(p):
    im = Image.open(p).resize((180, 180), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'PNG'); return base64.b64encode(b.getvalue()).decode()
def head(icon, title):
    return f'<link rel="apple-touch-icon" href="data:image/png;base64,{icon}"><link rel="icon" href="data:image/png;base64,{icon}"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{title}"><meta name="apple-mobile-web-app-status-bar-style" content="default">'
iy = ic('assets/logo.png'); ib = ic('assets/drivedar-management-logo.png')
SBCONF = 'const DD_SB=' + json.dumps({"url": SB_URL, "key": SB_KEY}) + ';'
def build(mode):
    s = s0.replace('</style>', css + '</style>', 1)
    s = s.replace('</head>', (head(ib, "Management") if mode == "mgmt" else head(iy, "Drivedar")) + '</head>', 1)
    cloud = mode in ("ufficiale", "mgmt")
    if mode == "ufficiale":
        s = s.replace('const KEY="drivedar_v3";', 'const KEY="drivedar_cloud";const DD_OFFICIAL=1;' + SBCONF, 1)
    if mode == "prova":
        seed = open('build/seed.json').read()
        s = s.replace('const KEY="drivedar_v3";', 'const KEY="drivedar_prova";const DD_PROVA=1;try{if(!localStorage.getItem(KEY))localStorage.setItem(KEY,' + json.dumps(seed) + ')}catch(e){}', 1)
        s = s.replace('<title>Drivedar</title>', '<title>Drivedar · Prova</title>')
    if mode == "mgmt":
        s = s.replace('const KEY="drivedar_v3";', 'const KEY="drivedar_management";const DD_MGMT=1;' + SBCONF, 1)
        s = s.replace('<title>Drivedar</title>', '<title>Drivedar Management</title>')
    if cloud:
        s = s.replace('</head>', '<script>\n' + sbjs + '\n</script></head>', 1)
    body = (qr + "\n" if mode == "mgmt" else "") + (js_cloud if cloud else js_local)
    s = s.replace('<!--V3-->', '<script type="application/json" id="claude-artifacts-manifest">{"permissions":["notifications"]}</script>\n<script>\n' + body + '\n</script>')
    return s
OUT = {"ufficiale": "drivedar-ufficiale.html", "prova": "drivedar-prova.html", "mgmt": "drivedar-management.html"}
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
    s = s.replace('</head>', '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="%s">\n%s</head>' % ("#060607" if mgmt else "#FFC800", '<meta name="robots" content="noindex,nofollow">\n' if mgmt else ''), 1)
    s = s.replace('<script type="application/json" id="claude-artifacts-manifest">{"permissions":["notifications"]}</script>', '', 1)
    s = s.replace('</body>', '<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{})</script>\n</body>', 1) if '</body>' in s else s + '\n<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{})</script>\n'
    return s
if SITE:
    open(os.path.join(SITE, 'drivedar/index.html'), 'w').write(online(pages["ufficiale"], False))
    open(os.path.join(SITE, 'm-69136f9e/index.html'), 'w').write(online(pages["mgmt"], True))
    print("pagine online aggiornate in", SITE)
