import glob,sys
from PIL import Image,ImageFilter
import numpy as np
D='/tmp/claude-tool-results/ed928f46-94c3-5004-a1fb-4328715af79a/'
def ab(k): return Image.open(glob.glob(D+'*'+k+'*')[0]).convert('RGB')
def sv(im,n,q=82): im.save(f'src/a/{n}.webp',quality=q,method=6)
F=[('df273a26','51537019',290,'foto-realista foto-cinematografica foto-pb-grao duotone recorte-editorial halftone colagem-recortada papel-camadas risografia'),
('5c49a7bb','d0d07f17',341,'gravura-antiga cartoon - quadrinhos anime infantil cor-chapada traco-simples rabisco'),
('36ff7404','18766bef',341,'lapis-de-cor giz-de-cera carvao guache aquarela tinta-oleo massinha 3d-fofo feltro')]
for a,b,y3,ns in F:
    A,B=ab(a),ab(b)
    for i,n in enumerate(ns.split()):
        if n=='-':continue
        r,c=divmod(i,3);x=[2,343,684][c];y=[2,343,y3][r]
        sv((B if r==2 else A).crop((x+4,y+4,x+334,y+334)).resize((480,480),3).filter(ImageFilter.UnsharpMask(1.2,60,2)),'d-'+n)
A,B=ab('e0e3c4df'),ab('f8ba4d66')
sv(A.crop((4,4,624,622)).resize((1100,1096),3),'fundo-templo');sv(A.crop((631,4,1250,622)).resize((1100,1098),3),'fundo-casa')
sv(B.crop((4,92,624,710)).resize((1100,1096),3),'fundo-floresta');sv(B.crop((634,94,1248,708)).resize((480,480),3),'d-cartoon-retro')
def chave(im,modo):
    a=np.asarray(im).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
    k=(g-np.maximum(r,b)) if modo=='v' else (np.minimum(r,b)-g)
    al=np.clip((110-k)/70,0,1) if modo=='v' else np.clip((205-k)/70,0,1)
    if modo=='v': a[...,1]=np.minimum(g,np.maximum(r,b)*1.02)
    else:
        e=np.clip(k,0,None)*(al<.999); a[...,0]-=e;a[...,2]-=e
    return Image.fromarray(np.dstack([a,al*255]).clip(0,255).astype('uint8'))
def solta(im,modo,n,maxi=700,corte=False):
    from scipy import ndimage as nd
    im=im.resize((im.width*2,im.height*2),3);o=np.array(chave(im,modo));m=o[...,3]>60
    if modo=='m' and n!='c-cebola':
        ed=~nd.binary_erosion(m,iterations=9);k=np.clip(np.minimum(o[...,0],o[...,2]).astype(int)-o[...,1],0,None)*ed;o[...,0]=o[...,0]-k;o[...,2]=o[...,2]-k;o[...,3]=o[...,3]*nd.binary_erosion(m,iterations=2)
        if n!='raposa': o[...,2]=np.where(ed|(n=='menina'),np.minimum(o[...,2],o[...,1]*.96),o[...,2])
    l,k=nd.label(m);s=nd.sum(m,l,range(1,k+1));ok=np.isin(l,[i+1 for i,v in enumerate(s) if v>max(s)*.02]);o[...,3]=o[...,3]*nd.binary_dilation(ok,iterations=2)
    o=Image.fromarray(o);o=o.crop(o.getchannel('A').point(lambda v:255*(v>40)).getbbox());o.thumbnail((maxi,maxi),3);sv(o,n)
    if corte:
        w=Image.new('RGBA',(o.width+36,o.height+36));w.paste(o,(18,18));al=np.array(w.getchannel('A'))>90
        al=nd.binary_dilation(nd.binary_fill_holes(al),iterations=13);m2=Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)).point(lambda v:max(0,min(255,(v-110)*7)))
        f=Image.new('RGBA',w.size,(250,247,240,255));f.putalpha(m2);f.alpha_composite(w);sv(f,n+'-cut')
if __name__=='__main__' and len(sys.argv)<2:
    A,B=ab('90e0cc27'),ab('b2451827');d=539;S=Image.new('RGB',(1254,726+d));S.paste(A,(0,0));S.paste(B.crop((0,120,1254,726)),(0,d+120))
    S.save('/tmp/w/s4.png')
    for i,n in enumerate('mulher estatua flor banco moeda mascote cartoon retro explorador'.split()):
        r,c=divmod(i,3);solta(S.crop((c*418,r*418,c*418+418,min(1254,r*418+418))),'v',n,760,n in('estatua','flor','moeda'))
def folha6():
    from PIL import ImageDraw
    A,B=ab('df3f6ae9'),ab('3f78ee36');S=Image.new('RGB',(1254,1254),(255,0,255));S.paste(A.crop((0,0,1254,600)),(0,0));S.paste(B.crop((0,61,1254,714)),(0,600))
    ImageDraw.Draw(S).rectangle((770,1215,805,1253),fill=(255,0,255))
    ys=[(0,262),(262,500),(500,747),(747,955),(955,1251)]
    for i,n in enumerate('pao-topo alface tomate cebola queijo carne picles pao-base menina raposa'.split()):
        r,c=divmod(i,2);im=S.crop((c*627+2,ys[r][0]+2,c*627+625,ys[r][1]));solta(im,'m',('c-' if i<8 else '')+n,720)
folha6()
