# Código original do exemplo, em Python. Não roda aqui: leia para ver tempos, curvas, recortes e números. O equivalente em cenas.js está no ESTUDO.md.

# ======== film2.py ========
# versao completa (15 s): planos, fala com boca sincronizada, texto na tela
import json,sys,subprocess,cv2,numpy as np
import film as F
from PIL import Image,ImageDraw,ImageFont
from film import D,H,W,OW,OH,xx,yy,ss,key,spring,g,layer,over,ox,oy,vig,GR,DU
TL=json.load(open('tl.json'));MO=TL['M'];N=450;FPS=30
F.T_UP,F.T_BITE,F.T_DN,F.T_HOLD,F.T_POP=5.63,5.97,6.86,7.28,8.10
UP,BITE,DN,HOLD,POP=F.T_UP,F.T_BITE,F.T_DN,F.T_HOLD,F.T_POP
WINKS=[(10.72,11.2),(14.38,14.8)];PT=13.10
def bk(t):return[(t,'half'),(t+.034,'closed'),(t+.134,'half'),(t+.2,'open')]
F.EY=[(0,'open')]+[(1.14,'down'),(1.80,'open')]+bk(2.22)+[(2.56,'half'),(2.6,'down'),(3.3,'closed'),(5.8,'sq'),(7.30,'closed'),(8.03,'half'),(8.10,'wide'),(8.70,'half'),(8.734,'closed'),(8.8,'half'),(8.84,'wide'),(9.5,'open')]+bk(9.95)+bk(11.95)+bk(12.92)+[(13.72,'wide'),(14.25,'open')]
F.head=lambda t:(key(t,[(-1,-2.4),(0,-2.2),(.36,-1.),(.75,2.2),(1.2,1.6),(1.6,3.),(2.3,-1.2),(2.6,1.),(3.1,3.2),(4.9,2.6),(5.45,-1.8),(5.65,-1.2),(5.97,1.),(6.6,-1.4),(7.2,1.),(7.6,2.4),(7.95,-1.),(8.10,1.),(8.22,-3.),(8.9,-2.),(9.4,1.),(9.55,-2.),(10.2,1.6),(10.7,1.),(10.86,4.2),(11.2,3.6),(11.42,-1.),(11.8,2.4),(12.3,-2.4),(12.8,-1.),(13.08,1.5),(13.25,-2.6),(13.7,-1.),(13.86,2.4),(14.3,1.),(14.5,4.),(15.2,3.)])+spring(t,PT,1.4),
  key(t,[(-1,0),(.36,-3),(.5,4),(1.1,0),(1.55,7),(2.3,-2),(3.1,8),(4.9,7),(5.45,-13),(5.65,-9),(5.97,9),(6.15,4),(6.8,6),(7.28,2),(8.05,7),(8.2,-16),(8.5,-6),(9.5,0),(9.6,5),(10.4,-3),(10.74,5),(11.3,0),(11.55,4),(12.2,-4),(12.8,0),(13.06,9),(13.2,-10),(13.72,-2),(13.8,-13),(14.2,-3),(14.45,3),(15.2,0)])+1.6*np.sin(t*2.3)+(5*np.sin((t-6.2)*2*np.pi*4) if 6.2<t<6.85 else 0)+(2.6*np.sin((t-7.3)*2*np.pi*2.6) if 7.3<t<8.03 else 0))
F.yaw=lambda t:key(t,[(-1,-9),(0,-8),(.7,6),(1.6,9),(2.3,-7),(3.1,7),(4.9,6),(5.45,-3),(5.97,0),(7.28,0),(7.5,7),(7.9,-6),(8.10,0),(8.22,-9),(9.4,-6),(9.6,7),(10.3,-7),(10.72,-3),(10.9,10),(11.4,6),(11.8,-8),(12.5,7),(13.06,3),(13.3,-7),(14.35,-3),(14.55,10),(15.2,7)])
F.wind=lambda t:.55+.9*g(t,.3,.4)+.5*g(t,2.4,.4)+.6*g(t,5.2,.4)+.8*g(t,6.15,.25)+1.1*g(t,8.35,.35)+.6*g(t,10.9,.3)+.5*g(t,11.6,.3)+1.*g(t,13.3,.35)+.5*g(t,14.5,.3)
# impulso vertical do cabelo nos acentos
HK=[(-1,0)]
for c,a in((5.99,9),(8.13,-20),(10.8,8),(13.16,-14),(13.8,-9)):HK+=[(c-.1,0),(c,a),(c+.25,-a*.6),(c+.55,0)]
HK.append((16,0))
def hairfield(t):
    k0=F.key;r,y=F.head(t);r2,y2=F.head(t-.10);r3,_=F.head(t-.2);hw=F.hw;dep=F.dep;side=F.side
    a,b=F.rot(r,y,xx,yy,1-hw);c,d=F.rot(r2,y2,xx,yy,hw*(1-.45*dep));e=(r3-r)*3.2*hw*dep
    dx=a+c+e;dy=b+d;v=F.wind(t);ph=t*2*np.pi
    dx=dx+hw*v*(13*np.sin(ph*.62-yy/210-side*1.1)+5*dep+4.6*np.sin(ph*1.15-yy/62-xx/95))
    dy=dy+hw*v*(6*np.sin(ph*.62-yy/260+side*1.9+1)+3.6*np.sin(ph*1.05-xx/58+yy/120))
    k=key(t,HK);return dx-side*hw*k*.7,dy+k*hw*dep
def bodyfield(t):
    r,y=F.head(t);dx,dy=F.rot(r,y,xx,yy,F.hs)
    br=3.5*np.sin(t*2.1)+key(t,[(-1,0),(4.9,0),(5.45,-13),(5.7,-6),(6.,2),(6.8,0),(8.05,3),(8.2,-9),(8.6,0),(13.05,5),(13.2,-9),(13.6,0),(16,0)])
    dy=dy+br*ss(-yy,-1370,-900)*(1-F.hs*.6);dx=dx+(-r*2.)*ss(-yy,-1450,-800)*(1-F.hs)
    return dx+F.yaw(t)*np.exp(-(((xx-523)/100)**2+((yy-490)/120)**2)**1.5),dy
LOW=cv2.GaussianBlur(((((xx-523)/112)**2+((yy-588)/80)**2<1)&(yy>512)).astype(np.float32),(0,0),4)[...,None]
OP2=np.maximum(F.OP,LOW)
def mouth(t):
    if t>=DN-.01 and t<8.12 and not 7.42<t<7.5:return 'M'
    return MO[min(N-1,int(round(t*30)))]
def face(t):
    _,n,_=F.eyes(t);q=D['F_'+n]
    for a,b in WINKS:
        if a-.034<=t<b+.034:
            k='F_sq' if a<=t<b else 'F_half';m=ss(xx,505,540)[...,None];q=(q*(1-m)+D[k]*m).astype('uint8')
    m=mouth(t)
    if m in 'AEOS':
        s=D['C_m'+('E' if m=='S' else m)];q=(q*(1-LOW)+s*LOW).astype('uint8')
        if m=='S':   # consoante: boca entreaberta
            z=np.exp(-(((xx-523)/75)**2+((yy-580)/26)**2)**1.4);q=cv2.remap(q,xx,yy+z*(yy-576)*.55,1,borderMode=1)
    return q
def chew(img,t):
    e=ss(t,7.05,7.3)*(1-ss(t,8.0,8.1));sm=max([ss(t,a-.05,a+.08)*(1-ss(t,b,b+.12)) for a,b in WINKS]);sm=sm if mouth(t)=='M' else 0
    if e<=0 and sm<=0:return img
    w=2*np.pi*2.6*(t-7.3);jx,jy=5*np.sin(w),5*np.cos(w);m=np.exp(-(((xx-520)/72)**2+((yy-578)/40)**2)**1.4)
    dx=e*(m*(jx-.26*(xx-518)));dy=e*m*jy;c=np.exp(-(((xx-425)/46)**2+((yy-545)/50)**2));p=.22+.06*np.sin(w)
    dx=dx+e*p*(xx-452)*c;dy=dy+e*p*(yy-540)*c*.6
    s=np.exp(-(((xx-577)/30)**2+((yy-555)/26)**2));dx=dx+sm*7*s;dy=dy-sm*8*s
    s=np.exp(-(((xx-455)/30)**2+((yy-555)/26)**2));dx=dx-sm*4*s;dy=dy-sm*4*s
    return cv2.remap(img,xx-dx,yy-dy,1,borderMode=1)
F.face,F.chew,F.OP=face,chew,OP2
HAND=np.exp(-(((xx-680)/120)**2+((yy-1150)/150)**2)**2)
def body(t):
    if t>=PT:
        im=layer(F.withface('pt',t),D['M_pt']);u=t-PT
        q=spring(t,PT,14,3,5)+(14*max(0,np.sin((u-.55)*2*np.pi*2))**2 if u>.55 and u<1.6 else 0);return cv2.remap(im,xx,yy-q*HAND,1),'v0'
    return F.body(t)
def armbob(t):
    return key(t,[(-1,0),(.36,0),(.5,8),(.9,0),(1.48,0),(1.62,-9),(2.1,0),(4.9,0),(5.45,-16),(5.55,-4),(5.62,14),(5.632,0),(7.27,0),(7.34,12),(7.6,0),(8.06,4),(8.2,-12),(8.5,0),(9.5,0),(9.66,-20),(10.3,-16),(10.72,-24),(11.2,-14),(11.5,0),(12.95,0),(13.08,14),(13.095,0),(16,0)])+2.5*np.sin(t*2.1+.6)
# ---- planos: (inicio, tipo, S0, S1, y do topo do desenho)
SH=[(0,'med',1.0,1.035),(3.36,'mac',1.0,1.1),(4.95,'med',1.03,1.06),(7.30,'fec',1.42,1.50),(9.42,'med',1.05,1.0),(11.32,'med',1.0,1.03)]
END=[s[0] for s in SH[1:]]+[15.0]
MAC=cv2.imread('img/macro.png')[...,:3];k=max(OW/MAC.shape[1],OH/MAC.shape[0])*1.02;MAC=cv2.resize(MAC,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
gy,gx=np.mgrid[0:MAC.shape[0],0:MAC.shape[1]].astype(np.float32);DRIP=np.exp(-(((gx-627*k)/(48*k))**2+((gy-1045*k)/(40*k))**2)).astype(np.float32)
BG=cv2.imread('img/v1.png');BGm=cv2.GaussianBlur(cv2.resize(BG,(1400,2100),interpolation=2),(0,0),5.5);BGf=cv2.GaussianBlur(cv2.resize(BG,(1900,2850),interpolation=1),(0,0),13)
rs=np.random.default_rng(9);TX=[cv2.resize(cv2.GaussianBlur(np.tile(rs.random((64,32)).astype(np.float32),(3,3)),(0,0),s),None,fx=16,fy=16)[1024:2048,512:1024] for s in(1.6,2.4)]
TX=[(a-a.min())/(a.max()-a.min()) for a in TX]
def steam(t,cx,top,bot,wd,amp):
    y,x=np.mgrid[0:OH//4,0:OW//4].astype(np.float32)*4;u=(bot-y)/(bot-top)
    sx=x+46*np.sin(y/170+t*1.7)*u
    a=cv2.remap(TX[0],((sx*.62)%510).astype(np.float32),((y*.42+t*170)%1020).astype(np.float32),1);b=cv2.remap(TX[1],((sx*.45+190)%510).astype(np.float32),((y*.3+t*110)%1020).astype(np.float32),1)
    m=ss(a*b,.20,.46)*np.exp(-((sx-cx)/(wd*(.6+.7*np.clip(u,0,1))))**2)*ss(u,0,.18)*(1-ss(u,.5,1.))
    return cv2.resize(cv2.GaussianBlur(m.astype(np.float32),(0,0),2),(OW,OH))[...,None]*amp
# ---- texto
FT=lambda s:ImageFont.truetype('font/Oleo.ttf',s)
Wd=TL['W'];CH=[([0,1],0),([2,3],0),([4],1),([5,6],0),([7,8],0),([9],1),([10],1),([11],0),([12,13],1),([14,15],0),([16,17],0),([18],1),([19,20],0),([21,22],0),([23],0),([24],2)]
TXx={0:'Eu',1:'prometi',2:'que',3:'ia',4:'dividir.',5:'Mas',6:'aí...',9:'cheiro...',10:'Hmm!',11:'Dividir',13:'quê?',18:'meu!',22:'divide?',23:'Comenta',24:'FOME!'}
def spr(txt,size,col):
    f=FT(size);b=f.getbbox(txt);w,h=int(f.getlength(txt))+80,int(size*1.5)+40
    a=Image.new('L',(w,h));ImageDraw.Draw(a).text((40,20+size*1.05),txt,font=f,fill=255,anchor='ls');a=np.asarray(a).astype(np.float32)/255
    sh=cv2.GaussianBlur(a,(0,0),max(5,size*.055));sh=np.roll(sh,int(size*.045),0);return a,np.clip(sh*1.25,0,1),np.float32(col),f.getlength(txt)
CR,YL=(214,241,255),(64,200,255)
CK=[];Wd[0][1]=-.2;Wd[1][1]=-.2
for n,(ids,hl) in enumerate(CH):
    size={0:158,1:196,2:290}[hl];it=[]
    for i in ids:
        s=TXx.get(i,Wd[i][0]);it.append((Wd[i][1],spr(s,size,YL if hl else CR)))
    sp=FT(size).getlength(' ')*.95;tot=sum(q[1][3] for q in it)+sp*(len(it)-1);x=540-tot/2;P=[]
    for t0,q in it:P.append((t0,q,x+q[3]/2));x+=q[3]+sp
    nx=Wd[CH[n+1][0][0]][1] if n+1<len(CH) else 99
    CK.append((it[0][0],min(nx-.034,Wd[ids[-1]][2]+.42,9.42 if t0==Wd[13][1] else 99) if hl<2 else 15.1,P,size,hl))
def text(out,t):
    for a,b,P,size,hl in CK:
        if not a-.034<=t<b-.001:continue
        for t0,(al,sh,col,ln),x in P:
            u=(t-t0+.034)/.17
            if u<=0:continue
            sc=1 if u>=1 else .72+.28*(1+1.9*(u-1)**3+.9*(u-1)**2)*1.0;op=min(1,u*2.2)
            if hl==2:sc*=1+.045*np.sin((t-a)*2*np.pi*2)*np.exp(-(t-a)*.5)
            y=372-(0 if hl<2 else -8);h,w=al.shape;M=np.float32([[sc,0,x-sc*w/2],[0,sc,y-sc*(20+size*.72)]])
            A=cv2.warpAffine(al,M,(OW,700),flags=1)[...,None]*op;S=cv2.warpAffine(sh,M,(OW,700),flags=1)[...,None]*op
            out[:700]*=1-.62*S*(1-A);out[:700]=out[:700]*(1-A)+col*A
    return out
def finish(out,t,i,tx=True,rayk=1.,a=0):
    out+=F.ray[...,None]*np.float32([18,42,62])*(.75+.25*np.sin(t*1.3))*(1-.8*a)*rayk
    ds=np.zeros((OH//2,OW//2),np.float32)
    for r in DU:
        X=((r[0]+.02*t*(r[2]-.3)*3+.012*np.sin(t*1.5+r[3]*9))%1)*OW/2;Y=((r[1]-.025*t*(.4+r[4]))%1)*OH/2
        cv2.circle(ds,(int(X*8),int(Y*8)),int((1+2.2*r[5])*8),float(.25+.5*r[2]*(.6+.4*np.sin(t*3+r[3]*20))),-1,cv2.LINE_AA,3)
    out+=cv2.resize(cv2.GaussianBlur(ds,(0,0),1.3),(OW,OH))[...,None]*np.float32([90,160,215])*.6
    sm=cv2.resize(out,(OW//4,OH//4),interpolation=3);bm=cv2.GaussianBlur(np.clip(sm-165,0,255),(0,0),9);out+=cv2.resize(bm,(OW,OH))*.42
    out*=vig[...,None];out*=(1-.30*ss(-oy,-640,-120))[...,None]
    out=out*np.float32([.90,.965,1.0])+np.float32([7,5,6])
    if tx:out=text(out,t)
    out+=cv2.resize(GR[(i//2)%6],(OW,OH))[...,None]*2.4;return np.clip(out,0,255).astype('uint8')
def frame(i,tx=True):
    t=i/FPS;n=max(k for k,s in enumerate(SH) if t>=s[0]-1e-6);t0,kd,s0,s1=SH[n];u=(t-t0)/(END[n]-t0);S=s0+(s1-s0)*ss(u,0,1)
    kick=.05*np.exp(-(t-t0)*14) if n else 0
    if kd=='mac':
        S=s0+(s1-s0)*(1-(1-u)**1.6)+kick;hh,ww=MAC.shape[:2];M=np.float32([[S,0,540-S*ww/2],[0,S,1500-S*(1500+(hh-OH)/2)]])
        q=26*ss(t,3.5,4.9);MM=cv2.remap(MAC,gx,gy-q*DRIP,1,borderMode=1)
        out=cv2.warpAffine(MM,M,(OW,OH),flags=2,borderMode=1).astype(np.float32)
        x=(ox+oy*.45-(-500+2600*ss(t,3.75,4.75)));out*=1+.22*np.exp(-(x/150)**2)[...,None]*ss(oy,700,900)[...,None]
        st=np.clip(steam(t,540,240,1000,330,.85),0,1);out=out*(1-st)+np.float32([205,232,250])*st
        return finish(out,t,i,tx,.5)
    S+=kick+(.02*np.exp(-abs(t-6.0)*8) if n==2 else 0)+(.05*ss(t,POP,POP+.1) if kd=='fec' else 0)
    mx0=516;ytop=(1920-1503*S) if kd=='med' else 1010-478*S
    if kd=='fec':M=np.float32([[1,0,-380+12*np.sin(t)],[0,1,-420]]);bg=BGf
    else:
        k=1+(S-1)*.5;M=np.float32([[k,0,540-k*700+8*np.sin(t*.5)-(60 if n==4 else 0)],[0,k,960-k*1020]]);bg=BGm
    out=cv2.warpAffine(bg,M,(OW,OH),flags=1,borderMode=1).astype(np.float32)*(.94+.02*np.sin(t*5))
    im,hn=body(t);mx=(ox-540)/S+mx0;my=(oy-ytop)/S;mx=mx.astype(np.float32);my=my.astype(np.float32)
    def samp(L,f):
        dx,dy=f;ux=cv2.remap(dx,mx,my,1,borderMode=1);uy=cv2.remap(dy,mx,my,1,borderMode=1);ux,uy=cv2.remap(dx,mx-ux,my-uy,1,borderMode=1),cv2.remap(dy,mx-ux,my-uy,1,borderMode=1);return cv2.remap(L,mx-ux,my-uy,cv2.INTER_CUBIC,borderMode=0)
    bf=bodyfield(t)
    if not UP<=t<HOLD:bf=(bf[0],bf[1]+armbob(t)*F.bobm)
    ch=over(samp(F.HAIR[hn],hairfield(t)),samp(im,bf));a=ch[...,3:].astype(np.float32)/255
    sh=cv2.GaussianBlur(cv2.resize(ch[...,3],(OW//4,OH//4),interpolation=3),(0,0),16);sh=cv2.warpAffine(cv2.resize(sh,(OW,OH)),np.float32([[1,0,26],[0,1,30]]),(OW,OH)).astype(np.float32)/255
    out*=(1-.30*sh)[...,None];out=out*(1-a)+ch[...,:3]
    if n==2 and t<5.75:
        st=np.clip(steam(t,540,ytop+470*S,ytop+1060*S,150,.42*ss(t,4.9,5.1)*(1-ss(t,5.5,5.75))),0,1);out=out*(1-st)+np.float32([205,232,250])*st
    return finish(out,t,i,tx,1.,a)
if __name__=='__main__':
    if sys.argv[1]=='s':
        r=[cv2.resize(frame(int(x)),None,fx=.36,fy=.36,interpolation=3) for x in sys.argv[3:]];cv2.imwrite(sys.argv[2],np.hstack(r))
    else:
        w,n=int(sys.argv[2]),int(sys.argv[3]);p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{OW}x{OH}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','10','-pix_fmt','yuv420p',f'/tmp/s2_{w}.mp4'],stdin=subprocess.PIPE)
        for i in range(N*w//n,N*(w+1)//n):p.stdin.write(frame(i)[...,::-1].tobytes())
        p.stdin.close();p.wait()

# ======== film.py ========
import cv2,numpy as np,sys,subprocess,os
from scipy.interpolate import RBFInterpolator
cv2.setNumThreads(1)
Z=np.load('/tmp/L.npz');H,W=1536,1024;OW,OH=1080,1920;FPS=30;N=195
D={k:Z[k] for k in Z.files}
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def ss(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def g(t,c,w):return np.exp(-((t-c)/w)**2)
def key(t,ks):
    for (a,x),(b,y) in zip(ks,ks[1:]):
        if t<b:
            u=max(0,(t-a)/(b-a));return x+(y-x)*u*u*(3-2*u)
    return ks[-1][1]
def spring(t,t0,A,f=3.2,d=5.):return 0 if t<t0 else A*np.exp(-d*(t-t0))*np.sin(2*np.pi*f*(t-t0))
_rm=cv2.remap
def remap(I,a,b,*k,**q):
    if I.dtype==np.float64:I=I.astype(np.float32)
    return _rm(I,np.asarray(a,np.float32),np.asarray(b,np.float32),*k,**q)
cv2.remap=remap
# ---- tempos
T_UP,T_BITE,T_DN,T_HOLD,T_POP,T_WINK=2.33,2.67,3.37,3.80,4.6,5.5
EY=[(0,'open'),(.50,'half'),(.533,'closed'),(.633,'half'),(.70,'open'),(.95,'down'),(1.35,'closed'),(2.33,'closed'),(2.6,'sq'),(3.70,'sq'),(3.8,'closed'),(4.53,'half'),(4.6,'wide'),(5.17,'half'),(5.2,'closed'),(5.27,'half'),(5.33,'open')]
def eyes(t):
    i=max(k for k,(a,_) in enumerate(EY) if t>=a-1e-6);a,n=EY[i]
    if i and t-a<.05:   # um quadro de passagem
        return n,n,1.
    return n,n,1.
# ---- cabeca
def head(t):
    r=key(t,[(-1,-2.6),(0,-2.2),(.9,2.2),(1.35,2.6),(2.0,-1.8),(2.35,-1.2),(2.67,1.0),(3.3,-1.4),(3.8,1.5),(4.2,-1.5),(4.58,1.),(4.72,-2.6),(5.2,-2.2),(5.62,4.2),(6.1,3.6),(7,1.)])
    y=key(t,[(-1,0),(.9,0),(1.3,7),(2.05,-13),(2.35,-9),(2.67,9),(2.85,4),(3.35,6),(3.8,2),(4.55,7),(4.7,-16),(4.95,-6),(5.45,-3),(5.65,3),(7,0)])
    y+=1.6*np.sin(t*2.3)
    if 2.9<t<3.4:y+=5*np.sin((t-2.9)*2*np.pi*4)
    if 3.85<t<5.1:y+=2.6*np.sin((t-3.85)*2*np.pi*2.6)
    return r+spring(t,T_POP+.1,1.2),y
def yaw(t):return key(t,[(-1,-9),(.2,-8),(.9,8),(1.35,8),(2.0,-3),(2.6,0),(3.4,0),(3.9,7),(4.3,-7),(4.6,0),(4.75,-9),(5.3,-7),(5.65,11),(7,7)])
def wind(t):return .55+.9*g(t,.35,.4)+.55*g(t,1.75,.45)+.8*g(t,2.85,.25)+1.15*g(t,4.85,.35)+.4*g(t,5.75,.3)
hs=ss(-yy,-840,-600)   # peso da cabeca no corpo
rad=np.hypot((xx-520)/1.0,(yy-430)/1.15);hw=ss(rad,170,470)
side=np.clip((xx-515)/330,-1,1);dep=ss(yy,250,950)
def rot(r,y,X,Y,w):
    a=np.deg2rad(r);dx=X-518;dy=Y-690;return w*(dx*(np.cos(a)-1)-dy*np.sin(a)),w*(dx*np.sin(a)+dy*(np.cos(a)-1)+y)
def bodyfield(t):
    r,y=head(t);dx,dy=rot(r,y,xx,yy,hs)
    br=3.5*np.sin(t*2.1)+key(t,[(-1,0),(1.3,0),(2.05,-13),(2.4,-6),(2.7,2),(3.4,0),(4.55,3),(4.7,-9),(5.1,0),(7,0)])
    dy+=br*ss(-yy,-1370,-900)*(1-hs*.6)
    dx+=(-r*2.0)*ss(-yy,-1450,-800)*(1-hs)
    ya=yaw(t);dx+=ya*np.exp(-(((xx-523)/100)**2+((yy-490)/120)**2)**1.5)
    return dx,dy
def hairfield(t):
    r,y=head(t);w1=1-.25*hw
    r2,y2=head(t-.10);r3,y3=head(t-.2)
    a,b=rot(r,y,xx,yy,1-hw);c,d=rot(r2,y2,xx,yy,hw*(1-.45*dep));e=(r3-r)*3.2*hw*dep
    dx=a+c+e;dy=b+d
    v=wind(t);ph=t*2*np.pi
    dx+=hw*v*(13*np.sin(ph*.62-yy/210-side*1.1)+5*dep+4.6*np.sin(ph*1.15-yy/62-xx/95))
    dy+=hw*v*(6*np.sin(ph*.62-yy/260+side*1.9+1)+3.6*np.sin(ph*1.05-xx/58+yy/120))-side*0
    k=key(t,[(-1,0),(2.6,0),(2.75,9),(3.2,0),(4.6,0),(4.74,-20),(5.0,13),(5.3,-3),(5.6,0),(7,0)])
    dy+=k*hw*dep;dx+=side*hw*(-k)*.7
    return dx,dy
# ---- bracos: pontos de controle (lado esquerdo relativo ao centro do lanche)
DP=[(-352,1060),(-235,1120),(-316,1425),(-358,1330),(-250,1265),(-200,1400),(-130,1310),(-205,1270),(-200,1180),(-100,1075),(-129,1150)]
UA=[(-340,965),(-245,1000),(-300,1215),(-347,1130),(-235,1010),(-215,1150),(-98,800),(-182,790),(-188,660),(-88,590),(-115,660)]
UP=[(-338,990),(-232,1062),(-300,1215),(-347,1130),(-235,1010),(-215,1150),(-98,800),(-182,790),(-188,660),(-88,590),(-115,660)]
C0=[(0,1030),(0,1140),(0,1240)];C1=[(0,550),(0,650),(0,742)]
f=lambda P,c,C:np.float32([(c+x,y) for x,y in P]+[(c-x,y) for x,y in P]+[(c+x,y) for x,y in C])
PD,PU,PA=f(DP,516,C0),f(UP,525,C1),f(UA,525,C1)
gs=16;GY,GX=np.mgrid[0:H+gs:gs,0:W+gs:gs].astype(np.float32);GP=np.c_[GX.ravel(),GY.ravel()]
def warpto(src,dst):   # mapa inverso: destino -> origem
    q=RBFInterpolator(dst,src-dst,kernel='thin_plate_spline',smoothing=2.)(GP).reshape(GX.shape+(2,)).astype(np.float32)
    # 1 amostra por no de grade -> tamanho cheio
    m=np.float32([[1/gs,0,0],[0,1/gs,0]]);u=cv2.remap(q,xx/gs,yy/gs,1);return xx+u[...,0],yy+u[...,1]
SL0=np.float32([(150,1000),(165,1060),(275,1090),(140,930),(200,810),(265,960)]);SL1=np.float32([(168,915),(185,955),(280,985),(168,860),(210,780),(285,890)])
m2=lambda P:np.float32([(2*518-x,y) for x,y in P])
AN=np.float32([(515,y) for y in(700,900,1100,1300,1500)]+[(300,1200),(730,1200),(330,1360),(700,1360),(400,800),(630,800),(280,1500),(750,1500),(330,1050),(700,1050),(400,500),(630,500)])
S0=np.r_[SL0,m2(SL0),AN];S1=np.r_[SL1,m2(SL1),AN]
def layer(bgr,a):return np.dstack([(bgr.astype(np.float32)*(a[...,None]/255.)),a.astype(np.float32)]).astype('uint8')
def over(b,t):
    a=t[...,3:].astype(np.uint16);return (t+(b.astype(np.uint16)*(255-a)+127)//255).clip(0,255).astype('uint8')
OP=np.minimum(cv2.GaussianBlur(((((xx-523)/138)**2+((yy-470)/190)**2<1)&(yy>300)&(yy<600)).astype(np.float32),(0,0),4),1)[...,None]
HAIR={k:layer(D['HC_'+k],D['HA_'+k]) for k in('v0','v2')}
def face(t):
    a,b,k=eyes(t);A=D['F_'+a];B=D['F_'+b];q=A if k>=1 and a==b else cv2.addWeighted(A,1-k,B,k,0) if k<1 else B
    if T_WINK-.034<=t<6.04:   # piscadela: meio-fechado, fechado, meio-fechado
        k='F_sq' if T_WINK<=t<5.99 else 'F_half';m=ss(xx,505,540)[...,None];q=(q*(1-m)+D[k]*m).astype('uint8')
    return q
def chew(img,t):
    e=ss(t,3.55,3.8)*(1-ss(t,5.25,5.45))
    sm=ss(t,5.45,5.6)
    if e<=0 and sm<=0:return img
    w=2*np.pi*2.6*(t-3.85);jx,jy=5*np.sin(w),5*np.cos(w)
    m=np.exp(-(((xx-520)/72)**2+((yy-578)/40)**2)**1.4)
    dx=e*(m*(jx-.26*(xx-518)));dy=e*m*jy
    c=np.exp(-(((xx-425)/46)**2+((yy-545)/50)**2));p=.22+.06*np.sin(w)
    dx+=e*p*(xx-452)*c;dy+=e*p*(yy-540)*c*.6
    # sorriso maior na piscadela
    s=np.exp(-(((xx-577)/30)**2+((yy-555)/26)**2));dx+=sm*7*s;dy-=sm*8*s
    s=np.exp(-(((xx-455)/30)**2+((yy-555)/26)**2));dx-=sm*4*s;dy-=sm*4*s
    return cv2.remap(img,xx-dx,yy-dy,1,borderMode=1)
def withface(pose,t):
    b=D['C_'+pose];return (b*(1-OP)+chew(face(t),t)*OP).astype('uint8')
def body(t):
    if t<T_UP or t>=T_HOLD:
        n='v4' if t<T_UP else 'v3';return layer(withface(n,t),D['M_'+n]),'v0'
    if T_BITE<=t<T_DN:
        im=layer(D['C_v2'],D['M_v2'])
        q=spring(t,T_BITE,7,4,7)+4*np.sin(max(0,t-2.95)*2*np.pi*4)*(t>2.95)
        m=np.exp(-(((xx-525)/190)**2+((yy-690)/170)**2)**1.5);im=cv2.remap(im,xx-m*q*.5,yy-m*q,1);return im,'v2'
    if t<T_BITE:
        u=(t-T_UP)/(T_BITE-T_UP);u=u*u*(2.6-1.6*u);src='v4'
    else:
        u=(t-T_DN)/(T_HOLD-T_DN);u=1-(1-(1-u)**2.6);src='v3'
    late=u>=.27;Q=PD*(1-u)+(PA if late else PU)*u;Q=Q.copy();n=len(DP);bow=np.sin(np.pi*np.clip(u,0,1))*(0 if u>=.27 else 14)
    Q[2:6,0]-=bow;Q[n+2:n+6,0]+=bow
    mx,my=warpto(S0,S0*(1-u)+S1*u);b=layer(withface('v0',t),D['M_v0']);b=cv2.remap(b,mx,my,1);sl=cv2.remap(layer(D['C_v0'],D['AR_sl']),mx,my,1)
    if not late:
        s,P=layer(D['C_'+src],D['AR_'+src]),PD
    else:k='v2' if src=='v4' else 'v2b';s,P=layer(D['C_'+k],D['AR_'+k]),PA
    mx,my=warpto(P,Q);return over(over(b,cv2.remap(s,mx,my,1)),sl),'v0'
# descida antes de subir (antecipacao) e balanco do lanche
def armbob(t):
    q=key(t,[(-1,0),(1.35,0),(2.0,-16),(2.2,-6),(2.32,14),(2.34,0),(3.79,0),(3.86,15),(4.05,-4),(4.3,0),(4.56,4),(4.7,-12),(5,0),(7,0)]);return q+2.5*np.sin(t*2.1+.6)
bobm=np.exp(-(((xx-516)/230)**2+((yy-1170)/190)**2)**2)
# ---- fundo
bg=cv2.imread('img/v1.png');bg=cv2.resize(bg,(1400,2100),interpolation=cv2.INTER_CUBIC);bg=cv2.GaussianBlur(bg,(0,0),5.5)
oy,ox=np.mgrid[0:OH,0:OW].astype(np.float32)
rng=np.random.default_rng(4);DU=rng.random((46,6))
vig=1-.34*ss(np.hypot((ox-520)/760,(oy-900)/1180),.55,1.25)
ray=np.clip(1-np.abs((oy-250)-(ox*.95))/520,0,1)**1.6*ss(-ox,-1080,0)
GR=[rng.normal(0,1,(OH//2,OW//2)).astype(np.float32) for _ in range(6)]
STR=[(300,215,-1,190),(232,330,-1,170),(150,470,-1,210),(100,640,-1,200),(735,300,1,180),(860,430,1,200),(905,640,1,210),(930,790,1,170),(640,175,1,150),(120,860,-1,150)]
def frame(i):
    t=i/FPS
    cam=1+.055*ss(t,0,6.5)+.035*ss(t,T_BITE-.02,T_BITE+.1)*(1-ss(t,3.4,3.9))+.03*ss(t,T_POP,T_POP+.12)
    cx,cy=540,860
    # fundo com paralaxe
    k=1+(cam-1)*.45;px=10*np.sin(t*.5);bm=np.float32([[k,0,-160*k+px+cx*(1-k)],[0,k,-60*k+cy*(1-k)]])
    out=cv2.warpAffine(bg,bm,(OW,OH),flags=1,borderMode=1).astype(np.float32)
    fl=1+.02*np.sin(t*5)+.012*np.sin(t*13);out*=fl*.94
    im,hn=body(t)
    q=armbob(t)
    S=1.1*cam;TX=lambda x:(x-512)*S+540+ (540-540)
    y0=cy+(295-cy)*cam
    mx=(ox-540)/S+514;my=(oy-y0)/S
    def samp(L,f):
        dx,dy=f;ux=cv2.remap(dx,mx,my,1,borderMode=1);uy=cv2.remap(dy,mx,my,1,borderMode=1)
        # um passo de ponto fixo p/ inverter o deslocamento
        ux=cv2.remap(dx,mx-ux,my-uy,1,borderMode=1);uy=cv2.remap(dy,mx-ux,my-uy,1,borderMode=1)
        return cv2.remap(L,mx-ux,my-uy,cv2.INTER_CUBIC,borderMode=0)
    bf=bodyfield(t);hf=hairfield(t)
    if not(T_UP<=t<T_HOLD):bf=(bf[0],bf[1]+q*bobm)
    h=samp(HAIR[hn],hf);b=samp(im,bf)
    # fios soltos com luz de contorno
    st=np.zeros((OH,OW),'uint8');v=wind(t)
    # sombra do cabelo no corpo nao: so composicao
    ch=over(h,b);a=ch[...,3:].astype(np.float32)/255
    sh=cv2.GaussianBlur(cv2.resize(ch[...,3],(OW//4,OH//4),interpolation=3),(0,0),16);sh=cv2.warpAffine(cv2.resize(sh,(OW,OH)),np.float32([[1,0,26],[0,1,30]]),(OW,OH)).astype(np.float32)/255
    out*=(1-.30*sh)[...,None]
    c=st[...,None]/255.*(1-b[...,3:]/255.)
    out=out*(1-a)+ch[...,:3]
    out=out*(1-c)+np.float32([95,175,245])*c
    # luz: raio da janela, poeira, brilho
    out+=ray[...,None]*np.float32([18,42,62])*(.75+.25*np.sin(t*1.3))*(1-.8*a)
    ds=np.zeros((OH//2,OW//2),np.float32)
    for r in DU:
        X=((r[0]+.02*t*(r[2]-.3)*3+.012*np.sin(t*1.5+r[3]*9))%1)*OW/2;Y=((r[1]-.025*t*(.4+r[4]))%1)*OH/2
        cv2.circle(ds,(int(X*8),int(Y*8)),int((1+2.2*r[5])*8),float(.25+.5*r[2]*(.6+.4*np.sin(t*3+r[3]*20))),-1,cv2.LINE_AA,3)
    ds=cv2.resize(cv2.GaussianBlur(ds,(0,0),1.3),(OW,OH));out+=ds[...,None]*np.float32([90,160,215])*.6
    sm=cv2.resize(out,(OW//4,OH//4),interpolation=3);bm=cv2.GaussianBlur(np.clip(sm-165,0,255),(0,0),9);out+=cv2.resize(bm,(OW,OH))*.42
    out*=vig[...,None]
    out=out*np.float32([.90,.965,1.0])+np.float32([7,5,6])
    gr=cv2.resize(GR[(i//2)%6],(OW,OH));out+=gr[...,None]*2.6
    return np.clip(out,0,255).astype('uint8')
if __name__=='__main__':
    if sys.argv[1]=='s':
        fs=[frame(int(x)) for x in sys.argv[3:]];n=int(sys.argv[2]);r=[cv2.resize(f,None,fx=.36,fy=.36,interpolation=3) for f in fs]
        while len(r)%n:r.append(r[0]*0)
        cv2.imwrite('/tmp/st.jpg',np.vstack([np.hstack(r[k:k+n]) for k in range(0,len(r),n)]));cv2.imwrite('/tmp/one.jpg',fs[0])
    else:
        w,n=int(sys.argv[2]),int(sys.argv[3]);a,b=N*w//n,N*(w+1)//n
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{OW}x{OH}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','10','-pix_fmt','yuv420p',f'/tmp/seg{w}.mp4'],stdin=subprocess.PIPE)
        for i in range(a,b):p.stdin.write(frame(i)[...,::-1].tobytes())
        p.stdin.close();p.wait()
