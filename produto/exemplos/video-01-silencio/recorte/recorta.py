import sys,glob,os,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
def corta(f,o):
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    bord=np.concatenate([a[:12].reshape(-1,3),a[:60,:12].reshape(-1,3),a[:60,-12:].reshape(-1,3)]); g=bord[(bord[:,1]-np.maximum(bord[:,0],bord[:,2]))>120]; bg=np.median(g,0)
    ex=a[...,1]-np.maximum(a[...,0],a[...,2]); m=bg[1]-max(bg[0],bg[2])
    al=1-np.clip(ex/m,0,1); al=np.clip((al-.10)/.82,0,1)
    c=(a-(1-al[...,None])*bg)/np.maximum(al[...,None],.08); c=np.clip(c,0,255)
    c[...,1]=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])*1.0) if 'frente' not in f else np.minimum(c[...,1],np.maximum(c[...,0],c[...,2]))
    d=nd.distance_transform_edt(al>.02); z=np.clip((34-d)/14,0,1)
    if 'fone' not in f and 'parte_' not in f:
        R,G,B=c[...,0],c[...,1],c[...,2]; k=np.clip((G/np.maximum(R,1)-.86)/.09,0,1)*z; k=np.where(G>B*.98,k,0); c[...,1]=G*(1-k)+np.minimum(G,.52*R+.48*B)*k
    # tira pontos soltos
    lab,n=nd.label(al>.3); 
    if n>1:
        t=nd.sum(al>.3,lab,range(1,n+1)); ruim=np.isin(lab,[i+1 for i,v in enumerate(t) if v<90]); al[nd.binary_dilation(ruim,iterations=3)]=0
    # estende a cor do objeto para dentro da borda transparente
    s=al>.9; idx=nd.distance_transform_edt(~s,return_distances=False,return_indices=True); w=np.clip((al-.25)/.6,0,1)[...,None]; c=c*w+c[idx[0],idx[1]]*(1-w)
    Image.fromarray(np.dstack([c,al*255]).round().astype(np.uint8),'RGBA').save(o); return bg,m
os.makedirs('ass',exist_ok=True)
for f in sorted(glob.glob('zip/**/*.png',recursive=True)):
    n=os.path.basename(f)
    if n in('sala.png','sala_buraco.png'): Image.open(f).convert('RGB').save('ass/'+n); continue
    if n=='poeira.png':
        a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32); al=np.clip((a.max(2)-10)/190,0,1); c=np.clip(a/np.maximum(al[...,None],.05),0,255); c=np.minimum(c,255); Image.fromarray(np.dstack([c,al*255]).astype(np.uint8),'RGBA').save('ass/'+n); continue
    bg,m=corta(f,'ass/'+n); im=Image.open('ass/'+n); print(n,bg.round(),im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(),im.size)
