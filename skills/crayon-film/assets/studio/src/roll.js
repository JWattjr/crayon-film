import {T,v} from './math.js';

// Integrate in the world frame once, then sample in any order. A contact supplies
// the outward unit normal. For flight supply null. A launch impulse can replace
// inherited angular velocity with a vector in radians per second.
export function rolling({position,normal=()=>v(0,1,0),radius,seconds,hz=600,
                          initial=new T.Quaternion(),impulse=()=>null}){
 if(!(radius>0&&seconds>0&&hz>0)) throw Error('Positive radius, seconds and hz required');
 const q=initial.clone(),track=[q.clone()],turn=new T.Quaternion(),w=v();
 let p0=position(0).clone();
 for(let i=1;i<=Math.ceil(seconds*hz);i++){
   const t=(i-.5)/hz, p1=position(i/hz).clone(), n=normal(t), kick=impulse(t,1/hz);
   if(n)w.crossVectors(n.clone().normalize(),p1.clone().sub(p0)).multiplyScalar(hz/radius);
   if(kick)w.copy(kick);
   const speed=w.length();
   if(speed>1e-9)q.premultiply(turn.setFromAxisAngle(w.clone().normalize(),speed/hz)).normalize();
   track.push(q.clone());p0=p1;
 }
 return t=>{
   let x=Math.min(seconds*hz,Math.max(0,t*hz)),i=Math.min(track.length-2,Math.floor(x));
   return track[i].clone().slerp(track[i+1],x-i);
 };
}
