# Código original do exemplo, em Python. Não roda aqui: leia para ver tempos, curvas, recortes e números. O equivalente em cenas.js está no ESTUDO.md.

# ======== eng.py ========
import cv2,numpy as np,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=1080,1920
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def spring(t,w=22,k=7):
    return math.exp(-k*t)*math.cos(w*t) if t>=0 else 0.
YY,XX=np.mgrid[0:1536,0:1024].astype(np.float32)
class Sp:
    """sprite premultiplicado com deformações locais (máscaras suaves)"""
    def __init__(s,f,al=None):
        i=cv2.imread(f,-1).astype(np.float32);a=i[...,3]/255
        if al:a=ss(al[0],al[1],a)
        else:a=ss(.03,.97,a)
        n,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)) # tira sujeira solta
        k=np.isin(l,[j for j in range(1,n) if st[j,4]>350]);k=cv2.dilate(k.astype(np.uint8),np.ones((7,7)))
        a=a*k;s.im=np.dstack([i[...,:3]*a[...,None],a*255]).astype(np.uint8)
    def warp(s,ops):
        """ops: ('rot',máscara,pivô,graus) ('mv',máscara,dx,dy) ('mag',cx,cy,rx,ry,k)"""
        if not ops:return s.im
        mx=XX.copy();my=YY.copy()
        for o in ops:
            if o[0]=='rot':
                a=-math.radians(o[3]);c,q=math.cos(a)-1,math.sin(a);px,py=o[2];X=XX-px;Y=YY-py
                mx+=o[1]*(c*X-q*Y);my+=o[1]*(q*X+c*Y)
            elif o[0]=='mv':mx-=o[1]*o[2];my-=o[1]*o[3]
            else:
                _,cx,cy,rx,ry,k=o;X=XX-cx;Y=YY-cy;g=np.exp(-((X/rx)**2+(Y/ry)**2)*1.5)*k;mx-=g*X;my-=g*Y
        return cv2.remap(s.im,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def paste(F,im,foot,at,sx,sy,rot=0,gain=1.):
    """cola sprite: 'foot' (px do sprite) cai em 'at' (px do quadro)"""
    r=math.radians(rot);c,s=math.cos(r),math.sin(r)
    M=np.float32([[c*sx,-s*sy,0],[s*sx,c*sy,0]]);M[:,2]=np.array(at)-M[:,:2]@np.array(foot,np.float32)
    h,w=im.shape[:2];P=(M[:,:2]@np.array([[0,w,0,w],[0,0,h,h]],np.float32)+M[:,2:]);x0=max(0,int(P[0].min())-1);x1=min(W,int(P[0].max())+2);y0=max(0,int(P[1].min())-1);y1=min(H,int(P[1].max())+2)
    if x1<=x0 or y1<=y0:return
    M[0,2]-=x0;M[1,2]-=y0
    src=im
    if abs(sx)<.75: # evita serrilhado
        src=cv2.GaussianBlur(im,(3,3),.45/abs(sx)*.7)
    q=cv2.warpAffine(src,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR).astype(np.uint16)
    R=F[y0:y1,x0:x1].astype(np.uint16);col=q[...,:3] if gain==1 else (q[...,:3]*gain).astype(np.uint16)
    F[y0:y1,x0:x1]=np.minimum(255,col+(R*(255-q[...,3:])+127)//255).astype(np.uint8)
_f={}
def word(txt,font,size,fill,sh=(20,8,6),blur=9,op=.75):
    k=(txt,font,size,fill)
    if k not in _f:
        f=ImageFont.truetype(font,size);b=f.getbbox(txt);p=46;w,h=int(b[2]-b[0]+2*p),int(size*1.25+2*p)
        a=Image.new('L',(w,h));ImageDraw.Draw(a).text((p-b[0],p),txt,font=f,fill=255)
        s=np.asarray(a.filter(ImageFilter.GaussianBlur(blur))).astype(np.float32)/255;s=np.clip(np.roll(s,7,0)*1.5,0,1)*op;t=np.asarray(a).astype(np.float32)/255
        A=t+s*(1-t);C=np.array(fill[::-1],np.float32)*t[...,None]+np.array(sh[::-1],np.float32)*(s*(1-t))[...,None]
        _f[k]=np.dstack([C,A*255]).astype(np.uint8),b[2]-b[0]
    return _f[k]
def caption(F,t,rows,font,out,cx=W/2):
    """rows: [(y,size,[(palavra,t,cor)])] palavra a palavra; largura fixa por linha"""
    if t>out:return
    for y,size,ws in rows:
        sp=size*.34;ims=[word(w,font,size,c) for w,_,c in ws];tot=sum(i[1] for i in ims)+sp*(len(ims)-1);x=cx-tot/2
        for (im,w),(_,t0,_) in zip(ims,ws):
            d=t-t0+.02
            if d>=0:
                s=min(1+.28*spring(d,26,13),max(1,1000/w));h=im.shape[0]
                pass
                paste(F,im,(im.shape[1]/2,h/2),(x+w/2,y),s,s,-3*spring(d,20,10))
            x+=w+sp
rng=np.random.default_rng(4);GR=[cv2.GaussianBlur(rng.normal(0,1,(H//1,W)).astype(np.float32),(0,0),.8) for _ in range(5)]
GR=[np.clip(g*6+128,0,255).astype(np.uint8) for g in GR]
def grain(F,i,k=1.):
    g=np.roll(GR[i%5],(i*37%200,i*91%200),(0,1));return np.clip(F.astype(np.int16)+((g.astype(np.int16)-128)*k).astype(np.int16)[...,None],0,255).astype(np.uint8)
def boca(env,words,n,hi=.34,lo=.20,mn=3):
    """boca por quadro: envelope suavizado (sem tremer), só abre dentro das palavras, no mínimo mn quadros em cada estado.
    devolve (aberta[n], força[n])"""
    k=np.exp(-.5*(np.arange(-60,61)/14.)**2);k/=k.sum();s=np.convolve(env,k,'same');s=s/s.max()
    v=np.array([s[min(len(s)-1,int((i/30+.01)*300))] for i in range(n)]);w=np.zeros(n)
    for a,b in words:
        for i in range(n):
            if a-.02<=i/30<=b:w[i]=1
    v=v*np.convolve(np.pad(w,1,'edge'),[.25,.5,.25],'valid');o=np.zeros(n,bool);c=False
    for i in range(n):
        c=(v[i]>lo if c else v[i]>hi) and w[i]>0;o[i]=c
    for alvo in(False,True): # junta estados curtos demais
        i=0
        while i<n:
            j=i
            while j<n and o[j]==o[i]:j+=1
            if o[i]==alvo and j-i<mn and i>0 and j<n:o[i:j]=not alvo
            i=j
    return o,v

# ======== f63.py ========
import sys;sys.path.insert(0,'/tmp/w/n')
from eng import *
from eng import boca
FT='FontdinerSwanky-Regular.ttf';_z=np.load('lay60b.npz');L={k:_z[k] for k in _z.files};PL=np.load('pl60.npy');T=290;h,w=PL.shape[:2]
X,Y=XX,YY # coordenadas do desenho (1024x1536); o cenário tem +290 em y e NUNCA é deformado
env=np.load('v60.npy');MO,MV=boca(env/env.max(),[(4.22,4.44),(5.04,5.18),(5.27,5.42),(5.64,5.80),(5.90,6.08),(6.18,6.42),(6.52,6.62),(6.71,6.84),(6.93,7.06)],260,.10,.05,2)
def pm(p,f=1.):
    m=np.zeros((1536,1024),np.uint8);cv2.fillPoly(m,[np.int32(p)],255);return cv2.GaussianBlur(m,(0,0),f).astype(np.float32)/255
def el(cx,cy,rx,ry,s=.35):return 1-ss(1-s,1+s,np.sqrt(((X-cx)/rx)**2+((Y-cy)/ry)**2))
def warp(im,ops):
    s=Sp.__new__(Sp);s.im=im;return s.warp(ops)
def aff(im,dx,dy,ang=0,piv=(0,0),s=1.):
    if abs(dx)+abs(dy)+abs(ang)+abs(s-1)<1e-3:return im
    M=cv2.getRotationMatrix2D(piv,-ang,s);M[:,2]+=(dx,dy);return cv2.warpAffine(im,M,(1024,1536),flags=cv2.INTER_LINEAR)
def over(F,im,clip=None):
    ys=np.flatnonzero(im[...,3].any(1));
    if not len(ys):return
    y0,y1=ys[0],ys[-1]+1;q=im[y0:y1].astype(np.uint16)
    if clip is not None:q=(q*(255-clip[y0:y1,:,None].astype(np.uint16))+127)//255
    R=F[T+y0:T+y1];R[:]=np.minimum(255,q[...,:3]+(R.astype(np.uint16)*(255-q[...,3:])+127)//255)
# partes do pai
def part(n,poly):
    m=pm(poly,.8)[...,None];return (L[n]*(1-m)).astype(np.uint8),(L[n]*m).astype(np.uint8)
ram=lambda px,py,a,b:ss(a,b,np.hypot(X-px,Y-py))
AR=dict(dm1=([(652,690),(900,690),(900,925),(735,925),(728,800),(717,781),(690,767),(652,768)],(652,738)),
 d3=([(652,690),(1000,690),(1000,985),(800,985),(735,862),(717,783),(690,767),(652,768)],(652,738)),
 dm2=([(623,690),(900,690),(900,915),(728,915),(716,782),(690,766),(640,756),(622,748)],(772,868)),
 d5=([(655,600),(900,600),(900,915),(735,915),(717,785),(700,768),(668,765)],(785,868)),d6=([(655,600),(900,600),(900,915),(735,915),(717,785),(700,768),(668,765)],(785,868)))
PT={n:part(n,p) for n,(p,_) in AR.items()};Ram={n:ram(*q,15,95) for n,(_,q) in AR.items()}
Mh=(1-ss(705,768,Y))*ss(425,452,X)*(1-ss(664,690,X));Mfoot=(1-ss(372,398,X+(Y-1050)*.25))*ss(1030,1060,Y)*(1-ss(1175,1195,Y))
# boca fechada da fala
_d=L['d5'];_m=pm([(561,676),(569,670),(583,665),(597,661),(603,666),(601,682),(595,700),(588,707),(579,708),(571,700),(564,686)],.8)
_sk=np.zeros((1536,1024,4),np.float32);_sk[...,:3]=np.median(_d[675:695,508:535,:3].reshape(-1,3),0);_sk[...,3]=255;D5C=(_d*(1-_m[...,None])+_sk*_m[...,None]).astype(np.uint8)
_t=D5C[...,:3].copy();cv2.polylines(_t,[np.int32(np.array([(568,685),(574,690),(582,692),(590,690),(598,683)])*16)],False,(22,34,52),2,cv2.LINE_AA,4);D5C[...,:3]=_t
PT['d5c']=(D5C*(1-pm(AR['d5'][0],.8)[...,None])).astype(np.uint8),PT['d5'][1]
earl=el(872,768,38,42);earr=el(992,765,38,42);dhead=1-ss(830,885,Y);TAB=L['tab']
TV=np.exp(-(((X-150)/260)**2+((Y-1310)/300)**2));TV=np.pad(TV,((T,0),(0,0)))[...,None]
def ease(a,b,t):return float(ss(a,b,t))
def back(a,b,t,k=1.9): # entra passando um pouco do ponto
    u=min(1,max(0,(t-a)/(b-a)))-1;return 1+u*u*((k+1)*u+k)
def zz(F,x,y,s,a,op):
    if op<=0:return
    p=np.array([[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])*s;c,q=math.cos(a),math.sin(a);p=np.int32((p@np.array([[c,q],[-q,c]])+[x,y])*16);x0,x1,y0,y1=int(x-60),int(x+60),int(y-60),int(y+60);G=F.copy()
    cv2.polylines(G,[p],False,(28,32,40),max(4,int(s*.36)),cv2.LINE_AA,4);cv2.polylines(G,[p],False,(196,232,244),max(2,int(s*.17)),cv2.LINE_AA,4);cv2.addWeighted(G,op,F,1-op,0,F)
S=lambda t,f,p=0:math.sin(2*math.pi*f*t+p)
def dad(t):
    foot=('rot',Mfoot,(385,1060),(5*S(t,.8) if t<4.1 else 6*S(t,1.3)))
    eyes=lambda:('mv',el(572,646,13,9)+el(602,636,11,9),4.5*S(t,.55),0)
    must=('mv',el(585,695,70,26),0,1.6*S(t,1.6))
    def two(n,hr,ar,extra=(),front=False,hd=(0,0),aop=()):
        b,a=PT[n];key='d5' if n=='d5c' else n
        B=warp(b,[foot,('rot',Mh,(560,748),hr),('mv',Mh,*hd)]+list(extra));A=warp(a,[('rot',Ram[key],AR[key][1],ar)]+list(aop));return (B,A) if front else (A,B)
    if t<2.95:return [warp(L['d0'],[foot,('rot',Mh,(560,748),1.6*S(t,.5)),eyes(),must])]
    if t<3.14: # solta o jornal e estica o braço
        u=ease(2.95,3.14,t);return two('dm1',-1.5*u,-24+30*u,(eyes(),))
    if t<3.36:
        u=t-3.14;return two('d3',-1.5+1.5*S(u,1.2),-5*math.exp(-16*u)*math.cos(30*u),(eyes(),),True)
    if t<3.55: # ergue o chinelo abrindo a boca
        u=ease(3.34,3.55,t);return two('dm2',-2+5*u,34*(1-u)-5*u,(),True)
    if t<4.12: # mastiga
        u=t-3.55;c=S(u,3.4);sp=spring(u,26,9);d=(2.0*c+7*sp,1.4*c)
        m=el(610,715,190,75,.5);return [warp(L['d4'],[foot,('mv',Mh*(1-m)+m,*d),('rot',Mh*(1-m),(560,748),1.8*c-4*sp),('mag',560,700,55,35,.07*c)])]
    if t<7.16: # fala
        i=min(259,int(round(t*30)));v=MV[i];u=t-4.12;n='d5' if MO[i] else 'd5c';b=S(u,1.1);sp=spring(u,20,6)
        return two(n,2.6*b-6*sp+2.0*v,4.5*S(u,1.1,.8)+8*sp,(('mv',el(545,585,75,30),0,-5*v),('mag',585,685,80,50,.05*v)),True,(0,-2.5*abs(b)))
    u=t-7.16;sp=spring(u,22,6);return two('d6',6*sp+.7*S(u,.6),-5*sp+1.0*S(u,7)*math.exp(-2*u),(('mag',570,612,85,52,.16*sp+.05),('mv',el(500,592,14,22,.5),0,min(26,u*34)),('mv',el(560,560,80,28),0,-9*abs(sp))),True,(0,-10*sp))
def dog(F,t):
    lid=lambda im,dy,ops,clip=TAB:over(F,aff(warp(im,ops),0,dy),clip)
    if t<1.48:
        p=ease(.5,.68,t)-1.0*ease(1.30,1.42,t);tw=S(t,1.5)*2.5+S(t,5.5)*4*ease(.5,.6,t)*(1-ease(.9,1.0,t))
        dy=-9*p+(34*ease(1.34,1.48,t));lid(L['g0'],dy,[('rot',earl,(888,790),-8*p+tw),('rot',earr,(975,788),8*p-tw)]);over(F,aff(L['bur'],0,0));return
    if t<2.40: # sobe pegando o hambúrguer; depois abaixa
        d=104*(1-back(1.48,1.78,t,2.6))+150*ease(2.22,2.40,t)**1.3;sp=spring(t-1.70,20,6) if t>1.70 else 0
        g=S(t,1.3)
        lid(L['g1'],d,[('rot',el(872,680,40,46),(892,705),-10*sp+3*g),('rot',el(985,672,40,46),(962,700),10*sp-3*g),('mag',925,752,45,24,.10*max(0,S(t,1.1)))])
        if t<1.78 and d>14:over(F,aff(L['bur'],15*(1-d/104),min(0,d-94)))
        return
    if t<3.55:
        d=95*(1-back(2.62,2.86,t));n='g2' if t<2.98 else 'gm';sp=spring(t-2.8,18,6) if t>2.8 else 0;c=S(t,2.4)
        lid(L[n],d+1.0*c,[('rot',earl,(888,790),6*sp+2*c),('rot',earr,(975,788),-6*sp-2*c)]);return
    n='g4' if t<4.12 else 'g5';c=S(t,2.6) if t<7.16 else 0;j=-8*spring(t-7.16,20,6) if t>7.16 else 0
    ops=[('mv',1-ss(850,885,Y),0,1.8*c+j),('rot',earl,(888,790),3*c+j),('rot',earr,(975,788),-3*c-j),('mag',898,838,42,32,.10*max(0,c)),('mag',955,838,42,32,.10*max(0,-c))]
    over(F,warp(L[n],ops))
def slipper(F,t):
    if t<2.24:over(F,L['rug']);return
    if t<2.36: # some puxado por trás da mesa
        u=ease(2.22,2.36,t);over(F,aff(L['rug'],230*u*u,-20*u));return
    if 2.36<=t<3.14: # voa de trás da mesa e cai no prato
        a=2.36;b=2.62
        if t<b:
            u=(t-a)/(b-a);y=130*(1-u)-4*330*u*(1-u);over(F,aff(L['s2'],30*(1-u),y,-360*(1-u),(905,940)),TAB if u<.35 else None)
        else:
            q=t-b;over(F,aff(L['s2'],0,-11*abs(math.sin(q*22))*math.exp(-9*q),5*spring(q,24,9),(905,955)))
def frame(i):
    t=i/30.;F=PL.copy()
    br=S(t,.42);over(F,warp(L['vo'],[('mag',150,760,95,85,.030*br),('rot',(1-ss(640,705,Y+ (X-90)*.25)),(118,690),2.6*br)]))
    over(F,warp(L['cat'],[('mag',385,1400,105,70,.028*S(t,.5)),('rot',el(360,1455,90,36),(300,1440),2.5*S(t,.6))]))
    if t<3.55:dog(F,t);slipper(F,t)
    for l in dad(t):over(F,l)
    if t>=3.55:dog(F,t)
    k=.05*S(t,1.7)+.035*S(t,4.1,1)+.02*S(t,7.3);F=np.clip(F*(1+TV*np.array([1.35,1.,.75],np.float32)*k),0,255).astype(np.uint8)
    for j in range(3):
        q=(t*.42+j/3)%1;zz(F,165+70*q+10*math.sin(q*9+j),850-150*q,14+22*q,.25*math.sin(q*7+j),min(1,q*6)*min(1,(1-q)*4))
    z,cx,cy=1+.03*ease(0,1.4,t),512,640
    def key(z1,x1,y1,a):
        nonlocal z,cx,cy
        z+=(z1-z)*a;cx+=(x1-cx)*a;cy+=(y1-cy)*a
    key(1.22,650,880,ease(1.42,1.85,t));key(1.27,660,890,ease(1.85,3.3,t));key(1.32,640,850,ease(3.25,3.7,t));key(1.25,640,800,ease(3.95,4.35,t));key(1.30,640,810,ease(4.35,7.1,t));key(1.55,690,950,ease(7.12,7.36,t));key(1.62,690,955,ease(7.36,8.1,t))
    ww=1000/z;hh=ww*16/9;x0=min(max(12,cx-ww/2),1012-ww);y0=min(max(6,cy-hh/2),h-10-hh);k=W/ww
    V=cv2.warpAffine(F,np.float32([[k,0,-x0*k],[0,k,-y0*k]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    CR=(255,243,214);YE=(255,205,86)
    caption(V,t,[(330,102,[('ENQUANTO',.09,CR)]),(448,102,[('ISSO,',.70,CR)])],FT,1.17,450)
    caption(V,t,[(330,92,[('NA',1.20,CR),('HORA',1.40,CR),('DO',1.66,CR)]),(462,126,[('JANTAR…',1.80,YE)])],FT,2.62,440)
    caption(V,t,[(400,190,[('HUM!',4.22,YE)])],FT,5.0,430)
    caption(V,t,[(300,112,[('HOJE',5.04,CR)]),(425,104,[('CAPRICHOU',5.64,CR)]),(545,104,[('NO',6.50,YE),('MOLHO!',6.68,YE)])],FT,7.16,440)
    return grain(V,i,.8)
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1);A=sys.argv[1:];idx=[int(x) for x in A] if A else range(243)
    print(''.join('O' if q else '.' for q in MO[120:216]))
    def go(i):cv2.imwrite(f'f63/{i:04d}.jpg',frame(i),[1,95])
    with Pool(4) as p:p.map(go,idx,1)
