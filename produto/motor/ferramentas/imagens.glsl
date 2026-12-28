#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uOff; uniform int uObj; out vec4 o;
#define PI 3.14159265
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float h3(vec3 p){uvec3 q=uvec3(ivec3(floor(p))+ivec3(4096));q=q*uvec3(1597334677u,3812015801u,2798796415u);uint n=(q.x^q.y^q.z)*1597334677u;n^=n>>15;return float(n)/4294967295.;}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cylz(vec3 p,float r,float h,float e){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float cylx(vec3 p,float r,float h,float e){return cylz(p.zyx,r,h,e);}
float box(vec3 p,vec3 b,float e){vec3 q=abs(p)-b+e;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-e;}
// devolve distancia e material
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 relogio(vec3 p){
 p.y+=.12; vec2 d=vec2(cylz(p,1.,.3,.09),1.);
 d.x=max(d.x,-cylz(p-vec3(0,0,.32),.86,.1,.01));
 d=U(d,vec2(cylz(p-vec3(0,0,.222),.855,.015,.004),2.));
 vec3 hd=vec3(sin(2.0944),cos(2.0944),0.);
 d=U(d,vec2(cap(p,vec3(0,0,.255)-hd*.1,vec3(0,0,.255)+hd*.46,.042),3.));
 d=U(d,vec2(cap(p,vec3(0,-.12,.285),vec3(0,.68,.285),.028),3.));
 d=U(d,vec2(cylz(p-vec3(0,0,.29),.075,.03,.01),3.));
 vec3 q=p;q.x=abs(q.x);
 vec3 b=q-vec3(.6,1.08,0.);b.xy=R(.52)*b.xy;
 float bell=max(abs(ell(b,vec3(.44,.4,.4)))-.02,-b.y-.02); d=U(d,vec2(bell,1.));
 d=U(d,vec2(cap(q,vec3(.42,.8,0),vec3(.62,1.12,0),.035),3.));
 d=U(d,vec2(length(b-vec3(0,.43,0))-.06,3.));
 d=U(d,vec2(cap(p,vec3(0,.95,0),vec3(.03,1.32,0),.026),3.));
 d=U(d,vec2(cylx(p-vec3(.03,1.36,0),.085,.13,.03),3.));
 vec3 t=p-vec3(0,1.33,0);float ar=length(vec2(length(t.xy)-.42,t.z))-.035;ar=max(ar,-t.y+.02);d=U(d,vec2(ar,1.));
 d=U(d,vec2(cap(q,vec3(.62,-.75,0),vec3(.86,-1.18,.05),.065),1.));
 d=U(d,vec2(length(q-vec3(.87,-1.2,.05))-.095,3.));
 return d;}
vec2 rolo(vec3 p){
 vec3 m=p-vec3(.1,-.5,-.35);float n=fbm(m*2.2)*.16;
 vec2 d=vec2(sm(ell(m,vec3(1.12,.62,.8)),ell(m-vec3(.5,-.18,.1),vec3(.8,.42,.75)),.3)-n+.05,4.);
 vec3 q=p-vec3(-.02,.28,.32);q.xy=R(-.42)*q.xy;q.xz=R(.18)*q.xz;
 d.x=max(d.x,-(cylx(q,.36,1.05,.05)-.02));
 d=U(d,vec2(cylx(q,.33,.98,.06),5.));
 vec3 s=q;s.x=abs(s.x);
 d=U(d,vec2(cylx(s-vec3(1.03,0,0),.1,.09,.02),3.));
 float hr=.115+.035*sin((s.x-1.1)*7.);
 d=U(d,vec2(max(length(s.yz)-hr,abs(s.x-1.32)-.24)*.8,5.));
 d=U(d,vec2(length(s-vec3(1.55,0,0))-.12,5.));
 return d;}
vec2 trigo(vec3 p){
 p.y+=.12;p*=1.16;
 p.x+=.16*sin(p.y*.9+.6)-.05; vec2 d=vec2(cap(p,vec3(0,-1.7,0),vec3(0,1.2,0),.028),6.);
 for(int i=0;i<10;i++){float f=float(i);float y=-.42+f*.17;float s=1.-.035*f;
  for(int k=0;k<3;k++){float a=k==2?0.:(k==0?-1.:1.);
   vec3 q=p-vec3(a*.165*s,y+(k==2?.085:0.),k==2?.15:0.02);
   q.xy=R(a*.42)*q.xy;
   float e=ell(q,vec3(.095*s,.175*s,.095*s));
   e+=.006*sin(q.x*120.);
   d=U(d,vec2(e*.8,6.));
   vec3 tip=vec3(a*(.42+.02*f),y+.95-.02*f,.1+(k==2?.25:0.));
   d=U(d,vec2(cap(p,vec3(a*.2*s,y+.14,.05),tip,.0075),6.));
  }}
 vec3 l=p-vec3(-.3,-1.05,0);l.xy=R(-.75)*l.xy;l.z+=.25*l.y*l.y;d=U(d,vec2(ell(l,vec3(.085,.5,.03))*.7,6.));
 d.x/=1.16;return d;}
vec2 forno(vec3 p){
 p.y+=.15;
 vec3 q=p;float a=max(length(q.xy*vec2(1.,.98))-1.3,abs(q.z)-.5);a=max(a,-q.y-.35);
 float b=box(p-vec3(0,-.75,0),vec3(1.3,.42,.5),.03);
 float d=min(a,b);
 d=min(d,box(p-vec3(0,-.4,.12),vec3(1.42,.075,.56),.03));
 float n=fbm(p*9.)*.035;
 float boca=max(length(p.xy-vec2(0,-.1))-.72,-(p.y+.31));boca=min(boca,max(abs(p.x)-.72,abs(p.y+.2)-.12));
 boca=max(boca,-(p.z+.3));
 d=max(d+n-.015,-boca);
 float L=length(p.xy-vec2(0,-.1));
 // juntas
 float g=1.;
 if(p.y>-.32){float an=atan(p.x,p.y+.1);float ring=(L-.72)/.3;
  if(ring<1.){g=min(g,abs(fract(an*9./PI*1.+.5)-.5)*.35*1.0*L);g=min(g,abs(ring-1.)*.3);}
  else{float row=floor((L-1.02)/.17);g=abs(fract((L-1.02)/.17)-.0)*.17;g=min(g,abs(fract(an*12./PI+row*.5)-.5)*.26*L);}
 }else if(p.y<-.48){float row=floor(p.y/.17);g=min(abs(fract(p.y/.17)-.5)*.17,abs(fract(p.x/.42+row*.5)-.5)*.42);}
 d+=.028*smoothstep(.022,.0,g);
 vec2 r=vec2(d*.75,7.);
 for(int i=0;i<3;i++){float f=float(i)-1.;r=U(r,vec2(cap(p,vec3(f*.28-.2,-.24+.09*abs(f-.3),.12-.1*f),vec3(f*.2+.28,-.2,-.05+.1*f),.075)+.02*vn(p*14.),8.));}
 return r;}
vec2 pao(vec3 p){
 p.y+=.1;p.xz=R(-.35)*p.xz;p.xy=R(-.1)*p.xy;
 vec3 r=vec3(1.5,.74,.86);float e=ell(p,r);
 e=-sm(-e,(p.y+.42),.22)*1.; e=max(e,-(p.y+.48));
 float n=fbm(p*3.)*.1+fbm(p*14.)*.03;
 float c=9.;float gd=0.;
 for(int i=0;i<4;i++){float f=float(i)-1.5;vec2 q=p.xz-vec2(f*.62,.12);q=R(.62)*q;
  float w=.13*sqrt(max(0.,1.-pow(q.y/.72,2.)));float s=abs(q.x+.03*sin(q.y*7.));
  float in_=smoothstep(w+.03,w-.05,s)*step(.05,w);gd=max(gd,in_*step(0.,p.y));
  e-=.055*exp(-pow((q.x-w-.05)/.05,2.))*step(.05,w)*smoothstep(-.1,.3,p.y);}
 return vec2((e-n+.07+gd*.1)*.6,9.+gd*.9);}
vec2 croissant(vec3 p){
 p.y-=.35;p.yz=R(.45)*p.yz;
 float a=atan(p.x,-p.y);float RR=.92;
 float u=clamp(a/1.75,-1.,1.);
 vec3 ct=vec3(sin(u*1.75)*RR,-cos(u*1.75)*RR,0.);
 float tw=u*4.6+.0;float seg=abs(fract(tw+.5+ .22*(length(p.xy)-RR))-.5)*2.;
 float rad=.52*pow(max(1.-u*u*.92,0.),.62)+.045;
 float step_=.13*rad*(1.-pow(seg,2.6))*2.;
 float d=length((p-ct)*vec3(1.,1.,1.08))-rad*.86-step_*.75;
 d-=.03*fbm(p*5.)+.012*vn(vec3(length(p.xy-ct.xy)*22.,a*7.,p.z*8.));
 return vec2(d*.5,11.+.85*smoothstep(.55,1.,seg));}
vec2 mapa(vec3 p){
 if(uObj==0)return relogio(p);if(uObj==1)return rolo(p);if(uObj==2)return trigo(p);if(uObj==3)return forno(p);if(uObj==4)return pao(p);return croissant(p);}
vec3 nor(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(mapa(p+e.xyy).x-mapa(p-e.xyy).x,mapa(p+e.yxy).x-mapa(p-e.yxy).x,mapa(p+e.yyx).x-mapa(p-e.yyx).x));}
float somb(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<40;i++){float h=mapa(p+l*t).x;r=min(r,9.*h/t);t+=clamp(h,.015,.15);if(r<.01||t>3.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<6;i++){float h=.05*float(i);s+=(h-mapa(p+n*h).x)*w;w*=.72;}return clamp(1.-2.*s,0.,1.);}
vec4 cor(vec2 uv){
 vec3 ro=vec3(0,.0,6.),rd=normalize(vec3(uv*1.72,-6.));
 if(uObj==0){float a=-.32;ro.xz=R(a)*ro.xz;rd.xz=R(a)*rd.xz;}
 if(uObj==1||uObj==4){float a=.42;ro.yz=R(-a)*ro.yz;rd.yz=R(-a)*rd.yz;}
 if(uObj==3){float a=.3;ro.xz=R(a)*ro.xz;rd.xz=R(a)*rd.xz;}
 float t=3.;vec2 h;bool hit=false;
 for(int i=0;i<220;i++){h=mapa(ro+rd*t);if(h.x<.0009*t){hit=true;break;}t+=h.x*.85;if(t>9.)break;}
 if(!hit)return vec4(0);
 vec3 p=ro+rd*t,n=nor(p),l=normalize(vec3(-.65,.85,.75)),l2=normalize(vec3(1.,.1,.35));
 float m=h.y,al=.6,sp=.15,sh=16.,em=0.;
 if(m<1.5){al=.16;sp=1.1;sh=38.;}
 else if(m<2.5){al=.92;sp=.05;vec2 q=p.xy+vec2(0,.12);float L=length(q),an=atan(q.x,q.y)/(2.*PI);
  float mn=abs(fract(an*60.+.5)-.5)/60.*2.*PI*L;float hr=abs(fract(an*12.+.5)-.5)/12.*2.*PI*L;float qd=abs(fract(an*4.+.5)-.5)/4.*2.*PI*L;
  if(L>.73&&L<.79&&mn<.007)al=.08;if(L>.62&&L<.79&&hr<.017)al=.05;if(L>.55&&L<.79&&qd<.03)al=.05;if(abs(L-.8)<.006)al=.1;}
 else if(m<3.5){al=.05;sp=.7;sh=50.;}
 else if(m<4.5){al=.86+.1*fbm(p*6.);sp=.04;}
 else if(m<5.5){vec3 q=p-vec3(-.02,.28,.32);q.xy=R(-.42)*q.xy;al=.36+.3*fbm(vec3(q.x*1.2,q.yz*11.))+.08*sin(q.y*34.+5.*fbm(q*2.));sp=.35;sh=30.;}
 else if(m<6.5){al=.72;sp=.3;}
 else if(m<7.5){al=.34+.4*fbm(p*4.)*fbm(p*17.)*2.;sp=.05;
   if(p.z<.2&&length(p.xy-vec2(0,-.2))<.8&&p.z<.42){float gl=1.-clamp((p.y+.45)/1.1,0.,1.);em=.06+.94*pow(gl,1.3)*smoothstep(.25,.7,fbm(vec3(p.x*5.,p.y*2.2,1.))+.35*gl);al*=.3;}
 }
 else if(m<8.5){al=.08;em=.35*smoothstep(.45,.7,fbm(p*9.));}
 else if(m<10.){float g=(m-9.)/.9;float f=smoothstep(.45,.68,fbm(p*2.6+3.))*smoothstep(.0,.6,n.y);al=mix(.2+.16*fbm(p*8.)+.5*f,.8,g);sp=.22;}
 else {float g=(m-11.)/.85;al=mix(.42,.1,g)+.25*(fbm(p*vec3(7,7,16))-.5);sp=.5;sh=20.;}
 float df=max(dot(n,l),0.)*somb(p+n*.004,l),oc=ao(p,n);
 float rim=pow(max(dot(n,l2),0.),2.)*.5;float sky=.5+.5*n.y;
 vec3 hv=normalize(l-rd);float s=pow(max(dot(n,hv),0.),sh)*sp*df;
 float env=(m<1.5||(m>2.5&&m<3.5))?smoothstep(.1,.5,sin(reflect(rd,n).y*4.+1.))*.4:0.;
 float c=al*(1.55*df+.34*sky*oc+rim*oc)+s*.7+env*oc+pow(1.-max(dot(n,-rd),0.),4.)*.12*oc;
 c=mix(c,1.2,clamp(em,0.,1.));
 c*=.82;c=c*(1.+.35*c)/(1.+c*.75);c=pow(clamp(c,0.,1.),.4545*1.12);c=smoothstep(.03,.97,c);
 return vec4(vec3(c),1);}
void main(){vec4 s=vec4(0);vec2 fc=gl_FragCoord.xy+uOff;
 for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 uv=((fc+vec2(i,j)*.5-.25)/uRes-.5)*2.;uv*=uObj==4?1.0:1.02;s+=cor(uv);}
 s/=4.;o=vec4(s.rgb+(1.-s.a)*vec3(0.,.78,.22),1);}
