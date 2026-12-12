import {T,scene,group,oval,pipe,box,patch,paint,kind,v,style,setCamera,sm} from './src/ink.js';
// Construct your cast and set here, once. Use one unit for a medium prop.
export function pose(seconds) {
  // Set absolute positions, joint angles and lens from the same clock.
  setCamera(v(0,0,0), 6, .16, 0);
}
// Optional export function finish(seconds,ctx) for titles, glints or a licensed vector mark.
