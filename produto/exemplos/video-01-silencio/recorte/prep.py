import cv2,numpy as np
from PIL import Image
from scipy import ndimage as nd
a=cv2.imread('ass/sala.png'); H=a.shape
import sys
x0,y0,x1,y1=330,388,708,634
q=a[y0:y1,x0:x1].copy(); cv2.imwrite('/tmp/q.png',q)
m=np.zeros(a.shape[:2],np.uint8); m[y0-14:y1+34,x0-14:x1+24]=255
s=cv2.resize(cv2.inpaint(cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),cv2.resize(m,None,fx=.25,fy=.25),9,cv2.INPAINT_TELEA),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)
s=cv2.GaussianBlur(s,(0,0),14)+np.random.default_rng(1).normal(0,3,a.shape)
w=cv2.GaussianBlur(m,(0,0),10)[...,None]/255.; cv2.imwrite('ass/sala_limpa.png',np.clip(a*(1-w)+s*w,0,255).astype(np.uint8))
# tijolos soltos
T=Image.open('ass/tijolos.png'); al=np.asarray(T)[...,3]>60; lab,k=nd.label(nd.binary_dilation(al,iterations=4)); n=0
for i,sl in enumerate(nd.find_objects(lab)):
    if (lab[sl]==i+1).sum()>4000: T.crop((sl[1].start,sl[0].start,sl[1].stop,sl[0].stop)).save(f'ass/tj{n}.png'); n+=1
print('tijolos',n)
C=Image.open('ass/p_06_caixa.png').crop((384,640,644,866)); C.save('ass/caixa.png')
