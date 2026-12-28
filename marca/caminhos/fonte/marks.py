# marcas: cada função recebe cores e devolve o miolo do SVG (viewBox 0 0 200 200)
import math
def b1(c,dot=None,an=False):
    dot=dot or c
    p="M52 128V62A34 34 0 0 1 86 28H112A36 36 0 0 1 112 100H92H118A36 36 0 0 1 118 172H100"
    a=' class="b1l"' if an else ''; d=' class="b1d"' if an else ''
    return f'<path{a} pathLength="100" d="{p}" fill="none" stroke="{c}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"></path><circle{d} cx="52" cy="172" r="18" fill="{dot}"></circle>'
def b2(cs,an=False):
    o=''
    w="M100 112C74 92 70 52 86 26C92 16 108 16 114 26C130 52 126 92 100 112Z"
    for s in(-1,1):
        for i,(ang,c) in enumerate(((128,cs[2]),(82,cs[1]),(36,cs[0]))):
            a=f' class="b2w{i}"' if an else ''
            o+=f'<g transform="rotate({s*ang} 100 112)"><path{a} d="{w}" fill="{c}"></path></g>'
    return o
def b3(c,an=False):
    o=''
    for i,(x,y,w) in enumerate(((36,22,50),(36,50,50),(36,78,112),(36,106,132),(36,134,132),(36,162,112))):
        a=f' class="b3r" style="animation-delay:{i*.09:.2f}s"' if an else ''
        r=10
        o+=f'<path{a} d="M{x} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w-r} {y+20}H{x}Z" fill="{c}"></path>'
    return o
def m1(c1,c2,an=False):
    o=''
    for i in range(4):
        x=14+44*i; up=i%2==0
        y0,y1=(108,28) if up else (28,108)
        a=f' class="m1p{i}"' if an else ''
        o+=f'<path{a} d="M{x} {y0}L{x+40} {y1}V{y1+64}L{x} {y0+64}Z" fill="{c1 if up else c2}"></path>'
    return o
def m2(c,an=False):
    a=' class="m2l"' if an else ''; b=' class="m2r"' if an else ''
    return (f'<path{a} d="M8 164C36 164 34 36 62 36S88 164 116 164Z" fill="{c}"></path>'
            f'<path{b} d="M84 164C112 164 110 36 138 36S164 164 192 164Z" fill="{c}"></path>')
def _M(x,w,y=36,h=128,st=.26):
    s=w*st; c=x+w/2
    return f'M{x} {y+h}V{y}H{x+s:.1f}L{c:.1f} {y+h*.52:.1f}L{x+w-s:.1f} {y}H{x+w}V{y+h}H{x+w-s:.1f}V{y+h*.42:.1f}L{c:.1f} {y+h*.94:.1f}L{x+s:.1f} {y+h*.42:.1f}V{y+h}Z'
def m3(c,an=False):
    a=' class="m3a"' if an else ''; b=' class="m3b"' if an else ''
    return f'<path{a} d="{_M(14,42)}" fill="{c}"></path><path{b} d="{_M(62,124)}" fill="{c}"></path>'
_n=[0]
def b2(cs,an=False):
    # asa = haste do b em quatro quadros (onion skin); corpo = bojo
    o=''
    for i,(ang,c) in enumerate(((-84,cs[3]),(-56,cs[2]),(-28,cs[1]),(0,cs[0]))):
        a=f' class="b2w{i}"' if an else ''
        o+=f'<g transform="rotate({ang} 92 122)"><rect{a} x="72" y="14" width="40" height="128" rx="20" fill="{c}"></rect></g>'
    return o+f'<circle cx="124" cy="130" r="52" fill="{cs[0]}"></circle>'
def b3(c,an=False):
    # b macico fatiado por dois cortes inclinados: faixas do abdome = cenas na linha do tempo
    _n[0]+=1; o=''
    bands=((-60,92),(101,132),(141,260))
    for i,(t,b) in enumerate(bands):
        k=f'b3c{_n[0]}_{i}'; dy=22
        a=f' class="b3r{i}"' if an else ''
        dx=(-0,9,0)[i]
        o+=(f'<clipPath id="{k}"><path d="M-20 {t+dy}L220 {t-dy}V{b-dy}L-20 {b+dy}Z"></path></clipPath>'
            f'<g{a}><g transform="translate({dx} 0)"><g clip-path="url(#{k})"><path d="M38 18H84V66H106A58 58 0 0 1 106 182H38Z" fill="{c}"></path></g></g></g>')
    return o
def m2(c,an=False):
    a=' class="m2l" pathLength="100"' if an else ''
    return f'<path{a} d="M36 166V40C82 40 66 122 100 122S118 40 164 40V166" fill="none" stroke="{c}" stroke-width="36" stroke-linejoin="miter"></path>'
def b2(cs,an=False):
    o=''
    for i,(ang,c) in enumerate(((-68,cs[2]),(-34,cs[1]),(0,cs[0]))):
        a=f' class="b2w{i}"' if an else ''
        o+=f'<g transform="rotate({ang} 104 126)"><rect{a} x="82" y="14" width="44" height="126" rx="22" fill="{c}"></rect></g>'
    return o+f'<circle cx="134" cy="132" r="52" fill="{cs[0]}"></circle>'
def b2(cs,an=False):
    # quadros anteriores afinam e se soltam do corpo: decaimento do movimento, sem virar "dedos"
    o=''
    for i,(ang,c,w,y0,y1) in enumerate(((-64,cs[2],12,16,66),(-35,cs[1],24,15,70),(0,cs[0],44,14,154))):
        a=f' class="b2w{i}"' if an else ''
        o+=f'<g transform="rotate({ang} 104 132)"><rect{a} x="{104-w/2:g}" y="{y0}" width="{w}" height="{y1-y0}" rx="{w/2:g}" fill="{c}"></rect></g>'
    return o+f'<circle cx="134" cy="132" r="52" fill="{cs[0]}"></circle>'
