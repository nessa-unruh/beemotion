# Mede no MP4 de cortes secos: instante da troca de imagem contra o instante do som.
import subprocess,sys,numpy as np
f=sys.argv[1];passo=float(sys.argv[2]);n=int(sys.argv[3])
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=54:96','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(-1,96*54*3).astype(float)
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
d=np.abs(np.diff(v,axis=0)).mean(1);r=[]
for k in range(1,n):
    e=int(round(k*passo*30));q=e-3+int(np.argmax(d[e-4:e+3]));i0=int((k*passo-.06)*48000);j=np.abs(a[i0:i0+9600]);p=np.sqrt(np.convolve(j*j,np.ones(48)/48,'same'))
    s=(i0+int(np.argmax(p>max(.02,p.max()*.5))))/48000; r.append((s-q/30)*1000);print(f'corte {k}: imagem {q/30:.3f} s, som {s:.3f} s, diferenca {r[-1]:+.1f} ms')
print('maior diferenca absoluta: %.1f ms'%max(map(abs,r)))
