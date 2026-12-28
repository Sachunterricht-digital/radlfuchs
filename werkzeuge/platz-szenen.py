"""Zeichnet die drei weiteren Straßen für das Freie Feld: app/bilder/platz-einmuendung.svg, platz-kreisverkehr.svg und
platz-gerade.svg. Die Kreuzung selbst steht in platz.py. Nur Landschaft und Fahrbahn, dazu am Kreisverkehr die festen
Markierungen. Alles andere zeichnet app/js/freies-feld.js. Maße wie in app/js/platz.js, 20 Einheiten sind 3 m.

Aufruf: python3 werkzeuge/platz-szenen.py
"""
import os,math,random
W=os.path.dirname(os.path.abspath(__file__))
KOPF=open(W+'/platz.py',encoding='utf-8').read().split("# ---------- Wege, die unter dem Gehweg beginnen")[0]
def neu():
    n=dict(__file__=W+'/platz.py'); exec(KOPF,n); return n
def fertig(n,name,frei,fix):
    """frei(x,y,r): darf hier zufällig ein Baum stehen?"""
    for x,y,r in fix: n['tree'](x,y,r)
    z=random.Random(7); da=[(x,y,r) for x,y,r in fix]
    for _ in range(1100):
        x,y,r=z.uniform(-505,505),z.uniform(-505,505),z.uniform(13,20)
        if not frei(x,y,r) or any((x-a)**2+(y-b)**2<(c+r+4)**2 for a,b,c in da): continue
        n['tree'](x,y,r); da.append((x,y,r+z.choice((0,6,18,30))))
    s="<svg xmlns='http://www.w3.org/2000/svg' viewBox='-520 -520 1040 1040' width='1040' height='1040'>"+'\n'.join(n['out'])+"</svg>"
    open(os.path.join(W,'..','app','bilder','platz-'+name+'.svg'),'w',encoding='utf-8').write(s); print(name,len(s)//1024,'KB')
DA="stroke-dasharray='13 9'"
def schule(n,x,y,w=150):
    n['house'](x,y,w,38,False); n['schornstein'](x+w*.25,y+13); n['schornstein'](x+w*.75,y+13)
def spielplatz(n,x,y,w,h):
    rect,A,g=n['rect'],n['A'],n['g']; INK=n['INK']
    rect(x,y,w,h,'#f0dca6',14,f"stroke='#d9bf7d' stroke-width='1.5'")
    S=f"stroke='{INK}' stroke-width='1.1' stroke-linejoin='round' stroke-linecap='round'"
    # Rutsche von oben, Schaukel, Sandkasten
    g(x+30,y+h*.55,f"<rect x='-6' y='-20' width='12' height='13' rx='1.5' fill='#c8745a' {S}/><rect x='-4.5' y='-7' width='9' height='27' rx='2' fill='#f4c20d' {S}/><path d='M-2.2,-5 V18 M2.2,-5 V18' stroke='#c99a00' stroke-width='1'/>")
    g(x+w*.5,y+h*.36,f"<path d='M-20,0 H20 M-20,-7 V7 M20,-7 V7' stroke='{INK}' stroke-width='3.6' stroke-linecap='round'/><path d='M-20,0 H20 M-20,-7 V7 M20,-7 V7' stroke='#d8584d' stroke-width='1.8' stroke-linecap='round'/><rect x='-13' y='5' width='8' height='4' rx='1' fill='#2f7fc1' {S}/><rect x='5' y='5' width='8' height='4' rx='1' fill='#2f7fc1' {S}/><path d='M-12,0 V5 M-6,0 V5 M6,0 V5 M12,0 V5' stroke='{INK}' stroke-width='.8'/>")
    g(x+w-28,y+h*.6,f"<rect x='-15' y='-13' width='30' height='26' rx='3' fill='#b98a55' {S}/><rect x='-11.5' y='-9.5' width='23' height='19' rx='1.5' fill='#f8ebc4'/><circle cx='-4' cy='1' r='3.2' fill='#d8584d' {S}/><circle cx='5' cy='-3' r='2.4' fill='#3f9d5a' {S}/>")

# ================= Einmündung: durchgehende Straße links rechts, eine Straße kommt von unten
n=neu(); A,rect,line,path,drive,haus,hedge,blumen,tree,g=[n[k] for k in 'A rect line path drive haus hedge blumen tree g'.split()]
INK,KERB,ASPH=n['INK'],n['KERB'],n['ASPH']; R=520
drive(-122,-100,14,70); drive(108,-100,14,70); drive(-250,-100,14,70); drive(232,-100,14,70); drive(-60,-100,18,70)
drive(-70,120,40,14); drive(36,116,40,14)
def t(h,f,e): A(f"<path d='M{-R},{-h} H{R} V{h} H{h+e} A{e},{e} 0 0 0 {h},{h+e} V{R} H{-h} V{h+e} A{e},{e} 0 0 0 {-h-e},{h} H{-R} Z' fill='{f}'/>")
t(38,KERB,5); t(25.5,INK,13.5); t(24,ASPH,15)
rect(-70,-150,140,62,'#cfc9c6',5,"stroke='#a79f9b' stroke-width='1.2'") ; schule(n,-62,-162,124)
haus(-156,-142,56,42); haus(100,-142,56,42); haus(-272,-138,56,38); haus(212,-138,56,38)
hedge("M-83,-150 V-66"); hedge("M83,-150 V-66")
haus(-138,106,58,44,(-84,120,24,14)); haus(80,102,60,44,None)
haus(-138,230,58,40,(-88,242,58,14)); haus(80,226,58,40,(30,238,58,14))
hedge("M-160,64 H-62"); hedge("M62,64 H150"); hedge("M166,78 V170")
hedge("M-34,-66 H70")
for x,y in((-76,-72),(36,-80),(-108,-72),(120,-68),(-70,90),(-170,-70),(178,-66),(60,150),(-100,168),(100,170)): blumen(x,y)
B=[(-178,-136,14),(-174,-168,14),(180,-146,16),(160,-176,13),(-164,92,15),(-172,140,17),(-60,168,15),(-100,190,14),(150,120,0.01),(62,176,15),(110,176,16),(160,190,14),(190,70,15),(196,130,17),(-196,76,13)]
fertig(n,'einmuendung',lambda x,y,r:not(abs(y)<62+r or y>0 and abs(x)<62+r or abs(x)<290 and -205<y<290),[b for b in B if b[2]>1])

# ================= Kreisverkehr: außen 88 (Durchmesser 26 m), Fahrbahn 44, Zebrastreifen 34 abgesetzt, das sind 5 m
n=neu(); A,rect,line,path,drive,haus,hedge,blumen,tree,g=[n[k] for k in 'A rect line path drive haus hedge blumen tree g'.split()]
RA,HB,HN,RF=88,31,24,30           # Kreis außen, halbe Breite am Kreis, halbe Breite weiter draußen, Ausrundung
yc=math.sqrt((RA+RF)**2-(HB+RF)**2)
def arm(d,f): # Zufahrt nach unten, um d nach außen versetzt
    b,r0,rf=HB+d,RA+d,RF-d; q=r0/(RA+RF); X,Y=(HB+RF)*q,yc*q
    return f"<path d='M0,0 L{-X:.2f},{Y:.2f} A{rf},{rf} 0 0 1 {-b},{yc:.2f} V156 C{-b},174 {-HN-d},178 {-HN-d},196 V{R} H{HN+d} V196 C{HN+d},178 {b},174 {b},156 V{yc:.2f} A{rf},{rf} 0 0 1 {X:.2f},{Y:.2f} Z' fill='{f}'/>"
for d,f in((14,KERB),(1.5,INK),(0,ASPH)):
    A(f"<circle r='{RA+d}' fill='{f}'/>")
    for w in(0,90,180,270): A(f"<g transform='rotate({w})'>{arm(d,f)}</g>")
# Mittelinsel: überfahrbarer Innenring, dann Grün
A(f"<circle r='44' fill='#a39a93' stroke='{INK}' stroke-width='1.5'/><circle r='39' fill='none' stroke='#877e78' stroke-width='9' stroke-dasharray='1 5'/><circle r='34' fill='#8fcb52' stroke='{INK}' stroke-width='1.3'/>")
tree(0,-2,17)
for x,y in((-18,15),(19,14),(0,24),(-22,-10),(22,-10)): blumen(x,y,4,5)
Z0,Z1=RA+34,RA+60                 # Zebrastreifen 122 bis 148
insel=f"M-4.5,97 Q0,94 4.5,97 L7,{Z0-1.5} H-7 Z", f"M-7,{Z1+1.5} H7 L2.2,176 Q0,179 -2.2,176 Z"
teil=''.join(f"<path d='{p}' fill='{KERB}' stroke='{INK}' stroke-width='1.3' stroke-linejoin='round'/>" for p in insel)
teil+=f"<rect x='-7' y='{Z0-1.5}' width='14' height='{Z1-Z0+3}' fill='#d9c7a0'/>"
for s in(-1,1):
    for i in range(4): teil+=f"<rect x='{(7.4+i*6.5) if s>0 else -(7.4+i*6.5+3.4):.2f}' y='{Z0}' width='3.4' height='{Z1-Z0}' fill='#fff'/>"
teil+=f"<path d='M0,184 V{R}' stroke='#fff' stroke-width='2.2' {DA}/>"
for w in(0,90,180,270): A(f"<g transform='rotate({w})'>{teil}</g>")
haus(-186,-158,58,42); haus(126,-160,58,42); haus(-186,112,58,42); haus(128,110,58,42)
haus(-300,-158,56,38); haus(250,-158,56,38); haus(-300,118,56,38); haus(250,114,56,38)
hedge("M-112,-172 V-104"); hedge("M112,-172 V-106"); hedge("M-112,176 V104"); hedge("M112,178 V106")
for x,y in((-92,-96),(88,-98),(-90,98),(92,94),(-140,-84),(148,-86),(-142,90),(140,88),(-78,-150),(74,154),(-190,-66),(188,68)): blumen(x,y)
B=[(-84,-134,15),(-76,-170,13),(80,-138,14),(88,-172,15),(-84,140,14),(-78,174,14),(82,138,15),(86,176,13),(-206,-120,15),(206,-124,16),(-208,136,15),(206,132,15),(-160,-184,16),(160,-188,15),(-150,186,15),(154,186,16)]
fertig(n,'kreisverkehr',lambda x,y,r:not(min(abs(x),abs(y))<62+r or math.hypot(x,y)<130+r or abs(x)<320 and abs(y)<205),B)

# ================= Gerade Straße: Schule oben, Spielplatz unten, Parkbucht unten rechts. Von beiden führt kein Weg gerade auf die Fahrbahn zu (VwV-StVO zu § 26, Randnummer 10)
n=neu(); A,rect,line,path,drive,haus,hedge,blumen,tree,g=[n[k] for k in 'A rect line path drive haus hedge blumen tree g'.split()]
drive(-84,-80,18,60); drive(52,30,18,50); drive(152,-100,14,70); drive(268,-100,14,70); drive(-282,-100,14,70); drive(118,40,14,60); drive(226,40,14,60); drive(-252,30,14,70)
rect(-R,-38,2*R,76,KERB); rect(76,20,132,38,KERB,4)
rect(-R,-25.5,2*R,51,INK)
A(f"<path d='M82,24 L94,45.5 H190 L202,24 Z' fill='{INK}' stroke='{INK}' stroke-width='3' stroke-linejoin='round'/>")
rect(-R,-24,2*R,48,ASPH); A(f"<path d='M82,23 L94,45.5 H190 L202,23 Z' fill='#6d7682'/>")
path("M86,24 H198",1.6,'#fff'); line(142,24,142,45,'#fff',1.6)
rect(-116,-150,204,72,'#cfc9c6',6,"stroke='#a79f9b' stroke-width='1.2'"); schule(n,-104,-166,180)
for dx,dy in((0,0),(13,0),(26,-6.5),(26,6.5),(39,0)): rect(-96+dx,-108+dy,13,13,'none',0,"stroke='#fff' stroke-width='1.8'")
g(62,-104,''.join(f"<path d='M{-12+i*8},-6 V6' stroke='#6d7f8c' stroke-width='2.2' stroke-linecap='round'/>" for i in range(4))+"<path d='M-15,-7.5 H15' stroke='#6d7f8c' stroke-width='1.6'/>")
hedge("M-112,-64 H-92"); hedge("M-58,-64 H86")
spielplatz(n,-92,78,176,84)
haus(130,-144,58,42); haus(248,-140,56,38); haus(-304,-140,56,38); haus(98,98,56,42); haus(206,98,56,42); haus(-276,96,56,40)
hedge("M-106,72 V168"); hedge("M-96,172 H78")
hedge("M-88,66 H44")
for x,y in((-30,54),(20,56),(-140,-60),(112,-62),(180,-64),(-130,60),(-170,64),(170,70),(96,-120)): blumen(x,y)
B=[(-146,-96,16),(-150,-134,15),(-178,-112,13),(110,-150,13),(204,-104,15),(212,-150,14),(-140,96,16),(-146,140,17),(-184,120,14),(-190,166,15),(174,148,14),(-60,192,14),(0,196,15),(60,192,13),(180,186,15),(-200,-160,16)]
fertig(n,'gerade',lambda x,y,r:not(abs(y)<66+r or abs(x)<330 and abs(y)<215),B)
