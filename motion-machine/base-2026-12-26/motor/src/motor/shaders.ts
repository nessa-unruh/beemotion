const vert = `#version 300 es
in vec2 aPosition; in vec2 aUV; out vec2 vUV;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main(){ vUV=aUV; gl_Position=vec4((uProjectionMatrix*uWorldTransformMatrix*uTransformMatrix*vec3(aPosition,1.)).xy,0.,1.); }`;
// Sorteio com inteiros: não depende da precisão da placa de vídeo
const comum = `#version 300 es
precision highp float; precision highp int; in vec2 vUV; out vec4 cor;
float h2(ivec2 p,int s){ uvec3 q=uvec3(uint(p.x+8192),uint(p.y+8192),uint(s))*uvec3(1597334677u,3812015801u,2798796415u); uint n=(q.x^q.y^q.z)*1597334677u; n^=n>>15; n*=2246822519u; n^=n>>13; return float(n)/4294967295.; }
float ruido(vec2 p,int s){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i,s),h2(i+ivec2(1,0),s),f.x),mix(h2(i+ivec2(0,1),s),h2(i+ivec2(1,1),s),f.x),f.y); }
float fbm(vec2 p,int s){ return .5*ruido(p,s)+.25*ruido(p*2.1,s+1)+.125*ruido(p*4.3,s+2)+.0625*ruido(p*8.7,s+3); }
`;

/** Remove o fundo verde, aplica o tratamento e o contorno de recorte. Roda uma vez por mudança, não por quadro. */
export const tratamento = { vert, frag: comum + `
uniform sampler2D uImg; uniform int uModo,uSem; uniform float uPonto,uContorno,uChave,uLado; uniform vec3 uTinta,uPapel,uDest,uV; uniform int uTemChave; uniform vec4 uRec; uniform vec3 uDois,uCaneta; uniform float uGraoF; uniform int uBorda; uniform vec2 uNiv;
float verde(vec3 c){ return (c.g-max(c.r,c.b))/max(uV.g-max(uV.r,uV.b),.05); }
float alfaP(vec2 u){ if(u.x<uRec.x||u.y<uRec.y||u.x>uRec.z||u.y>uRec.w) return 0.; vec4 t=textureLod(uImg,u,0.); if(uTemChave==0) return t.a; float corte=mix(1.15,.55,uChave); return 1.-smoothstep(corte-.5,corte,verde(t.rgb)); }
// acima da metade, também encolhe a borda, para comer sobra verde de recorte ruim
float alfa(vec2 u){ float a=alfaP(u), r=max(0.,uChave-.6)*20./uLado; if(r>0.&&uTemChave==1) for(int i=0;i<8;i++){ float t=float(i)*.7854; a=min(a,alfaP(u+vec2(cos(t),sin(t))*r)); } return a; }
// tira o verde que vazou para o objeto; objeto naturalmente verde perde um pouco de cor, por isso o prompt pede outro fundo nesse caso
vec3 limpa(vec2 u){ vec4 t=textureLod(uImg,u,0.); if(uTemChave==0) return t.a>.01?t.rgb/t.a:vec3(1.); float d=clamp(verde(t.rgb),0.,1.); vec3 c=clamp((t.rgb-d*uV)/max(1.-d,.08),0.,1.); c.g=min(c.g,max(c.r,c.b)+.06); return c; }
float corta(float l){ return clamp(smoothstep(.04,.96,l),0.,1.); }
float lum(vec2 u){ vec3 c=limpa(u); float v=.6*dot(c,vec3(.3,.59,.11))+.4*max(c.r,max(c.g,c.b)); return clamp((v-uNiv.x)/(uNiv.y-uNiv.x),0.,1.); }
float lumB(vec2 u){ float s=lum(u)*2.; for(int i=0;i<8;i++){ float t=float(i)*.7854; s+=lum(u+vec2(cos(t),sin(t))*(i%2==0?5.:9.)/uLado); } return corta(s/10.); }
void main(){
  float a=alfa(vUV), l=lum(vUV); vec2 px=vUV*uLado; vec3 c;
  if(uModo==0){ float g=h2(ivec2(px*.75),uSem)-.5; l=clamp(corta(l)+g*uGraoF,0.,1.); c=mix(uTinta,mix(uPapel,vec3(1.),.45),l); }
  else if(uModo==1){
    float an=.6109; mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an)); vec2 q=R*px/uPonto; float tinta=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 ce=floor(q)+.5+vec2(i,j); vec2 cu=(transpose(R)*ce*uPonto)/uLado; vec2 e=vec2(uPonto*.3/uLado,0.);
      float s=(lum(cu)*2.+lum(cu+e)+lum(cu-e)+lum(cu+e.yx)+lum(cu-e.yx))/6.; float ra=sqrt(clamp(1.-smoothstep(.02,.98,s),0.,1.))*.76; float w=1.1/uPonto; tinta=max(tinta,1.-smoothstep(ra-w,ra+w,length(q-ce))); }
    c=mix(mix(uPapel,vec3(1.),.45),uTinta,tinta); }
  else if(uModo==3){ c=limpa(vUV); c+=(h2(ivec2(px*.75),uSem)-.5)*uGraoF*.45; }
  else if(uModo==4){ float s=clamp(corta(l)+(h2(ivec2(px*.75),uSem)-.5)*uGraoF*.7,0.,1.); vec3 esc=mix(uTinta,uDest,.16); c=s<.5?mix(esc,uDest,smoothstep(0.,.5,s)):mix(uDest,mix(uPapel,vec3(1.),.3),smoothstep(.5,1.,s)); } // duas tintas
  else if(uModo==5){ // risografia: duas chapas fora de registro, com falha de tinta
    vec3 pap=mix(uPapel,vec3(1.),.35); c=pap; for(int k=0;k<2;k++){ float an=k==0?.26:1.31; mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an)); vec2 d=k==0?vec2(0.):vec2(7.,-5.); vec2 q=R*(px+d)/(uPonto*.8), ce=floor(q)+.5, cu=(transpose(R)*ce*uPonto*.8-d)/uLado; float s=corta(lum(cu)); s=k==0?(1.-smoothstep(.2,.86,s))*(1.-.6*(1.-smoothstep(.1,.4,s))):1.-smoothstep(.04,.58,s); float ra=sqrt(s)*.8, w=1.2/uPonto; float m=1.-smoothstep(ra-w,ra+w,length(q-ce)); m*=.86+.14*step(.16,h2(ivec2(px*.6),uSem+k*7)); c*=mix(vec3(1.),k==0?mix(uDest,vec3(1.),.06):uDois,m*.92); } }
  else if(uModo==6){ // gravura: a espessura da linha segue a luz, e a sombra ganha linha cruzada
    float pa=uPonto*.78, s=corta(l), w=1.3/pa; vec2 q=px+vec2(0.,sin(px.x/uLado*9.)*14.+(s-.5)*26.); float y=(q.y*.94+q.x*.34)/pa, x=(q.x*.8-q.y*.6)/pa; float e1=(1.-s)*.5, e2=clamp(.42-s,0.,.42)*.95; float a1=abs(fract(y)-.5), a2=abs(fract(x)-.5); float t1=1.-smoothstep(e1-w,e1+w,a1), t2=e2>.02?1.-smoothstep(e2-w,e2+w,a2):0.; if(s>.93) t1=0.; c=mix(mix(uPapel,vec3(1.),.4),uTinta,max(t1,t2)); }
  else if(uModo==7){ // folhas de papel empilhadas por faixa de luz
    #define FX(u) floor(clamp(lumB(u),0.,.999)*5.)
    float n=FX(vUV); vec3 pal=n<1.?uTinta:n<2.?mix(uTinta,uDest,.55):n<3.?uDest:n<4.?mix(uDest,mix(uPapel,vec3(1.),.3),.58):mix(uPapel,vec3(1.),.45); float so=0.; for(int i=1;i<=6;i++){ vec2 v=vUV-vec2(.75,1.)*float(i)*uPonto*.28/uLado; if(alfa(v)>.5) so+=step(n+.5,FX(v))/6.; } float br=step(FX(vUV-vec2(.7,1.)*2.2/uLado)+.5,n); c=pal*(1.-.52*so)+br*.09; c*=.96+.08*fbm(px/4.,uSem); }
  else if(uModo==8){ vec3 q=limpa(vUV); vec3 z=vec3(0.); for(int i=0;i<8;i++){ float t=float(i)*.7854; z+=limpa(vUV+vec2(cos(t),sin(t))*2.5/uLado); } q=mix(q,z/8.,.6); float m=dot(q,vec3(.3,.59,.11)); q=mix(vec3(m),q,1.35); q=clamp((q-.5)*1.22+.5,0.,1.); q=floor(q*6.+.5)/6.; float f=abs(fract((px.x*.31+px.y*.95)/330.+.13*fbm(px/200.,uSem))-.5); c=q*(.95+.1*fbm(px/3.,uSem))*(1.-.16*smoothstep(.02,.0,f))+.07*smoothstep(.035,.02,f)*step(.02,f); } // recorte de revista: menos tons, dobra e fibra
  else if(uModo==9){ // rabisco: contorno solto e hachura de caneta
    vec2 tr=(vec2(fbm(px/38.,uSem),fbm(px/38.,uSem+40))-.47)*17.; float tin=0.; for(int k=0;k<2;k++){ vec2 u=(px+tr*(k==0?1.:-1.1))/uLado; float d=uPonto*.17/uLado; float gx=lumB(u+vec2(d*2.,0.))-lumB(u-vec2(d*2.,0.)), gy=lumB(u+vec2(0.,d*2.))-lumB(u-vec2(0.,d*2.)); float al=abs(alfa(u+vec2(d,d))-alfa(u-vec2(d,d)))+abs(alfa(u+vec2(d,-d))-alfa(u-vec2(d,-d))); tin=max(tin,max(smoothstep(.12,.3,length(vec2(gx,gy))),smoothstep(.2,.7,al))); }
    float s=corta(lumB((px+tr*.5)/uLado)); float hx=abs(fract((px.x+px.y*.82+tr.x*1.4)/(uPonto*1.15))-.5), hy=abs(fract((px.x*.35-px.y+tr.y*1.4)/(uPonto*1.35))-.5); tin=max(tin,(1.-smoothstep(.1,.2,hx))*(1.-smoothstep(.34,.46,s))); tin=max(tin,(1.-smoothstep(.09,.19,hy))*(1.-smoothstep(.14,.24,s))); c=mix(mix(uPapel,vec3(1.),.6),uCaneta,tin*.94); }
  else { float n=(fbm(px/90.,uSem)-.45)*.1; float s=l+n; float w=.012; c=mix(uTinta,uDest,smoothstep(.36-w,.36+w,s)); c=mix(c,mix(uPapel,vec3(1.),.35),smoothstep(.66-w,.66+w,s)); }
  float ab=a;
  if(uContorno>.5){ float K=uContorno*(uBorda==0?.35+1.3*fbm(px/17.,uSem+3)+.5*ruido(px/5.,uSem+4):uBorda==1?.45+1.15*floor(ruido(px/64.,uSem+3)*4.)/3.:1.); for(int i=0;i<24;i++){ float t=float(i)*.2618; ab=max(ab,alfa(vUV+vec2(cos(t),sin(t))*K/uLado)); ab=max(ab,alfa(vUV+vec2(cos(t),sin(t))*K*.5/uLado)); } c=mix(mix(uPapel,vec3(1.),.7),c,a); }
  cor=vec4(c*ab,ab);
}` };

/** Junta as duas cenas na transição e aplica papel, vinheta e grão. Um passe por quadro. */
export const composicao = { vert, frag: comum + `
uniform sampler2D uA,uB; uniform int uTipo,uQuadro,uSem; uniform float uP,uVel,uGrao; uniform vec2 uCentro; uniform vec3 uBorda;
const vec2 T=vec2(1080.,1920.);
vec3 A(vec2 u){return texture(uA,clamp(u,.001,.999)).rgb;} vec3 B(vec2 u){return texture(uB,clamp(u,.001,.999)).rgb;}
vec3 empurra(vec2 u,vec2 d){ vec2 v=u+d*uP; return all(greaterThanEqual(v,vec2(0.)))&&all(lessThan(v,vec2(1.)))?A(v):B(v-d); }
void main(){
  vec2 u=vUV; vec3 c;
  if(uTipo==0) c=A(u);
  else if(uTipo==1||uTipo==3){ vec2 d=uTipo==1?vec2(0.,1.):vec2(1.,0.); vec2 b=d*uVel*(uTipo==1?.05:.13); float j=h2(ivec2(u*T),uQuadro)-.5; c=vec3(0.); for(int i=0;i<14;i++) c+=empurra(u+b*((float(i)+j)/13.-.5),d); c/=14.; }
  else if(uTipo==2){ float r=uP*2350.; float n=(fbm(u*T/70.,uSem)-.45)*60.; float D=length(u*T-uCentro)+n; float m=1.-smoothstep(r-2.,r+2.,D); c=mix(A(u),B(u),m); float s=smoothstep(r+90.,r,D)*(1.-m); c*=1.-.35*s*(1.-uP); }
  else if(uTipo==4){ vec2 k=u-.5; vec3 a=vec3(0.),b=vec3(0.); float f=uVel*.16; float j=h2(ivec2(u*T),uQuadro); for(int i=0;i<12;i++){ float s=(float(i)+j)/12.*f; a+=A(.5+k/(1.+uP*.9)*(1.-s)); b+=B(.5+k/(mix(.72,1.,uP))*(1.-s)*1.); } c=mix(a/12.,b/12.,smoothstep(.35,.65,uP)); }
  else if(uTipo==6){ c=uP<.5?A(u):B(u); float f=1.-abs(uP-.5)*2.; c=mix(c,mix(uBorda,vec3(1.),.5),smoothstep(0.,.75,f)); }
  else if(uTipo==7){ c=empurra(u,vec2(1.,0.)); float d=(1.-uP)-u.x; c*=1.-.3*smoothstep(.05,.0,abs(d))*step(0.,d); }
  else { float y=(u.y*T.y+(u.x-.5)*420.); float n=(fbm(vec2(u.x*T.x/46.,3.),uSem)-.45)*150.+(fbm(u*T/9.,uSem+9)-.45)*22.; float e=mix(T.y+420.,-420.,uP); float D=y+n-e; float bd=26.+40.*ruido(vec2(u.x*T.x/38.,1.),uSem+5);
    c=D>bd?B(u):(D>0.?mix(uBorda,vec3(1.),.6)*(.93+.1*fbm(u*T/5.,uSem)):A(u)*(1.-.45*smoothstep(-46.,0.,D))); }
  vec2 px=u*T; float papel=(fbm(px/3.1,uSem+20)-.47)*.07+(fbm(px/vec2(160.,210.),uSem+30)-.47)*.09;
  c*=1.+papel;
  vec2 v=u-.5; c*=1.-dot(v,v)*.16;
  float l=dot(c,vec3(.3,.6,.1)); float g=(h2(ivec2(px/1.6),uSem+100+uQuadro/2)+h2(ivec2(px/1.6)+3,uSem+300+uQuadro/2)-1.); c+=g*uGrao*.17*(.45+.55*(1.-abs(l-.5)*1.4));
  cor=vec4(clamp(c,0.,1.),1.);
}` };

/** RGB para NV12, BT.709 em faixa limitada: o padrão que celulares e redes esperam. Quatro bytes por pixel RGBA. */
export const nv12 = { vert, frag: comum + `
uniform sampler2D uRGB;
vec3 px(ivec2 p){ return texelFetch(uRGB,p,0).rgb; }
float Y(vec3 c){ return (16.+219.*dot(c,vec3(.2126,.7152,.0722)))/255.; }
vec2 UV(ivec2 p){ vec3 c=(px(p)+px(p+ivec2(1,0))+px(p+ivec2(0,1))+px(p+ivec2(1,1)))*.25; float y=dot(c,vec3(.2126,.7152,.0722)); return (128.+224.*vec2((c.b-y)/1.8556,(c.r-y)/1.5748))/255.; }
void main(){ ivec2 o=ivec2(floor(vUV*vec2(270.,2880.)));
  if(o.y<1920){ ivec2 p=ivec2(o.x*4,o.y); cor=vec4(Y(px(p)),Y(px(p+ivec2(1,0))),Y(px(p+ivec2(2,0))),Y(px(p+ivec2(3,0)))); }
  else { ivec2 p=ivec2(o.x*4,(o.y-1920)*2); cor=vec4(UV(p),UV(p+ivec2(2,0))); } }` };
