import re,json,os,shutil
old=open('/home/user/prova/cenas.js').read()
def cena(n):
    i=old.index(f"cena('{n}'"); j=old.index('\n});',i)+4; return old[i:j]
raio=[l for l in old.split('\n') if l.startswith('const RAIO')][0]
banca=old[old.index('function banca'):]; banca=banca[:banca.index("\ncena(")]
c5=cena('c5').replace("130, CAM, CAM2","118, PELE, PELE2")
c5=c5.replace("em(hx, hy, 0.25, 2.6, 2.6","em(hx - 200, hy + 118, -0.52, 2.6, 2.6, () => em(0, 0, Math.PI / 2, 1, 1, RELOGIO)); em(hx, hy, 0.25, 2.6, 2.6")
s=open('cenas_.js').read().replace('//C2',cena('c2')).replace('//C5',banca+'\n'+c5)
out='// "Só chove em mim": Téo sai sem guarda-chuva e uma nuvenzinha percebe. Tudo desenhado por código.\n'+open('base.js').read().split('\n',1)[1]+open('teo.js').read()+raio+'\n'+s
D='/home/user/est/videos/2026-12-27-so-chove-em-mim-v2'
O='/home/user/est/videos/2026-12-27-so-chove-quando-eu-esqueco-o-guarda-chuv'
if not os.path.exists(D): shutil.copytree(O,D,ignore=shutil.ignore_patterns('amostra.json','correcoes.md','*.mp4','saida*'))
open(D+'/cenas.js','w').write(out)
