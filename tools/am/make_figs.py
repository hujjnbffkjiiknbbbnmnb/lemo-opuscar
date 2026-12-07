# Figure ridisegnate (NON ufficiali) per le 14 domande AM le cui figure sono vuote nel listato PDF.
# g1 = incrocio n. 603 (veicoli N, D, A); g2 = attraversamento ciclabile.
# Uso: python3 make_figs.py <cartella q/> : scrive q/i/g1.png, q/i/g2.png e collega le domande in q-am.json
import sys, json, math
from PIL import Image, ImageDraw, ImageFont
S = 3; W = 400
ASF = (176, 176, 176); BIA = (255, 255, 255)

def font(sz):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"):
        try: return ImageFont.truetype(p, sz * S)
        except Exception: pass
    return ImageFont.load_default()

def car(d, cx, cy, ang, col):
    """auto vista dall'alto, che guarda verso l'alto prima di ruotare (ang gradi, senso orario)"""
    w, h = 30 * S, 62 * S
    im = Image.new("RGBA", (w + 20 * S, h + 20 * S), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
    ox, oy = 10 * S, 10 * S
    g.rounded_rectangle((ox, oy, ox + w, oy + h), radius=11 * S, fill=col, outline=(30, 30, 30), width=S)
    g.rounded_rectangle((ox + 4 * S, oy + 16 * S, ox + w - 4 * S, oy + 28 * S), radius=4 * S, fill=(215, 235, 245))   # parabrezza
    g.rounded_rectangle((ox + 4 * S, oy + 40 * S, ox + w - 4 * S, oy + 50 * S), radius=4 * S, fill=(215, 235, 245))   # lunotto
    g.rounded_rectangle((ox + 5 * S, oy + 6 * S, ox + 11 * S, oy + 10 * S), radius=S, fill=(255, 240, 150))
    g.rounded_rectangle((ox + w - 11 * S, oy + 6 * S, ox + w - 5 * S, oy + 10 * S), radius=S, fill=(255, 240, 150))
    im = im.rotate(-ang, expand=True, resample=Image.BICUBIC)
    d._im.paste(im, (int(cx * S - im.width / 2), int(cy * S - im.height / 2)), im)

def arrow(d, pts, dash=True):
    """linea tratteggiata con punta"""
    P = [(x * S, y * S) for x, y in pts]
    for (x1, y1), (x2, y2) in zip(P, P[1:]):
        L = math.hypot(x2 - x1, y2 - y1); n = max(1, int(L // (9 * S)))
        for k in range(n):
            if k % 2 == 0:
                a, b = k / n, min(1, (k + 1) / n)
                d.line((x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b), fill=(25, 25, 25), width=2 * S)
    (x1, y1), (x2, y2) = P[-2], P[-1]; a = math.atan2(y2 - y1, x2 - x1); L = 11 * S
    d.polygon([(x2, y2), (x2 - L * math.cos(a - .4), y2 - L * math.sin(a - .4)), (x2 - L * math.cos(a + .4), y2 - L * math.sin(a + .4))], fill=(25, 25, 25))

def label(d, x, y, t):
    f = font(26); w = d.textlength(t, font=f)
    d.text((x * S - w / 2, y * S - 15 * S), t, font=f, fill=(20, 20, 20))

def base():
    im = Image.new("RGB", (W * S, W * S), BIA); return im, ImageDraw.Draw(im)

def incrocio(path):
    im, d = base(); d._im = im
    # due strade larghe 190 px che si incrociano al centro, angoli stondati con raggio 24
    x0, x1, y0, y1 = 105, 295, 105, 295; r = 26
    d.rectangle((x0 * S, 0, x1 * S, W * S), fill=ASF); d.rectangle((0, y0 * S, W * S, y1 * S), fill=ASF)
    for (cx, cy, a) in ((x0, y0, 180), (x1, y0, 270), (x0, y1, 90), (x1, y1, 0)):   # raccordi bianchi agli angoli
        pass
    # marciapiedi bianchi: gli angoli restano bianchi di default; arrotondo con piccoli quarti di disco asfalto
    for (cx, cy, sx, sy) in ((x0, y0, -1, -1), (x1, y0, 1, -1), (x0, y1, -1, 1), (x1, y1, 1, 1)):
        d.rectangle((min(cx, cx + sx * r) * S, min(cy, cy + sy * r) * S, max(cx, cx + sx * r) * S, max(cy, cy + sy * r) * S), fill=ASF)
        d.pieslice(((cx + sx * r - r) * S, (cy + sy * r - r) * S, (cx + sx * r + r) * S, (cy + sy * r + r) * S), 0, 360, fill=BIA)
    # strisce di arresto leggere davanti a ogni veicolo
    # N (sud, verso l'alto, metà destra), D (ovest, verso destra, metà bassa), A (nord, verso il basso, metà sinistra)
    car(d, 250, 338, 0, (46, 160, 84)); label(d, 214, 350, "N")
    car(d, 62, 250, 90, (40, 90, 200)); label(d, 62, 300, "D")
    car(d, 150, 62, 180, (225, 70, 60)); label(d, 188, 50, "A")
    arrow(d, [(250, 300), (250, 120), (250, 70)])
    arrow(d, [(100, 250), (300, 250), (345, 250)])
    arrow(d, [(150, 100), (150, 280), (150, 330)])
    d._im = None
    im.resize((W, W), Image.LANCZOS).convert("P", palette=Image.ADAPTIVE, colors=64).save(path, optimize=True)

def ciclabile(path):
    im, d = base()
    # strada orizzontale vista dall'alto, asse tratteggiato; attraversamento: due file di quadrati bianchi
    d.rectangle((0, 110 * S, W * S, 290 * S), fill=ASF)
    for x in range(10, 400, 46): d.rectangle((x * S, 198 * S, (x + 26) * S, 202 * S), fill=BIA)       # asse
    d.rectangle((0, 110 * S, W * S, 113 * S), fill=BIA); d.rectangle((0, 287 * S, W * S, 290 * S), fill=BIA)   # margini
    q = 16; gap = 16
    for xr in (150, 250):                                    # due file, distanza = larghezza del passaggio
        y = 116
        while y + q <= 284:
            d.rectangle((xr * S, y * S, (xr + q) * S, (y + q) * S), fill=BIA); y += q + gap
    im.resize((W, W), Image.LANCZOS).crop((0, 100, W, 300)).convert("P", palette=Image.ADAPTIVE, colors=32).save(path, optimize=True)

if __name__ == "__main__":
    q = sys.argv[1].rstrip("/")
    incrocio(q + "/i/g1.png"); ciclabile(q + "/i/g2.png")
    j = json.load(open(q + "/q-am.json")); n = 0
    for r in j["d"]:
        if r[3]: continue
        if r[1].startswith("Nell'incrocio raffigurato"): r[3] = "g1"; n += 1
        elif r[1].startswith("La segnaletica raffigurata") and r[0] == j["c"].index("Segnali orizzontali"): r[3] = "g2"; n += 1
    json.dump(j, open(q + "/q-am.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print("domande collegate:", n)
