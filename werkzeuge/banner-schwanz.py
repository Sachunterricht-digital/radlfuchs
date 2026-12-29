# Zerlegt app/bilder/banner.webp für den wippenden Schwanz: Asphalt dahinter, Schwanz, Gepäckträger davor.
# Nur neu laufen lassen, wenn sich banner.webp ändert: python3 werkzeuge/banner-schwanz.py
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S='app/bilder/'
X0,Y0,X1,Y1=920,360,1130,530          # Ausschnitt in Bildpunkten von banner.webp
A=np.asarray(Image.open(S+'banner.webp').convert('RGB')).astype(float)
B=A[Y0:Y1,X0:X1]; h,w=B.shape[:2]
yy,xx=np.mgrid[Y0:Y1,X0:X1]
lum=B@[.299,.587,.114]
RACK=501; BEIN=1104
frei=(yy<RACK-1)&(xx<BEIN)
lab,_=nd.label((lum>95)&frei)
innen=nd.binary_fill_holes(lab==lab[430-Y0,960-X0])
d=nd.distance_transform_edt(~innen)
dunkel=(lum<120)&(d<9)&frei
lab,_=nd.label(dunkel|innen); kern=lab==lab[430-Y0,960-X0]
weg=nd.binary_dilation(kern,iterations=7)&(yy<RACK+1)&(xx<BEIN+1)
# Asphalt: glatte Fortsetzung vom Rand des Lochs, nur asphaltfarbene Randpunkte zählen
hell=(lum>205)&(np.ptp(B,axis=2)<30)&~nd.binary_dilation(lum<150,iterations=5)&~weg&(yy>358)
Q=np.stack([np.ones(h*w),(xx-1000).ravel()/100,(yy-440).ravel()/100,((xx-1000).ravel()/100)**2,((xx-1000)*(yy-440)).ravel()/1e4,((yy-440).ravel()/100)**2],1)
m=hell.ravel(); C,*_=np.linalg.lstsq(Q[m],B.reshape(-1,3)[m],rcond=None)
glatt=(Q@C).reshape(h,w,3)
# Abweichung am Rand weich ausklingen lassen
rest=np.where(hell[...,None],B-glatt,0); g=nd.gaussian_filter(hell.astype(float),7)
aus=np.stack([nd.gaussian_filter(rest[...,k],7)/(g+.02) for k in range(3)],2)
grund=glatt+aus
# Schwanz
rand=np.median(B[(lum<45)&kern],axis=0)
a=np.clip(((grund-B)@(grund.mean((0,1))-rand))/((grund-rand)@(grund.mean((0,1))-rand)),0,1)
innen2=nd.binary_dilation(innen,iterations=3)&kern
alpha=np.where(innen2,1,np.where(nd.binary_dilation(kern,iterations=2)&frei,np.clip((a-.06)/.88,0,1),0))
farbe=np.where(innen2[...,None],B,np.where((a>.9)[...,None],B,rand))
# unter dem Gepäckträger weiterzeichnen
z=RACK-4-Y0
for y in range(z+1,RACK+11-Y0):
    s=1.12*(y-z); xs=np.arange(w)-s
    for k in range(3): farbe[y,:,k]=np.interp(xs,np.arange(w),farbe[z,:,k])
    alpha[y]=np.interp(xs,np.arange(w),alpha[z])
for y in range(h):                      # rechts unter das Bein
    farbe[y,BEIN-1-X0:]=farbe[y,BEIN-2-X0]; alpha[y,BEIN-1-X0:]=alpha[y,BEIN-2-X0]
alpha[RACK+11-Y0:]=0; alpha[:,BEIN+8-X0:]=0
# Davor: alles, was nicht Schwanz ist, wo der Schwanz hinwandern kann
vorn=np.where((yy>=RACK)|(xx>=BEIN),1.,0.)
vorn[(yy==RACK-1)&(xx>=980)&(xx<1096)]=1
vorn[(yy>518)|(xx>1118)|(yy<470)|(xx<964)]=0
def aus_(name,rgb,al):
    rgb=np.where((al>0)[...,None],rgb,0)
    voll=np.zeros(A.shape[:2]+(4,),'uint8'); voll[Y0:Y1,X0:X1]=np.dstack([np.clip(rgb,0,255),al*255]).round()
    Image.fromarray(voll).save(S+name,'WEBP',lossless=True,quality=100,method=6)
aus_('banner-schwanz-grund.webp',grund,np.clip(nd.gaussian_filter(weg.astype(float),1.2)*1.0,0,1)*(vorn<1)*1.0)
aus_('banner-schwanz.webp',farbe,alpha)
aus_('banner-schwanz-davor.webp',B,vorn)
