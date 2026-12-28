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
uniform sampler2D uImg; uniform int uModo,uSem; uniform float uPonto,uContorno,uChave,uLado; uniform vec3 uTinta,uPapel,uDest;
const vec3 V=vec3(0.,.78,.22);
float alfaP(vec2 u){ if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; vec3 c=texture(uImg,u).rgb; float d=(c.g-max(c.r,c.b))/(V.g-V.b); float corte=mix(1.15,.55,uChave); return 1.-smoothstep(corte-.5,corte,d); }
// acima da metade, também encolhe a borda, para comer sobra verde de recorte ruim
float alfa(vec2 u){ float a=alfaP(u), r=max(0.,uChave-.6)*20./uLado; if(r>0.) for(int i=0;i<8;i++){ float t=float(i)*.7854; a=min(a,alfaP(u+vec2(cos(t),sin(t))*r)); } return a; }
float lum(vec2 u){ vec3 c=texture(uImg,u).rgb; float d=clamp((c.g-max(c.r,c.b))/(V.g-V.b),0.,1.); c=(c-d*V)/max(1.-d,.08); return clamp((c.r+c.b)*.5,0.,1.); }
void main(){
  float a=alfa(vUV), l=lum(vUV); vec2 px=vUV*uLado; vec3 c;
  if(uModo==0){ float g=h2(ivec2(px*.75),uSem)-.5; l=clamp(smoothstep(.04,.96,l)+g*.17,0.,1.); c=mix(uTinta,mix(uPapel,vec3(1.),.45),l); }
  else if(uModo==1){
    float an=.6109; mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an)); vec2 q=R*px/uPonto; float tinta=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 ce=floor(q)+.5+vec2(i,j); vec2 cu=(transpose(R)*ce*uPonto)/uLado; vec2 e=vec2(uPonto*.3/uLado,0.);
      float s=(lum(cu)*2.+lum(cu+e)+lum(cu-e)+lum(cu+e.yx)+lum(cu-e.yx))/6.; float ra=sqrt(clamp(1.-smoothstep(.02,.98,s),0.,1.))*.76; float w=1.1/uPonto; tinta=max(tinta,1.-smoothstep(ra-w,ra+w,length(q-ce))); }
    c=mix(mix(uPapel,vec3(1.),.45),uTinta,tinta); }
  else { float n=(fbm(px/90.,uSem)-.45)*.1; float s=l+n; float w=.012; c=mix(uTinta,uDest,smoothstep(.36-w,.36+w,s)); c=mix(c,mix(uPapel,vec3(1.),.35),smoothstep(.66-w,.66+w,s)); }
  float ab=a;
  if(uContorno>.5){ for(int i=0;i<24;i++){ float t=float(i)*.2618; ab=max(ab,alfa(vUV+vec2(cos(t),sin(t))*uContorno/uLado)); ab=max(ab,alfa(vUV+vec2(cos(t),sin(t))*uContorno*.5/uLado)); } c=mix(mix(uPapel,vec3(1.),.7),c,a); }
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
