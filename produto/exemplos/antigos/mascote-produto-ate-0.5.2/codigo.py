# Código original do exemplo, em Python. Não roda aqui: leia para ver tempos, curvas, recortes e números. O equivalente em cenas.js está no ESTUDO.md. É o boneco articulado: braços e pernas de mangueira, sapato que apoia no chão, bocas, olhos, piscada e caminhada.
"""Boneco 2D articulado (Skia). Unidades: 'v' = desenho a 1500 px de largura; origem no chao, entre os pes."""
import skia, json, math, numpy as np
from PIL import Image
K=3045/1523; OX,OY=735,1478
BLUE=skia.Color(43,65,147); CREAM=skia.Color(250,239,220); YEL=skia.Color(255,201,60)
SM=skia.SamplingOptions(skia.FilterMode.kLinear,skia.MipmapMode.kLinear)
M=json.load(open('parts/meta.json')); IMG={n:skia.Image.open(f'parts/{n}.png').withDefaultMipmaps() for n in M}
def P(c,**k): return skia.Paint(Color=c,AntiAlias=True,**k)
def draw(c,n,p=None):      # peca na posicao original
    m=M[n]; c.drawImageRect(IMG[n],skia.Rect.MakeXYWH(m['x']/K-OX,m['y']/K-OY,m['w']/K,m['h']/K),SM,p or skia.Paint(AntiAlias=True))
q=lambda x,y:(x-OX,y-OY)
lerp=lambda a,b,k:a+(b-a)*k
cl=lambda x:max(0.,min(1.,x))
def ss(a,b,t): k=cl((t-a)/(b-a)); return k*k*(3-2*k)
def back(k,s=1.7): k=cl(k)-1; return k*k*((s+1)*k+s)+1
# ---- mangueira de borracha
def hose(c,p0,p1,p2,p3,inner,trim=0.,o=13.6):
    def path(t0):
        N_=28; pa=skia.Path()
        for i in range(N_+1):
            t=t0+(1-t0)*i/N_; u=1-t; x=u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0]; y=u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]
            pa.moveTo(x,y) if i==0 else pa.lineTo(x,y)
        return pa
    st=dict(Style=skia.Paint.kStroke_Style,StrokeJoin=skia.Paint.kRound_Join)
    c.drawPath(path(trim),P(BLUE,StrokeWidth=inner+2*o,StrokeCap=skia.Paint.kButt_Cap if trim else skia.Paint.kRound_Cap,**st)); c.drawPath(path(0),P(CREAM,StrokeWidth=inner,StrokeCap=skia.Paint.kRound_Cap,**st))
# ---- tenis de lado: contorno para apoiar no chao
_a=np.asarray(Image.open('parts/tenis_lado.png'))[...,3]>128; _xs=np.where(_a.any(0))[0][::6]
SH=np.array([[(x+M['tenis_lado']['x'])/K,(_a.shape[0]-1-_a[::-1,x].argmax()+M['tenis_lado']['y'])/K] for x in _xs]); ANK=np.array([283,235])/K; U0=SH[SH[:,1].argmax(),0]
def shoe(rot,gx,lift=0):
    """devolve (matriz, tornozelo) do tenis girado 'rot' graus apoiado em gx"""
    a=math.radians(rot); R=np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]]); p=SH@R.T; i=p[:,1].argmax(); d=np.array([gx+(SH[i,0]-U0)-p[i,0],-lift-p[i,1]]); return a,d,R@ANK+d
def draw_shoe(c,f):
    if f['k']=='sola':
        c.save(); c.translate(f['x'],-f['z']); c.rotate(f['r']); c.translate(-(1055-OX),0); draw(c,'tenis_sola'); c.restore(); return
    c.save(); c.translate(*f['d']); c.rotate(math.degrees(f['a'])); 
    if f.get('flip'): pass
    m=M['tenis_lado']; c.drawImageRect(IMG['tenis_lado'],skia.Rect.MakeXYWH(m['x']/K,m['y']/K,m['w']/K,m['h']/K),SM,skia.Paint(AntiAlias=True)); c.restore()
def foot(rot=0,x=0,z=0,sola=False):
    if sola:
        r=math.radians(rot); v=(935-1055,1282-OY); return dict(k='sola',x=x,z=z,r=rot,ank=(x+v[0]*math.cos(r)-v[1]*math.sin(r),-z+v[0]*math.sin(r)+v[1]*math.cos(r)),up=(-.33,-.95))
    a,d,an=shoe(rot,x,z); return dict(k='lado',a=a,d=d,ank=tuple(an),up=(math.sin(a),-math.cos(a)))
# ---- bocas
V=dict(sorriso=[776,552,883,560,800,572,840,566,802,604,872,632,.6],fechada=[780,560,878,556,805,575,850,574,805,583,850,583,0],A=[783,551,880,551,805,542,858,542,786,646,877,646,1],E=[774,551,888,553,805,560,858,560,788,612,882,612,.7],O=[800,574,864,574,800,522,864,522,800,628,864,628,.3],U=[813,571,852,571,813,547,852,547,813,597,852,597,0],F=[783,560,878,560,805,560,852,560,805,590,852,590,0],alegre=[766,544,894,548,800,564,852,562,782,668,892,664,1])
def mouth(c,w):
    s=sum(w.values()); m=sum(np.array(V[k],float)*v for k,v in w.items())/s; L=q(m[0],m[1]);R=q(m[2],m[3]); a,b=q(m[4],m[5]),q(m[6],m[7]); d,e=q(m[8],m[9]),q(m[10],m[11])
    p=skia.Path(); p.moveTo(*L); p.cubicTo(*a,*b,*R); p.cubicTo(*e,*d,*L); p.close()
    c.drawPath(p,P(BLUE)); c.drawPath(p,P(BLUE,Style=skia.Paint.kStroke_Style,StrokeWidth=5,StrokeJoin=skia.Paint.kRound_Join))
    if m[12]>.15:
        cx=(d[0]+e[0])/2+2; by=(L[1]+R[1]+3*d[1]+3*e[1])/8; h=(by-(L[1]+R[1])/2); c.save(); c.clipPath(p,True); g=skia.Path(); ww=(e[0]-d[0])*.36
        g.moveTo(cx-ww,by-h*.13); g.quadTo(cx,by-h*.13-h*.34*m[12],cx+ww,by-h*.13); g.quadTo(cx,by-h*.02,cx-ww,by-h*.13); c.drawPath(g,P(CREAM)); c.restore()
    x,y=L; g=skia.Path(); g.moveTo(x-21,y+9); g.cubicTo(x-20,y-18,x+12,y-24,x+19,y-3); g.cubicTo(x+8,y-6,x-6,y-4,x-21,y+9); g.close(); c.drawPath(g,P(BLUE))
def eyes(c,look,blink,wink=0):
    for n,(cx,cy),rx,ry,top,bot,bl in(('olho_e',(772,418),44.5,52,370,512,blink),('olho_d',(887,398),45,47,350,488,max(blink,wink))):
        m=M[n]; r=skia.Rect.MakeXYWH(m['x']/K-OX-3,m['y']/K-OY-3,m['w']/K+6,m['h']/K+6); c.saveLayer(r,None); draw(c,n)
        px,py=q(cx+look[0],cy+look[1]); c.save(); c.translate(px,py); c.rotate(-8); c.drawOval(skia.Rect.MakeLTRB(-rx,-ry,rx,ry),P(BLUE)); c.restore(); c.drawCircle(px-3 if n=='olho_e' else px-1,py-14 if n=='olho_e' else py-17,8.4,P(CREAM))
        if bl>.02:
            y=lerp(top-14,bot-16,bl)-OY; x0,x1=cx-95-OX,cx+95-OX; g=skia.Path(); g.moveTo(x0,top-60-OY); g.lineTo(x1,top-60-OY); g.lineTo(x1,y-14); g.quadTo((x0+x1)/2,y+30,x0,y-14); g.close(); c.drawPath(g,P(CREAM)); g=skia.Path(); g.moveTo(x0,y-14); g.quadTo((x0+x1)/2,y+30,x1,y-14); c.drawPath(g,P(BLUE,Style=skia.Paint.kStroke_Style,StrokeWidth=13))
        k=skia.Paint(BlendMode=skia.BlendMode.kDstIn,AntiAlias=True); draw(c,n,k); c.restore()
# ---- personagem inteiro
SHL,SHR=(372,628),(1082,622); HIPB,HIPF=(700,1062),(812,1050)
WL=(186,712); AL=(.26,-.966); WR=(1262,668); AR=(-.72,-.69)
def arm(c,nm,sh,w,rot,front,A0,W0,bend):
    """w = pulso (coord. do personagem), rot = giro da mao em graus sobre a pose original"""
    a=math.radians(rot); u=(A0[0]*math.cos(a)-A0[1]*math.sin(a),A0[0]*math.sin(a)+A0[1]*math.cos(a)); d=math.hypot(w[0]-sh[0],w[1]-sh[1]); out=-1 if nm=='mao_e' else 1
    p1=(sh[0]+out*max(60,d*.42),sh[1]+bend); e=(w[0]-u[0]*14,w[1]-u[1]*14); p2=(w[0]+u[0]*max(55,d*.40),w[1]+u[1]*max(55,d*.40))
    def hand(): c.save(); c.translate(*w); c.rotate(rot); c.translate(-(W0[0]-OX),-(W0[1]-OY)); draw(c,nm); c.restore()
    if nm=='mao_e': hand(); hose(c,sh,p1,p2,e,36)
    else: hose(c,sh,p1,p2,e,36); hand()
def figure(c,x,y,s,feet,hl=None,hr=None,bob=0,lean=0,sx=1,sy=1,head=0,hy=0,hat=0,haty=0,look=(0,0),blink=0,wink=0,brow=0,browr=None,m=None,bendl=10,bendr=-10,flip=1):
    """feet=(tras,frente); hl/hr=((x,y),rot) no espaco do corpo; bob: + sobe"""
    c.save(); c.translate(x,y); c.scale(s*flip,s)
    hl=hl or (q(*WL),0); hr=hr or (q(*WR),0)
    B=skia.Matrix(); B.postTranslate(-q(735,1078)[0],-q(735,1078)[1]); B.postScale(sx,sy); B.postRotate(lean); B.postTranslate(q(735,1078)[0],q(735,1078)[1]-bob)
    bp=lambda p:(lambda v:(v.x(),v.y()))(B.mapXY(*q(*p)))
    def leg(hip,f,trim):
        h=bp(hip); a=f['ank']; u=f['up']; d=math.hypot(a[0]-h[0],a[1]-h[1]); hose(c,h,(h[0]+(a[0]-h[0])*.10,h[1]+max(50,d*.45)),(a[0]+u[0]*max(40,d*.42),a[1]+u[1]*max(40,d*.42)),(a[0]-u[0]*10,a[1]-u[1]*10),45,trim)
    draw_shoe(c,feet[0]); leg(HIPB,feet[0],0)
    c.save(); c.concat(B); draw(c,'corpo'); c.restore()
    if feet[1]['k']=='sola': leg(HIPF,feet[1],.17); draw_shoe(c,feet[1])
    else: draw_shoe(c,feet[1]); leg(HIPF,feet[1],.17)
    c.save(); c.concat(B)
    arm(c,'mao_d',q(*SHR),hr[0],hr[1],True,AR,WR,bendr); arm(c,'mao_e',q(*SHL),hl[0],hl[1],True,AL,WL,bendl)
    hp=q(735,690); c.translate(hp[0],hp[1]-hy); c.rotate(head); c.translate(-hp[0],-hp[1])
    draw(c,'pao'); draw(c,'sementes'); eyes(c,look,blink,wink); draw(c,'rosto')
    for n,b in(('sobr_e',brow),('sobr_d',brow if browr is None else browr)): c.save(); c.translate(0,-b*16); draw(c,n); c.restore()
    if m is None or list(m)==['orig']: draw(c,'boca_orig')
    else: mouth(c,m)
    ht=q(690,280); c.translate(ht[0],ht[1]-haty); c.rotate(hat); c.translate(-ht[0],-ht[1]); draw(c,'chapeu'); c.restore(); c.restore()
def shadow(c,x,y,w,h=None,a=1): h=h or w*.17; c.drawOval(skia.Rect.MakeLTRB(x-w,y-h,x+w,y+h),skia.Paint(Color=BLUE,AntiAlias=True,Alphaf=a))
A,T=262,.66
def walkfeet(p):
    """p=fase; devolve (tras,frente) e os balancos"""
    out=[]; sw=[]
    for i in(0,1):
        k=(p+.5*(i==0))%1; so=False
        if k<.5: x=A*(1-4*k); z=0; r=-22*(1-ss(0,.09,k))+62*ss(.30,.5,k)**1.3; so=k<.035
        else: h=(k-.5)*2; e=h*h*(3-2*h)*.5+h*.5; x=-A+2*A*e; z=92*math.sin(math.pi*h)**1.1; r=62*(1-ss(0,.5,h))-22*ss(.5,.9,h); so=h>.90
        out.append(foot(0 if so else r,x+(745 if i==0 else 800)-OX+(40 if so else 0),z,so)); sw.append(x/A)
    return out,sw
def walk(c,x,y,s,p,**k):
    f,sw=walkfeet(p); b=14*math.sin(4*math.pi*p-1.0); sh=k.pop('sh',True)
    if sh:
        for g in f:
            z=g['z'] if g['k']=='sola' else max(0,-(SH@np.array([[math.cos(g['a']),math.sin(g['a'])],[-math.sin(g['a']),math.cos(g['a'])]])+g['d'])[:,1].max())
            gx=(g['x'] if g['k']=='sola' else g['ank'][0]+60); shadow(c,x+s*gx,y+s*4,s*lerp(135,85,cl(z/90)),s*24)
    w0,w1=q(*WL),q(*WR)
    d=dict(bob=b,lean=3+1.5*math.sin(4*math.pi*p),head=-2+3*math.sin(4*math.pi*p+.9),hy=6+8*math.sin(4*math.pi*p-.4),hat=3*math.sin(4*math.pi*p+1.9),haty=4+6*math.sin(4*math.pi*p-.9),sy=1+.03*math.sin(4*math.pi*p-1),sx=1-.03*math.sin(4*math.pi*p-1),
      hl=((w0[0]+70*sw[0]+10,w0[1]-30*abs(sw[0])),-20*sw[0]),hr=((w1[0]+55*sw[1]-20,w1[1]-35*abs(sw[1])),-18*sw[1])); d.update(k); figure(c,x,y,s,f,**d)
