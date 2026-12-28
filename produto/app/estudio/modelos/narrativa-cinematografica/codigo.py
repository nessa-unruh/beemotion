# Código do exemplo original de narrativa cinematográfica, em Python com OpenCV. Não roda aqui: leia para ver números e curvas.
# PW, PH: tamanho da foto. W, H: tela. eo: curva que freia. eio: curva suave nas duas pontas. Nomes, textos e cenas do cliente foram retirados.

# ---------- câmera sobre a foto: centro e zoom, sem mostrar a borda
def warp(img,cx,cy,z,bord=cv2.BORDER_REPLICATE):
    # centra (cx,cy) da placa na tela, z=zoom sobre o encaixe
    k=max(W/PW,H/PH)*z; hw,hh=W/2/k,H/2/k; cx=min(max(cx,hw),PW-hw); cy=min(max(cy,hh),PH-hh)
    M=np.array([[k,0,W/2-cx*k],[0,k,H/2-cy*k]]); return cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=bord),M

# ---------- acabamento igual em todas as cenas: vinheta e grão
rng=np.random.default_rng(3); GN=[cv2.resize(rng.normal(0,1,(H//2,W//2)).astype(np.float32),(W,H)) for _ in range(5)]
vy,vx=np.mgrid[0:H,0:W].astype(np.float32); VIG=(1-.42*np.clip((((vx-W/2)/(W*.75))**2+((vy-H/2)/(H*.68))**2),0,1)**1.3)[...,None]
def fin(im,i,fade=1.):
    im=im.astype(np.float32)*VIG; im+=GN[i%5][...,None]*3.0; return np.clip(im*fade,0,255).astype(np.uint8)

# ---------- chão molhado que ondula, mais forte perto da câmera
def shimmer(im,t,y0,amp):
    d=np.clip((hy-y0)/(PH-y0),0,1); 
    ox=amp*d*(np.sin(hy*.085/(.4+d)+t*5)+.6*np.sin(hy*.031+hx*.02-t*3.4)); oy=amp*.5*d*np.sin(hx*.04+hy*.05+t*4.2)
    k=lambda a:cv2.resize(a,(PW,PH))[y0:]
    out=im.copy(); X,Yy=np.meshgrid(np.arange(PW,dtype=np.float32),np.arange(y0,PH,dtype=np.float32)); out[y0:]=cv2.remap(im,X+k(ox),Yy+k(oy),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); return out

# ---------- névoa que desliza em uma textura maior que o quadro, sem emenda
rs=np.random.default_rng(9); FOG=cv2.GaussianBlur(cv2.resize(rs.normal(0,1,(24,40)).astype(np.float32),(1600,960),interpolation=cv2.INTER_CUBIC),(0,0),18); FOG=np.clip((FOG-FOG.min())/np.ptp(FOG)-.38,0,1)
def fog(im,t,a=60):
    o=900-int(t*38); f=FOG[:PH//3,o:o+PW//3]; f=cv2.resize(f,(PW,PH))[...,None]; return np.clip(im+f*a*np.array([.62,.72,.70],np.float32),0,255).astype(np.uint8)

# ---------- rebobinar: cores separadas, faixas fora do lugar e linha clara que desce
def rew(im,t,i,s=1.):
    r=np.random.default_rng(i); out=im.astype(np.float32); out=np.stack([np.roll(out[...,0],int(9*s),1),out[...,1],np.roll(out[...,2],-int(9*s),1)],-1)
    for _ in range(3):
        y=int(r.uniform(0,H-160)); h=int(r.uniform(14,90)); out[y:y+h]=np.roll(out[y:y+h],int(r.normal(0,60*s)),1)*1.12
    y=int((t*2600)%(H+300))-150; b=np.exp(-((np.arange(H)-y)/46.)**2)[:,None,None]; out=out*(1+.55*b*s); g=out.mean(2,keepdims=True); out=out*.62+g*.38; out[::3]*=.90
    return np.clip(out,0,255).astype(np.uint8)

# ---------- duas fotos da mesma cena viram ação: o movimento entre elas é medido e aplicado só dentro da máscara HM (pessoa e ferramenta)
def flow(a,b):
    f=lambda x:np.clip((cv2.cvtColor(cv2.resize(x,(PW//3,PH//3),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2GRAY)/255.)**.5*255,0,255).astype(np.uint8)
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(1); d.setPatchSize(12); d.setPatchStride(4)
    return cv2.GaussianBlur(d.calc(f(a),f(b),None),(0,0),3)
def morph(k):
    if k<=.01: return AA
    if k>=.99: return AB
    # aproximacao: mapa inverso pelo fluxo contrario
    u=lambda f,s:cv2.resize(f,(PW,PH))*3*s
    m=u(Fba,k); a=cv2.remap(AA,_gx+m[...,0],_gy+m[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    m=u(Fab,1-k); b=cv2.remap(AB,_gx+m[...,0],_gy+m[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    w=eio((k-.3)/.4); y1=1620; f=cv2.addWeighted(a[:y1],1-w,b[:y1],w,0).astype(np.float32); d=cv2.addWeighted(AA[:y1],1-w,AB[:y1],w,0).astype(np.float32); o=cv2.addWeighted(AA,1-w,AB,w,0); o[:y1]=(f*HM[:y1]+d*(1-HM[:y1])); return o

# ---------- tranco da câmera em cada golpe
def shake(t,hs,amp):
    sx=sy=0
    for h in hs:
        d=t-h
        if 0<=d<.5: sx+=amp*math.exp(-d*9)*math.sin(d*72); sy+=amp*.8*math.exp(-d*9)*math.cos(d*64)
    return sx,sy

# ---------- foto parada com profundidade: a pessoa (MS) cresce mais que o fundo, e o sol entra de cima para baixo
def pessoa_na_luz(t,i):
    u=t/2.15; e=.5*u+.5*eo(u,2); zf=1+.085*e; zb=1+.018*e; z=zb+(zf-zb)*MS; cx,cy=PW*.46,PH*.36; lift=(1-eo(t/.8,3))*16
    pl=cv2.remap(FOTO,(_gx-cx)/z+cx,(_gy-cy)/z+cy+0*lift,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    im,_=warp(pl,PW*.47,PH*.445-lift,1.05)
    o=im.astype(np.float32); ed=H*1.15-(H*1.75)*eo(t/.75,3); sh=np.clip((vy+vx*(-.18)-ed)/260,0,1)[...,None]; o*=.16+.84*sh
    r=np.exp(-((vx+vy*.62-(420+t*170))/300)**2)[...,None]*.16*sh; o=o*(1+r)+r*np.array([105,66,20],np.float32)
    o*=1-.38*np.clip((vy-1120)/420,0,1)[...,None]
    lay=np.zeros((H//2,W//2),np.float32)
    for x,y,a,b,s,p in PO: cv2.circle(lay,(int((x+a*t)*W/2),int((y+b*t)*H/2)),int(round(s)),.5+.5*math.sin(t*2.4+p),-1,cv2.LINE_AA)
    lay=cv2.resize(cv2.GaussianBlur(lay,(0,0),1.4),(W,H))[...,None]*sh; return np.clip(o+lay*np.array([92,66,34],np.float32),0,255).astype(np.uint8)
