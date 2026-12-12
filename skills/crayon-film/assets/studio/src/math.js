import * as T from '../vendor/three.module.js';
export {T};
export const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos, v=(...a)=>new T.Vector3(...a);
export const sat=x=>Math.max(0,Math.min(1,x)), lerp=(a,b,t)=>a+(b-a)*t, step=(a,b,x)=>sat((x-a)/(b-a)), sm=(a,b,x)=>{let f=step(a,b,x);return f*f*(3-2*f)}, bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2)), beat=(x,t,d)=>{let u=step(t,t+d,x);return 4*u*(1-u)};
export function noise(n){let x=sin(n*77.13+212.7)*1785.137;return x-Math.floor(x)}
