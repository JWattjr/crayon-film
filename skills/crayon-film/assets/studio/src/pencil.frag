// The print pass. Wax is rubbed across the tooth of a sheet, with a second
// darker pigment laid into the shadow. The outline thins on distant geometry.
uniform sampler2D base,details,lines,fibre,waxField;
uniform vec4 lens;
uniform vec2 viewport;
uniform vec3 paperTint, penTint;
uniform float presence;
out vec4 image;
float H(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1093,.11369,.1327));
 a+=dot(a,a.yzx+31.319);
 return fract((a.x+a.z)*a.y);
}
float grain(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);
}
float luma(vec3 a){return dot(a,vec3(.23,.61,.16));}


void main(){
 vec2 uv=gl_FragCoord.xy/viewport,pix=gl_FragCoord.xy/lens.w;
 float micro=grain(pix*1.02),tooth=grain(pix*.52+1.);
 float wash=grain(pix*.16)*.5+grain(pix*.058)*.32+grain(pix*.021)*.18;
 vec3 paper=paperTint+(.053*(micro-.5)+.051*(tooth-.5)+.056*(wash-.5)+.022*(grain(pix*.009)-.5));
 vec2 warp=vec2(grain(pix/15.),grain(pix/21.+91.))-.5;
 vec2 uvp=uv+(1.04*warp+.34*vec2(micro-.5,tooth-.5))*lens.w/viewport;
 vec4 a=texture(lines,uvp);
 vec4 b=texture(base,uvp);
 vec4 q=texture(details,uvp);
 bool empty=a.r==0.;
 if(empty){image=vec4(paper,1.);return;}
 float k=floor(a.g/3.);float weight=a.g-3.*k;
 
 
 float zoom=1080./max(.001,a.b*lens.z);
 float depthFade=smoothstep( .075,.69,(a.b-lens.y)/max(2.,lens.y));
 float frontFade=smoothstep(.45,.75,(lens.y-a.b)/lens.y);
 float fog=(.796*depthFade+.489*frontFade)*presence;
 float dry=1.-q.a;
 float stroke=clamp(.42+zoom*.0018,.53,1.);
 // The object's primary marks and scumbling have separate directions.
 vec4 fib=texture(fibre,uvp);
 vec2 paperMark=vec2(a.w,fib.r);
 float key=mod(a.r,257.)*.646311;
 float angle=.207*sin(key);
 if(k==9.)angle=.067*sin(4.*key);
 if(k==8.)angle=.364*sin(key);
 mat2 twist=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
 vec2 uvWax=twist*paperMark*(k==6.?.279:(k==9.?.32:.345))+vec2(.36,.47)*key;
 vec2 uvCross=mat2(.884,.468,-.468,.884)*uvWax;
 if(k==9.)uvCross=mat2(.622,-.783,.783,.622)*uvWax;
 vec4 x=texture(waxField,uvWax);
 vec4 y=texture(waxField,uvCross*1.247+.06);
 vec4 chalk=texture(waxField,uvWax*2.014-.14);
 vec4 toothMap=texture(waxField,pix*(1./857.));
 float tooth2=.285*micro+.25*tooth+.188*grain(pix*1.96)+.167*toothMap.a+.11*wash;
 // Soft graphite, two coloured pencils and an occasional pinhole of warm paper.
 float baseLayer=.43*x.r+.205*y.r+.24*chalk.r+.125*toothMap.r;
 float marks=.421*x.g+.154*y.g+.166*chalk.g+.14*x.a+.119*y.a;
 float toothDepth=.552*tooth2+.26*chalk.a+.188*x.a;
 float paperSkip=min(1.,x.b*.726+chalk.b*.583+toothMap.b*.414);
 float pressure=.34*baseLayer+.31*marks+.35*toothDepth;
 float coat=clamp(.842+(pressure-.5)*2.176+(marks-.5)*.412-.821*paperSkip,.04,1.);
 float tone=clamp(b.a,0.,1.);
 float pigment=.952;
 if(k==8.)pigment=.983;
 if(k==1.){
   pigment=.471;
   float rub=smoothstep(.4,.606,.35*x.g+.19*x.a+.24*x.r+.22*toothDepth);
   tone=clamp(tone*(.561+.78*rub),.0,1.);
   coat*=.72+.28*rub;
 }
 if(k==2.)pigment=.79;
 if(k==3.)pigment=.858;
 if(k==6.){
    pigment=.736+.173*fib.a;
    coat=clamp(coat-.232*x.b+.508*(x.r-.5)+.262*(x.g-.5),0.,1.);
    tone=clamp(tone+.315*(x.r-.5)+.243*(y.g-.5),0.,1.);
 }
 if(k==7.){pigment=.761;coat=clamp(coat+.617*(x.r-.5),0.,1.);}
 float streak=.0;
 if(k==9.){
   pigment=.807;
   float knot=sin(key*22.+uvWax.y*53.);
   float fibreNoise=grain(vec2((a.w+.013*sin(fib.x*8.+key)+.002*knot)*191.,fib.x*3.47+key));
   streak=fibreNoise-.5;
   tone=clamp(tone*.919+.29*streak,.0,1.);
   coat=clamp(coat+.17*streak-.083*y.b,.0,1.);
 }
 float shadowLayer=smoothstep(.141,.882,tone+(baseLayer-.5)*.603+(marks-.5)*.83+(toothDepth-.5)*.91);
 float darken=clamp(.24*tone+.783*shadowLayer,0.,1.);
 
 if(k==6.)darken*=.926;
 vec3 under=mix(b.rgb,q.rgb,darken);
 vec3 c=mix(paper,under,clamp(pigment*coat+.052*tone,.0,1.));
 float scratch=(.19*(micro-.5)+.157*(tooth-.5)+.248*(chalk.a-.5)+.13*(x.g-.5)+.097*(y.g-.5));
 c+=scratch*mix(.36,1.,coat)*(.46+.55*min(1.,length(b.rgb-paperTint)*2.+darken));
 if(k==0.||k==8.||k==3.) c=mix(c,c*(.926+.048*chalk.r),darken*.81);
 if(k==4.)c=b.rgb+.04*(micro-.5);
 if(k==5.)c=mix(b.rgb,q.rgb,b.a)+.044*(micro-.5);
 // Dense irregular lower rims. A fine brown pen lives inside a more
 // diffuse register of graphite.
 vec3 e=vec3(0.);
 float nib=(1.18+.49*stroke)*weight*(1.+.3*(grain(pix*.037)-.5))*(1.- .715*smoothstep(6.,35.,lens.y));
 for(int j=0;j<8;j++){
   float th=float(j)*.78539816;
   vec2 dir=vec2(cos(th),sin(th))*(nib*lens.w/viewport);
   vec4 l=textureLod(lines,uvp+dir*.94,0.);
   vec4 m=textureLod(lines,uvp+dir*1.58,0.);
   vec4 w=textureLod(lines,uvp+dir*2.35,0.);
   e+=step(vec3(.35),abs(vec3(l.r,m.r,w.r)-a.r));
   
 }
 float outer=clamp(e.b*.28,0.,1.),inside=clamp(e.r*.64,0.,1.);
 float edge=.54*inside+.26*clamp(e.g*.5,0.,1.)+.20*outer;
 float dryL=luma(c);
 vec3 ghost=mix(paper,vec3(.55,.525,.495),clamp((.92-dryL)*.56+.025+.15*b.a,.0,.56));
 c=mix(ghost,c,q.a);
 vec3 ink=mix(penTint,penTint*vec3(.644,.536,.615),clamp(.58+weight*.14-.9*(k==1.?1.:0.),0.,1.));
 ink=mix(ink,vec3(.455,.427,.39),.88*dry);
 c=mix(c,ink,clamp(1.257*edge*(.82+.206*tooth+.146*(baseLayer-.5))*(1.-.26*dry),0.,.98));
 c=mix(c,paper,clamp(fog+.08*dry,0.,.93));
 vec2 glass=fib.gb;
 c=mix(c,vec3(.173,.097,.168),glass.x);
 c=mix(c,vec3(1.,.915,.66),.58*glass.y);
 image=vec4(c,1.);
}
