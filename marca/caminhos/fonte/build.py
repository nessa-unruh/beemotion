import json,os
from marks import *
R='/tmp/w/root/project'
D=[
 dict(k='A',f='BeeA',p='b',n='Rota de voo',name='Beemotion',font='Outfit',wd=700,wt=400,ax='',
  mark=lambda a=False,c='#17130A':b1(c,an=a), mono=lambda c:b1(c),
  hero='#FFC61A',hi='#17130A',paper='#FFFFFF',alt='#FFF3CC',ink='#17130A',acc='#FFC61A',ai='#17130A',
  ui=('#17130A','#221D12','#3B3424','#FFFFFF','#B9B09B'),
  pal=[('Pólen','#FFC61A'),('Tinta','#17130A'),('Branco','#FFFFFF'),('Pólen claro','#FFF3CC'),('Céu de apoio','#2F6BFF')],
  tag='Motion graphics com roteiro aprovado antes de produzir.',
  idea='A abelha indica às outras onde está o alimento com uma dança: um trajeto preciso, repetido. O B é esse trajeto, em uma linha contínua, com a abelha reduzida a um ponto.',
  mov='A linha se desenha a partir do ponto. O mesmo traço conduz trocas de cena, setas e indicadores de andamento.',
  weak='Amarelo é a cor mais esperada para abelha, e monogramas de linha contínua são comuns. A busca de semelhança pesa mais aqui.',
  h1='Do tema ao vídeo, em uma rota só.'),
 dict(k='B',f='BeeB',p='b',n='Batida de asa',name='Beemotion',font='Familjen Grotesk',wd=700,wt=400,ax='',
  mark=lambda a=False,c=None:b2(['#4A12B8','#FF5A3C','#FFA38F'] if c is None else [c]*3,an=a), mono=None,
  hero='#EDE4FF',hi='#2A0873',paper='#FFFFFF',alt='#EDE4FF',ink='#1D0A47',acc='#4A12B8',ai='#FFFFFF',
  ui=('#FFFFFF','#F5F0FF','#D9CBF7','#1D0A47','#64558A'),
  pal=[('Ultravioleta','#4A12B8'),('Coral','#FF5A3C'),('Coral claro','#FFA38F'),('Lilás','#EDE4FF'),('Noite','#1D0A47')],
  tag='Motion graphics com roteiro aprovado antes de produzir.',
  idea='A haste do b é uma asa em três quadros, como no papel-cebola, que o animador usa para ver os quadros anteriores. O violeta vem do ultravioleta, que as abelhas enxergam.',
  mov='Os quadros aparecem em sequência até a asa parar na vertical. Elementos da marca deixam rastro ao se mover.',
  weak='Perde o rastro em tamanho mínimo, onde usa só o b sólido. A ligação com abelha é menos imediata.',
  h1='Cada quadro aprovado por você.'),
 dict(k='C',f='BeeC',p='b',n='Corte',name='Beemotion',font='Unbounded',wd=700,wt=400,ax='',
  mark=lambda a=False,c='#1C0D04':b3(c,an=a), mono=lambda c:b3(c),
  hero='#FF6A13',hi='#1C0D04',paper='#FFFFFF',alt='#FFE3D1',ink='#1C0D04',acc='#FF6A13',ai='#1C0D04',
  ui=('#1C0D04','#2B180C','#4C301F','#FFFFFF','#CDB5A6'),
  pal=[('Laranja','#FF6A13'),('Café','#1C0D04'),('Branco','#FFFFFF'),('Pêssego','#FFE3D1'),('Gelo','#BFE4F5')],
  tag='Motion graphics com roteiro aprovado antes de produzir.',
  idea='As faixas do abdome da abelha viram cortes de edição. Um b maciço, fatiado em três partes, como três cenas na linha do tempo.',
  mov='As fatias entram de lados opostos e travam no lugar. O corte inclinado vira transição entre cenas e máscara de imagem.',
  weak='Letra fatiada em faixas tem precedentes conhecidos, como o logo da IBM. É o caminho mais pesado e menos delicado.',
  h1='Corte, ajuste, aprove.'),
 dict(k='D',f='MotionD',p='m',n='Módulo',name='Motion Machine',font='Archivo',wd=800,wt=400,ax="font-stretch:125%;",
  mark=lambda a=False,c=None:m1('#FFFFFF' if c is None else c,'#7FE0CF' if c is None else c,an=a), mono=None,
  hero='#0B4B47',hi='#FFFFFF',paper='#FFFFFF',alt='#DDF3EE',ink='#062B29',acc='#0B4B47',ai='#FFFFFF',
  ui=('#F3FAF8','#FFFFFF','#C5DFD9','#062B29','#456B67'),
  pal=[('Petróleo','#0B4B47'),('Água','#7FE0CF'),('Branco','#FFFFFF'),('Névoa','#DDF3EE'),('Fundo','#062B29')],
  tag='Modelos de motion graphics prontos para editar.',
  idea='Quatro peças do mesmo formato, espelhadas, montam o M. É o produto em um desenho: cenas independentes que se encaixam e formam um vídeo.',
  mov='As peças sobem e descem alternadas até encaixar. A mesma lógica organiza a grade da biblioteca e as trocas de cena.',
  weak='M em fita dobrada é recorrente em tecnologia e finanças. O desenho final precisaria de um encaixe mais próprio.',
  h1='Monte cena por cena.'),
 dict(k='E',f='MotionE',p='m',n='Curva',name='Motion Machine',font='Instrument Sans',wd=700,wt=400,ax='',
  mark=lambda a=False,c='#0A5CFF':m2(c,an=a), mono=lambda c:m2(c),
  hero='#E4EAF2',hi='#0A1424',paper='#FFFFFF',alt='#E4EAF2',ink='#0A1424',acc='#0A5CFF',ai='#FFFFFF',
  ui=('#0A1424','#13203A','#2B3C5C','#FFFFFF','#A6B4CC'),
  pal=[('Azul','#0A5CFF'),('Tinta','#0A1424'),('Aço claro','#E4EAF2'),('Branco','#FFFFFF'),('Aço','#5B6B84')],
  tag='Modelos de motion graphics prontos para editar.',
  idea='O centro do M é uma curva de aceleração, a forma que define como tudo se move em motion graphics. Hastes retas de máquina, miolo de movimento.',
  mov='A curva se desenha de uma haste à outra. Ela reaparece em botões, gráficos e na passagem entre seções.',
  weak='Azul é a cor mais comum em software. É o caminho mais seguro e também o menos memorável.',
  h1='O movimento já vem pronto.'),
 dict(k='F',f='MotionF',p='m',n='Largura',name='Motion Machine',font='Anybody',wd=800,wt=400,ax='',
  mark=lambda a=False,c='#0C0C0D':m3(c,an=a), mono=lambda c:m3(c),
  hero='#FFFFFF',hi='#0C0C0D',paper='#FFFFFF',alt='#E9E9EB',ink='#0C0C0D',acc='#0C0C0D',ai='#FFFFFF',
  ui=('#FFFFFF','#F3F3F4','#D2D2D6','#0C0C0D','#5C5C63'),
  pal=[('Preto','#0C0C0D'),('Branco','#FFFFFF'),('Cinza claro','#E9E9EB'),('Cinza','#5C5C63'),('Cor do modelo','#FF3D8B')],
  tag='Modelos de motion graphics prontos para editar.',
  idea='O mesmo M em duas larguras. A máquina estica e comprime sem perder o desenho, como um modelo que recebe texto curto ou longo.',
  mov='Uma letra cede espaço para a outra. Títulos mudam de largura no ritmo do vídeo, com uma única fonte variável.',
  weak='Sem cor própria, depende de modelos fortes para ter vida. Em 32 px ou menos o M estreito fecha, e o ícone usa só o M largo.',
  h1='Cabe o seu texto.'),
]
def lum(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)]
    v=[x/12.92 if x<=.03928 else((x+.055)/1.055)**2.4 for x in v]
    return .2126*v[0]+.7152*v[1]+.0722*v[2]
def cr(a,b):
    a,b=sorted((lum(a),lum(b)),reverse=True); return (a+.05)/(b+.05)
def svg(m,s,label=None,st=''):
    al=f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return f'<svg {al} width="{s}" height="{s}" viewBox="0 0 200 200" style="display:block;flex:none;overflow:visible;{st}">{m}</svg>'
KF={
'A':'.b1l{stroke-dasharray:100 200;animation:b1l 5s cubic-bezier(.7,0,.2,1) infinite}.b1d{transform-origin:52px 172px;animation:b1d 5s ease-out infinite}@keyframes b1l{0%,6%{stroke-dashoffset:100}40%,100%{stroke-dashoffset:0}}@keyframes b1d{0%{transform:scale(0)}8%{transform:scale(1.25)}14%,100%{transform:scale(1)}}',
'B':'.b2w0,.b2w1,.b2w2{animation:b2a 4s steps(1) infinite}.b2w1{animation-name:b2b}.b2w2{animation-name:b2c}@keyframes b2a{0%{opacity:0}5%,100%{opacity:1}}@keyframes b2b{0%{opacity:0}10%,100%{opacity:1}}@keyframes b2c{0%{opacity:0}15%,100%{opacity:1}}',
'C':'.b3r0,.b3r1,.b3r2{animation:b3a 4s cubic-bezier(.2,.9,.2,1) infinite}.b3r1{animation-name:b3b}@keyframes b3a{0%{transform:translate(-60px,10px);opacity:0}18%,100%{transform:none;opacity:1}}@keyframes b3b{0%{transform:translate(60px,-10px);opacity:0}18%,100%{transform:none;opacity:1}}',
'D':'.m1p0,.m1p2{animation:m1a 4s cubic-bezier(.2,.9,.2,1) infinite}.m1p1,.m1p3{animation:m1b 4s cubic-bezier(.2,.9,.2,1) infinite}@keyframes m1a{0%{transform:translateY(60px);opacity:0}20%,100%{transform:none;opacity:1}}@keyframes m1b{0%{transform:translateY(-60px);opacity:0}20%,100%{transform:none;opacity:1}}',
'E':'.m2l{stroke-dasharray:100 200;animation:m2a 5s cubic-bezier(.7,0,.2,1) infinite}@keyframes m2a{0%,4%{stroke-dashoffset:100}38%,100%{stroke-dashoffset:0}}',
'F':'.m3a{transform-origin:14px 0;animation:m3a 4s cubic-bezier(.8,0,.2,1) infinite}.m3b{transform-origin:186px 0;animation:m3b 4s cubic-bezier(.8,0,.2,1) infinite}@keyframes m3a{0%,20%,85%,100%{transform:scaleX(1)}45%,60%{transform:scaleX(2.4)}}@keyframes m3b{0%,20%,85%,100%{transform:scaleX(1)}45%,60%{transform:scaleX(.5258)}}',
}
FU={'Outfit':'Outfit:wght@400;500;700','Familjen Grotesk':'Familjen+Grotesk:wght@400;500;700','Unbounded':'Unbounded:wght@400;500;700','Archivo':'Archivo:wdth,wght@125,400..800','Instrument Sans':'Instrument+Sans:wght@400;500;700','Anybody':'Anybody:wdth,wght@50..150,400..800'}
def page(title,fonts,kf,body,w,h):
    l='&amp;'.join('family='+FU[f] for f in fonts)
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{l}&amp;display=swap">
<style>
body{{margin:0}}
{kf}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}}}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
def fam(d): return f"font-family:'{d['font']}',Arial,sans-serif;"
def disp(d,wd=None):
    s=fam(d)+f"font-weight:{d['wd']};"+d['ax']
    if d['k']=='F': s+=f"font-variation-settings:'wdth' {wd or 100};"
    return s
def word(d,s,c):
    base=disp(d)+f"font-size:{s}px;line-height:.98;color:{c};letter-spacing:{'-.03em' if d['k'] in 'ABE' else '-.045em' if d['k']=='C' else '-.02em'};"
    if d['k']=='F':
        return f'''<div style="{base}"><span style="font-variation-settings:'wdth' 58">Motion</span><br><span style="font-variation-settings:'wdth' 132">Machine</span></div>'''
    t='Motion<br>Machine' if d['p']=='m' else 'Beemotion'
    return f'<div style="{base}">{t}</div>'
def icon(d,s,inv=False):
    # versao de tamanho minimo quando a completa nao sobrevive
    bg,fg=(d['hero'],None)
    if d['k']=='F':
        bg='#0C0C0D'; m=f'<path d="{__import__("marks")._M(22,156,30,140)}" fill="#FFFFFF"></path>' if s<=32 else m3('#FFFFFF')
    elif d['k']=='E': bg='#0A5CFF'; m=m2('#FFFFFF')
    elif d['k']=='B': bg='#4A12B8'; m=b2(['#FFFFFF']*3).split('</g>')[2]+'</g><circle cx="134" cy="132" r="52" fill="#FFFFFF"></circle>' if s<=32 else b2(['#FFFFFF','#FF5A3C','#FFA38F'])
    elif inv: bg={'A':'#17130A','C':'#1C0D04','D':'#7FE0CF'}[d['k']]; m={'A':lambda:b1('#FFC61A'),'C':lambda:b3('#FF6A13'),'D':lambda:m1('#0B4B47','#062B29')}[d['k']]()
    else: m=d['mark']()
    i=round(s*.72)
    return f'<div style="width:{s}px;height:{s}px;border-radius:{round(s*.23)}px;background:{bg};display:flex;align-items:center;justify-content:center;flex:none">{svg(m,i)}</div>'
def post(d,W=324,H=576):
    k=d['k']; T={'A':'A rota<br>do seu<br>vídeo','B':'Quadro<br>a quadro','C':'Hora<br>do corte','D':'Quatro<br>cenas.<br>Um vídeo.','E':'Tudo<br>começa<br>na curva','F':''}[k]
    bg,ink,art={
     'A':('#17130A','#FFFFFF',f'<path d="M-30 520V400A90 90 0 0 1 60 310H190A82 82 0 0 1 190 474H120" fill="none" stroke="#FFC61A" stroke-width="58" stroke-linecap="round"></path><circle cx="54" cy="474" r="33" fill="#FFFFFF"></circle>'),
     'B':('#4A12B8','#FFFFFF',''.join(f'<g transform="rotate({a} 190 500)"><rect x="{190-w/2:g}" y="250" width="{w}" height="{h}" rx="{w/2:g}" fill="{c}"></rect></g>' for a,c,w,h in((-64,'#FFA38F',22,110),(-35,'#FF5A3C',46,120),(0,'#EDE4FF',84,270)))+'<circle cx="248" cy="510" r="100" fill="#EDE4FF"></circle>'),
     'C':('#1C0D04','#FFFFFF','<path d="M0 318L324 250V352L0 420Z" fill="#FF6A13"></path><path d="M0 440L324 372V474L0 542Z" fill="#FFE3D1"></path><path d="M0 562L324 494V576H0Z" fill="#FF6A13"></path>'),
     'D':('#7FE0CF','#062B29',''.join(f'<path d="M{x} {a}L{x+77} {b}V{b+130}L{x} {a+130}Z" fill="{c}"></path>' for x,a,b,c in((0,420,290,'#0B4B47'),(82,290,420,'#FFFFFF'),(164,420,290,'#0B4B47'),(246,290,420,'#FFFFFF')))),
     'E':('#0A5CFF','#FFFFFF','<path d="M0 548C160 548 130 318 324 318" fill="none" stroke="#FFFFFF" stroke-width="54"></path><path d="M0 548H150M324 318H190" stroke="#0A1424" stroke-width="3"></path><rect x="141" y="539" width="18" height="18" fill="#0A1424"></rect><rect x="181" y="309" width="18" height="18" fill="#0A1424"></rect>'),
     'F':('#FF3D8B','#0C0C0D',''),
    }[k]
    if k=='F':
        lines=''.join(f'''<div style="font-variation-settings:'wdth' {w};font-size:{s}px;line-height:{lh};white-space:nowrap">{t}</div>''' for t,w,s,lh in(('Texto',62,132,.86),('comprido',58,82,.95),('ou',150,132,.84),('curto',80,100,.92)))
        txt=f'<div style="position:absolute;left:22px;top:84px;{fam(d)}font-weight:800;color:#0C0C0D;letter-spacing:-.03em">{lines}</div>'
    else:
        fs={'A':52,'B':54,'C':42,'D':46,'E':54}[k]
        txt=f'<div style="position:absolute;left:24px;top:76px;{disp(d)}font-size:{fs}px;line-height:1.02;letter-spacing:-.03em;color:{ink}">{T}</div>'
    return f'<div style="position:relative;width:{W}px;height:{H}px;overflow:hidden;background:{bg};border-radius:14px;flex:none"><svg aria-hidden="true" width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="position:absolute;inset:0;display:block">{art}</svg><div style="position:absolute;left:24px;top:26px;{fam(d)}font-weight:500;font-size:16px;color:{ink}">{d["name"]}</div>{txt}</div>'
def editor(d,W=736,H=576):
    bg,pn,ln,ik,mu=d['ui']; ac,ai=d['acc'],d['ai']
    if d['k']=='F': 0
    bee=d['p']=='b'; r={'A':14,'B':18,'C':2,'D':4,'E':8,'F':0}[d['k']]
    b1t,b2t=('Copiar mudanças (3)','Aprovado, baixar vídeo') if bee else ('Adaptar ao meu roteiro','Baixar MP4')
    def btn(t,p): 
        s=f'background:{ac};color:{ai};border:2px solid {ac}' if p else f'background:transparent;color:{ik};border:2px solid {ln}'
        fs=12.5 if d['k']=='C' else 14
        return f'<button type="button" style="{s};{fam(d)}font-weight:500;font-size:{max(13,fs)}px;height:44px;padding:0 {12 if d["k"]=="C" else 16}px;border-radius:{r}px;white-space:nowrap">{t}</button>'
    sc=['Gancho','Problema','Chamada']
    cenas=''.join(f'<div style="display:flex;align-items:center;gap:10px;padding:8px;border-radius:{r}px;background:{ac if i==1 else "transparent"};color:{ai if i==1 else ik};font-size:14px"><div style="width:26px;height:42px;border-radius:{min(r,5)}px;background:{[d["pal"][1][1],d["pal"][3][1],d["pal"][2][1]][i]};border:1px solid {ln};flex:none"></div>{t}</div>' for i,t in enumerate(sc))
    def ctl(t,v,p): return f'<div style="display:flex;flex-direction:column;gap:9px"><div style="display:flex;justify-content:space-between;font-size:14px;color:{mu}"><span>{t}</span><span style="color:{ik}">{v}</span></div><div style="height:6px;border-radius:{min(r,3)}px;background:{ln};position:relative"><div style="width:{p}%;height:6px;border-radius:{min(r,3)}px;background:{ac}"></div><div style="position:absolute;left:calc({p}% - 8px);top:-5px;width:16px;height:16px;box-sizing:border-box;border-radius:{0 if r<5 else 8}px;background:{pn};border:3px solid {ik}"></div></div></div>'
    st=d['hero'] if d['k']!='F' else '#FF3D8B'
    if d['k']=='E': st='#0A5CFF'
    sti={'E':'#FFFFFF'}.get(d['k'],d['hi'])
    mk={'E':lambda:m2('#FFFFFF'),'F':lambda:m3('#0C0C0D')}.get(d['k'],lambda:d['mark']())()
    stage=f'<div style="width:176px;height:312px;background:{st};border-radius:{min(r,8)}px;box-sizing:border-box;padding:18px;display:flex;flex-direction:column;justify-content:space-between;flex:none;outline:2px solid {ik};outline-offset:5px"><div style="{disp(d,80)}font-size:{21 if d["k"]=="C" else 26}px;line-height:1.05;letter-spacing:-.02em;color:{sti}">{"Roteiro antes de tudo" if bee else "Troque o texto"}</div>{svg(mk,112)}</div>'
    def tr(t,items): return f'<div style="display:flex;align-items:center;gap:10px;font-size:13px;color:{mu}"><div style="width:52px;flex:none">{t}</div><div style="position:relative;flex:1;height:20px">'+''.join(f'<div style="position:absolute;left:{a}%;width:{b}%;top:0;height:20px;border-radius:{min(r,6)}px;background:{c}"></div>' for a,b,c in items)+'</div></div>'
    c2=d['pal'][{'A':4,'B':1,'C':4,'D':1,'E':4,'F':3}[d['k']]][1]
    tl=tr('Cenas',((0,28,ac),(29,40,ac),(70,30,ac)))+tr('Texto',((4,20,c2),(33,30,c2),(76,20,c2)))+tr('Voz',((2,60,ln),(66,31,ln)))
    top=f'<div style="display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid {ln}">{icon(d,32)}<div style="font-size:15px;font-weight:500;color:{ik};flex:1;white-space:nowrap">{"" if d["k"]=="C" else "Vídeo de exemplo"}</div>{btn(b1t,0)}{btn(b2t,1)}</div>'
    return f'<div style="width:{W}px;height:{H}px;box-sizing:border-box;background:{bg};border:1px solid {ln};border-radius:14px;overflow:hidden;display:flex;flex-direction:column;{fam(d)}flex:none">{top}<div style="flex:1;display:flex;min-height:0"><div style="width:164px;box-sizing:border-box;padding:14px 12px;border-right:1px solid {ln};background:{pn};display:flex;flex-direction:column;gap:6px;flex:none">{cenas}</div><div style="flex:1;display:flex;align-items:center;justify-content:center">{stage}</div><div style="width:206px;box-sizing:border-box;padding:18px 16px;border-left:1px solid {ln};background:{pn};display:flex;flex-direction:column;gap:22px;flex:none"><div style="font-size:15px;font-weight:500;color:{ik}">Movimento</div>{ctl("Intensidade","60%",60)}{ctl("Duração","0,4 s",35)}{ctl("Atraso","80 ms",48)}<div style="display:flex;gap:8px">'+''.join(f'<div style="width:32px;height:32px;box-sizing:border-box;border-radius:{0 if r<5 else 16}px;background:{c};border:2px solid {ik if i==0 else ln}"></div>' for i,(n,c) in enumerate(d['pal'][:4]))+f'</div></div></div><div style="border-top:1px solid {ln};padding:12px 16px;display:flex;flex-direction:column;gap:6px">{tl}</div></div>'
def board(d):
    k=d['k']; hi=d['hi']; ink=d['ink']; body=fam(d)+f"font-weight:{d['wt']};"
    line='border-bottom:1px solid #D2D2D6;' if k=='F' else ''
    ws={'A':168,'B':172,'C':104,'D':124,'E':150,'F':144}[k]
    hero=f'<section style="width:1600px;height:600px;box-sizing:border-box;background:{d["hero"]};padding:64px 80px;display:flex;align-items:center;gap:80px;{line}">{svg(d["mark"](True),420,"Símbolo do caminho "+k)}<div style="display:flex;flex-direction:column;gap:32px;flex:1;min-width:0"><div style="{body}font-weight:500;font-size:24px;color:{hi}">Caminho {k}: {d["n"]}</div>{word(d,ws,hi)}<div style="{body}font-size:{24 if k=="C" else 30}px;line-height:1.3;color:{hi}">{d["tag"]}</div></div></section>'
    fz=17 if k=='C' else 20
    def tx(t,b): return f'<div style="display:flex;flex-direction:column;gap:6px"><h2 style="margin:0;{body}font-weight:700;font-size:20px;color:{ink}">{t}</h2><p style="margin:0;font-size:{fz}px;line-height:1.42;color:{ink}">{b}</p></div>'
    conc=f'<div style="width:560px;flex:none;display:flex;flex-direction:column;gap:22px">{tx("Ideia",d["idea"])}{tx("Movimento",d["mov"])}{tx("Ponto fraco",d["weak"])}</div>'
    def sw(n,c):
        t='#FFFFFF' if cr(c,'#FFFFFF')>cr(c,ink) else ink
        big=c in(d['pal'][0][1],); return f'<div style="background:{c};color:{t};{"border:1px solid #C9C9CE;" if lum(c)>.8 else ""}box-sizing:border-box;height:{104 if big else 62}px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;font-size:{15 if k=="C" else 17}px"><span style="font-weight:500">{n}</span><span>{c}</span></div>'
    pal=f'<div style="width:400px;flex:none;display:flex;flex-direction:column;gap:8px">{"".join(sw(*x) for x in d["pal"])}</div>'
    wdn={'F':"'wdth' 70"}.get(k)
    typ=f'<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:24px;color:{ink}"><div style="{disp(d,140)}font-size:{112 if k in "CDF" else 136}px;line-height:1;letter-spacing:-.03em">Aa{"Ç" if k in "CDF" else "Çã"}</div><div style="{disp(d,62)}font-size:{26 if k=="C" else 34}px;line-height:1.12;letter-spacing:-.02em">{d["h1"]}</div><div style="font-size:{fz-1}px;line-height:1.45">{d["font"]}, licença OFL. Uma família para título, texto e interface. Acentos do português conferidos no arquivo da fonte.</div><div style="font-size:{fz}px;letter-spacing:.02em">0123456789 R$ % @ &amp;</div></div>'
    mid=f'<section style="width:1600px;box-sizing:border-box;background:{d["paper"]};height:512px;padding:60px 80px;display:flex;gap:60px;align-items:flex-start;{body}">{conc}{pal}{typ}</section>'
    mc=lambda bg,c,b='':f'<div style="flex:1;height:120px;box-sizing:border-box;background:{bg};{b}display:flex;align-items:center;justify-content:center">{svg(d["mark"](False,c),84)}</div>'
    side=f'<div style="flex:1;min-width:0;height:576px;display:flex;flex-direction:column;justify-content:space-between;color:{ink};{body}"><div style="display:flex;flex-direction:column;gap:14px"><div style="font-size:17px;font-weight:500">Ícone do aplicativo</div><div style="display:flex;align-items:flex-end;gap:16px">{icon(d,120)}{icon(d,64)}{icon(d,32)}{icon(d,20)}</div></div><div style="display:flex;flex-direction:column;gap:14px"><div style="font-size:17px;font-weight:500">Uma cor só</div><div style="display:flex">{mc("#FFFFFF","#000000")}{mc("#000000","#FFFFFF")}</div></div><div style="display:flex;flex-direction:column;gap:14px"><div style="font-size:17px;font-weight:500">Assinatura horizontal</div><div style="background:{d["paper"]};height:120px;display:flex;align-items:center;justify-content:center;gap:14px">{svg(d["mark"](False,"#0B4B47") if k=="D" else d["mark"](),58)}<div style="{disp(d,96)}font-size:{27 if k in "CD" else 36 if d["p"]=="b" else 30}px;letter-spacing:-.03em;white-space:{"normal" if d["p"]=="m" else "nowrap"};line-height:.98;width:{"min-content" if d["p"]=="m" else "auto"}">{d["name"]}</div></div></div></div>'
    app=f'<section style="width:1600px;box-sizing:border-box;background:{d["alt"]};padding:64px 80px;display:flex;gap:40px;align-items:flex-start">{post(d)}{editor(d)}{side}</section>'
    return page(f'Caminho {k}: {d["n"]}',[d['font']],KF[k],f'<div style="width:1600px;height:{H}px;overflow:hidden;background:{d["alt"]}">{hero}{mid}{app}</div>',1600,H)
H=1816
def over(ds,name):
    cols=''
    for d in ds:
        k=d['k']; b='border-right:1px solid #D2D2D6;' if k=='E' else ''
        cols+=f'<section style="width:560px;height:940px;box-sizing:border-box;background:{d["hero"]};padding:48px;display:flex;flex-direction:column;justify-content:space-between;color:{d["hi"]};{fam(d)}"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:26px;font-weight:700">Caminho {k}</h2><span style="font-size:22px">{d["n"]}</span></div><div style="display:flex;justify-content:center">{svg(d["mark"](True),340,"Símbolo do caminho "+k)}</div><div style="height:170px;display:flex;align-items:center">{word(d,{"A":92,"B":94,"C":62,"D":70,"E":88,"F":70}[k],d["hi"])}</div><div style="display:flex;flex-direction:column;gap:20px"><div style="display:flex;height:56px">{"".join(f"""<div style="flex:{3 if i==0 else 1};background:{c};box-shadow:inset 0 0 0 1px {d["hi"]}"></div>""" for i,(n,c) in enumerate(d["pal"]))}</div><div style="display:flex;align-items:center;gap:14px">{icon(d,64,True)}{icon(d,32,True)}{icon(d,20,True)}<span style="font-size:17px;margin-left:auto">{d["font"]}</span></div></div></section>'
    return page(f'{name}: os três caminhos',[d['font'] for d in ds],''.join(KF[d['k']] for d in ds),f'<div style="width:1680px;height:940px;display:flex;overflow:hidden">{cols}</div>',1680,940)
os.makedirs(R,exist_ok=True)
w=lambda f,t:open(f'{R}/{f}.dc.html','w').write(t)
w('Main',over(D[:3],'Beemotion')); w('Motion',over(D[3:],'Motion Machine'))
for d in D: w(d['f'],board(d))
boards={}
for pg,o,ds in(('beemotion','Main',D[:3]),('motionmachine','Motion',D[3:])):
    boards[o+'.dc.html']=dict(x=0,y=0,w=1680,h=940,title='Os três caminhos lado a lado',page=pg)
    for i,d in enumerate(ds): boards[d['f']+'.dc.html']=dict(x=i*1680,y=1060,w=1600,h=H,title=f'Caminho {d["k"]}: {d["n"]}',page=pg)
json.dump({"v":3,"createdOnFiles":{"v":1,"at":"2026-12-26T14:25:00Z"},"title":"Beemotion e Motion Machine: caminhos visuais","launch":{"view":"canvas","page":"beemotion"},"pages":[{"id":"beemotion","name":"Beemotion"},{"id":"motionmachine","name":"Motion Machine"}],"boards":boards,"order":list(boards),"notes":{},"designSystems":[]},open(R+'/canvas.json','w'),ensure_ascii=False,indent=1)
# contraste
for d in D:
    u=d['ui']; P=[('hero',d['hi'],d['hero']),('texto',d['ink'],d['paper']),('alt',d['ink'],d['alt']),('botao',d['ai'],d['acc']),('ui',u[3],u[0]),('ui mudo',u[4],u[1]),('ui mudo2',u[4],u[0])]
    print(d['k'],[(n,round(cr(a,b),1)) for n,a,b in P])
# svgs
S='/mnt/project-files/marca/caminhos/svg'
for d in D:
    for suf,m in(('cor',d['mark']()),('preto',d['mark'](False,'#000000')),('branco',d['mark'](False,'#FFFFFF'))):
        open(f'{S}/{d["name"].lower().replace(" ","-")}-{d["k"]}-{suf}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">{m}</svg>')
