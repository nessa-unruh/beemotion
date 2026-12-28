"""Trilha e efeitos do "Silêncio": tudo com o tempo do vídeo. Sintetizado, menos os sons curtos do kit e os CC0 (cachorro, ronco)."""
import sys,os,numpy as np
sys.path.insert(0,'.'); from _audio import le,grava,borda,SR
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
D=30.5;N=int(D*SR);R=np.random.default_rng(5);M=np.zeros((N,2));E=np.zeros((N,2));KIT='/tmp/kit/Kit-Diretor-de-Video/motor/sfx/';CC='/home/user/sil/som/'
hz=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*SR))/SR;db=lambda v:10**(v/20)
def fil(x,f,t='low',o=2): return sosfilt(butter(o,f,t,fs=SR,output='sos'),x,axis=0)
def poe(B,x,t,g=0,pan=0):
    x=np.asarray(x,float); x=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.2 if x.ndim==1 else x; i=int(t*SR)
    if i<0: x=x[-i:];i=0
    x=x[:max(0,N-i)];B[i:i+len(x)]+=x*db(g)
def ef(n,t,g=-12,dur=None,rate=1,pan=0,alinha=True,lp=None):
    x=le(KIT+n+'.mp3'); x=x/np.abs(x).max()
    if rate!=1: i=np.arange(0,len(x)-1,rate); x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    k=int(np.argmax(np.abs(x).max(1)>.35)) if alinha else 0
    if dur: x=x[:k+int(dur*SR)]
    if lp: x=fil(x,lp)
    x=borda(x.copy(),.002,min(.12,len(x)/SR/3)); poe(E,x,t-k/SR,g)
# ---------- instrumentos ----------
def pizz(m,d=.9,b=.45):   # corda dedilhada
    p=int(SR/hz(m)); x=R.uniform(-1,1,p); x=np.convolve(np.r_[x,x,x],np.ones(5)/5,'same')[p:2*p]; n=int(d*SR); y=np.zeros(n+p); y[:p]=x; y[:]=y
    for k in range(p,n,p-1): y[k:k+p-1]=(.5*(y[k-p+1:k]+np.r_[y[k-p+2:k],y[k-1]])*.985)[:len(y[k:k+p-1])]
    y=y[:n]; t=T(d)[:n]; c=np.sin(2*np.pi*hz(m)*t)*np.exp(-9*t); return (y*.8+c*b)*np.minimum(1,t/.002)
def tuba(m,d=.34):
    t=T(d); f=hz(m)*(1-.03*np.exp(-t*40)); ph=2*np.pi*np.cumsum(f)/SR; x=sum(np.sin(k*ph)/k**1.5*(1 if k<6 else .4) for k in range(1,10)); return x*np.minimum(1,t/.018)*np.exp(-3.2*t)*np.minimum(1,(d-t)/.05)*.5
def clar(m,d=.3):         # clarinete cômico
    t=T(d); v=1+.006*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.15); ph=2*np.pi*hz(m)*np.cumsum(v)/SR; x=sum(np.sin(k*ph)/k**1.25 for k in(1,3,5,7,9)); return x*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.04)*.3
def rhodes(m,d=2.6,v=1):
    t=T(d); f=hz(m); x=np.sin(2*np.pi*f*t+1.1*v*np.exp(-3.5*t)*np.sin(2*np.pi*f*t))+.16*np.sin(2*np.pi*f*4*t)*np.exp(-9*t); return x*np.exp(-1.25*t)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.2)*.4
def sino(m,d=1.6): t=T(d);f=hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-q*t) for k,a,q in((1,1,3),(2.76,.45,6),(5.4,.2,10)))*.35
t=T(.26);BUM=np.sin(2*np.pi*np.cumsum(48+120*np.exp(-t*34))/SR)*np.exp(-11*t);t=T(.05);CH=np.diff(R.normal(0,.3,len(t)+1))*np.exp(-85*t);t=T(.2);PAL=fil(R.normal(0,.6,len(t)),[900,4200],'band')*(np.exp(-26*t)+.7*np.exp(-26*np.maximum(0,t-.012)))
ESC=lambda x,d=.05:fil(R.normal(0,.5,int(d*SR)),[1800,7000],'band')*np.exp(-60*T(d))
# ---------- trilha ----------
B=60/124
# A 0-7.8: marcha sorrateira que cresce (ré menor)
bx=[38,45,38,45,41,45,38,45,43,46,43,46,45,40,45,37]; me=[(0,62),(.5,65),(1,69),(1.5,68),(2,69),(3,65),(4,67),(4.5,70),(5,69),(6,64),(7,61),(8,62),(8.5,65),(9,69),(9.5,72),(10,74),(11,72),(11.5,70),(12,69),(12.5,67),(13,65),(13.5,64),(14,62),(14.5,61),(15,62)]
n=int(7.75/B)
for k in range(n):
    u=k*B; f=u>=2.98; poe(M,tuba(bx[k%16]-(0 if k%2==0 else 0)),u,-7 if f else -12)
    for q in(50,53,57) if bx[k%16]<43 else (50,55,58): poe(M,pizz(q,.3),u+B/2,-15 if f else -19,.3)
    if f: poe(M,BUM if k%2==0 else PAL*.8,u,-6 if k%2==0 else -13); poe(M,CH,u+B/2,-12); poe(M,CH,u+B*.75,-17)
for q,m in me:
    if q*B<7.7: poe(M,pizz(m,.5),q*B,-8,-.2)
    if 2.95<q*B<7.7: poe(M,clar(m+12,.24),q*B,-14,.2)
# B 8.6-10.9: caixinha mágica
for i,m in enumerate([74,77,81,86,84,81,88,93]): poe(M,sino(m,1.2),8.62+i*.24,-17+i*.4,(-1)**i*.4); poe(M,pizz(m-12,.6),8.62+i*.24,-15)
# C 10.95-17.15: groove do produto (fá maior)
b2=60/112;t0=10.98;ac=[(41,(57,60,64,69)),(38,(57,60,65,69)),(46,(58,62,65,69)),(48,(58,60,64,67))]
for k in range(int(6.1/b2)+1):
    u=t0+k*b2; g,cs=ac[(k//2)%4]
    if u>17.05: break
    poe(M,BUM,u,-4); 
    if k%2: poe(M,PAL,u,-9)
    for h in(.25,.5,.75): poe(M,CH,u+h*b2,-13 if h==.5 else -19)
    tt=T(b2*.45);ba=lambda m:np.tanh(2.2*np.sin(2*np.pi*hz(m)*tt))*np.exp(-5*tt)*np.minimum(1,(tt[-1]-tt)/.02)*.5
    poe(M,ba(g),u,-6); poe(M,ba(g+12),u+.75*b2,-9)
    if k%2==0:
        for c in cs: poe(M,rhodes(c,.8),u+.5*b2,-15); poe(M,rhodes(c,.5),u+1.25*b2,-17)
    poe(M,pizz([81,84,88,86,81,77,79,84][k%8],.4),u+.5*b2,-13,.4); poe(M,pizz([88,81,84,89,84,82,84,88][k%8],.4),u+.75*b2,-16,-.4)
# D 18.9-24.9: música dentro do fone, macia
def lullaby(a,z,g):
    S=np.zeros((N,2)); b=60/72; prog=[(53,(60,64,69)),(50,(60,65,69)),(46,(58,62,65,69)),(48,(58,62,64,67))]; mel=[72,None,76,74,69,None,72,None,70,None,74,72,67,None,None,None]
    for k in range(int((z-a)/b)+1):
        u=a+k*b
        if k%2==0:
            f,cs=prog[(k//2)%4]; poe(S,rhodes(f-12,2.2),u,-9)
            for j,c in enumerate(cs): poe(S,rhodes(c,2.2),u+.03*j,-15,(-1)**j*.3)
        m=mel[k%16]
        if m: poe(S,rhodes(m+0,1.8),u+.02,-11,.15)
    e=np.interp(np.arange(N)/SR,[a-.01,a+.5,z-.1,z],[0,1,1,0]); return S*e[:,None]*db(g)
M+=lullaby(18.85,25.02,-3)
L=lullaby(26.2,30.5,-1); M+=L
for i,m in enumerate([77,81,84,89]): poe(M,sino(m,2),29.3+i*.09,-19,(-1)**i*.4)
# ---------- barulheira ----------
def furadeira(d,carga=0):
    t=T(d); f=(92+14*np.minimum(1,t/.12)-10*carga+3*np.sin(2*np.pi*3.1*t)+R.normal(0,1,len(t)).cumsum()*.004); ph=2*np.pi*np.cumsum(f)/SR
    x=np.tanh(2.6*(sum(np.sin(k*ph+k*k)/k**.7 for k in range(1,22))*.35)); mart=(.5+.5*np.sign(np.sin(2*np.pi*27*t)))*fil(R.normal(0,1,len(t)),[700,5200],'band'); ag=.22*np.sin(2*np.pi*(1900+60*np.sin(2*np.pi*13*t))*t)
    return fil(x*.55+mart*.9+ag,[110,9000],'band')*np.minimum(1,t/.04)*np.minimum(1,(d-t)/.03)*.55
def trombone(notas):      # (nota inicial, final, dur)
    f=np.concatenate([np.interp(T(d),[0,.09,d*.55,d],[a-3,a,a,b]) for a,b,d in notas]); en=np.concatenate([np.minimum(1,T(d)/.05)*np.minimum(1,(d-T(d))/.03) for a,b,d in notas]); t=np.arange(len(f))/SR
    ph=2*np.pi*np.cumsum(hz(f+.18*np.sin(2*np.pi*5.8*t)))/SR; br=.55+.45*en; x=sum(np.sin(k*ph)*np.exp(-((k-3.2)/(5.5*1))**2)/(k**.35) for k in range(1,20)); return np.tanh(1.5*x*en*.6)*.55*br
def cao(n,a,b):
    x=le(CC+n+'.wav').mean(1); x=x[int(a*SR):int(b*SR)]; x=x/np.abs(x).max(); return borda(x[:,None].copy(),.004,.05)[:,0]
FR=[(46,46,.33),(46,45,.33),(50,50,.33),(48,46,.33),(53,53,.33),(51,46,.33),(46,41,.62)]
poe(E,furadeira(1.68),1.34,-6,-.3); poe(E,furadeira(1.25,1),3.02,-5,-.5); poe(E,furadeira(3.5,1),4.27,-15,-.6)
poe(E,trombone(FR),4.42,-5,.45); poe(E,trombone(FR[:3]),7.02,-9,.45)
lat=cao('1-100032-A-0',2.2,2.62)
for tt_,g in((5.72,-5),(6.05,-6),(6.4,-5),(6.86,-8),(7.2,-8)): poe(E,lat,tt_,g,.1)
poe(E,trombone([(58,58,.12),(57,58,.5)]),6.8,-10,0)
# parede: o barulho volta abafado antes do fone
c=np.zeros((N,2)); Esalva=E; E=c; poe(E,furadeira(1.15,1),17.03,-7,-.4); poe(E,trombone(FR),16.9,-8,.4); poe(E,lat,17.3,-8);poe(E,lat,17.75,-8); k=np.interp(np.arange(N)/SR,[17.0,17.35,18.165,18.18],[0,1,1,0]); E=Esalva+fil(c,3800)*k[:,None]
# levanta a concha
c=np.zeros((N,2)); Esalva=E; E=c; poe(E,furadeira(1.3,1),24.98,-4,-.5); poe(E,trombone([(53,53,.3),(51,53,.3),(50,46,.35),(46,41,.4)]),24.98,-4,.5)
for q in(25.05,25.38,25.7,25.98): poe(E,lat,q,-5,.3)
k=np.interp(np.arange(N)/SR,[25.0,25.015,26.17,26.185],[0,1,1,0]); E=Esalva+c*k[:,None]
# ---------- efeitos ----------
ron=le(CC+'1-20545-A-28.wav').mean(1)[:int(1.0*SR)]; ron=ron/np.abs(ron).max(); ron=borda(ron[:,None].copy(),.08,.12)[:,0]
poe(E,ron[:int(.62*SR)]*np.minimum(1,(.62-T(.62))/.1),.0,-6); poe(E,ron[:int(.4*SR)]*np.minimum(1,(.4-T(.4))/.08),.98,-6)
t=T(.95); poe(E,fil(R.normal(0,1,len(t)),90)*3*(t/.95)**1.6,.42,-6)
ef('heavy_slam',1.36,-4);ef('brick_crumble',1.38,-6,1.3);ef('boing',1.46,-13);ef('swoosh_fast',2.1,-10)
ef('whoosh',3.0,-11);ef('thud',3.14,-9);ef('whoosh',4.24,-12,rate=1.12);ef('thud',4.4,-10);ef('swoosh_fast',5.46,-12)
ef('hit',6.77,-8);ef('sub_boom',6.77,-8)
ef('cricket',7.95,-22,.55,alinha=False)
t=T(.26); poe(E,np.sin(2*np.pi*np.cumsum(1750-3400*t)/SR)*np.minimum(1,t/.05)*.3,8.29,-13)
ef('heavy_slam',8.56,-7);ef('crumple',8.58,-15,.4);ef('pop',9.08,-16);ef('shimmer_rise',9.76,-10);ef('choir_aah',9.8,-17,1.1,alinha=False);ef('riser',9.95,-13,.98,alinha=False)
ef('reveal',10.97,-12,1.4);ef('spin',11.05,-16,.7);ef('whoosh',11.95,-11)
ef('swoosh_fast',12.22,-8);ef('layer_drop',12.27,-12)
for q,s,g in((12.58,'whoosh_soft',-13),(13.36,'whoosh_soft',-12),(14.36,'whoosh_soft',-12),(15.46,'whoosh_soft',-12)): ef(s,q-.08,g); ef('label_tick',q+.06,-11)
ef('click',13.5,-15);ef('ping',14.6,-19);ef('heavy_slam',16.55,-5);ef('click',16.55,-7);ef('sparkle_magic',16.6,-12)
ef('swoosh_fast',17.2,-11);ef('click',17.44,-10);ef('thud',18.17,-9,.2)
t=T(.5); poe(E,np.sin(2*np.pi*np.cumsum(70*np.exp(-t*2)+30)/SR)*np.exp(-8*t),18.17,-6)
ef('brick_crumble',21.18,-24,1.6,lp=260);ef('sub_boom',21.17,-17,1.2,lp=120)
poe(E,pizz(69,.5),24.12,-13);poe(E,pizz(76,.5),24.36,-13);ef('swoosh_fast',24.95,-12);ef('click',26.18,-8);poe(E,np.sin(2*np.pi*np.cumsum(70*np.exp(-T(.5)*2)+30)/SR)*np.exp(-8*T(.5)),26.18,-8)
t=T(.95); poe(E,fil(R.normal(0,1,len(t)),[2300,8500],'band')*np.minimum(1,t/.12)*np.minimum(1,(.95-t)/.45)**1.5,27.88,-14)
poe(E,fil(ron,1500)*.8,28.95,-19);ef('chime',29.35,-22)
# silêncio de verdade: rabo curto na parada, e nada logo depois do fone
ir=R.normal(0,1,(int(.9*SR),2))*np.exp(-6.5*np.arange(int(.9*SR))/SR)[:,None]; ir=fil(ir,[250,5000],'band'); ir/=np.sqrt((ir**2).sum(0))
for X,q in((M,.10),(E,.12)):
    w=np.stack([fftconvolve(X[:,c],ir[:,c])[:N] for c in(0,1)],1); X+=w*q*1.4
sec=np.interp(np.arange(N)/SR,[18.2,18.26,18.75,18.8],[1,.0,.0,1]); M*=sec[:,None];E*=sec[:,None]
r=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)
for a,b in((0,1.3),(1.35,3),(3,7.7),(8.6,10.9),(11,17),(17.2,18.1),(18.9,21),(21.2,24),(25,26.1),(26.5,30.4)): print(f'{a:5}-{b:<5} trilha {r(M,a,b):6.1f} efeitos {r(E,a,b):6.1f} pico {np.abs(M+E)[int(a*SR):int(b*SR)].max():.2f}')
X=M*db(-3)+E; X=X/np.abs(X).max()*.98; X[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]
from _audio import *
import subprocess,re
o='silencio/mix.wav';med=lambda:(lambda e:(float(re.findall(r'I:\s+(-?[\d.]+)',e)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+)',e)[-1])))(subprocess.run(['ffmpeg','-hide_banner','-i',o,'-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr)
G=0
for _ in range(8):
    grava(o,X,f'volume={G}dB,aresample=192000,alimiter=limit=0.72:level=false:attack=3:release=60,aresample={SR}');I,P=med()
    if abs(I+14)<.12: break
    G+=-14-I
print('LUFS',I,'pico',P,'ganho',round(G,1))
