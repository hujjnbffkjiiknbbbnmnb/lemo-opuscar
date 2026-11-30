cd /home/claude/drivedar && python3 - <<'P'
import re,base64,io,json
from PIL import Image
s0=open('index.html').read()
css="".join(open('v3/s%s.css'%x).read() for x in ['','2','3','4','5'])
js="\n".join(open('v3/j%d.js'%i).read() for i in range(1,11))
qr=open('v3/qr.js').read()
def ic(p):
  im=Image.open(p).resize((180,180),Image.LANCZOS);b=io.BytesIO();im.save(b,'PNG');return base64.b64encode(b.getvalue()).decode()
def head(icon,title):
  return f'<link rel="apple-touch-icon" href="data:image/png;base64,{icon}"><link rel="icon" href="data:image/png;base64,{icon}"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{title}"><meta name="apple-mobile-web-app-status-bar-style" content="default">'
iy=ic('assets/logo.png');ib=ic('assets/drivedar-management-logo.png')
def build(mode,out):
  s=s0.replace('</style>',css+'</style>',1)
  s=s.replace('</head>',(head(ib,"Management") if mode=="mgmt" else head(iy,"Drivedar"))+'</head>',1)
  if mode=="ufficiale": s=s.replace('const KEY="drivedar_v3";','const KEY="drivedar_v3";const DD_OFFICIAL=1;',1)
  if mode=="prova":
    seed=open('build/seed.json').read()
    s=s.replace('const KEY="drivedar_v3";','const KEY="drivedar_prova";const DD_PROVA=1;try{if(!localStorage.getItem(KEY))localStorage.setItem(KEY,'+json.dumps(seed)+')}catch(e){}',1)
    s=s.replace('<title>Drivedar</title>','<title>Drivedar · Prova</title>')
  if mode=="mgmt":
    s=s.replace('const KEY="drivedar_v3";','const KEY="drivedar_management";const DD_MGMT=1;',1)
    s=s.replace('<title>Drivedar</title>','<title>Drivedar Management</title>')
  body=(qr+"\n" if mode=="mgmt" else "")+js
  s=s.replace('<!--V3-->','<script type="application/json" id="claude-artifacts-manifest">{"permissions":["notifications"]}</script>\n<script>\n'+body+'\n</script>')
  open(out,'w').write(s)
  open('/tmp/all_%s.js'%mode,'w').write("\n".join(re.findall(r'<script>([\s\S]*?)</script>',s)))
build("ufficiale",'drivedar-ufficiale.html');build("prova",'drivedar-prova.html');build("mgmt",'drivedar-management.html')
P
for m in ufficiale prova mgmt; do node -e "new Function(require('fs').readFileSync('/tmp/all_$m.js','utf8'))" && echo "$m OK"; done
