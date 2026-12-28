import glob,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
from matplotlib.colors import rgb_to_hsv
P=np.asarray(Image.open('ass/poltrona_vazia.png')).astype(np.float32); pa=P[...,3]/255
yy,xx=np.mgrid[0:1536,0:1024]
for f in sorted(glob.glob('ass/nestor_*.png')):
    n=os.path.basename(f)
    if 'close' in n: continue
    A=np.asarray(Image.open(f)).astype(np.float32); a=A[...,3]/255
    h=rgb_to_hsv(np.clip(nd.gaussian_filter(A[...,:3],(.8,.8,0))/255,0,1)); H,S,V=h[...,0],h[...,1],h[...,2]
    d=np.abs(nd.gaussian_filter(A[...,:3],(1.5,1.5,0))-nd.gaussian_filter(P[...,:3],(1.5,1.5,0))).max(2)
    verm=((H<.040)|(H>.95))&(S>.72)
    meia=(yy>1070)&(abs(xx-512)<150)&(d>26)&(H>.9)      # meias
    pe=(yy>1175)&(abs(xx-512)<150)&(d>22)
    k0=n[7:9]
    if k0=='zz': meia|=(yy>955)&(yy<1240)&(abs(xx-512)<150)&(d>24)&((H>.93)|(H<.02))&(V<.62)
    if k0 in('10','11','12'): meia|=(yy>1085)&(xx>440)&(xx<598)&(d>13)
    rosto={'05':(500,430,105,185),'04':(505,430,100,150),'02':(500,440,120,140),'03':(500,420,110,130),'09':(480,440,95,130),'12':(480,440,90,130)}.get(k0,(500,430,95,120))
    face=((xx-rosto[0])/rosto[1+1])**2+((yy-rosto[1])/rosto[3])**2<1
    if k0=='02': face|=((xx-368)/48)**2+((yy-452)/58)**2<1
    cad=(verm|(d<20))&(pa>.5)&~meia&~pe&~(face&(d>30))
    m=(a>.4)&~cad
    m=nd.binary_opening(m,iterations=2); lab,k=nd.label(m); t=nd.sum(m,lab,range(1,k+1)); M=np.isin(lab,[i+1 for i,v in enumerate(t) if v>2500 and v>.01*t.max()])
    # peças soltas da poltrona (pés de madeira) ficam fora
    for i in range(1,k+1):
        if t[i-1]>0:
            c=nd.center_of_mass(lab==i) if t[i-1]>2500 else None
            if c and c[0]>1080 and abs(c[1]-512)>200: M[lab==i]=0
    M=nd.binary_closing(M,iterations=4); fu=nd.binary_fill_holes(M); bur=fu&~M; lb,kb=nd.label(bur)
    if kb:
        tb=nd.sum(bur,lb,range(1,kb+1)); M|=np.isin(lb,[i+1 for i,v in enumerate(tb) if v<500])
    if kb:
        for i in range(1,kb+1):
            q=lb==i
            if tb[i-1]>=500 and np.median(d[q])>34: M|=q
    fino=M&~nd.binary_opening(M,iterations=5); ver2=((H<.05)|(H>.92))&(S>.55)&(pa>.5)&(d<75); lf,kf=nd.label(fino)
    if kf:
        fr=nd.mean(ver2,lf,range(1,kf+1)); M&=~np.isin(lf,[i+1 for i,v in enumerate(fr) if v>.45])
    lab,k=nd.label(M); t=nd.sum(M,lab,range(1,k+1)); M=np.isin(lab,[i+1 for i,v in enumerate(t) if v>2500])
    if k0=='03':
        import cv2
        T=np.zeros((1536,1024),np.uint8)
        for q in ([(375,938),(378,960),(380,985),(378,1003),(373,1022),(350,1031),(339,1045),(337,1060),(345,1077),(360,1088),(385,1097),(403,1106),(420,1108),(437,1104),(447,1092),(450,1070),(451,1010),(447,985),(442,955),(438,930)],[(562,938),(557,970),(548,1000),(544,1015),(544,1060),(542,1075),(543,1095),(550,1105),(570,1109),(590,1104),(610,1097),(640,1085),(655,1070),(658,1055),(650,1037),(638,1029),(624,1024),(618,1010),(619,985),(625,955),(630,930)]):
            cv2.fillPoly(T,[np.array(q)],1)
        M|=T>0
        lab,k=nd.label(M); t=nd.sum(M,lab,range(1,k+1)); M=np.isin(lab,[i+1 for i,v in enumerate(t) if v>4000])
    M=nd.binary_erosion(M,iterations=1)
    s=np.clip(nd.gaussian_filter(M.astype(np.float32),1.3)*1.0,0,1)
    fora=pa<.3; s=np.where(fora&nd.binary_dilation(M,iterations=10),1,s)
    idx=nd.distance_transform_edt(~nd.binary_erosion(M,iterations=2),return_distances=False,return_indices=True); c=A[...,:3].copy(); b=(s<.98)&~fora; c[b]=c[idx[0],idx[1]][b]
    Image.fromarray(np.dstack([c,s*a*255]).round().astype(np.uint8),'RGBA').save('ass/p_'+n[7:])
