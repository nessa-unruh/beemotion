# ---- base
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
W,H,FPS=1080,1920,30
F='font/';SER=F+'InstrumentSerif-Italic.ttf'
AMB=(242,170,32)
rng=np.random.default_rng(7)
def clamp(x,a=0,b=1):return max(a,min(b,x))
def prog(t,a,d):return clamp((t-a)/d)
def eo(x,p=3):return 1-(1-x)**p
def eio(x):return x*x*(3-2*x)
def back(x,s=1.4):x-=1;return 1+(s+1)*x**3+s*x*x
def noise(sz,amp):
    n=rng.normal(0,1,(H//sz+2,W//sz+2)).astype(np.float32);return cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC)*amp
def paper(c=(200,200,198)):
    n=noise(240,3)+noise(60,1.2)+noise(2,1.6)
    g=np.linspace(3,-5,H)[:,None];return np.clip(np.array(c,np.float32)+(n+g)[...,None],0,255).astype(np.uint8)
def black():
    n=np.abs(noise(9,3.2))+noise(2,1.5)+noise(300,2);v=np.abs(rng.normal(0,2.2,W))[None,:]
    a=np.clip(13+n+v,0,255);return np.stack([a,a,a*1.03],-1).clip(0,255).astype(np.uint8)
yy,xx=np.mgrid[0:H,0:W]
SCAN=(np.where((yy%7)<2,.935,1.0)[...,None]*256).astype(np.uint16)
r=np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2));VIG=((1-.17*np.clip(r-.55,0,1)**1.6)[...,None]*256).astype(np.uint16)
GR=[(rng.normal(0,4.2,(H,W,1))).astype(np.int8) for _ in range(5)]
def halftone(rgba,per=6.5,k=.30,contrast=1.08,color=False):
    """retícula de impressão a 45 graus sobre o recorte"""
    h,w=rgba.shape[:2];y,x=np.mgrid[0:h,0:w];a=(x+y)*np.pi/per/1.0;b=(x-y)*np.pi/per
    s=(np.cos(a)*np.cos(b))*.5
    im=rgba[...,:3].astype(np.float32)
    if not color:im=np.repeat((im@np.array([.3,.59,.11],np.float32))[...,None],3,2)
    im=(im/255-.5)*contrast+.53
    im=im+(s[...,None]*k*(.35+1.3*im*(1-im)*2)).astype(np.float32)*.55
    o=rgba.copy();o[...,:3]=np.clip(im*255,0,255).astype(np.uint8);return o
def warp(img,cx,cy,s,rot=0,ax=.5,ay=.5,sy=None,size=(W,H)):
    h,w=img.shape[:2];sy=s if sy is None else sy;c,n=np.cos(np.radians(rot)),np.sin(np.radians(rot))
    M=np.array([[c*s,-n*sy,0],[n*s,c*sy,0]],np.float32);p=M[:,:2]@np.array([w*ax,h*ay]);M[:,2]=[cx-p[0],cy-p[1]]
    return cv2.warpAffine(img,M,size,flags=cv2.INTER_AREA if s<.6 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
def comp(bg,L,op=1.):
    """L pre-multiplicado"""
    a=(L[...,3:4].astype(np.uint16)*int(op*256))>>8
    c=(L[...,:3].astype(np.uint16)*int(op*256))>>8
    return np.minimum(c+((bg.astype(np.uint16)*(255-a)+127)//255),255).astype(np.uint8)
def pre(im):
    im=im.copy();im[...,:3]=(im[...,:3].astype(np.uint16)*im[...,3:4]//255).astype(np.uint8);return im
def load(f):return np.array(Image.open(f).convert('RGBA'))
_f={}
def font(sz,f=SER):
    if (sz,f) not in _f:
        x=ImageFont.truetype(f,sz)
        if 'Inter' in f:x.set_variation_by_axes([32,760])
        _f[(sz,f)]=x
    return _f[(sz,f)]
def width(s,sz,f=SER,tr=0):return font(sz,f).getlength(s)+tr*len(s)
_g={}
def glyph(s,sz,col,f=SER):
    k=(s,sz,col,f)
    if k not in _g:
        ft=font(sz,f);w=int(ft.getlength(s))+sz;h=int(sz*1.7);im=Image.new('RGBA',(w,h),(*col,0));ImageDraw.Draw(im).text((sz//2,int(sz*.2)),s,font=ft,fill=(*col,255));_g[k]=pre(np.array(im))
    return _g[k]
def paste(bg,g,x,y,op=1.,blur=0):
    if op<=0:return bg
    if blur>.4:g=cv2.GaussianBlur(cv2.copyMakeBorder(g,20,20,20,20,0),(0,0),blur);x-=20;y-=20
    x,y=int(round(x)),int(round(y));h,w=g.shape[:2];x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0:return bg
    bg[y0:y1,x0:x1]=comp(bg[y0:y1,x0:x1],g[y0-y:y1-y,x0-x:x1-x],op);return bg
def word(bg,s,x,y,sz,t,t0,col=(18,18,18),f=SER,d=.2,by=0,op=1.):
    """palavra que entra letra a letra subindo, com desfoque (x = esquerda, y = topo da caixa)"""
    if t<t0-.001:return bg
    ft=font(sz,f);n=len(s)
    for i,c in enumerate(s):
        p=prog(t,t0+i*min(.022,.16/n),d);
        if p<=0:continue
        e=eo(p);bg=paste(bg,glyph(c,sz,col,f),x+ft.getlength(s[:i])-sz//2,y+(1-e)*sz*.42+by,min(1,p*2.2)*op,(1-e)*5)
    return bg
def line(bg,ws,cx,y,sz,t,**k):
    """ws=[(palavra,t0)] centralizada"""
    sp=width(' ',sz,k.get('f',SER))+sz*.04;tot=sum(width(w,sz,k.get('f',SER)) for w,_ in ws)+sp*(len(ws)-1);x=cx-tot/2
    for w,t0 in ws:bg=word(bg,w,x,y,sz,t,t0,**k);x+=width(w,sz,k.get('f',SER))+sp
    return bg
def stroke(bg,pts,p,wd=6,col=(18,18,18),head=0):
    """traço à mão revelado de 0 a 1; pts em float"""
    if p<=0:return bg
    pts=np.array(pts,np.float32);seg=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))];L=seg[-1]*p
    q=np.array([[np.interp(l,seg,pts[:,0]),np.interp(l,seg,pts[:,1])] for l in np.linspace(0,L,40)])
    im=np.zeros((H,W),np.uint8)
    for i in range(39):cv2.line(im,tuple(np.int32(q[i]*16)),tuple(np.int32(q[i+1]*16)),255,max(2,int(round(wd*(.8+.25*np.sin(i*.5))))),cv2.LINE_AA,4)
    if head and p>.75:
        d=q[-1]-q[-8];an=np.arctan2(d[1],d[0]);h=head*eo((p-.75)/.25)
        for s in(2.55,-2.45):e=q[-1]+h*np.array([np.cos(an+s),np.sin(an+s)]);cv2.line(im,tuple(np.int32(q[-1]*16)),tuple(np.int32(e*16)),255,wd,cv2.LINE_AA,4)
    a=im[...,None].astype(np.uint16);return ((bg*(255-a)+np.array(col,np.uint16)*a)//255).astype(np.uint8)
def bez(a,b,c,n=30):
    u=np.linspace(0,1,n)[:,None];a,b,c=map(np.float32,(a,b,c));return (1-u)**2*a+2*u*(1-u)*b+u*u*c
def post(im,i,blur=0,ca=2.2,shake=(0,0),z=1.):
    if z!=1 or shake!=(0,0):
        M=np.float32([[z,0,W/2*(1-z)+shake[0]],[0,z,H/2*(1-z)+shake[1]]]);im=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    if blur>.5:im=cv2.resize(cv2.GaussianBlur(cv2.resize(im,(W//2,H//2),interpolation=cv2.INTER_AREA),(0,0),blur/2),(W,H))
    k=ca/W*2;o=im.copy()
    for c,s in((0,1+k),(2,1-k)):o[...,c]=cv2.warpAffine(im[...,c],np.float32([[s,0,W/2*(1-s)],[0,s,H/2*(1-s)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    fl=1+.012*np.sin(i*2.1);o=(((o.astype(np.uint16)*SCAN>>8)*VIG)>>8).astype(np.float32)*fl
    g=np.roll(GR[i%5],(i*37%200,i*91%300),(0,1));return np.clip(o+g+.5,0,255).astype(np.uint8)

# ---- cenas
import json,sys,subprocess,os
from multiprocessing import Pool
from base import *
TL=json.load(open('tl.json'));T=[w[1] for w in TL['words']];E=[w[2] for w in TL['words']];DUR=TL['dur'];N=round(DUR*FPS)
c2=T[1]-.10;c2b=T[4]-.06;c3=T[8]-.10;c3b=T[10]+.03;c4=T[16]-.10;c5=T[19]-.10;c5b=T[21]-.04
CUTS=[0,c2,c2b,c3,c3b,c4,c5,c5b,DUR]
# ---------- recursos
PAP=paper();PAP2=paper((190,186,176));BLK=black()
def tint(im,box,col,thr):  # deixa so o chocolate colorido
    x0,y0,x1,y1=box;r=im[y0:y1,x0:x1].astype(np.float32);l=r[...,:3].mean(-1);m=cv2.GaussianBlur((l<thr).astype(np.float32),(0,0),1.6)[...,None]
    c=np.array(col,np.float32)*np.clip(l[...,None]/110*.6+.55,0,1.25);r[...,:3]=r[...,:3]*(1-m)+np.clip(c,0,255)*m;im[y0:y1,x0:x1]=r.astype(np.uint8);return im
def lum(im,g=1.,lift=0):im=im.copy();im[...,:3]=np.clip(255*(im[...,:3]/255.)**g+lift,0,255).astype(np.uint8);return im
def cut(n,g=.72):im=lum(load(f'img/{n}.png'),g);im[...,3]=np.clip(im[...,3].astype(int)*255//254,0,255);return im
_e=cut('eng');EB=halftone(_e);  # barra pequena no bolso
bx=(610,355,690,392);r=_e[bx[1]:bx[3],bx[0]:bx[2]].copy()
EB[bx[1]:bx[3],bx[0]:bx[2],:3]=r[...,:3]
EB=tint(EB,(632,357,680,372),(104,54,30),120);ENG=pre(EB)
RAD=pre(halftone(cut('radar',.78)))
b=cut('busto',.72);BU=halftone(b);BU=tint(BU,(738,1125,912,1375),(92,48,26),84);BU=tint(BU,(772,1016,884,1062),(104,54,30),118);BUS=pre(BU)
FOR=cut('forno',.85)
P1=load('img/bolso1.png')[...,:3];P2=load('img/bolso2.png')[...,:3]
g1,g2=[cv2.cvtColor(p,cv2.COLOR_RGB2GRAY)[500:] for p in(P1,P2)];M=np.eye(2,3,dtype=np.float32)
try:_,M=cv2.findTransformECC(g1,g2,M,cv2.MOTION_AFFINE,(3,60,1e-5),np.uint8(np.arange(g1.size).reshape(g1.shape)*0+1),5)
except Exception as x:print('ecc',x)
M[:,2]+=np.float32([0,500])-M[:,:2]@np.float32([0,500]);P2=cv2.warpAffine(P2,M,(1024,1536),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
def choc(p):q=p.astype(np.int16);return cv2.GaussianBlur(((q[...,0]-q[...,2])>13).astype(np.float32),(0,0),2.)
C1,C2=choc(P1),choc(P2)
def pk(p,c):
    a=np.dstack([p,np.full(p.shape[:2],255,np.uint8)]);h=halftone(lum(a,.62),k=.22)[...,:3].astype(np.float32);col=np.clip(255*(p/255.)**.8,0,255);return (h*(1-c[...,None])+col*c[...,None]).astype(np.uint8)
P1,P2=pk(P1,C1),pk(P2,C2)
ESQ=cv2.imread('img/esquema.png',0)
pp=load('img/pipoca.png');POP=[]
n,lab,st,_=cv2.connectedComponentsWithStats((pp[...,3]>60).astype(np.uint8))
for k in np.argsort(-st[1:,4])[:8]+1:
    x,y,w,h,_a=st[k];q=pp[y:y+h,x:x+w].copy();q[...,3]=np.where(cv2.dilate((lab[y:y+h,x:x+w]==k).astype(np.uint8),np.ones((3,3)))>0,q[...,3],0);POP.append(pre(q))
# forno: janela
wx0,wy0,wx1,wy1=172,298,1002,808
WM=np.zeros(FOR.shape[:2],np.uint8);cv2.rectangle(WM,(wx0+20,wy0),(wx1-20,wy1),255,-1);cv2.rectangle(WM,(wx0,wy0+20),(wx1,wy1-20),255,-1)
for x in(wx0+20,wx1-20):
    for y in(wy0+20,wy1-20):cv2.circle(WM,(x,y),20,255,-1)
FBW=pre(halftone(FOR,k=.2));L=FOR[...,:3].mean(-1)/255.
gy,gx=np.mgrid[0:FOR.shape[0],0:FOR.shape[1]];gl=np.exp(-(((gx-587)/520.)**2+((gy-470)/330.)**2))
LIT=FOR.copy();q=np.clip(.30+L*1.9,0,1.15)*(.35+.85*gl);LIT[...,:3]=np.clip(q[...,None]*np.array([268,176,62]),0,255);LIT[...,3]=WM;LIT=pre(LIT)
RIM=FOR.copy();rm=cv2.GaussianBlur(WM,(0,0),46).astype(np.float32)/255*(1-WM/255.)*(FOR[...,3]/255.)*np.clip(L*1.3,0,1);RIM[...,:3]=AMB;RIM[...,3]=np.clip(rm*230,0,255);RIM=pre(RIM)
def shadow(bg,cx,cy,rx,ry,op):
    x0,x1=int(max(0,cx-rx*2)),int(min(W,cx+rx*2));y0,y1=int(max(0,cy-ry*3)),int(min(H,cy+ry*3))
    if x1<=x0:return bg
    y,x=np.mgrid[y0:y1,x0:x1];a=np.exp(-(((x-cx)/rx)**2*1.6+((y-cy)/ry)**2*1.6))[...,None]*op;bg[y0:y1,x0:x1]=(bg[y0:y1,x0:x1]*(1-a)).astype(np.uint8);return bg
def waves(bg,x,y,t,R,a0=168,a1=214,op=.8,n=6,front=1.):
    """leque de ondas em ambar, listras que caminham"""
    im=np.zeros((H//2,W//2,4),np.uint8);st=R/n
    for k in range(n+1,-1,-1):
        r=(k+(t*3.2)%1)*st
        if r>R*front or r<14:continue
        al=int(225*(1-.72*r/R)*min(1,r/60));cv2.ellipse(im,(int(x/2*16),int(y/2*16)),(int(r/2*16),int(r/2*16)),0,a0,a1,(*AMB,al),int(st*.29),cv2.LINE_AA,4)
    im=cv2.resize(pre(im),(W,H),interpolation=cv2.INTER_LINEAR);return comp(bg,im,op)
def esq(bg,p,op=.3,z=1.):
    if p<=0:return bg
    e=ESQ if z==1 else cv2.warpAffine(ESQ,np.float32([[z,0,540*(1-z)],[0,z,960*(1-z)]]),(W,H));m=np.clip((p*2300-yy-140*np.sin(xx/130.))/260,0,1)
    a=(e/255.*m*op)[...,None];return (bg*(1-a)+np.array([70,66,60])*a).astype(np.uint8)
S12=lambda t:np.floor(t*12)/12   # movimento de colagem a 12 qps
# ---------- cenas
def s1(t):
    bg=BLK.copy();im=np.zeros((H//2,W//2,4),np.uint8);C=(270,478)
    for k in range(1,6):cv2.circle(im,C,int(k*62*(1+.02*t)),(*AMB,70 if k<5 else 110),1,cv2.LINE_AA)
    an=-60+t*300
    for k in range(46):cv2.ellipse(im,C,(310,310),0,an-k-1.2,an-k,(*AMB,int(74*(1-k/46)**1.6)),-1,cv2.LINE_AA)
    e=np.radians(an);cv2.line(im,C,(int(C[0]+310*np.cos(e)),int(C[1]+310*np.sin(e))),(*AMB,220),1,cv2.LINE_AA)
    d=np.hypot(330-C[0],360-C[1]);bl=(an-np.degrees(np.arctan2(360-478,330-270)))%360
    cv2.circle(im,(330,360),5,(*AMB,int(255*np.exp(-bl/90))),-1,cv2.LINE_AA)
    bg=comp(bg,cv2.resize(pre(im),(W,H),interpolation=cv2.INTER_LINEAR))
    sz=330;f=F+'Inter.ttf';ft=font(sz,f);ds='1234567890';w=max(ft.getlength(x) for x in ds)*.93;x0=540-2*w
    u=eo(prog(t,0,TL.get('cinco',.4)),1.5);v=5-(1-u)*6      # 1939 -> 1945
    z=1+.045*max(0,t-T[0])
    for i,c in enumerate('19'):bg=paste(bg,glyph(c,sz,(238,236,230),f),x0+i*w+(w-ft.getlength(c))/2-sz//2,960-sz*.83)
    def roll(val,i):
        global _
        lay=np.zeros((420,int(w)+sz,4),np.uint8);k=int(np.floor(val));fr=val-k
        for j in(0,1):
            g=glyph(str((k+j)%10),sz,(238,236,230),f);yy0=int(210-sz*.83+(j-fr)*330);gw=ft.getlength(str((k+j)%10));xx0=int((w-gw)/2)
            a,b_=max(0,yy0),min(420,yy0+g.shape[0])
            if b_>a:lay[a:b_,max(0,xx0):max(0,xx0)+g.shape[1]][:, :]=np.maximum(lay[a:b_,max(0,xx0):max(0,xx0)+g.shape[1]],g[a-yy0:b_-yy0,:lay.shape[1]-max(0,xx0)])
        fade=np.clip(np.minimum(np.arange(420),419-np.arange(420))/60.,0,1)[:,None,None];lay=(lay*fade).astype(np.uint8)
        return cv2.GaussianBlur(lay,(1,int(1+2*round(min(12,(1-u)*14)))),0) if u<.97 else lay
    tens=4+min(0,(v if v<0 else 0));bg=paste(bg,roll(max(3,4+min(0.,v)),2),x0+2*w-sz//2,750);bg=paste(bg,roll(v%10,3),x0+3*w-sz//2,750)
    return bg,z
def walk(t):
    k=S12(t);u=prog(k,c2,T[3]-c2+.06);return -330+590*eo(u,1.7),abs(np.sin(u*np.pi*2.5))*-16*(u<1),(2.2*np.sin(u*np.pi*2.5))*(u<1)-(2.5*np.exp(-(k-T[3])*7)*np.cos((k-T[3])*22) if k>=T[3] else 0)
def s2(t):
    bg=esq(PAP.copy(),prog(t,c2,.7),.17);k=t-c2
    x,dy,ro=walk(t);bg=shadow(bg,780,1532,330,20,.42);bg=shadow(bg,x+4,1519,150,14,.5)
    bg=comp(bg,warp(RAD,800+eo(prog(t,c2,.3))*-8,1536,.80,0,.5,.99));bg=waves(bg,462,830,t,250+260*eo(prog(t,c2+.2,.8)),158,214,.85,5,1)
    bg=comp(bg,warp(ENG,x,1534+dy,.60,ro,.49,.99))
    bg=word(bg,'Um',92,300,84,t,T[1]);bg=word(bg,'engenheiro',92,366,116,t,T[2])
    hx=x+20;bg=stroke(bg,bez((150,515),(104,600),(196,640)),eo(prog(t,T[2]+.22,.3)),6,head=34)
    bg=word(bg,'para',432,1376,104,t,T[3])
    return bg,1+.03*k
def s2b(t):
    k=t-c2b;bg=esq(PAP.copy(),1,.17,1.5)
    bg=comp(bg,warp(RAD,880+k*-14,1290,1.12,0,.5,.55));bg=waves(bg,412-k*14,968,t,440,160,216,.9,6,.25+.75*eo(prog(t,c2b,.4)))
    j=2.2*np.sin(t*60)*(t>T[7]);bg=comp(bg,warp(ENG,196+k*10+j,1960,1.12,0,.49,.8))
    bg=line(bg,[('perto',T[4]),('de',T[5]),('um',T[6])],450,256,88,t);bg=line(bg,[('radar',T[7])],450,322,196,t)
    return bg,1+.05*k
def s3(t):
    k=t-c3;bg=PAP2.copy();bg=esq(bg,1,.10,1.9);bg=line(bg,[('dizem',T[8]),('que',T[8]+.12)],540,850,150,t);return bg,1+.05*k
def s3b(t):
    k=t-c3b;s=1.36+.10*eio(prog(t,c3b,c4-c3b));ox,oy=540-506*s,0
    ox=540-512*s+0;ox=min(0,max(W-1024*s,ox));M=np.float32([[s,0,ox],[0,s,-20*k/1.5]])
    f=lambda im,b=cv2.BORDER_REFLECT:cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=b)
    m0=T[12];m1=max(E[15]+.12,c4-.12);u=prog(t,m0,m1-m0)
    b1=P1.astype(np.uint8);txt=np.zeros((H,W,3),np.uint8)
    base=f(P1)
    # texto impresso no bolso, o chocolate escorre por cima
    def pt(bg):
        o=1-prog(t,T[12]-.06,.1);o2=1-prog(t,T[15]-.03,.1);
        if o>0:bg=line(bg,[('o',T[10]),('chocolate',T[11])],540,905,150,t,col=(244,242,236),op=o)
        if t>T[12]-.05:bg=line(bg,[('no',T[12]),('bolso',T[13]),('dele',T[14])],540,905,140,t,col=(244,242,236),op=o2)
        return bg
    base=pt(base)
    if u>0:
        yy2,xx2=np.mgrid[0:1536,0:1024];col=np.array([0,.09,-.05,.06,-.08,.04,.1,-.03,.07,0]);wob=np.interp(np.arange(1024),np.linspace(0,1024,10),col)
        fr=230+(1.02+wob)*980*eio(u)**1.05;m=np.clip((fr[None,:]-yy2)/70.,0,1);top=np.clip((560-yy2)/60.,0,1)*eio(clamp((u-.02)*3.2))
        reach=np.maximum(m*np.clip((yy2-470)/50.,0,1),top).astype(np.float32)
        ch=np.maximum(C2,cv2.GaussianBlur((np.abs(P2.astype(np.int16)-P1).max(-1)>26).astype(np.float32),(0,0),5)*.9*(yy2<1180)*(xx2>200)*(xx2<830));ch=np.clip(ch*1.5,0,1)
        # fora do chocolate/mancha os dois quadros sao iguais: mantem o primeiro e o texto
        sl=np.where(yy2<470,1.,ch);A=f((reach*sl*255).astype(np.uint8),cv2.BORDER_CONSTANT)[...,None].astype(np.uint16)
        base=((base*(255-A)+f(P2)*A)//255).astype(np.uint8)
    if 0<u<.62:      # a barra amolece e afunda no papel
        q=eio(u/.62);h0,hb=200,455;hh=int((hb-h0)*(1-.62*q));bar=np.dstack([P1[h0:hb],(np.clip(C1[h0:hb]*1.6-.3,0,1)*255).astype(np.uint8)])
        bar=cv2.resize(pre(bar),(1024,hh),interpolation=cv2.INTER_AREA);can=np.zeros((1536,1024,4),np.uint8);can[hb-hh:hb]=bar
        dx=np.interp(np.arange(1024),[0,235,330,430,540,650,780,1024],[0,0,26,6,34,10,30,0]).astype(np.float32)*q*1.6
        can=cv2.remap(can,xx[:1536,:1024].astype(np.float32),(yy[:1536,:1024]-dx[None,:]).astype(np.float32),cv2.INTER_LINEAR)
        base=comp(base,f(can,cv2.BORDER_CONSTANT),1-eio(clamp((u-.3)/.32)))
    base=line(base,[('derrete',T[15])],540,1395,230,t,col=(244,242,236))
    im=np.zeros((H//2,W//2,4),np.uint8)       # ondas chegando pela direita
    if u<1:
        for q in range(6):
            r=130+((t*1.9+q/6)%1)*330;al=int(205*min(1,(460-r)/150)*min(1,(r-120)/60)*(1-max(0,u-.6)/.4)*prog(t,c3b,.2));cv2.ellipse(im,(640,120),(int(r),int(r)),0,122,176,(*AMB,max(0,al)),17,cv2.LINE_AA)
        base=comp(base,cv2.resize(pre(im),(W,H)))
    return base,1
def s4(t):
    k=t-c4;bg=esq(PAP.copy(),1,.10,.9);e=back(eo(prog(S12(t+.04),c4,.28),2),.8)
    ti=1.1*np.sin(S12(t)*2.2);bg=comp(bg,warp(BUS,540,2145+(1-e)*260,1.12,ti,.5,.982))
    w=width('não',120)+width('Ele ',120);bg=line(bg,[('ele',T[16]),('não',T[17])],540,240,104,t);bg=line(bg,[('reclama',T[18])],540,320,184,t)
    ww=width('reclama',184);bg=stroke(bg,[(540-ww/2-34,462),(540-ww/5,444),(540+ww/6,458),(540+ww/2+38,430)],eo(prog(t,T[18]+.24,.2)),12,(196,122,8))
    return bg,1+.04*k
def s5(t):
    k=t-c5;bg=PAP2.copy();bg=esq(bg,prog(t,c5-.15,.55),.62,1.05);bg=line(bg,[('ele',T[19])],540,690,120,t);bg=line(bg,[('inventa',T[20])],540,765,230,t);return bg,1+.06*k
rp=np.random.default_rng(5);PV=[(rp.uniform(300,640),(-1)**i*rp.uniform(.15,1),rp.uniform(.5,1),rp.uniform(-260,260),i%8,rp.uniform(0,.55)) for i in range(11)]
def s5b(t):
    k=t-c5b;bg=BLK.copy();e=back(eo(prog(t,c5b,.32),2),.9);y=1130+(1-e)*620;s=.70;on=T[22]+.05
    li=0 if t<on else (1 if t>on+.13 else (.75 if int((t-on)*30)%2==0 else .25));fl=1+.03*np.sin(t*31)
    if li:
        a=np.exp(-(((xx-470)/620.)**2+((yy-y+20)/470.)**2))[...,None]*.34*li*fl;bg=np.clip(bg+a*np.array([255,150,40]),0,255).astype(np.uint8)
    bg=line(bg,[('o',T[21])],540,392,96,t,col=(240,238,232))
    bg=line(bg,[('micro-ondas',T[22])],540,470,186,t,col=(240,238,232))
    bg=comp(bg,warp(FBW,540,y,s))
    if li:
        bg=comp(bg,warp(LIT,540,y,s),li);bg=comp(bg,warp(RIM,540,y,s),li)
        # pipoca pulando dentro da janela
        ins=np.zeros((H,W,3),np.uint8)+0;lay=bg.copy()
        for q,(x,a,sc,ro,i,d) in enumerate(PV[:9]):
            v=(t-on-d*.5)
            if v<0:continue
            ph=(v*2.6+q*.37)%1;hh=4*ph*(1-ph)*(70+90*sc);px=290+q*52+18*np.sin(q*9);lay=comp(lay,warp(POP[i],px,y+158-hh,.30+.08*sc,ro*v))
        m=warp(np.dstack([WM]*4),540,y,s)[...,3:4].astype(np.uint16);bg=((bg*(255-m)+lay*m)//255).astype(np.uint8)
        # e saindo em direcao a camera
        for q,(x,a,sc,ro,i,d) in enumerate(PV):
            v=t-on-.34-d*1.5
            if v<0 or v>1.3:continue
            z=.26+v*v*1.5*sc+v*.35;px=x+a*330*v+(1 if a>0 else -1)*520*v;py=y+40-620*v*sc+1500*v*v
            g=warp(POP[i],px,py,z,ro*v+q*40);
            if z>1.25:g=cv2.GaussianBlur(g,(0,0),(z-1.25)*9)
            bg=comp(bg,g,min(1,v*8))
    return bg,1+.035*max(0,t-c5b)
SC=[s1,s2,s2b,s3,s3b,s4,s5,s5b]
def frame(i):
    t=i/FPS;k=max(j for j in range(len(SC)) if t>=CUTS[j]-1e-6);bg,z=SC[k](t);a=t-CUTS[k];b=CUTS[k+1]-t
    bl=(15*max(0,1-a/.12)**1.5 if k else 0)+(10*max(0,1-b/.07) if k<len(SC)-1 else 0);z*=1+.05*max(0,1-a/.2)**2*(k>0)
    sh=(0,0)
    if k==7 and 0<=t-T[22]-.05<.25:sh=tuple(7*np.exp(-(t-T[22])*9)*np.array([np.sin(t*90),np.cos(t*77)]))
    return post(bg,i,bl,2.2+bl*.25,sh,z)
