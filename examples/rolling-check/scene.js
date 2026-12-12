// One circumference in two seconds. The painted star travels with the ball.
import {T,v,oval,group,box,pipe,patch,paint,contact,scene,style,rand,setCamera,kind,pi,tau,cos,sin} from './src/ink.js'
import {rolling} from './src/roll.js'
const r=.52
const track=t=>v((t-1)*pi*r,r,0)
const turn=rolling({position:track,radius:r,seconds:2})
style({paper:'fff2d6',centre:v(0,0,0),span:6,haze:.69})
box(scene,'e8aa63/9b492d',0,-.165,0,6,.33,1.31,1,kind.wood)
box(scene,'d1b570/795132',0,-.38,-1.61,10,.59,1.92,.7,kind.earth)
for(let i=0;i<24;i++){
 const stem=group(scene,rand(-3.55,3.55),-.12,rand(-2.09,-.75))
 const h=rand(.51,1.89),lean=rand(-.3,.3),u=rand(.1,.224)
 pipe(stem,'82ac59/456838',[[0,0,0],[lean*.4,h*.5,0],[lean,h,0]],.015,.54)
 for(let d of [-1,1]){
   patch(stem,'92b947/376749',11,5,(a,b)=>[lean*.32+d*.36*a,.34*h+a*.32+.056*sin(a*pi)*sin(b*pi),sin(a*pi)*(b-.5)*.26],.51,kind.petal)
 }
 const flower=group(stem,lean,h,0)
 flower.rotation.set(rand(-.52,.05),rand(-1.07,.94),rand(0,pi))
 const wax=['ff9443/c13e1c','fff6da/e2a738','ffcd2b/d86a13'][i%3]
 for(let j=0;j<8;j++){
  let petal=group(flower);petal.rotation.z=tau*j/8
  patch(petal,wax,13,6,(a,b)=>[(b-.5)*u*.77*sin(a*pi)**.48,a*u,u*(.24*a*a-.12*sin(b*pi)*sin(a*pi))],.598,kind.petal)
 }
 oval(flower,'f3ab22/9e3622',0,0,.037,.38*u,.38*u,.28*u,.72)
}
const ball=group()
oval(ball,'27b39e/104477',0,0,0,r,r,r,1.12,null,kind.wax,60)
const edge=[]
for(let i=0;i<10;i++){
 let a=i*pi/5,d=i%2?.097:.207
 edge.push(v(d*sin(a),d*cos(a),0))
}
const stamp=group(ball)
stamp.rotation.y=.48
patch(stamp,'ffea83/ed9325',40,14,(u,f)=>{
 let t=u*10,i=Math.floor(t)
 const p=edge[i%10].clone().lerp(edge[(i+1)%10],t-i).multiplyScalar(f)
 p.z=Math.sqrt((r+.002)**2-p.lengthSq())
 return p
},.8,kind.enamel)
export function pose(t){
 ball.position.copy(track(t))
 ball.quaternion.copy(turn(t))
 contact(ball.position,r)
 setCamera(v(0,.63,0),4.98,.237,.03)
}
