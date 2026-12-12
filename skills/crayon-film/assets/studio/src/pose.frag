uniform vec3 lightDir, contact;
uniform float contactRadius;
uniform float clock, wash[16];
uniform sampler2D shadows;
in vec3 world,nor,pale,deep,coord;
flat in vec4 pen; in vec4 sunUV;
in vec2 st;
in float dist;
layout(location=0) out vec4 baseOut;
layout(location=1) out vec4 pencilOut;
layout(location=2) out vec4 outlineOut;
layout(location=3) out vec4 fibreOut;
float shade(){
 vec3 p=sunUV.xyz*.5+.5;
 if(any(lessThan(p,vec3(.0))) || any(greaterThan(p,vec3(1.))))return 0.;
 float strength=0.;
 for(int i=0;i<12;i++){
   float angle=float(i)*2.399963;
   vec2 displace=vec2(cos(angle),sin(angle))*sqrt((float(i)+.42)/12.)*4.81/3072.;
   float z=texture(shadows,p.xy+displace).x;
   strength+=smoothstep(.00073,.00202,p.z-z);
 }
 return strength/12.;
}
void main(){
 int row=int(pen.z+.01);
 vec3 n=normalize(nor);
 float f=dot(n,normalize(lightDir));
 float shadow=shade();
 float k=pen.y;
 float s=clamp(.377-.436*f+.427*shadow,0.,1.);
 float ground=st.x;
 float wet=wash[row];
 vec3 color=pale,dark=deep;
 if(k==1.) {s=clamp(1.15-st.y*1.885+.158*sin(st.x*18.+pen.w)+.321*shadow,.0,1.);}
 if(k==2.) {s=.064+.062*(1.-n.y)+.31*shadow;}
 if(k==3.) {s=.092+.362*shadow+.184*pow(abs(sin(world.x*11.+world.z*29.+clock*2.)),8.);}
 if(k==4.) s=0.;
 if(k==6.){
   float rough=.48*sin(4.73*world.x+1.36*world.z)+.27*sin(world.x*8.1-7.71*world.z)+.25*cos(12.74*world.z);
   ground=.45+.35*rough;
   s=clamp(.124+.513*shadow+.096*rough,0.,1.);
 }
 if(k==8.) {s=clamp(.316-.363*f+.397*shadow+.357*pow(max(0.,1.-st.x),2.),0.,1.);}
 if(k==9.){
   float rim=pow(2.*abs(fract(st.y)-.5),6.);
   float seam=pow(2.*abs(fract(st.x)-.5),10.);
   s=clamp(.20+.12*(.5+.5*cos(pen.w*43.13))+.189*seam+.24*shadow+.26*rim-.18*f,0.,1.);
 }
 if(k==7.) {s=.335+.26*sin(4.*coord.x+1.1*sin(2.1*coord.y)+sin(2.4*coord.x+coord.y*4.));}
 baseOut=vec4(color,s);
 pencilOut=vec4(dark,wet);
 outlineOut=vec4(pen.w,pen.x+3.*k,dist,0.);
 // Keep pigment bound to each object.
 vec2 axes=vec2(dot(coord.xy,vec2(.852,-.526)),dot(coord.xy,vec2(.526,.852)));
 if(k==9.)axes=vec2(coord.y,coord.x);
 outlineOut.w=axes.x;
 // Project a penumbra on actual receivers, including stepped surfaces.
 vec3 rel=(world-contact)*(.204/max(.0001,contactRadius));
 float castAO=0., pool=0.;
 if(contactRadius>0. && dot(rel,rel)<4. && rel.y<0.){
   float h=max(-rel.y-.198,0.);
   float gate=smoothstep(.045,.128,-rel.y)*(1.-smoothstep(.54,1.72,h));
   float len=length(rel.xz-vec2(.34,-.238)*(-rel.y));
   float rt=length(rel.xz);
   castAO=gate*(.245*(1.-smoothstep(.084,.259+.095*h,len))/(1.+4.52*h)
        +.35*(1.-smoothstep(.018,.151+.15*h,rt))/(1.+16.*h));
   // The glass concentrates a crescent of warm light just behind its contact patch.
   float dd=length(rel.xz-vec2(.084,-.04));
   pool=gate*(1.-smoothstep(0.,.055,abs(dd-.111)))*smoothstep(.105,.186,rt)/(1.+11.*h);
 }
 fibreOut=vec4(axes.y,castAO,pool,ground);
}
