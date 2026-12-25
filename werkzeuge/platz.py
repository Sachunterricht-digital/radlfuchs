"""Zeichnet die Kreuzung für das Freie Feld als app/bilder/platz.svg.

Nur Landschaft und leere Fahrbahn. Linien, Schilder, Ampeln und Fahrzeuge zeichnet
app/js/freies-feld.js, weil sie davon abhaengen, was gerade aufgestellt ist.
Masse wie in app/js/platz.js: Mitte 0,0, halbe Fahrbahn 24, Gehweg bis 38, Schilder bei 46.

Aufruf: python3 werkzeuge/platz.py
"""
import os
hier=os.path.dirname(os.path.abspath(__file__))
# Haeuser, Baeume, Hecken und Farben sind dieselben wie im Stadtplan: der Werkzeugteil von karte.py, ohne die Karte selbst
_werkzeug=dict(__file__=os.path.join(hier,"karte.py"))
exec(open(_werkzeug["__file__"],encoding="utf-8").read().split("# ---------- Boden")[0],_werkzeug)
globals().update({k:v for k,v in _werkzeug.items() if not k.startswith("__")})
R,RAND,GEH,BOGEN=520,24,38,15
A(f"<rect x='{-R}' y='{-R}' width='{2*R}' height='{2*R}' fill='{GR}'/>")
S1=f"stroke='{INK}' stroke-width='1.1' stroke-linejoin='round' stroke-linecap='round'"
def g(x,y,inhalt,rot=0): A(f"<g transform='translate({x} {y})"+(f" rotate({rot})" if rot else '')+f"'>{inhalt}</g>")
def schornstein(x,y): rect(x-3,y-3,6,6,'#c8745a',0,S1); rect(x-1.4,y-1.4,2.8,2.8,INK)
def blumen(x,y,n=5,weite=8):
    z=random.Random(int(x*31+y))
    for _ in range(n):
        a,b,f=x+z.uniform(-weite,weite),y+z.uniform(-weite*.6,weite*.6),z.choice(('#fff','#fff','#f4c20d','#f08fb0'))
        A(f"<g transform='translate({a:.1f} {b:.1f})'>"+''.join(f"<circle cx='{1.5*math.cos(i*1.2566):.2f}' cy='{1.5*math.sin(i*1.2566):.2f}' r='1.05' fill='{f}'/>" for i in range(5))+f"<circle r='.9' fill='{'#f4c20d' if f!='#f4c20d' else '#b9770e'}'/></g>")
def haus(x,y,w,h,zu=None):
    if zu: drive(*zu)
    house(x,y,w,h); schornstein(x+w*.68,y+h*.36)
# ---------- Wege, die unter dem Gehweg beginnen
drive(-126,-96,14,66); drive(-250,-66,14,40); drive(-330,-66,14,40)
drive(-66,104,40,14); drive(-66,230,40,14)
drive(118,30,20,44)                                  # Schule
drive(260,30,14,50); drive(350,30,14,50); drive(26,-262,44,14); drive(-70,-262,44,14); drive(26,230,44,14)
# ---------- Parkplatz oben rechts, Zufahrt von der rechten Strasse
rect(66,-154,140,84,ASPH,6,f"stroke='{INK}' stroke-width='1.5'")
# ---------- Gehweg, Bordstein, Fahrbahn
def kreuz(halb,f,ecke): # Strassenkreuz mit ausgerundeten Ecken; ecke = Radius der Rundung
    h,e=halb,ecke; p=f"M{-h},{-R} V{-h-e} A{e},{e} 0 0 1 {-h-e},{-h} H{-R} V{h} H{-h-e} A{e},{e} 0 0 1 {-h},{h+e} V{R} H{h} V{h+e} A{e},{e} 0 0 1 {h+e},{h} H{R} V{-h} H{h+e} A{e},{e} 0 0 1 {h},{-h-e} V{-R} Z"
    A(f"<path d='{p}' fill='{f}'/>")
kreuz(GEH,KERB,5)
rect(176,-72,28,50,ASPH)
for x in(176,204): line(x,-72,x,-24,INK,1.5)
kreuz(RAND+1.5,INK,BOGEN-1.5); kreuz(RAND,ASPH,BOGEN)
rect(176.75,-38.5,26.5,13,KERB)                        # abgesenkter Bordstein: der Gehweg geht vor der Ausfahrt durch
line(176,-24.75,204,-24.75,'#c9b793',1.5)
for i in range(9): line(74+i*15.5,-146,74+i*15.5,-120,'#fff',1.8)
# ---------- Oben links: Wohnhaeuser
haus(-150,-136,62,42); haus(-272,-134,56,38); haus(-356,-134,56,38)
hedge("M-64,-150 V-84"); hedge("M-176,-66 V-150")
# ---------- Unten links: Haus mit Garten
haus(-150,92,58,44,(-94,104,34,14)); haus(-150,216,58,44,(-94,230,34,14))
hedge("M-168,66 H-80"); hedge("M-184,78 V180")
g(-110,164,f"<circle r='14' fill='#2f7fc1' {S1}/><circle r='10' fill='#26343f'/>")
# ---------- Unten rechts: Schule mit Pausenhof
rect(64,66,196,112,KERB,6); rect(72,112,132,58,'#cfc9c6',5,"stroke='#a79f9b' stroke-width='1.2'")
house(74,74,176,36,False); house(212,104,38,66,False); schornstein(110,86); schornstein(168,86)
for dx,dy in((0,0),(13,0),(26,-6.5),(26,6.5),(39,0)): rect(92+dx,136+dy,13,13,'none',0,"stroke='#fff' stroke-width='1.8'")
g(178,142,''.join(f"<path d='M{-12+i*8},-6 V6' stroke='#6d7f8c' stroke-width='2.2' stroke-linecap='round'/>" for i in range(4))+"<path d='M-15,-7.5 H15' stroke='#6d7f8c' stroke-width='1.6'/>")
# ---------- weiter draussen
for x,y in((282,90),(372,90)): haus(x,y,56,38,(x+18,40,14,54))
for x,y in((76,-284),(-134,-284),(76,-380),(-134,-380),(76,214),(76,320),(-140,320),(-134,420),(76,420)): haus(x,y,56,38)
for x,y in((270,-130),(370,-130)): haus(x,y,56,38,(x+18,-94,14,60))
hedge("M232,-156 V-72"); hedge("M66,192 H250")
fix=[(-76,-172,12),(-200,-96,17),(-196,-140,13),(-160,-172,15),(-104,-176,12),
 (-74,150,15),(-172,152,16),(-206,96,18),(-206,142,13),(-92,186,14),(-170,190,13),
 (86,-174,17),(150,-176,14),(196,-178,17),(222,-100,13),(250,-160,15),
 (190,126,12),(82,158,9),(276,68,14),(276,160,17),(240,196,15),(120,206,13),(180,204,16)]
for x,y,r in fix: tree(x,y,r)
for x,y in((-104,-74),(-62,-70),(-190,-68),(-128,-156),(-76,72),(-104,146),(-190,72),(-62,190),(64,-62),(120,-62),(160,-58),(222,-74),(60,188),(238,54),(270,120),(-222,-120),(-216,170)): blumen(x,y)
zufall=random.Random(5); belegt=[(-122,-364,60),(104,-364,60),(-108,-264,60),(104,-264,60),(104,234,60),(104,340,60),(-110,340,60),(104,440,60),(-106,440,60),(-120,236,60),(-244,-114,55),(-328,-114,55),(310,110,55),(400,110,55),(298,-110,55),(398,-110,55)]
for _ in range(900):
    x,y=zufall.uniform(-R+15,R-15),zufall.uniform(-R+15,R-15); r=zufall.uniform(13,20)
    if abs(x)<62+r or abs(y)<62+r or abs(x)<285 and abs(y)<205: continue
    if any((x-a)**2+(y-b)**2<(c+r+4)**2 for a,b,c in belegt): continue
    tree(x,y,r); belegt.append((x,y,r+zufall.choice((0,6,18,30))))
svg=f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='{-R} {-R} {2*R} {2*R}' width='{2*R}' height='{2*R}'>"+'\n'.join(out)+"</svg>"
ziel=os.path.join(WURZEL,'app','bilder','platz.svg')
open(ziel,'w',encoding='utf-8').write(svg); print(ziel,len(svg)//1024,'KB')
