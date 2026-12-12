// A seamless sheet of pressure marks. A stroke is made once, not regenerated per frame.
// Red carries broad rubbed areas, green the broken point of a crayon, blue the paper
// scratched through the colour and alpha a second, shorter pass over the first layer.
import {T} from './math.js';
export function waxTexture(){
 let state=41529;
 const next=()=> (state=state*16807%2147483647)/2147483647;
 const size=1024,mask=size-1;
 const bytes=new Uint8Array(size*size*4);
 function strokes(j,num,l,w,skew){
   const bed=new Float32Array(size*size);
   for(let k=0;k<num;k++){
     let x=next()*size,y=next()*size|0;
     let length=(.4+next()*1.2)*l|0,width=w*(.37+1.05*next()),sign=j===2?1:(next()>.52?1:-1);
     const slope=(next()-.5)*skew,curve=(next()-.5)*.97*skew,load=(.19+next()*.96)*sign;
     let tip=.37+next()*.55;
     for(let b=0;b<length;b++){
       let u=b/length,t=u*(1-u)*4;
       tip=.83*tip+.18*next();
       x+=slope+(u-.5)*curve+.29*(next()-.5);
       let wth=width*(.38+.31*t+.494*tip),lo=Math.floor(x-wth),hi=Math.ceil(x+wth);
       let at=((y+b)&mask)*size,amount=load*(.31+.96*tip)*Math.sqrt(t);
       for(let col=lo;col<=hi;col++){
         const z=(col-x)/wth;
         bed[at+(col&mask)]+=Math.max(0,1-z*z)*amount;
       }
     }
   }
   let sum=0,sq=0;
   for(let x of bed){sum+=x;sq+=x*x}
   const mean=sum/bed.length,dev=Math.sqrt(sq/bed.length-mean*mean);
   for(let i=0;i<bed.length;i++){
     const tone=(bed[i]-mean)/dev;
     bytes[i*4+j]=Math.round(255*Math.min(1,Math.max(0,j===2?(tone-.08)*.184:.5+.192*tone)));
   }
 }
 strokes(0,6912,95,6.78,.225);
 strokes(1,47836,38,1.8,.314);
 strokes(2,4933,24,1.73,.396);
 strokes(3,80637,13,1.5,.628);
 const tex=new T.DataTexture(bytes,size,size,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.needsUpdate=true;
 return tex;
}
