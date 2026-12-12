// Night Shift. One small boat calls across a sleeping harbour.
import {T,v,sm,lerp,step,sin,cos,pi,tau,rand,bell,beat,group,scene,oval,paint,box,patch,lathe,pipe,style,layer,wash,kind,setCamera,project,radius,W,H,dpr} from './src/ink.js';
const red='f35936/a91c2c',navy='2d5263/212339',dark='2f3342/27182c',gold='ffbe3d/c26821',milk='fff1c7/c39976',teal='358f91/244363',mint='b3eae0/689d9a',sky='88b3be/456586',lens='ffd761/ec8123',ink='382332';
style({paper:'f4ead5',pen:'4a363b',centre:v(0,1,0),sun:v(-.39,.89,.56),span:10,haze:.33});
const stroke=(g,c,pts,r=.015,weight=.65)=>pipe(g,c,pts,r,weight,7,Math.max(8,3*pts.length));
const ring=(g,c,x,y,z,r,w,pen=.75)=>{
 const m=paint(new T.TorusGeometry(r,w,9,35),c,g,pen);m.position.set(x,y,z);return m;
};
function pin(g,x,y,z,r,c,pen=.75){
 return oval(g,c,x,y,z,r,r,.24*r,pen,null,0,24)
}
function prism(g,c,x,y,z,w,h,d){
 return box(g,c,x,y,z,w,h,d,1,kind.wood)
}
const call=t=>bell(t,3.32,.092)+bell(t,3.91,.124);
const hero=group(),tug=group(hero);
function hull(rise,width,c,weight) {
 patch(tug,c,14,66,(u,a)=>{
   let b=a*tau,z=cos(b),x=sin(b),r=width*(.797+.203*Math.sqrt(u));
   return [1.16*x*r,-.21+(rise+.21)*u+.136*x*x+.049*x,.515*z*r*(1-.13*x)];
 },weight);
}
hull(.34,1,navy,1.07);
patch(tug,red,4,66,(u,a)=>{
 let x=sin(tau*a),z=cos(tau*a),r=.954+.061*u;
 return [1.16*x*r,.075+.301*u+.136*x*x+.049*x,.515*z*r*(1-.13*x)];
},1.04);
oval(tug,'ffbb68/975337',0,.389,0,1.118,.083,.504,1.03,null,kind.wood,44);
let lip=[];
for(let j=0;j<=64;j++){
 const a=tau*j/64,x=sin(a);
 lip.push([1.178*x,.38+.136*x*x+.049*x,.521*cos(a)*(1-.13*x)]);
}
stroke(tug,dark,lip,.046,1.1);
box(tug,milk,-.008,.633,0,1.345,.449,.743,1.08);
prism(tug,teal,-.007,.861,0,1.41,.071,.801);
for(let i=-1;i<=1;i++){
 const x=i*.397;
 ring(tug,'e6a64a/754422',x,.633,.392,.098,.021);
 pin(tug,x,.633,.39,.089,navy);
 pin(tug,x-.034,.676,.419,.026,milk,.19);
}
const cabin=group(tug,.223,.879,0);
box(cabin,milk,0,.253,0,.76,.498,.639);
box(cabin,red,.0,.521,0,.874,.096,.733,1.15);
for(let d of [-1,1]){
 box(cabin,teal,d*.164,.307,.323,.259,.245,.023,.723);
 stroke(cabin,'c4e8db',[[d*.164-.065,.29,.341],[d*.164+.014,.383,.341]],.009,.18);
 box(cabin,navy,.382,.305,d*.135,.019,.24,.18);
}
lathe(cabin,gold,0,.569,0,[[.074,0],[.078,.027],[.064,.087],[.04,.124],[.0,.13]],.84);
const chimney=group(tug,-.471,.87,0);
chimney.rotation.z=.126;
lathe(chimney,navy,0,0,0,[[.157,0],[.154,.08],[.121,.619],[.136,.659],[.115,.678],[0,.68]],1);
lathe(chimney,red,0,0,0,[[.139,.343],[.135,.519],[.149,.543]],.82);
lathe(chimney,gold,0,0,0,[[.135,.544],[.131,.594]],.73);
const mast=group(tug,-.874,.493,0);
stroke(mast,milk,[[0,0,0],[0,.847,0]],.017);
oval(mast,gold,0,.849,0,.042);
const pennant=group(mast,0,.819,0);
patch(pennant,red,19,4,(u,k)=>[-.456*u,(k-1)*.203*(1-u)+.056*sin(5.94*u),.062*sin(6.6*u)],.91);
const bumpers=[];
for(let d of [-1,1]){
 let x=.68*d;
 let f=group(tug,x,.477,.46);
 const r=.137;
 stroke(f,milk,[[0,0,-.037],[.022,-.059,.0],[0,-.128,.013]],.017,.72);
 ring(f,dark,0,-.226,.017,r,.052,1.07);
 ring(f,'8d8677/554f55',0,-.226,.065,r,.007,.21);
 bumpers.push(f)
}
for(let x of [-.88,.835]){
 for(let z of [-.21,.21])stroke(tug,milk,[[x,.425,z],[x,.653,z]],.013);
 stroke(tug,milk,[[x,.652,-.21],[x,.665,0],[x,.653,.21]],.016);
}
const steam=[];
for(let i=0;i<7;i++){
 let p=group();
 for(let j=0;j<4;j++)oval(p,j===1?'fef3d0/d5bcb2':'fffae0/d2ccbc',.123*cos(j*1.8),.068*sin(j*1.8),0,.151,.145,.135,.39,null,0,15);
 steam.push(p)
}
const island=group(scene,2.45,0,-1.55),tower=group(island,0,.346,0);
oval(island,'547379/344258',0,.091,0,1.542,.391,1.036,.97,null,1,47);
for(let i=0;i<22;i++){
 const a=tau*i/22, h=rand(.173,.38);
 let m=oval(island,i%2?'93a5a4/47556b':'7a9698/404b64',1.346*sin(a),.048,.8*cos(a),rand(.191,.367),h,.3,1.03,q=>{q.x+=.19*q.y;q.y*=1+q.x*.12},1,14);
 m.rotation.set(.21,.462*cos(a),rand(-.52,.52));
}
const wall=(c,y1,y2,r0,r1,wt=.974)=>lathe(tower,c,0,0,0,[[r0,y1],[r1,y2]],wt,56);
wall(navy,0,.154,.82,.815);
wall(milk,.154,.83,.75,.684);
wall(red,.83,1.462,.687,.604);
wall(milk,1.462,2.478,.604,.512);
wall(red,2.478,2.682,.514,.50);
for(let j=0;j<3;j++){
 let ang=[-.896,.047,.91][j],f=group(tower);f.rotation.y=ang;
 box(f,'54868b/223949',0,.386,.726,.236,.49,.07);
 oval(f,'54868b/223949',0,.601,.722,.12,.112,.04,.76);
 pin(f,.068,.385,.783,.018,gold);
 ring(f,navy,.0,1.123,.645,.118,.023);
 pin(f,0,1.123,.65,.104,lens)
}
const face=group(tower,0,1.967,0);face.rotation.y=-.39;
const eyes=[];
for(let d of [-1,1]){
 let a=group(face,d*.225,0,.51);a.rotation.y=d*.36;
 let lid=stroke(a,ink,[[-.106,0,.043],[0,-.058,.043],[.106,0,.043]],.021);
 let eye=group(a);
 oval(eye,'fffbe0/d8b597',0,0,.028,.13,.159,.053,.958,null,5,32);
 let pupil=group(eye);
 oval(pupil,'321d2c',0,0,.083,.072,.087,.018,.631,null,4,24);
 pin(pupil,-.022,.038,.102,.021,'fff8da',.14);
 oval(a,'f78563/e65534',d*.095,-.188,.026,.086,.038,.023,.32);
 eyes.push({lid,eye,pupil});
}
stroke(face,'582f31',[[-.083,-.154,.572],[0,-.213,.591],[.083,-.154,.572]],.014);
wall(navy,2.606,2.743,.549,.724);
wall(dark,2.743,2.803,.733,.733);
const rail=[];
for(let i=0;i<=22;i++){
 const a=tau*i/22,dx=.721*sin(a),dz=.721*cos(a);
 rail.push([dx,3.095,dz]);
 if(i!==22)stroke(tower,navy,[[dx,2.799,dz],[dx,3.095,dz]],.013,.55)
}
stroke(tower,navy,rail,.022,.79);
const globe=group(tower,0,3.213,0);
const globeOff=oval(globe,'81c1be/386387',0,0,0,.37,.426,.37,.81,null,5,34);
const globeOn=oval(globe,'ffed98/f39416',0,0,0,.372,.427,.372,.792,null,5,34);
for(let j=0;j<8;j++){
 const a=tau*j/8,x=.408*sin(a),z=.408*cos(a);
 stroke(tower,navy,[[x,2.8,z],[x,3.615,z]],.022);
}
wall(navy,3.596,3.67,.515,.591);wall(red,3.67,4.04,.592,.065);
oval(tower,gold,0,4.055,0,.083);
stroke(tower,navy,[[0,4.06,0],[0,4.328,0]],.014);
const breeze=group(tower,0,4.298,0);
patch(breeze,'f9bd3b/b87922',19,4,(u,k)=>[-.49*u,(k-1)*.199*(1-u)+.04*sin(7*u),.07*sin(u*6)],.747);
const lamp=t=>sm(5.37,5.646,t)-.59*bell(t,5.7,.063);
const boatX=t=>-5.23+.802*t-.057*Math.log1p(Math.exp(10*(t-4.64)))+.11*sin(1.56*t);
export function pose(t){
 const travel=sm(.51,4.5,t),last=sm(5.363,8.88,t),x=boatX(t);
 hero.position.set(x,.014+.055*sin(4.2*t)-call(t)*.052,0);
 tug.rotation.set(.038*sin(3.89*t),-.25+.104*sin(t*.75),.061*sin(3.33*t)+.068*call(t));
 for(let i=0;i<2;i++)bumpers[i].rotation.z=-.15*sin(3.33*t+i*.39)+.16*call(t);
 pennant.rotation.y=sin(6*t)*.485;
 breeze.rotation.y=sin(7*t)*.43;
 for(let i=0;i<steam.length;i++){
   let q=(t*.682+i/steam.length)%1;
   const past=t-q/.682;
   let pt=v(-.471-.679*sin(.126),.87+.679*cos(.126),0);
   pt.applyEuler(new T.Euler(.038*sin(3.89*past),-.25+.104*sin(past*.75),.061*sin(3.33*past)+.068*call(past)));
   pt.add(v(boatX(past)-q*.782-.089*sin(q*pi*2),.014+.055*sin(4.2*past)-.052*call(past)+q*(1.108+.52*call(past)),0));
   steam[i].position.copy(pt);
   steam[i].scale.setScalar(.006+(.41+.82*q)*sin(q*pi)**.74);
 }
 const rise=sm(4.12,4.59,t)*(1-bell(t,4.994,.064))*(1-bell(t,8.08,.079));
 for(let{eye,lid,pupil} of eyes){
   lid.visible=rise<.14;eye.visible=!lid.visible;eye.scale.y=Math.max(.02,rise);
   pupil.position.set(-.047+.022*sm(5.6,6.7,t),-.036+.051*sm(6.6,8.9,t),0)
 }
 globeOn.visible=lamp(t)>.48;globeOff.visible=!globeOn.visible;
 const at=v(lerp(x+.346,.43,travel)-.305*last,lerp(.91,2.098,travel)-last*.047,-travel*.61);
 setCamera(at,4.824+travel*5.389+last*.381,.137+.033*travel,-.252+.298*travel+.064*last,.009*sin(t*1.413),33);
 seaPose(t)
}


// Worn blue paper in the distance. Strokes use the surface of each object.
function gradient(mesh,lo,hi,axis,start,end){
 const p=mesh.geometry.attributes, C=a=>[0,2,4].map(i=>parseInt(a.slice(i,i+2),16)/255);
 for(let key of ['tint','tone']){
  const a=C(lo[key==='tone'?1:0]),b=C(hi[key==='tone'?1:0]);
  for(let i=0;i<p.position.count;i++){
   const u=sm(start,end,p.position.getComponent(i,axis));
   p[key].setXYZ(i,...a.map((x,j)=>lerp(x,b[j],u)))
  }
 }
}
const back=paint(new T.PlaneGeometry(75,52,1,96),sky,scene,0,kind.wax);back.position.z=-18;
gradient(back,['ffe7b6','f4a367'],['4e76a5','384c81'],1,.3,11.19);
const sea=patch(scene,teal,94,12,(u,k)=>[k*48-24,-.018,7-23*u],.58,kind.water);
gradient(sea,['365579','283152'],['6cc7c8','2e718e'],2,-11.,2.2);
const moon=group(scene,-4.27,4.72,-6.6);
pin(moon,0,0,0,.641,'ffdc78/edac39',1.02);
for(let j=0;j<11;j++){
 let a=j*2.4,d=.5*Math.sqrt(j/11);
 pin(moon,.9*d*cos(a),d*sin(a),.157,rand(.026,.086),'ffd870/e4a03b',.12);
}
for(let j=0;j<15;j++){
 let a=tau*j/15;
 stroke(moon,'f4b241',[[.738*cos(a),.738*sin(a),0],[.864*cos(a),.864*sin(a),0]],j%2?.011:.018,.29);
}
function cloud(x,y,z,size){
 let o=group(scene,x,y,z);o.scale.setScalar(size);
 const pts=[];
 for(let i=0;i<=70;i++){
   let u=i/70;
   let h=.062+.39*bell(u,.331,.121)+.254*bell(u,.561,.091)+.19*bell(u,.148,.067)+.121*bell(u,.831,.062);
   pts.push([u*2.93-1.465,h*sin(pi*u)**.163])
 }
 let sh=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));sh.closePath();
 paint(new T.ShapeGeometry(sh),'fff1cc/c79b97',o,.887);
 stroke(o,'b07370',[[-.937,-.09,.022],[.674,-.09,.022]],.009,.31)
}
cloud(-6.02,3.591,-7.04,.91);cloud(-2.23,2.91,-6.27,1.35);
cloud(.56,4.93,-7.9,1.06);cloud(5.757,3.298,-6.3,1.27);cloud(-11.3,2.251,-6.8,1.716);
const stars=Array.from({length:63},()=>[v(rand(-14,10),rand(1.92,6.2),rand(-7.3,-6.8)),rand(.019,.089),rand(0,7)]);
const ridge=(z,hh,c,seed)=>{
 patch(scene,c,128,1,(u,j)=>{
   let x=(u-.5)*45;
   return [x,-.107+j*(hh+.16*sin(x*1.871)+.18*cos(x*.67+seed)+.226*sin(x*1.105+seed*3)),z];
 },.752);
};
ridge(-12.74,1.618,'a1a3bd/606493',.582);
ridge(-10.62,.935,'7394a3/5f7398',1.71);
ridge(-8.96,.517,'62838a/3f6966',.341);
const village=group();
function house(x,y,z,s,roof){
 const a=group(village,x,y,z);a.scale.setScalar(s);a.rotation.y=rand(-.417,.269);
 box(a,'fce5c9/bc7960',0,.381,0,.83,.767,.66,.673);
 paint(new T.ExtrudeGeometry(new T.Shape([[-.46,.734],[0,1.059],[.46,.734]].map(([x,y])=>new T.Vector2(x,y))),{depth:.762,bevelEnabled:false}).translate(0,0,-.381),roof,a,.863);
 box(a,roof,-.234,.962,0,.106,.383,.16,.626);
 for(let d of [-1,1]){
   layer(2);
   box(a,'ffcf56/bf723a',d*.204,.469,.346,.142,.183,.061,.957);
   layer(0)
 }
 box(a,navy,0,.163,.356,.166,.362,.092,.823)
}
for(let i=0;i<19;i++){
 let x=-13.1+i*1.183;
 if(x>-.92&&x<4.46)continue;
 house(x,.083+rand(0,.135),-7.62,rand(.563,1.134),i%3?'af5444/763959':navy)
}
for(let j=0;j<68;j++){
 const x=-15+j*.462,r=rand(.161,.382);
 if(x>-.7&&x<3.71)continue;
 oval(village,j%4?teal:navy,x,.091,-7.148,r,r*.685,r*.623,.411,null,0,9)
}
// Irregular scallops and fine crests leave open water for reflections.
const waves=[],wakes=[];
for(let i=0;i<156;i++){
 let x=rand(-11,8),z=rand(-6.7,4.9),h=rand(.041,.176),l=rand(.24,1.46);
 if(z>-.87&&z<.537)h*=.47;
 let g=group(scene,x,-.01,z);
 let path=u=>Math.max(.0,sin(pi*u))**1.48*(1+.163*sin(3*pi*u));
 patch(g,i%4?'489caa/336c88':'719fb0/31567a',13,1,(u,k)=>[l*(u-.5),-.036+k*(.039+h*path(u)),0],.52,3);
 if(i%3!==1)stroke(g,i%2?'c2e9de':'fff2cf',Array.from({length:8},(_,m)=>{const u=.142+m*.09;return [l*(u-.5),h*path(u)+.002,.01]}),.009,.19);
 waves.push([g,x,rand(0,pi*2)])
}
for(let i=0;i<23;i++){
 let f=group();oval(f,i%2?'f3f4da':'b3e3dc',0,0,0,.178,.034,.084,.392,null,0,13);
 wakes.push(f)
}
const marine=group(scene,-3.15,.003,1.344);
lathe(marine,red,0,0,0,[[.129,-.164],[.239,.009],[.17,.175],[.088,.239],[.072,.413],[0,.433]],.858);
lathe(marine,milk,0,0,0,[[.192,.132],[.164,.194],[.121,.218]],.615);
ring(marine,navy,0,.47,0,.069,.023);
function seaPose(t){
 for(let [g,x,f] of waves){
  g.scale.y=1+.394*sin(f+t*2.61);g.position.x=x+.093*cos(f+1.652*t);
 }
 for(let i=0;i<wakes.length;i++){
  const u=(i/wakes.length+t*1.456)%1,p=wakes[i];
  p.position.set(boatX(t)+.996-u*2.813,.041+.063*sin(pi*u)+.029*sin(7*t+i),.177+.4*sin(u*2.774)+.023*cos(3*i+t));
  p.scale.set(1.177,.91+.29*sin(11*t+i),1).multiplyScalar(Math.sqrt(sin(pi*u)));
 }
 marine.position.y=.021+.045*sin(3.682*t);marine.rotation.z=.093*sin(3*t)-.283*bell(t,3.213,.263);
 wash(2,sm(5.66,6.48,t))
}
function sparkle(c,x,y,r,col){
 c.beginPath();c.moveTo(x,y-r*1.46);
 for(let i=0;i<4;i++){
   let a=i*pi/2;
   c.quadraticCurveTo(x+.16*r*(cos(a)+sin(a)),y+.16*r*(sin(a)-cos(a)),x+r*cos(a),y+r*1.46*sin(a));
 }
 c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#a06642';c.lineWidth=.61*dpr;c.stroke()
}
export function finish(t,c) {
 const centre=globe.getWorldPosition(v()),[gx,gy]=project(centre),r=radius(centre,.4);
 const strength=lamp(t);
 for(let [p,w,f] of stars){
   const [x,y]=project(p);
   if(y>.47*H||x<.007*W||x>.992*W||x>gx-1.69*r&&x<gx+1.69*r)continue;
   const phase=.5+.5*sin(t*3.8+f),sz=radius(p,w)*(.312+phase*.886);
   c.globalAlpha=.6+.36*phase;
   sparkle(c,x,y,sz,'#fff4b2')
 }
 c.globalAlpha=1;
 const source=chimney.localToWorld(v(0,.71,0)),[sx,sy]=project(source);
 for(let at of [3.32,3.91]){
   const u=step(at-.03,at+.48,t);
   if(!u||u===1)continue;
   for(let j=0;j<3;j++){
    c.save();c.translate(sx,sy);c.rotate(-.93+.42*j);
    c.globalAlpha=sin(pi*u);c.beginPath();c.moveTo(r*(.56+u*.73),0);c.lineTo(r*(1.41+u*.74),0);
    c.strokeStyle='#613839';c.lineWidth=dpr*5.86;c.lineCap='round';c.stroke();c.strokeStyle='#ffdb76';c.lineWidth=dpr*3.116;c.stroke();c.restore()
   }
 }
 if(strength<.001)return;
 const [bx,by]=project(cabin.localToWorld(v(0,.651,0)));
 const target=Math.atan2(by-gy,gx-bx);
 const theta=lerp(-.077,target,sm(5.462,6.938,t))-(target+.097)*sm(7.1,8.865,t);
 const response=sm(6.675,7.01,t);
 c.save();c.translate(gx,gy);c.rotate(-theta);
 const end=(-.95*W)*sm(5.359,5.936,t);
 const cone=c.createLinearGradient(0,0,Math.min(-1,end),0);
 for(let [f,col] of [[0,'#fff6b2'],[.27,'#ffeaa3'],[1,'#ffd67300']])cone.addColorStop(f,col);
 c.fillStyle=cone;c.globalAlpha=(.55-.118*response)*strength;
 c.beginPath();c.moveTo(0,-.476*r);c.lineTo(end,.17*end);c.lineTo(end,-.17*end);c.lineTo(0,.476*r);c.closePath();c.fill();
 c.restore();
 c.save();
 let halo=c.createRadialGradient(gx,gy,0,gx,gy,2.98*r);
 halo.addColorStop(0,'#ffffe8');halo.addColorStop(.187,'#ffea77');halo.addColorStop(.4,'#ffb93388');halo.addColorStop(1,'#ffdf5100');
 c.globalAlpha=strength*.913;c.fillStyle=halo;c.fillRect(gx-3*r,gy-3*r,6*r,6*r);
 sparkle(c,gx,gy,.53*r,'#ffffdc');c.restore();
 if(response>0){
  c.save();c.globalAlpha=response;
  const glow=c.createRadialGradient(bx,by,0,bx,by,r);
  glow.addColorStop(0,'#fff7a0');glow.addColorStop(.26,'#ffbd50bf'); glow.addColorStop(1,'#f5843100');
  c.fillStyle=glow;c.fillRect(bx-r,by-r,2*r,2*r);
  sparkle(c,bx,by,(.205+.239*bell(t,7.08,.205))*r,'#fffad1');c.restore()
 }
 for(let i=0;i<24;i++){
  const u=i/24,p=v(1.961-u*.6+.471*sin(i*1.196+t*1.03),.102,-.307+u*3.051);
  const [x,y]=project(p);
  c.save();c.globalAlpha=sm(5.61,6.28,t)*(.61+.37*cos(t*5+i*2.59))*(1-.54*u);
  if(i%6===0)sparkle(c,x,y,r*.145,'#fff7c6');
  else {c.fillStyle=i%3?'#fff3b4':'#ffc43a';c.beginPath();c.ellipse(x,y,r*(.12+.33*(1-u)),r*.023,0,0,tau);c.fill()}
  c.restore()
 }
}
