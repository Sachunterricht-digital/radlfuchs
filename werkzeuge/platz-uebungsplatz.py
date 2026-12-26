"""Zeichnet den Verkehrsübungsplatz für das Freie Feld: app/bilder/platz-uebungsplatz.svg.
Erfundener Platz in der Machart der Jugendverkehrsschulen: Rundkurs, Ampelkreuzung, Kreisverkehr, Radweg, Zebrastreifen,
Übungsfläche mit Hütchen. Kein Nachbau eines bestimmten Platzes. 20 Einheiten sind 3 m, Mitte 0,0, oben ist Norden.

Aufruf: python3 werkzeuge/platz-uebungsplatz.py [--vorschau]   (Vorschau: mit Schildern, Ampeln und Figuren)
"""
import os,math,sys,random  # Schriftzug: pip install fonttools brotli
W=os.path.dirname(os.path.abspath(__file__))
KOPF=open(W+'/platz.py',encoding='utf-8').read().split("# ---------- Wege, die unter dem Gehweg beginnen")[0]
n=dict(__file__=W+'/platz.py'); exec(KOPF,n); globals().update({k:v for k,v in n.items() if not k.startswith('__')})
VORSCHAU='--vorschau' in sys.argv
# ---------- Maße: Mittellinien des Rundkurses, Kreuzung C, Kreisverkehr K
LX,LY,ECK=275,165,70; CX,KX=-130,110
H,GW,EB=24,37,15        # halbe Fahrbahn, Außenkante Gehweg, Ausrundung der Einmündungen
RA,RI=66,28             # Kreisverkehr: außen, Insel
RW0,RW1=LY-H-13,LY-H    # Radweg an der Nordseite der unteren Straße
X0,X1=22,-196         # hier beginnt und endet er, Fahrtrichtung ist links
def ring(h): return f"M{-LX+ECK},{-LY} H{LX-ECK} A{ECK},{ECK} 0 0 1 {LX},{-LY+ECK} V{LY-ECK} A{ECK},{ECK} 0 0 1 {LX-ECK},{LY} H{-LX+ECK} A{ECK},{ECK} 0 0 1 {-LX},{LY-ECK} V{-LY+ECK} A{ECK},{ECK} 0 0 1 {-LX+ECK},{-LY} Z"
ARME=[f"M{CX},{-LY} V{LY}",f"M{KX},{-LY} V{LY}",f"M{-LX},0 H{LX}"]
def ecke(x,y,sx,sy,h,r,f): # füllt die Ausrundung in der Ecke zweier Fahrbahnränder; sx,sy zeigen in die Grünfläche
    A(f"<path d='M{x},{y} h{sx*r} A{r},{r} 0 0 {1 if sx*sy<0 else 0} {x},{y+sy*r} Z' fill='{f}'/>")
KNICK=[] # alle Ecken: Schnittpunkte der Mittellinien und Richtungen in die Grünflächen
for x in(CX,KX):
    for sx in(-1,1): KNICK+=[(x,-LY,sx,1),(x,LY,sx,-1)]
for sy in(-1,1): KNICK+=[(-LX,0,1,sy),(LX,0,-1,sy)]+[(CX,0,sx,sy) for sx in(-1,1)]
def strassen(h,f,r):
    path(ring(0),2*h,f)
    for d in ARME: path(d,2*h,f)
    A(f"<circle cx='{KX}' r='{RA+h-H}' fill='{f}'/>")
    for x,y,sx,sy in KNICK: ecke(x+sx*(h-.5),y+sy*(h-.5),sx,sy,h,r+.5,f)
    for sx in(-1,1): # Ausrundung am Kreisverkehr
        for sy in(-1,1):
            for t in(0,1):
                b,rr,ro=h,RA+h-H,r+3; a=math.sqrt((rr+ro)**2-(b+ro)**2); q=rr/(rr+ro); X,Y=(b+ro)*q,a*q
                p=[(b-1,Y-8),(X,Y),(b,a),(b-1,a)]
                if t: p=[(v,u) for u,v in p]
                p=[(KX+sx*u,sy*v) for u,v in p]; fl=1 if (sx*sy>0)!=bool(t) else 0
                A(f"<path d='M{p[0][0]:.2f},{p[0][1]:.2f} L{p[1][0]:.2f},{p[1][1]:.2f} A{ro},{ro} 0 0 {1-fl} {p[2][0]:.2f},{p[2][1]:.2f} L{p[3][0]:.2f},{p[3][1]:.2f} Z' fill='{f}'/>")
# ---------- Übungsfläche, Vorplatz und Zufahrt liegen unter dem Gehweg
HELL='#8b959f'
rect(-262,-292,236,78,HELL,6,f"stroke='{INK}' stroke-width='1.5'")
rect(2,-250,258,36,'#cfc9c6',5,"stroke='#a79f9b' stroke-width='1.2'")
rect(76,-220,20,24,KERB); rect(-26.5,-241,29,16,KERB)   # Fußweg führt seitlich versetzt zum Zebrastreifen; Weg zur Übungsfläche
rect(168,-220,28,56,HELL)
for x in(168,196): line(x,-217,x,-200,INK,1.5)
strassen(GW,KERB,4); path(ring(0),2*GW,KERB)
rect(CX+GW-1,RW0-13,X0-CX-GW+14,16,KERB,4); rect(X1-4,RW0-13,CX-GW-X1+5,16,KERB,4) # Gehweg hinter dem Radweg
strassen(H+1.5,INK,EB-1.5); strassen(H,ASPH,EB)
line(168,-LY-H-.75,196,-LY-H-.75,'#c9b793',1.5) # abgesenkter Bordstein an der Ausfahrt
# ---------- Radweg neben der unteren Straße, Furt über die Einmündung
ROT='#d9826b'
A(f"<path d='M{X0+17},{RW1} L{X0},{RW0} H{CX+H+EB-3} V{RW1} Z' fill='{ROT}'/><path d='M{CX-H-EB+3},{RW0} H{X1} L{X1-17},{RW1} H{CX-H-EB+3} Z' fill='{ROT}'/>")
path(f"M{X0+17},{RW1} L{X0},{RW0} H{CX+H+EB-3} M{CX-H-EB+3},{RW0} H{X1} L{X1-17},{RW1}",1.5,INK); path(f"M{X0-3},{RW1} H{CX+H+EB-3} M{CX-H-EB+3},{RW1} H{X1+3}",1.5,INK)
rect(CX-H-EB+3,RW0,2*(H+EB-3),13,ROT)
for y in(RW0+.9,RW1-.9): path(f"M{CX+H+EB-3},{y} H{CX-H-EB+3}",1.9,'#fff',"stroke-dasharray='3.6 1.8'")
def radpiktogramm(x,y,r=0): g(x,y,"<g transform='scale(.66)' fill='none' stroke='#fff' stroke-width='2'><circle cx='-7' cy='2' r='5'/><circle cx='7' cy='2' r='5'/><path d='M-7,2 L-2,-6 H5 L7,2 M-2,-6 L1,2 H-7 M5,-6 L4,-9 H7'/></g>",r)
# ---------- Mittellinien
DA="stroke-dasharray='13 9'"; ZX=34 # Mitte des Zebrastreifens
m=H+EB+3
path(f"M{CX-m},{-LY} H{-LX+ECK} A{ECK},{ECK} 0 0 0 {-LX},{-LY+ECK} V{-m}",2,'#fff',DA)
path(f"M{-LX},{m} V{LY-ECK} A{ECK},{ECK} 0 0 0 {-LX+ECK},{LY} H{KX-m}",2,'#fff',DA)
path(f"M{KX+m},{LY} H{LX-ECK} A{ECK},{ECK} 0 0 0 {LX},{LY-ECK} V{m}",2,'#fff',DA)
path(f"M{LX},{-m} V{-LY+ECK} A{ECK},{ECK} 0 0 0 {LX-ECK},{-LY} H{KX+m}",2,'#fff',DA)
path(f"M{CX+m},{-LY} H{ZX-62}",2,'#fff',DA); path(f"M{ZX-58},{-LY} H{ZX-14} M{ZX+14},{-LY} H{KX-m}",2,'#fff')
for y0,y1 in((-LY+m,-62),(62,RW0-10)): path(f"M{CX},{y0} V{y1}",2,'#fff',DA)
path(f"M{-LX+m},0 H{CX-62} M{CX+62},0 H{KX-RA-6}",2,'#fff',DA)
path(f"M{KX},{-LY+m} V{-RA-6} M{KX},{RA+6} V{LY-m} M{KX+RA+6},0 H{LX-m}",2,'#fff',DA)
# Haltlinien an der Ampel, Zeichen 294
for w in range(4): A(f"<path transform='translate({CX} 0) rotate({w*90})' d='M1,62 H{H-1}' stroke='#fff' stroke-width='3.4'/>")
# Wartelinien, Zeichen 341: Kreisverkehr und die beiden Einmündungen in die Vorfahrtstraße
WL="stroke-dasharray='3.6 1.8'"
for w in range(4):
    p=[(KX+0,0)]; a0,a1=math.asin(1/(RA+1)),math.asin((H+3)/(RA+1)); q=[((RA+1)*math.sin(a),(RA+1)*math.cos(a)) for a in(a0,a1)]
    A(f"<path transform='translate({KX} 0) rotate({w*90})' d='M{q[0][0]:.1f},{q[0][1]:.1f} A{RA+1},{RA+1} 0 0 0 {q[1][0]:.1f},{q[1][1]:.1f}' fill='none' stroke='#fff' stroke-width='3.2' {WL}/>")
path(f"M{CX-1},{RW0-5} H{CX-H+1-1}",3.2,'#fff',WL); path(f"M{KX-1},{LY-H-1.5} H{KX-H-6}",3.2,'#fff',WL)
# Zebrastreifen, Zeichen 293: Balken 0,5 m
for i in range(7): rect(ZX-13,-LY-H+1.7+i*6.86,26,3.43,'#fff')
# Mittelinsel
A(f"<circle cx='{KX}' r='{RI+4}' fill='#a39a93' stroke='{INK}' stroke-width='1.5'/><circle cx='{KX}' r='{RI-2}' fill='#8fcb52' stroke='{INK}' stroke-width='1.3'/>")
for x,y,r in((-306,-286,14),(-300,-252,11),(-8,-292,12),(296,-290,14),(300,-206,15),(276,-196,10),(-306,-196,15),(-280,-202,9),(-308,198,15),(-280,206,10),(306,196,15),(278,206,10),(-308,40,0),(140,-300,0)):
    if r: tree(x,y,r)
tree(KX,-1,14); blumen(KX-15,12,3,4); blumen(KX+15,12,3,4)
# ---------- Übungsfläche: Slalom, Spurgasse, Zielbremsen, Kreis
def huetchen(x,y): A(f"<g transform='translate({x} {y})' stroke='{INK}' stroke-width='.9'><rect x='-4.6' y='-4.6' width='9.2' height='9.2' rx='1.6' fill='#e8641b'/><circle r='3.3' fill='#fff'/><circle r='1.9' fill='#f07a28'/></g>")
SL=[-232+i*42 for i in range(4)] # Slalom: gut 6 m Abstand
wo=lambda x:-272+10*math.cos((x-SL[0])/42*math.pi)
path("M"+" L".join(f"{x},{wo(x):.1f}" for x in range(-252,-92,3)),1.4,'#fff',"stroke-dasharray='4 4'")
for x in SL: huetchen(x,-272)
path("M-246,-243 H-150 M-246,-229 H-150",2,'#f4c20d')
for i in range(5): huetchen(-246+i*24,-250); huetchen(-246+i*24,-222)
for r_ in(24,): A(f"<circle cx='-62' cy='-253' r='{r_}' fill='none' stroke='#fff' stroke-width='2'/><circle cx='-62' cy='-253' r='{r_-12}' fill='none' stroke='#fff' stroke-width='2'/>")
rect(-134,-246,26,18,'none',1,"stroke='#f4c20d' stroke-width='2'"); path("M-134,-237 H-108",1.4,'#f4c20d')
# ---------- Haus, Unterstand mit Rädern
def schrift(t,x,y,h,f): # als Umrisse, damit sie auch ohne Schriftdatei erscheint
    from fontTools.ttLib import TTFont; from fontTools.pens.svgPathPen import SVGPathPen
    F=TTFont(WURZEL+'/app/fonts/Poppins-700.woff2'); G=F.getGlyphSet(); C=F.getBestCmap(); k=h/F['head'].unitsPerEm; q=''; b=0
    for c in t:
        gl=G[C[ord(c)]]; p=SVGPathPen(G); gl.draw(p); q+=f"<path transform='translate({b} 0)' d='{p.getCommands()}'/>"; b+=gl.width
    A(f"<g transform='translate({x-b*k/2:.1f} {y}) scale({k:.5f} {-k:.5f})' fill='{f}'>{q}</g>")
schrift('Verkehrsübungsplatz',86,-225,14.5,'#1f5b69'); house(20,-290,104,36,False); schornstein(52,-276)
def rad(x,y,f,r=0): g(x,y,f"<rect x='-1.3' y='-11' width='2.6' height='9' rx='1.3' fill='{INK}'/><rect x='-1.3' y='3' width='2.6' height='9' rx='1.3' fill='{INK}'/><path d='M0,-7 V6' stroke='{f}' stroke-width='2.2'/><path d='M-4.6,-5.4 H4.6' stroke='{INK}' stroke-width='1.6' stroke-linecap='round'/><ellipse cy='3' rx='2' ry='3' fill='{INK}'/>",r)
rect(146,-289,102,20,'#e9b48f',2,f"stroke='{INK}' stroke-width='1.5'")
for i in range(1,8): line(146+i*12.75,-289,146+i*12.75,-269,'#c98d63',1.2)
for i in range(8): rad(154+i*12.4,-257,('#2f7fc1','#d8584d','#3f9d5a','#f4a51c')[i%4])
# ---------- Grünflächen
def bank(x,y,rot=0): g(x,y,f"<path d='M-9,-5 V6 M9,-5 V6' stroke='#47525b' stroke-width='2'/>"+''.join(f"<rect x='-12' y='{-5+i*3.4}' width='24' height='2.7' rx='.8' fill='#b98b5a' stroke='{INK}' stroke-width='.7'/>" for i in range(3)),rot)
rect(ZX-16,-LY+GW-4,38,30,KERB,5); bank(ZX+3,-LY+GW+16)
for x,y,r in((-226,-112,13),(-186,-92,13),(-196,-54,9),(-80,-84,15),(-54,-106,11),(-22,-62,14),(196,-108,13),(222,-88,12),(214,-116,9),
  (-206,62,11),(-222,84,10),(-66,64,14),(-34,84,14),(-8,72,12),(206,62,13),(224,92,15),(192,100,12)): tree(x,y,r)
for x,y in((-184,-66),(-206,-120),(-48,-72),(10,-78),(182,-92),(222,-112),(-184,62),(-202,100),(-88,90),(-22,56),(8,98),(186,70),(212,118)): blumen(x,y)
# ---------- Zaun rundum mit Tor, dahinter Wiese und Bäume
ZA=(-330,-312,330,222)
def zaun(x0,y0,x1,y1):
    line(x0,y0,x1,y1,INK,2.6); line(x0,y0,x1,y1,'#d9e2e6',1.2); l=math.hypot(x1-x0,y1-y0); k=max(1,round(l/22))
    for i in range(k+1): A(f"<circle cx='{x0+(x1-x0)*i/k:.1f}' cy='{y0+(y1-y0)*i/k:.1f}' r='2.3' fill='#d9e2e6' stroke='{INK}' stroke-width='1'/>")
rect(262,-262,300,26,KERB)
zaun(ZA[0],ZA[1],ZA[2],ZA[1]); zaun(ZA[0],ZA[3],ZA[2],ZA[3]); zaun(ZA[0],ZA[1],ZA[0],ZA[3]); zaun(ZA[2],ZA[1],ZA[2],-264); zaun(ZA[2],-234,ZA[2],ZA[3])
z=random.Random(4); da=[]
for _ in range(1200):
    x,y,r=z.uniform(-505,505),z.uniform(-505,505),z.uniform(13,20)
    if ZA[0]-r-9<x<ZA[2]+r+9 and ZA[1]-r-9<y<ZA[3]+r+9 or x>320 and abs(y+249)<20+r or any((x-a)**2+(y-b)**2<(c+r+4)**2 for a,b,c in da): continue
    tree(x,y,r); da.append((x,y,r+z.choice((0,6,18,30))))
# ---------- Vorschau: feste Schilder, Ampeln, Beispielfiguren
defs=''
if VORSCHAU:
    import base64,re
    B=os.path.join(WURZEL,'app','bilder'); sch={}
    def schild(nr,x,y,s=20):
        if nr not in sch: sch[nr]=base64.b64encode(re.sub(r'<metadata.*?</metadata>','',open(f'{B}/schilder/Zeichen_{nr}.svg',encoding='utf-8').read(),flags=re.S).encode()).decode()
        A(f"<use href='#z{nr}' transform='translate({x-s/2} {y-s/2}) scale({s/100})'/>")
    def ampel(x,y,f):
        rect(x-5,y-11.5,10,23,'#1c2730',2.8,"stroke='#fff' stroke-width='1'")
        for i,(c,k) in enumerate((('#e5342b','rot'),('#f4c20d','gelb'),('#3fb54a','gruen'))): A(f"<circle cx='{x}' cy='{y-7+i*7}' r='2.9' fill='{c if k==f else '#47525b'}'/>")
    for x,y,f in((CX-46,-47,'gruen'),(CX+46,47,'gruen'),(CX-47,46,'rot'),(CX+47,-46,'rot')): ampel(x,y,f)
    for sx,sy in((56,82),(-56,-82),(82,-56),(-82,56)): schild('205',KX+sx,sy-9); schild('215',KX+sx,sy+10,18)
    schild('205',CX-47,RW0-25); schild('205',KX-47,LY-H-22)
    schild('301',CX-56,LY+45); schild('301',KX-56,LY+45); schild('301',KX+56,LY-46); schild('301',CX+62,RW0-24)
    schild('350-10',ZX-24,-LY+45); schild('350-10',ZX+24,-LY-45); schild('237',X0+8,RW0-24)
    F=open(WURZEL+'/app/js/figuren.js',encoding='utf-8').read(); KR=re.search(r'KIND_RAD = `(.*?)`',F,re.S).group(1); KF=re.search(r'KIND_FUSS = `(.*?)`',F,re.S).group(1)
    FUCHS=re.search(r'FUCHS_OBEN\s*=\s*`(.*?)`',open(WURZEL+'/app/js/karte.js',encoding='utf-8').read(),re.S).group(1)
    def kind(x,y,w,f=None): t=KR if not f else KR.replace('#3b8fd1',f); g(x,y,re.sub(r'<svg [^>]*>',"<svg x='-20' y='-24' width='40' height='48' viewBox='-20 -24 40 48'>",t),w)
    def fuss(x,y,w): g(x,y,re.sub(r'<svg [^>]*>',"<svg x='-7.5' y='-7.5' width='15' height='15' viewBox='-10 -10 20 20'>",KF),w)
    kind(CX-62-26,13,90,'#d8584d'); kind(CX-13,-88,180); kind(KX+44*math.sin(.5),44*math.cos(.5),90-28,'#3f9d5a'); kind(LX+13,60,0,'#8e5bb5'); kind(-211,wo(-211),90-math.degrees(math.atan(10*math.pi/42)),'#f4c20d'); kind(ZX-40,-LY+13,90)
    fuss(ZX,-LY+4,180); g(-22,RW0+6.5,re.sub(r'<svg [^>]*viewBox="([^"]*)"[^>]*>',lambda m:f"<svg x='-11.75' y='-14.1' width='23.5' height='28.2' viewBox='{m[1]}'>",FUCHS),270)
    defs='<defs>'+''.join(f"<image id='z{k}' width='100' height='100' href='data:image/svg+xml;base64,{v}'/>" for k,v in sch.items())+'</defs>'
radpiktogramm(-64,RW0+6.5)
vb='-342 -326 684 562' if VORSCHAU else f'{-R} {-R} {2*R} {2*R}'
svg=f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='{vb}'>"+defs+'\n'.join(out)+"</svg>"
ziel=sys.argv[-1] if sys.argv[-1].endswith('.svg') else os.path.join(WURZEL,'app','bilder','platz-uebungsplatz.svg')
open(ziel,'w',encoding='utf-8').write(svg); print(ziel,len(svg)//1024,'KB')
