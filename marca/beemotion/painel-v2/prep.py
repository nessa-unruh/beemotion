from PIL import Image,ImageFilter,ImageOps,ImageChops,ImageDraw
import numpy as np,json
S='/mnt/project-files/produto/etapa-1/codigo/src/imagens/';O='src/a/'
rng=np.random.default_rng(3)
def key(n,h=620):
    a=np.asarray(Image.open(S+n+'.png').convert('RGB')).astype(np.float32)
    r,g,b=a[...,0],a[...,1],a[...,2]; ex=np.clip(g-np.maximum(r,b),0,255)
    al=1-np.clip((ex-20)/110,0,1); g2=np.minimum(g,np.maximum(r,b)+6)
    L=.35*r+.4*g2+.25*b
    im=Image.merge('LA',[Image.fromarray(np.clip(L,0,255).astype(np.uint8)),Image.fromarray((al*255).astype(np.uint8))])
    im=im.crop(im.split()[1].point(lambda v:255 if v>40 else 0).getbbox()); s=h/max(im.size)
    return im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
def grain(im,k=16):
    L=np.asarray(im.split()[0]).astype(np.float32); L=(L-120)*1.18+125+rng.normal(0,k,L.shape)
    return Image.merge('LA',[Image.fromarray(np.clip(L,0,255).astype(np.uint8)),im.split()[1]])
def half(im,c=9):
    L=np.asarray(im.split()[0].filter(ImageFilter.GaussianBlur(3))).astype(np.float32)/255
    y,x=np.mgrid[0:L.shape[0],0:L.shape[1]]; u=(x+y)/c*np.pi/1.414;v=(x-y)/c*np.pi/1.414
    t=(np.cos(u)*np.cos(v)+1)/2; o=np.clip((L*1.05-.02-(1-t)*.98)*9+.5,0,1)
    return Image.merge('LA',[Image.fromarray((o*245+8).astype(np.uint8)),im.split()[1]])
def tint(im,cols):
    L=np.asarray(im.split()[0]).astype(np.float32); st=np.linspace(0,255,len(cols)); c=np.array(cols,float)
    rgb=np.stack([np.interp(L,st,c[:,i]) for i in range(3)],-1).astype(np.uint8)
    o=Image.fromarray(rgb).convert('RGBA');o.putalpha(im.split()[1]);return o
def flat(im):
    L=np.asarray(im.split()[0].filter(ImageFilter.MedianFilter(9)))
    q=np.digitize(L,[62,120,188]); c=np.array([[26,20,16],[176,52,18],[240,98,40],[250,232,205]],np.uint8)
    o=Image.fromarray(c[q]).convert('RGBA');o.putalpha(im.split()[1]);return o
def line(im):
    bg=Image.new('L',im.size,255);bg.paste(im.split()[0],mask=im.split()[1]); b=np.asarray(bg.filter(ImageFilter.GaussianBlur(1.6))).astype(float);c=np.asarray(bg.filter(ImageFilter.GaussianBlur(3.6))).astype(float)
    d=np.clip((c-b-2.2)*26,0,255); e=np.asarray(im.split()[1].filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.7)))
    ink=np.maximum(d,e).astype(np.uint8); p=np.where(ink[...,None]>0,ink[...,None],0)/255.
    rgb=(np.array([246,238,222])*(1-p)+np.array([22,17,13])*p).astype(np.uint8)
    o=Image.fromarray(rgb).convert('RGBA');o.putalpha(im.split()[1]);return o
def guache(im):
    L=im.split()[0]
    for _ in range(3): L=L.filter(ImageFilter.ModeFilter(9))
    L=L.filter(ImageFilter.SMOOTH); a=np.asarray(L).astype(np.float32); h,w=a.shape
    n=np.asarray(Image.fromarray(rng.integers(0,255,(h//3,w//26+1),dtype=np.uint8)).resize((w,h),Image.BICUBIC)).astype(np.float32)-127
    a=np.clip(a+n*.14,0,255); return tint(Image.merge('LA',[Image.fromarray(a.astype(np.uint8)),im.split()[1]]),[(38,30,56),(122,62,66),(226,128,74),(252,214,150),(255,246,226)])
def cut(im,p=16,col=(246,240,228)):
    im=im.convert('RGBA'); W,H=im.width+p*4,im.height+p*4; base=Image.new('RGBA',(W,H)); m=Image.new('L',(W,H)); m.paste(im.split()[3],(p*2,p*2))
    e=m.resize((W//4,H//4)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.5)).point(lambda v:255 if v>90 else 0).resize((W,H),Image.BICUBIC).point(lambda v:max(0,min(255,(v-90)*4)))
    base.paste(Image.new('RGBA',(W,H),col+(255,)),mask=e); base.alpha_composite(im,(p*2,p*2)); return base
for n in ['relogio','rolo','trigo','forno','pao','croissant']:
    k=key(n); g=grain(k); g.convert('RGBA').save(O+n+'.webp',quality=80); half(k).convert('RGBA').save(O+n+'-half.webp',quality=70); cut(g).save(O+n+'-cut.webp',quality=78)
    print(n,k.size)
    s=k.resize((k.width*7//10,k.height*7//10),Image.LANCZOS)
    line(s).save(O+n+'-traco.webp',quality=80);guache(s).save(O+n+'-guache.webp',quality=80);flat(s).save(O+n+'-chapada.webp',quality=80)
cor={'relogio':[(30,12,8),(150,34,20),(226,92,58),(255,236,214)],'pao':[(46,22,8),(146,82,30),(220,154,78),(255,238,204)],'croissant':[(50,22,6),(160,84,24),(232,158,66),(255,236,190)],'rolo':[(50,28,12),(150,100,56),(222,176,122),(255,244,226)],'trigo':[(60,40,8),(168,122,30),(232,190,86),(255,244,206)],'forno':[(30,16,12),(128,62,42),(196,122,92),(255,226,200)]}
for n,c in cor.items(): tint(key(n,440),c).save(O+n+'-cor.webp',quality=80)
# onda real do audio
a=np.abs(np.fromfile('/tmp/w/a/p.f32',np.float32)); N=660; a=a[:len(a)//N*N].reshape(N,-1); p=np.sqrt((a**2).mean(1)); p=p/p.max(); json.dump([round(float(v),2) for v in p],open('src/a/onda.json','w'))
# textura de papel
t=rng.normal(128,20,(256,256)); Image.fromarray(np.clip(t,0,255).astype(np.uint8)).save(O+'grao.webp',quality=60)
# folha para olhar
ns=['','-half','-cut','-traco','-chapada','-guache','-cor']; sh=Image.new('RGB',(7*200,6*200),(232,72,28))
for j,n in enumerate(['relogio','rolo','trigo','forno','pao','croissant']):
  for i,x in enumerate(ns):
    im=Image.open(O+n+x+'.webp').convert('RGBA');im.thumbnail((180,180));sh.paste(im,(i*200+10,j*200+10),im)
sh.save('/tmp/w/folha.png')
