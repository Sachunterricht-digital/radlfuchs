"""Zeichnet den Stadtplan als app/bilder/stadtplan.svg.

Kern ist die Flaeche 864 x 718. Drumherum geht die Landschaft weiter, damit die
Karte jeden Bildschirm fuellt. Fahrzeuge, Ampellichter, Nummern und der Fuchs
sind nicht im Bild, die bewegt app/js/karte.js.

Strassen, Linien und Schilder sind fachlich abgestimmt. Wer sie hier aendert,
muss die Wege in app/js/karte.js mitziehen.

Aufruf: python3 werkzeuge/karte.py
"""
import base64,math,os,random,re
WURZEL=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W,H=864,718
INK='#12303f'; ASPH='#5a616b'; KERB='#f3e3c3'; GR='#a9d86a'
SG=os.path.join(WURZEL,'images','signs','Zeichen_%s.svg')
X0,Y0,X1,Y1=-420,-300,1290,1020 # gezeichnete Welt
out=[]; A=out.append
MAIN,SIDE=40,32
C,RB=(590,122),(590,395)
roads=[ # Pfad, Breite, Mittellinie
 ("M-440,395 H700 C770,395 800,392 884,376 C1000,354 1080,350 1310,350",MAIN),
 ("M590,1040 V170",MAIN),
 ("M590,75 V-320",MAIN),
 ("M545,122 H190 A80,80 0 0 0 110,202 V395",MAIN),
 ("M635,122 H1310",MAIN),
 ("M590,590 H170 A70,70 0 0 0 100,660 V1040",SIDE),
 ("M320,395 V1040",SIDE),
 ("M760,392 V560",SIDE)]
def path(d,w,c,extra=''): A(f"<path d='{d}' fill='none' stroke='{c}' stroke-width='{w}' stroke-linejoin='round' {extra}/>")
def rect(x,y,w,h,f,r=0,s='',extra=''): A(f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='{r}' fill='{f}' {s} {extra}/>")
def line(x1,y1,x2,y2,c='#fff',w=2,extra=''): A(f"<line x1='{x1}' y1='{y1}' x2='{x2}' y2='{y2}' stroke='{c}' stroke-width='{w}' {extra}/>")
schilder={}
def sign(n,x,y,s=19): # Originalgrafik einmal einbetten, dann verweisen
    if n not in schilder:
        roh=re.sub(r'<metadata.*?</metadata>','',open(SG%n,encoding='utf-8').read(),flags=re.S)
        schilder[n]=base64.b64encode(roh.encode()).decode()
    A(f"<use href='#z{n}' transform='translate({x-s/2} {y-s/2}) scale({s/100})'/>")
def tree(x,y,r):
    pts=[(math.cos(t)*r*.55,math.sin(t)*r*.55,r*.56) for t in [i*math.pi/3.5+x for i in range(7)]]
    A("<g>"+''.join(f"<circle cx='{x+a:.1f}' cy='{y+b:.1f}' r='{q+1.3:.1f}' fill='#1d5a34'/>" for a,b,q in pts)
      +''.join(f"<circle cx='{x+a:.1f}' cy='{y+b:.1f}' r='{q:.1f}' fill='#69ae3a'/>" for a,b,q in pts)
      +f"<circle cx='{x-r*.16:.1f}' cy='{y-r*.18:.1f}' r='{r*.62:.1f}' fill='#7fc247'/><circle cx='{x-r*.3:.1f}' cy='{y-r*.34:.1f}' r='{r*.3:.1f}' fill='#98d45d'/></g>")
def house(x,y,w,h,base=True):
    if base: rect(x-7,y-7,w+14,h+16,KERB,4)
    s=f"stroke='{INK}' stroke-width='1.5' stroke-linejoin='round'"
    rect(x+2,y+h-3,w-4,9,'#fbf4e4',0,s)
    n=max(2,int(w//22))
    for i in range(n): rect(x+8+(w-16)*(i+.5)/n-4,y+h,8,4,'#7fb4d6',0,f"stroke='{INK}' stroke-width='.8'")
    if w>=h: a,b=(x+h/2,y+h/2),(x+w-h/2,y+h/2)
    else: a,b=(x+w/2,y+w/2),(x+w/2,y+h-w/2)
    P=lambda pts,f:A(f"<polygon points='{' '.join(f'{p[0]:.1f},{p[1]:.1f}' for p in pts)}' fill='{f}' {s}/>")
    tl,tr,br,bl=(x,y),(x+w,y),(x+w,y+h),(x,y+h)
    if w>=h: P([tl,tr,b,a],'#7ba3c4');P([tr,br,b],'#5d88ad');P([br,bl,a,b],'#6b96ba');P([bl,tl,a],'#8db2cf')
    else: P([tl,tr,a],'#7ba3c4');P([tr,br,b,a],'#5d88ad');P([br,bl,b],'#6b96ba');P([bl,tl,a,b],'#8db2cf')
def hedge(d): path(d,9,'#1d5a34',"stroke-linecap='round'"); path(d,6.4,'#69ae3a',"stroke-linecap='round'"); path(d,2,'#8fcf56',"stroke-linecap='round' stroke-dasharray='3 5'")
def drive(x,y,w,h): rect(x,y,w,h,KERB)
def cone(x,y,s=1):
    A(f"<g transform='translate({x},{y}) scale({s})' stroke='{INK}' stroke-width='1' stroke-linejoin='round'><ellipse cx='0' cy='7' rx='7' ry='2.8' fill='#e8641b'/><path d='M-4.6,6 L-1.4,-7 H1.4 L4.6,6 Z' fill='#f07a28'/><path d='M-3.4,1.4 L-2.4,-2.4 H2.4 L3.4,1.4 Z' fill='#fff' stroke='none'/></g>")
def ampel(x,y): # nur das Gehaeuse, die Lichter schaltet karte.js
    rect(x-4.5,y-11,9,22,'#1c2730',2.5,"stroke='#fff' stroke-width='1'")
    for i in range(3): A(f"<circle cx='{x}' cy='{y-6.6+i*6.6}' r='2.5' fill='#47525b'/>")
# ---------- Boden
A(f"<rect x='{X0}' y='{Y0}' width='{X1-X0}' height='{Y1-Y0}' fill='{GR}'/>")
# Teich im Park
A(f"<path d='M700,262 C722,236 786,240 812,262 C836,284 812,318 772,316 C742,315 728,300 706,300 C684,298 682,280 700,262 Z' fill='#8fd0ec' stroke='{KERB}' stroke-width='6'/>")
A("<path d='M722,268 q10,-6 20,0 M764,292 q10,-6 20,0' fill='none' stroke='#fff' stroke-width='2' stroke-linecap='round'/>")
# Hoefe, Plaetze, Einfahrten unter den Strassen
drive(236,320,28,70); drive(432,322,16,60)                      # Freies Feld, Schule
drive(212,590,18,60); drive(150,520,14,70); drive(396,590,14,52); drive(500,590,14,52); drive(498,515,14,65)
drive(242,520,14,60); drive(180,40,14,70); drive(300,40,14,70); drive(426,40,14,70); drive(590,250,70,14); drive(680,122,14,60); drive(800,122,14,60)
drive(690,40,14,70); drive(800,40,14,70);
# Gehwege
for d,w in roads: path(d,w+22,KERB)
path("M505,93 H190 A109,109 0 0 0 81,202 V376",34,KERB)          # Gehweg neben dem Radweg
A(f"<circle cx='{C[0]}' cy='{C[1]}' r='64' fill='{KERB}'/>")
# Bordsteinkante
for d,w in roads: path(d,w+3,INK)
A(f"<circle cx='{C[0]}' cy='{C[1]}' r='53.5' fill='{INK}'/>")
rect(692,536,150,112,ASPH,6,f"stroke='{INK}' stroke-width='1.5'")   # Hof Baustoffmarkt
def fillet(x,y,sx,sy,r=12): # ausgerundete Ecke; (x,y)=Schnittpunkt der Fahrbahnraender, sx/sy Richtung in den Block
    x,y=x+.75*sx,y+.75*sy
    A(f"<path d='M{x-2*sx},{y-2*sy} H{x+sx*r} V{y} A{r},{r} 0 0 {1 if sx*sy<0 else 0} {x},{y+sy*r} H{x-2*sx} Z' fill='{ASPH}'/><path d='M{x+sx*r},{y} A{r},{r} 0 0 {1 if sx*sy<0 else 0} {x},{y+sy*r}' fill='none' stroke='{INK}' stroke-width='1.5'/>")
for d,w in roads: path(d,w,ASPH)
A(f"<circle cx='{C[0]}' cy='{C[1]}' r='52' fill='{ASPH}'/>")
path("M760,520 V560",SIDE,ASPH)
for sx in(-1,1):
    for sy in(-1,1): fillet(590+20*sx,395+20*sy,sx,sy,13); fillet(320+16*sx,590+16*sy,sx,sy)
for sx in(-1,1): fillet(320+16*sx,415,sx,1); fillet(110+20*sx,375,sx,-1); fillet(760+16*sx,414 if sx<0 else 413,sx,1)
fillet(570,574,-1,-1); fillet(570,606,-1,1)
# ---------- Radweg: aussen neben der Fahrbahn, rechts in Fahrtrichtung, endet vor der Einmuendung
rw="M505,95 H190 A107,107 0 0 0 83,202 V329"
path(rw,13,INK); path(rw,10.5,'#d9826b')
A(f"<path d='M77.7,328 C77.7,346 90,342 90,360 V328 Z' fill='#d9826b'/><path d='M76.9,328 C76.9,346 90,343 90,360' fill='none' stroke='{INK}' stroke-width='1.5'/>")
A(f"<rect x='87.4' y='326' width='2.6' height='30' fill='#d9826b'/>")
line(505,89,505,101,INK,1.4)
def bikepic(x,y,rot=0): A(f"<g transform='translate({x},{y}) rotate({rot}) scale(.62)' fill='none' stroke='#fff' stroke-width='2'><circle cx='-7' cy='2' r='5'/><circle cx='7' cy='2' r='5'/><path d='M-7,2 L-2,-6 H5 L7,2 M-2,-6 L1,2 H-7 M5,-6 L4,-9 H7'/></g>")
bikepic(470,95); bikepic(260,95); bikepic(83,240,-90)
# ---------- Markierungen
DA="stroke-dasharray='13 9'"
for d in("M-440,395 H296","M344,395 H418","M462,395 H536","M644,395 H700 C770,395 800,392 884,376 C1000,354 1080,350 1310,350","M590,1040 V452","M590,338 V206","M590,42 V-320","M508,122 H190 A80,80 0 0 0 110,202 V348","M672,122 H1310"): path(d,2,'#fff',DA)
for a in("M538,395 H549","M631,395 H642","M590,450 V436","M590,340 V354","M590,204 V190","M590,54 V42","M522,122 H508","M658,122 H672","M110,350 V366"): path(a,2,'#fff')
# Verkehrsinseln am Kreisverkehr
for p in("M590,186 L586.5,172 H593.5 Z","M590,58 L586.5,72 H593.5 Z","M526,122 L540,118.5 V125.5 Z","M654,122 L640,118.5 V125.5 Z"): A(f"<path d='{p}' fill='{KERB}' stroke='{INK}' stroke-width='1' stroke-linejoin='round'/>")
A(f"<circle cx='{C[0]}' cy='{C[1]}' r='24' fill='{GR}' stroke='{INK}' stroke-width='1.5'/><circle cx='{C[0]}' cy='{C[1]}' r='26.5' fill='none' stroke='{KERB}' stroke-width='4'/><circle cx='{C[0]}' cy='{C[1]}' r='29' fill='none' stroke='{INK}' stroke-width='1.3'/>")
def arc(a1,a2,r=54.5):
    p=[(C[0]+r*math.cos(math.radians(a)),C[1]+r*math.sin(math.radians(a))) for a in(a1,a2)]
    A(f"<path d='M{p[0][0]:.1f},{p[0][1]:.1f} A{r},{r} 0 0 {1 if a2>a1 else 0} {p[1][0]:.1f},{p[1][1]:.1f}' fill='none' stroke='#fff' stroke-width='3.4' stroke-dasharray='4.5 2.6'/>")
arc(85,69); arc(175,159); arc(-5,-21); arc(265,249)
WL="stroke-dasharray='4.5 2.6'"
line(322,418,335,418,'#fff',3.6,WL); line(108,372,91,372,'#fff',3.6,WL); line(762,417,775,417,'#fff',3.6,WL); line(567,592,567,605,'#fff',3.6,WL)
# Ampelkreuzung: Haltlinien und Fussgaengerfurten
line(591,437,609,437,'#fff',4.5); line(589,353,571,353,'#fff',4.5); line(548,396,548,414,'#fff',4.5); line(632,394,632,376,'#fff',4.5)
FU="stroke-dasharray='4 3'"
for y in(421,431,359,369): line(571,y,609,y,'#fff',1.8,FU)
for x in(554,564,616,626): line(x,376,x,414,'#fff',1.8,FU)
# Zebrastreifen: Streifen laengs zur Fahrtrichtung
for i in range(5): rect(427,377.4+i*8,26,4.2,'#fff')
# ---------- Gebaeude
for x,y,w,h in((165,16,46,32),(284,14,52,34),(408,16,48,32),(670,16,52,32),(782,14,52,34),(664,178,46,30),(788,176,48,30),(646,240,32,44),
  (132,484,44,34),(226,480,44,38),(380,452,46,32),(480,488,50,34),(190,640,52,36),(376,640,50,36),(480,640,42,36),(24,560,40,46)): house(x,y,w,h)
# Schule: L-Form mit Pausenhof
rect(372,178,176,164,KERB,6); rect(380,234,122,100,'#cfc9c6',5,"stroke='#a79f9b' stroke-width='1.2'")
house(382,186,158,38,False); house(506,218,34,114,False)
# Freies Feld
rect(170,166,166,166,KERB,8); rect(178,174,150,150,'#cfc9c6',8,"stroke='#a79f9b' stroke-width='1.2'")
path("M250,336 V300 C250,282 300,296 300,276 C300,254 200,268 200,248",2.6,'#fff',"stroke-dasharray='8 6'")
path("M200,226 C200,206 226,196 252,194 C276,192 292,194 304,204",2.6,'#fff',"stroke-dasharray='8 6'")
cone(222,292,1.15); cone(280,304,1.15); cone(312,250,1.15); cone(222,200,1.15); 
A("<g transform='translate(288,212) scale(1.15)' fill='none' stroke='#fff' stroke-width='1.8'><circle cx='-7' cy='2' r='5'/><circle cx='7' cy='2' r='5'/><path d='M-7,2 L-2,-6 H5 L7,2 M-2,-6 L1,2 H-7 M5,-6 L4,-9 H7'/></g>")
# Pausenhof: Huepfkaestchen und zwei Baeume
for i,(dx,dy) in enumerate(((0,0),(14,0),(28,-7),(28,7),(42,0),(56,-7),(56,7))): rect(400+dx,300+dy,14,14,'none',0,"stroke='#fff' stroke-width='1.8'")
tree(404,262,13); tree(478,260,14)
# Baustoffmarkt mit Hof
house(708,610,118,46,False)
for i in range(5): line(782+i*13,540,782+i*13,564)
# ---------- Baustelle (Hindernis) auf der rechten Fahrbahnhaelfte Richtung Osten
rect(438,591.5,44,12.5,'#b98b5a',2,f"stroke='{INK}' stroke-width='1.2'")
A("<path d='M444,600 l6,-6 6,6 M462,601 l5,-5 5,5' fill='#8d6640' stroke='none'/>")
for x in(432,488):
    rect(x-2.6,589,5.2,17,'#fff',1,f"stroke='{INK}' stroke-width='1'")
    for y in(590,597): rect(x-2,y,4,3.6,'#d6242a')
# ---------- Schilder, jeweils rechts neben der Fahrbahn
sign('205',346,430); sign('306',268,427); sign('306',372,363)
sign('205',58,366); sign('306',28,427); sign('306',150,363)
sign('205',786,430); sign('306',728,427); sign('306',818,354)
sign('205',552,618); sign('306',620,632); sign('306',560,548)
for x,y in((620,186),(520,152),(660,74),(560,40)): sign('205',x,y,18); sign('215',x,y+17,16)
sign('237',500,76,18); sign('350-10',412,427,18); sign('350-10',468,363,18)
ampel(621,440); ampel(559,350); ampel(544,427); ampel(636,363)
# ---------- Baeume und Hecken
for d in("M357,450 V516","M150,440 H200","M352,626 V700","M560,440 V470","M618,560 V520","M360,170 V330","M846,196 V340","M140,626 V700"): hedge(d)
random.seed(7); T0=[]
fix=[(30,30,17),(68,40,14),(-26,116,18),(32,220,16),(40,300,18),(24,480,18),(60,520,14),(30,660,20),(52,704,15),(150,206,15),(152,300,16),(350,206,0),(350,300,0),(240,28,15),(366,30,14),(490,34,17),(526,70,13),(634,30,14),(752,36,16),(850,60,14),(740,196,14),(836,232,0),(724,226,13),(836,300,18),(690,330,16),(660,318,13),(784,338,13),(846,430,18),(812,470,14),(840,520,16),(700,470,18),(650,480,20),(668,520,13),(650,626,15),(676,652,14),(640,690,18),(700,690,14),(850,680,18),(790,694,15),(190,540,14),(204,446,0),(452,488,14),(454,532,0),(540,520,14),(530,450,14),(440,690,18),(452,630,12),(278,652,12),(272,700,15),(160,650,14),(160,704,15),(542,692,13),(548,652,0),(480,440,12),(24,340,0),(720,570,0)]
for x,y,r in fix:
    if r: tree(x,y,r)
# ---------- Schmuck im Kern. Abstand zu Schildern, Linien und Nummern halten.
S1=f"stroke='{INK}' stroke-width='1.1' stroke-linejoin='round' stroke-linecap='round'"
def g(x,y,inhalt,rot=0): A(f"<g transform='translate({x} {y})"+(f" rotate({rot})" if rot else '')+f"'>{inhalt}</g>")
def bank(x,y,rot=0):
    g(x,y,f"<path d='M-9,-5 V6 M9,-5 V6' stroke='#47525b' stroke-width='2'/>"+''.join(f"<rect x='-12' y='{-5+i*3.4}' width='24' height='2.7' rx='.8' fill='#b98b5a' stroke='{INK}' stroke-width='.7'/>" for i in range(3)),rot)
def blume(x,y,f,k=1):
    A(f"<g transform='translate({x:.1f} {y:.1f}) scale({k})'>"+''.join(f"<circle cx='{1.5*math.cos(a*1.2566):.2f}' cy='{1.5*math.sin(a*1.2566):.2f}' r='1.05' fill='{f}'/>" for a in range(5))+f"<circle r='.9' fill='{'#f4c20d' if f!='#f4c20d' else '#b9770e'}'/></g>")
def blumen(x,y,n=6,seed=0,weite=9):
    z=random.Random(seed or x*31+y)
    for i in range(n): blume(x+z.uniform(-weite,weite),y+z.uniform(-weite*.6,weite*.6),z.choice(('#fff','#fff','#f4c20d','#f08fb0')),z.uniform(.8,1.15))
def beet(x,y,w,h,reihen,f): # Gemuesebeet
    q=f"<rect width='{w}' height='{h}' rx='2' fill='#9a6b43' {S1}/>"
    for r_ in range(reihen):
        yy=h*(r_+.5)/reihen
        for i in range(int(w//6)): q+=f"<circle cx='{4+i*6}' cy='{yy:.1f}' r='2.1' fill='{f[(i+r_)%len(f)]}' stroke='#1d5a34' stroke-width='.7'/>"
    g(x,y,q)
def rad(x,y,farbe,rot=0): # abgestelltes Rad von oben
    g(x,y,f"<rect x='-1.1' y='-9' width='2.2' height='7' rx='1.1' fill='{INK}'/><rect x='-1.1' y='2.5' width='2.2' height='7' rx='1.1' fill='{INK}'/><path d='M0,-6 V5' stroke='{farbe}' stroke-width='1.7'/><path d='M-3.6,-4.4 H3.6' stroke='{INK}' stroke-width='1.3' stroke-linecap='round'/><ellipse cy='2.4' rx='1.7' ry='2.6' fill='{INK}'/>",rot)
def schornstein(x,y): rect(x-3,y-3,6,6,'#c8745a',0,S1); rect(x-1.4,y-1.4,2.8,2.8,INK)
# Teich: Steg, Schilf, Seerosen, Bank
g(800,306,f"<rect x='-4.5' y='-15' width='9' height='24' fill='#c79a66' {S1}/>"+''.join(f"<path d='M-4.5,{-11+i*4} H4.5' stroke='{INK}' stroke-width='.6'/>" for i in range(5)),-28)
for x,y in((697,268),(701,264),(705,262),(690,284),(693,279)): A(f"<path d='M{x},{y+5} q-1,-6 {-2+x%3},-10' stroke='#2f7a3b' stroke-width='1.6' fill='none' stroke-linecap='round'/><ellipse cx='{x-2+x%3}' cy='{y-6}' rx='1.2' ry='2.6' fill='#7a4b2a'/>")
for x,y in((784,262),(792,268)): A(f"<path d='M{x},{y} L{x+4.6},{y-2} A5,4 0 1 0 {x+4.6},{y+2} Z' fill='#69ae3a' stroke='#1d5a34' stroke-width='.8'/>")
blume(784,261,'#f08fb0',1.1); bank(735,333)
# Schule: Radstaender mit Raedern
g(441,253,''.join(f"<path d='M{-15+i*10},-6 V6' stroke='#6d7f8c' stroke-width='2.2' stroke-linecap='round'/>" for i in range(4))+"<path d='M-18,-7.5 H18' stroke='#6d7f8c' stroke-width='1.6'/>")
rad(431,254,'#2f7fc1'); rad(451,254,'#d6453d')
# Garten vor den Haeusern
g(37,170,f"<rect x='-15' y='-12' width='30' height='24' rx='2' fill='#b98b5a' {S1}/><rect x='-11.5' y='-8.5' width='23' height='17' fill='#f1dca6'/><path d='M-6,3 l4,-5 4,5 Z' fill='#e6c883' stroke='#b98b5a' stroke-width='.7'/><path d='M5,-4 l4,5' stroke='#d6453d' stroke-width='1.8' stroke-linecap='round'/><circle cx='4.6' cy='-4.4' r='1.8' fill='#d6453d'/>")
beet(180,687,34,11,2,('#7fc247','#69ae3a')); beet(180,701,34,11,2,('#8fcf56','#e8641b'))
# Trampolin im Garten links
A(f"<circle cx='96' cy='548' r='13' fill='#2f7fc1' {S1}/><circle cx='96' cy='548' r='9.4' fill='#26343f'/>")
# Baustoffmarkt: Holz, Sand, Kies
for i,(x,y) in enumerate(((704,558),(704,572),(704,586))):
    g(x,y,f"<rect x='-9' y='-5' width='22' height='10' fill='{('#d2a468','#c08c52','#dbb57f')[i]}' {S1}/><path d='M-9,-1.6 H13 M-9,1.7 H13' stroke='{INK}' stroke-width='.6'/><path d='M-4,-5 V5 M8,-5 V5' stroke='#47525b' stroke-width='1.4'/>")
# Schornsteine, Katze auf dem Dach, Blumen
for x,y in((200,30),(322,29),(446,30),(709,32),(822,29),(168,503),(262,497),(418,466),(518,503),(228,656),(418,656),(511,658),(694,190),(824,188)): schornstein(x,y)
g(396,473,f"<ellipse rx='4.6' ry='3.4' fill='#6b5a4e' stroke='{INK}' stroke-width='.8'/><circle cx='-4' cy='-1.6' r='2.3' fill='#6b5a4e' stroke='{INK}' stroke-width='.8'/><path d='M-5.8,-3 l-.2,-2 1.6,1 M-3.4,-3.8 l1.2,-1.6 .4,2' fill='#6b5a4e' stroke='{INK}' stroke-width='.7'/><path d='M4,1 q4,2 3,-3' fill='none' stroke='{INK}' stroke-width='1.7' stroke-linecap='round'/>")
for x,y,n in((54,250,7),(20,265,5),(300,24,0),(120,540,0),(186,556,5),(218,452,5),(280,520,5),(420,520,5),(396,548,0),(470,530,5),(660,560,6),(684,520,0),(636,500,5),(640,650,6),(810,500,6),(822,420,5),(764,240,5),(706,338,4),(812,336,6),(540,150,0),(156,258,4),(60,620,7),(40,440,5),(420,706,5),(546,676,4),(214,28,0),(396,48,4),(772,22,4),(48,90,6),(866,300,4)): blumen(x,y,n)
# ---------- Umland: fuellt breite und hohe Bildschirme
def pfad_punkte(d):
    z=re.findall(r'[MHVCA]|-?\d+\.?\d*',d); i=0; p=[]; x=y=0
    while i<len(z):
        k=z[i]; i+=1
        if k=='M': x,y=float(z[i]),float(z[i+1]); i+=2; p.append((x,y))
        elif k in'HV':
            zx,zy=(float(z[i]),y) if k=='H' else (x,float(z[i])); i+=1
            n=max(1,int(math.hypot(zx-x,zy-y)//8)); p+=[(x+(zx-x)*t/n,y+(zy-y)*t/n) for t in range(1,n+1)]; x,y=zx,zy
        elif k=='A': zx,zy=float(z[i+5]),float(z[i+6]); i+=7; p+=[(x+(zx-x)*t/12,y+(zy-y)*t/12) for t in range(13)]; x,y=zx,zy
        elif k=='C':
            a=[float(v) for v in z[i:i+6]]; i+=6
            for t in range(1,41):
                t/=40; u=1-t
                p.append((u**3*x+3*u*u*t*a[0]+3*u*t*t*a[2]+t**3*a[4],u**3*y+3*u*u*t*a[1]+3*u*t*t*a[3]+t**3*a[5]))
            x,y=a[4],a[5]
        else: raise ValueError(k)
    return p
strassen=[q for d,w in roads for q in pfad_punkte(d)]
frei=lambda x,y,ab:all((x-a)**2+(y-b)**2>ab*ab for a,b in strassen)
belegt=[]
def dorfhaus(x,y,w=50,h=33,zufahrt=None):
    if zufahrt: drive(*zufahrt)
    house(x,y,w,h); schornstein(x+w*.66,y+h*.42); belegt.append((x+w/2,y+h/2,w*.75))
for a in((-84,322,'u'),(-190,318,'u'),(-300,322,'u'),(-120,456,'o'),(-236,460,'o'),(-350,456,'o')):
    x,y,seite=a; dorfhaus(x,y,50,33,(x+18,y+36,14,372-y-36) if seite=='u' else (x+18,418,14,y-418))
for x,y in((900,50),(1010,46),(1130,52),(1230,48)): dorfhaus(x,y,50,33,(x+18,y+34,14,99-y-34))
for x,y in((930,182),(1050,186),(1180,180)): dorfhaus(x,y,50,33,(x+18,145,14,y-145))
for x,y in((1010,410),(1150,404)): dorfhaus(x,y,50,33,(x+18,381 if x<1100 else 375,14,30))
for x,y in((158,780),(372,770),(160,880),(372,884)): dorfhaus(x,y,44,34)
for x,y in((500,780),(640,790),(500,880),(640,894),(500,-90),(640,-100),(500,-200),(640,-210)): dorfhaus(x,y,44,34)
# Felder am Ortsrand
def feld(x,y,w,h,a,b):
    A(f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='6' fill='{a}' stroke='#8a9c3c' stroke-width='1.2'/>")
    for i in range(int(w//12)): line(x+9+i*12,y+6,x+9+i*12,y+h-6,b,3)
    belegt.append((x+w/2,y+h/2,math.hypot(w,h)/2))
feld(-380,520,220,170,'#e9cf6e','#dcbc4e'); feld(-380,60,240,170,'#c98f5c','#b67d4b'); feld(-300,740,250,190,'#9ccb52','#86b83f'); feld(930,540,240,170,'#e9cf6e','#dcbc4e'); feld(880,770,260,170,'#c98f5c','#b67d4b'); feld(-260,-240,260,160,'#9ccb52','#86b83f'); feld(170,-240,230,150,'#e9cf6e','#dcbc4e'); feld(860,-240,280,170,'#9ccb52','#86b83f')
zufall=random.Random(12)
for _ in range(2600):
    x,y=zufall.uniform(X0+10,X1-10),zufall.uniform(Y0+10,Y1-10); r=zufall.uniform(13,20)
    if -14<x<W+16 and -14<y<H+14: continue
    if not frei(x,y,r+34) or any((x-a)**2+(y-b)**2<(c+r+5)**2 for a,b,c in belegt): continue
    if len(belegt)>150: break
    tree(x,y,r); belegt.append((x,y,r+zufall.choice((0,4,16,26))))
defs=''.join(f"<image id='z{n}' width='100' height='100' href='data:image/svg+xml;base64,{b}'/>" for n,b in schilder.items())
svg=f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='{X0} {Y0} {X1-X0} {Y1-Y0}' width='{X1-X0}' height='{Y1-Y0}'><defs>{defs}</defs>"+'\n'.join(out)+"</svg>"
ziel=os.path.join(WURZEL,'app','bilder','stadtplan.svg')
open(ziel,'w',encoding='utf-8').write(svg); print(ziel,len(svg)//1024,'KB')
