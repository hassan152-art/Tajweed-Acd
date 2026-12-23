#version 300 es
precision highp float;precision highp int;
uniform vec2 R;uniform int F;uniform int MODE;uniform sampler2D pageR,pageL;out vec4 o;
// open Quran on a walnut rehal. Mirror-symmetric about x=0, so the shape is worked out once with |x|.
const float TU=.50,TL=.66;           // angle of the upper boards and of the legs
const float BW=.62;                  // half depth of the boards
const float PW=1.04,PH=.735;         // page width, half page height
const float V0=.070;                 // where the pages start above the board
uint seed;
float rnd(){seed=seed*747796405u+2891336453u;uint w=((seed>>((seed>>28u)+4u))^seed)*277803737u;w=(w>>22u)^w;return float(w)/4294967296.;}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*noise(p)+.25*noise(p*2.1+3.)+.125*noise(p*4.3+7.)+.06*noise(p*8.7);}
float rbox2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float ext(float d,float z,float h,float r){vec2 w=vec2(d,abs(z)-h)+r;return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float H(float s){s=max(s,0.);return .125*(1.-exp(-s*10.))+.030*sin(3.1416*min(s/PW,1.))+.012;}
float H1(float s){return 1.25*exp(-s*10.)+.0906*cos(3.1416*min(s/PW,1.));}
vec3 loc(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.y*s,-p.x*s+p.y*c,p.z);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float bez(vec2 pos,vec2 A,vec2 B,vec2 C){vec2 a=B-A,b=A-2.*B+C,c=a*2.,d=A-pos;float kk=1./dot(b,b),kx=kk*dot(a,b),ky=kk*(2.*dot(a,a)+dot(d,b))/3.,kz=kk*dot(d,a);float p=ky-kx*kx,q=kx*(2.*kx*kx-3.*ky)+kz,p3=p*p*p,h=q*q+4.*p3;if(h>=0.){h=sqrt(h);vec2 x=(vec2(h,-h)-q)/2.;vec2 uv=sign(x)*pow(abs(x),vec2(1./3.));float t=clamp(uv.x+uv.y-kx,0.,1.);vec2 w=d+(c+b*t)*t;return length(w);}float z=sqrt(-p),v=acos(q/(p*z*2.))/3.,m=cos(v),n=sin(v)*1.732050808;vec3 t=clamp(vec3(m+m,-n-m,n-m)*z-kx,0.,1.);vec2 w1=d+(c+b*t.x)*t.x,w2=d+(c+b*t.y)*t.y;return sqrt(min(dot(w1,w1),dot(w2,w2)));}
vec2 uni(vec2 a,vec2 b){return a.x<b.x?a:b;}
float ground(){return -1.02*sin(TL)-.035;}
vec2 map(vec3 p){
  float sx=p.x;p.x=abs(p.x);vec2 d=vec2(1e9,0.);
  // a quick way out when far from everything
  float bound=length(p*vec3(1.,1.35,1.)-vec3(0.,.02,0.))-1.75;
  if(bound>.4)return vec2(min(bound,p.y-ground()+.001>0.?bound:bound),0.);
  // upper board with scooped corners
  vec3 q=loc(p,TU);
  float f=rbox2(vec2(q.x-.58,q.z),vec2(.66,BW),.05);
  f=max(f,.20-length(vec2(q.x-1.25,abs(q.z)-BW-.05)));
  f=max(f,.11-length(vec2(q.x-1.30,q.z)));
  float up=ext(f,q.y,.043,.014);
  // leg, with an arch cut out of it
  vec3 l=loc(p,-TL);
  float g=rbox2(vec2(l.x-.45,l.z),vec2(.57,BW),.05);
  float arch=rbox2(vec2(l.x-1.02,l.z),vec2(.50,.33),.32);
  g=max(g,-arch);
  g=max(g,.10-length(vec2(l.x-.62,abs(l.z)-BW-.05)));
  float lo=ext(g,l.y,.043,.014);
  float wood=min(up,lo);
  d=uni(d,vec2(wood,1.));
  // cover
  float co=ext(rbox2(vec2(q.x-.54,q.z),vec2(.56,PH+.035),.03),q.y-.056,.0115,.008);
  d=uni(d,vec2(co,2.));
  // pages
  float lim=PW-.22*(q.y-V0);
  float top=(q.y-V0-H(q.x))/sqrt(1.+H1(q.x)*H1(q.x)*.6);
  float pg=max(max(top,V0-q.y),max(max(q.x-lim,abs(q.z)-PH),-q.x));
  d=uni(d,vec2(pg*.85,3.));
  // ribbon: out of the spine, over the edge and down in front
  if(p.x<.25){
    vec2 r=vec2(p.z,p.y);float yy=V0+.068;
    float k=min(bez(r,vec2(.50,yy-.01),vec2(.795,yy+.02),vec2(.803,yy-.13)),bez(r,vec2(.803,yy-.13),vec2(.810,yy-.28),vec2(.850,yy-.47)));
    float wav=.014*sin((p.y-yy)*7.);float xx=sx-wav;
    float rb=ext(abs(xx)-.036,k,.0035,.002);rb=max(rb,yy-.455-.7*xx-p.y);
    d=uni(d,vec2(rb*.8,5.));
  }
  return d;
}
vec3 nrm(vec3 p){vec2 e=vec2(.0008,-.0008);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
// returns distance and material; the ground is a plane that only catches shadow
vec2 trace(vec3 ro,vec3 rd,float tmax,int steps){float t=0.;for(int i=0;i<steps;i++){vec2 h=map(ro+rd*t);if(h.x<.0006*max(t,.6))return vec2(t,h.y);t+=h.x*.9;if(t>tmax)break;}return vec2(-1.,0.);}
float hitAny(vec3 ro,vec3 rd,float tmax){float t=.004;for(int i=0;i<44;i++){float h=map(ro+rd*t).x;if(h<.0007)return 0.;t+=max(h,.004);if(t>tmax)break;}return 1.;}
void surf(vec3 p,float m,out vec3 al,out float gl,inout vec3 n){
  float side=sign(p.x);vec3 a=vec3(abs(p.x),p.yz);gl=.0;
  if(m<1.5){
    vec3 q=loc(a,TU),l=loc(a,-TL);bool leg=abs(l.y)<.05&&l.x>-.05&&!(abs(q.y)<.047&&q.x>0.);vec3 b=leg?l:q;
    float off=leg?4.:side*2.;
    vec2 g=vec2(b.z*9.+off,b.x*.9+off*3.);float w=fbm(g+vec2(1.6*fbm(g*.6),0.));float ring=.5+.5*sin((b.z*7.+w*3.2+off)*5.);
    float fine=noise(vec2(b.z*170.,b.x*5.));
    al=mix(vec3(.105,.040,.017),vec3(.270,.118,.050),smoothstep(.1,.9,w*.9+ring*.28));al*=.86+.22*fine;
    if(abs(b.y)<.036)al*=1.18; // the sawn edge is lighter
    // an engraved line that follows the board, and a star on each leg
    float e=leg?rbox2(vec2(b.x-.45,b.z),vec2(.57,BW),.05):rbox2(vec2(b.x-.58,b.z),vec2(.66,BW),.05);
    if(leg)e=max(e,-rbox2(vec2(b.x-1.02,b.z),vec2(.50,.33),.32));
    if(b.y>.03)al*=1.-.55*smoothstep(.0055,.0025,abs(e+.045));
    gl=.35;
  }else if(m<2.5){
    vec3 q=loc(a,TU);float e=rbox2(vec2(q.x-.54,q.z),vec2(.56,PH+.035),.03);al=vec3(.012,.115,.080);gl=.35;
  }else if(m<3.5){
    vec3 q=loc(a,TU);float h=H(q.x);
    if(q.y>V0+h-.006&&abs(q.z)<PH-.0015&&q.x<PW-.22*h-.0015){
      float u=clamp(q.x/(PW-.030),0.,1.),v=clamp((q.z+PH)/(2.*PH),0.,1.);
      al=side>0.?texture(pageR,vec2(u,v)).rgb:texture(pageL,vec2(1.-u,v)).rgb;
      al*=mix(vec3(.80,.74,.64),vec3(1.),smoothstep(.0,.13,u));al*=.97;
    }else{
      float k=(q.y-V0)/max(h,.01);float s=noise(vec2(k*46.,q.x*2.+q.z*2.))*.6+noise(vec2(k*95.,(q.x+q.z)*5.))*.4;
      al=mix(vec3(.60,.46,.27),vec3(.93,.84,.66),s);
    }
  }else{al=vec3(.93,.50,.022);gl=.5;float s=noise(vec2(p.x*260.,p.y*6.));al*=.88+.16*s;}
}
const vec3 LD=vec3(-.50,.98,.46);
vec3 sky(vec3 d){float t=.5+.5*d.y;vec3 c=mix(vec3(.62,.57,.50),vec3(.98,1.,1.02),t);c+=vec3(.30,.24,.13)*pow(max(dot(d,normalize(vec3(.75,.35,.35))),0.),3.);return c*.80;}
vec3 cosdir(vec3 n){float a=6.2831853*rnd(),z=2.*rnd()-1.,r=sqrt(max(0.,1.-z*z));return normalize(n+vec3(r*cos(a),r*sin(a),z)*.999);}
vec3 light(){float a=6.2831853*rnd(),r=sqrt(rnd())*.20;vec3 d=normalize(LD),t=normalize(cross(d,vec3(0,1,.1))),b=cross(d,t);return normalize(d+(t*cos(a)+b*sin(a))*r);}
const vec3 KEY=vec3(1.62,1.50,1.30);
void main(){
  seed=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(F)*26699u+7u;rnd();rnd();
  vec2 uv=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5*R)/R.y;
  float az=CAMAZ,el=CAMEL;vec3 f=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));
  vec3 ta=vec3(CAMX,CAMY,0.),ro=ta+f*9.,w=-f,u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);
  vec3 rd=normalize(w*CAMF+u*uv.x+v*uv.y);
  ro+=rd*6.2;
  vec2 h=MODE==1?vec2(-1.,0.):trace(ro,rd,6.,150);float gy=ground();
  float tg=(gy-ro.y)/rd.y;
  if(h.x<0.||(tg>0.&&tg<h.x)){
    if(tg<0.||MODE==0){o=vec4(0);return;}
    // ground: only how much of the light is kept away
    vec3 p=ro+rd*tg;float far=length(p.xz*vec2(.8,1.));if(far>2.6){o=vec4(0);return;}
    vec3 l=light();float s=hitAny(p+vec3(0,.003,0),l,4.);float a=hitAny(p+vec3(0,.003,0),cosdir(vec3(0,1,0)),2.2);
    float sh=1.-(.40*s+.60*a);sh*=smoothstep(1.45,.40,far);
    o=vec4(vec3(.085,.055,.028)*sh*.56,sh*.56);return;
  }
  vec3 col=vec3(0),th=vec3(1);vec3 p=ro+rd*h.x;float m=h.y;
  for(int b=0;b<2;b++){
    vec3 n=nrm(p);vec3 al;float gl;surf(p,m,al,gl,n);if(dot(n,rd)>0.)n=-n;
    vec3 l=light();float nl=max(dot(n,l),0.);vec3 q=p+n*.003;
    float s=nl>0.?hitAny(q,l,4.):0.;
    col+=th*al*KEY*nl*s*.60;
    if(b==0&&gl>0.){vec3 hv=normalize(l-rd);float sp=pow(max(dot(n,hv),0.),42.)*gl;float fr=.04+.5*pow(1.-max(dot(n,-rd),0.),5.);col+=KEY*sp*s*.42+sky(reflect(rd,n))*fr*gl*.45;}
    vec3 d=cosdir(n);th*=al;
    if(b==1){col+=th*sky(d)*.55;break;}
    float t=.01;bool hit=false;float mm=0.;for(int i=0;i<46;i++){vec2 k=map(q+d*t);if(k.x<.0012){hit=true;mm=k.y;break;}t+=k.x*.95;if(t>2.6)break;}
    if(!hit){float g=(gy-q.y)/d.y;if(g>0.&&g<3.)col+=th*vec3(.74,.70,.62)*.62;else col+=th*sky(d);break;}
    p=q+d*t;m=mm;rd=d;
  }
  o=vec4(min(col,vec3(6.)),1.);
}
