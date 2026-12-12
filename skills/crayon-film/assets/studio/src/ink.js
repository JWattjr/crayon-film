import {waxTexture} from './wax.js';
// Four buffers record a printing plate. Locations are anchored to the moving object.
import {T,pi,tau,sin,cos,v,sat,lerp,step,sm,bell,beat,noise} from './math.js';
export {T,pi,tau,sin,cos,v,sat,lerp,step,sm,bell,beat,noise};
let seed=72653;export function rand(a=0,b=1){seed=seed*16807%2147483647;return lerp(a,b,seed/2147483647)}
export const params=new URLSearchParams(location.search), W=+(params.get('w')||1280), H=+(params.get('h')||720), dpr=Math.min(W,H)/1080;
export const sheet=document.querySelector('#print');sheet.width=W; sheet.height=H;
export const ctx=sheet.getContext('2d',{alpha:false});
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,W/H,.045,250);
const gl=new T.WebGLRenderer({alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
gl.setSize(W,H,false);
const gpu=gl.getContext();
if(!gpu.getExtension('EXT_color_buffer_float')||gpu.getParameter(gpu.MAX_DRAW_BUFFERS)<4)
 throw Error('WebGL2 needs floating point colour buffers and four draw buffers');
const dev=gpu.getExtension('WEBGL_debug_renderer_info');
export const renderer=dev?gpu.getParameter(dev.UNMASKED_RENDERER_WEBGL):gpu.getParameter(gpu.RENDERER); gl.setClearColor(0,0);gl.sortObjects=false;
const nearest=T.NearestFilter;
const target=new T.WebGLRenderTarget(W,H,{count:4,type:T.HalfFloatType,minFilter:nearest,magFilter:nearest});
target.textures[0].type=T.UnsignedByteType;target.textures[2].type=T.FloatType;
const lightCam=new T.OrthographicCamera(-13,13,13,-13,.1,52);

const shadow=new T.WebGLRenderTarget(3072,3072,{minFilter:nearest,magFilter:nearest,depthTexture:new T.DepthTexture(3072,3072,T.UnsignedIntType)});
const depth=new T.MeshDepthMaterial({side:T.DoubleSide});depth.colorWrite=false;
const load=async n=>{let r=await fetch(new URL(n,import.meta.url));if(!r.ok)throw Error(n);return r.text()};
const uni={contact:{value:v()},contactRadius:{value:0},lightDir:{value:v()},shadows:{value:shadow.depthTexture},light:{value:new T.Matrix4().multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse)},wash:{value:Array(16).fill(1)},clock:{value:0},lens:{value:new T.Vector4(W,1,1,1)}};
const uniforms={...uni,viewport:{value:new T.Vector2(W,H)},paperTint:{value:v(.932,.909,.854)},penTint:{value:v(.296,.237,.202)},presence:{value:.85},waxField:{value:waxTexture()},base:{value:target.textures[0]},details:{value:target.textures[1]},lines:{value:target.textures[2]},fibre:{value:target.textures[3]}};
const layout={glslVersion:T.GLSL3,side:T.DoubleSide};
const material=new T.ShaderMaterial({...layout,uniforms:uni,vertexShader:await load('pose.vert'),fragmentShader:await load('pose.frag')});
const post=new T.ShaderMaterial({...layout,uniforms,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:await load('pencil.frag'),depthTest:false,depthWrite:false});
const plate=new T.Mesh(new T.PlaneGeometry(2,2),post);plate.frustumCulled=false;
export function style({paper='eee8da',pen='4b3c34',haze=.85,sun=v(-.48,.95,.48),centre=v(),span=12}={}){
 uniforms.paperTint.value.fromArray(rgb(paper));uniforms.penTint.value.fromArray(rgb(pen));uniforms.presence.value=haze;
 uni.lightDir.value.copy(sun).normalize();
 lightCam.position.copy(centre).addScaledVector(uni.lightDir.value,span*2);
 Object.assign(lightCam,{left:-span,right:span,top:span,bottom:-span,far:span*5});
 lightCam.lookAt(centre);lightCam.updateProjectionMatrix();lightCam.updateMatrixWorld();
 uni.light.value.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse);
}
style();
export const setCamera=(at,distance,angle,yaw,roll=0,fov=33)=>{
 camera.fov=fov;camera.updateProjectionMatrix();
 camera.position.copy(at).add(v(sin(yaw)*cos(angle),sin(angle),cos(yaw)*cos(angle)).multiplyScalar(distance));
 camera.lookAt(at);camera.rotateZ(roll);camera.updateMatrixWorld();
 uni.lens.value.set(W,distance,2*Math.tan(pi*fov/360),dpr);
};
export function project(p){let q=p.clone().project(camera);return [(1+q.x)*W/2,(1-q.y)*H/2]}
export function radius(p,r){return H*r/(-p.clone().applyMatrix4(camera.matrixWorldInverse).z*uni.lens.value.z)}
setCamera(v(),6,.16,0);
export function wash(index,fraction){uni.wash.value[index]=sat(fraction)}
export function contact(centre,radius=0){if(centre)uni.contact.value.copy(centre);uni.contactRadius.value=radius}
export function print(t){
 uni.clock.value=t;
 scene.updateMatrixWorld();scene.overrideMaterial=depth;
 gl.setRenderTarget(shadow);gl.render(scene,lightCam);scene.overrideMaterial=null;
 gl.setRenderTarget(target);gl.render(scene,camera);
 gl.setRenderTarget(null);gl.render(plate,camera);
 ctx.drawImage(gl.domElement,0,0);
}
// Pick a colour pair, nib weight, material and optional reveal group.
export const kind=Object.freeze({wax:0,stone:1,porcelain:2,water:3,ink:4,enamel:5,earth:6,bark:7,petal:8,wood:9});
export let level=0;
export const layer=n=>{if(!Number.isInteger(n)||n<0||n>15)throw Error("Layer must be 0..15");level=n};
let id=0;
export function group(p=scene,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
export function rgb(col){if(!/^#?[0-9a-fA-F]{6}$/.test(col))throw Error('Use six hex digits per colour: '+col);let n=parseInt(col.replace('#',''),16);return [(n>>16)/255,((n>>8)&255)/255,(n&255)/255]}
export function paint(geo,col,parent,weight=1,kind=0){
 if(!geo.attributes.normal)geo.computeVertexNormals();
 if(!geo.attributes.uv)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
 const m=new T.Mesh(geo,material);
 const [a,b]=col.split('/'),c=rgb(a),s=b?rgb(b):c.map((x,i)=>Math.min(x*.85,x*x*.79+[.14,.082,.11][i]));
 const count=geo.attributes.position.count;
 geo.setAttribute('anchor',new T.BufferAttribute(new Float32Array(count*3),3));
 const data=new Float32Array(count*10); const key=++id;
 const fields=[...c,...s,Math.min(2.95,Math.max(0,weight)),kind,level,key];
 for(let i=0;i<count;i++)data.set(fields,i*10);
 const inter=new T.InterleavedBuffer(data,10);
 for(let [n,w,o] of [['tint',3,0],['tone',3,3],['info',4,6]])geo.setAttribute(n,new T.InterleavedBufferAttribute(inter,w,o));
 (parent||scene).add(m);return m;
}
export function oval(p,col,x,y,z,w,h=w,d=w,pen=1,deform=null,kind=0,N=0){
 let n=N||(Math.max(w,h,d)>.26?32:Math.max(w,h,d)>.1?18:10),geo=new T.SphereGeometry(1,n,Math.max(7,n*.68|0));
 if(deform){let ar=geo.attributes.position,q=v();for(let i=0;i<ar.count;i++){q.fromBufferAttribute(ar,i);deform(q);ar.setXYZ(i,q.x,q.y,q.z)}geo.computeVertexNormals()}
 geo.scale(w,h,d);let m=paint(geo,col,p,pen,kind);m.position.set(x,y,z);return m;
}
export function pipe(p,col,points,r,pen=.87,sides=8,n=0,kind=0){
 const pts=points.map(x=>x.isVector3?x:v(...x)),curve=new T.CatmullRomCurve3(pts);
 const detail=n||Math.max(5,pts.length*3);
 const shape=new T.TubeGeometry(curve,detail,typeof r==='number'?r:1,sides,false);
 if(typeof r!=='number'){const ar=shape.attributes.position,q=v();for(let i=0;i<=detail;i++){
   const u=i/detail,o=curve.getPointAt(u);
   for(let j=0;j<=sides;j++){let k=i*(sides+1)+j;q.fromBufferAttribute(ar,k).sub(o).multiplyScalar(r(u)).add(o);ar.setXYZ(k,q.x,q.y,q.z)}
 }shape.computeVertexNormals()}
 return paint(shape,col,p,pen,kind);
}
export function lathe(p,col,x,y,z,profile,pen=1,n=28,kind=0){let m=paint(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n),col,p,pen,kind);m.position.set(x,y,z);return m}
export function geom(xyz,ix,uv=null){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(ix)geo.setIndex(ix);geo.computeVertexNormals();return geo;
}
// Pack motionless scenery into a small number of indexed batches.
export function join(g){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),items=[];g.traverse(o=>{if(o.isMesh)items.push(o)});if(!items.length)return;
 const N=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),I=items.reduce((n,o)=>n+(o.geometry.index?.count||o.geometry.attributes.position.count),0);
 let geo=new T.BufferGeometry(),ind=new Uint32Array(I),at=0,it=0;
 const names={position:3,normal:3,tint:3,tone:3,info:4,uv:2,anchor:3};
 for(let key in names)geo.setAttribute(key,new T.BufferAttribute(new Float32Array(N*names[key]),names[key]));
 for(let o of items){
  let z=o.geometry;z.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));let count=z.attributes.position.count;
  z.computeBoundingBox();let anchor=z.boundingBox.getCenter(v());for(let i=0;i<count;i++)z.attributes.anchor.setXYZ(i,anchor.x,anchor.y,anchor.z);
  for(let key in names){let att=z.attributes[key];if(!att)continue;let a=geo.attributes[key].array,d=names[key];
   if(!att.isInterleavedBufferAttribute)a.set(att.array,at*d);
   else for(let i=0;i<count;i++)for(let j=0;j<d;j++)a[(at+i)*d+j]=att.data.array[10*i+att.offset+j];
  }
  if(z.index)for(let i=0;i<z.index.count;i++)ind[it++]=z.index.array[i]+at;else for(let i=0;i<count;i++)ind[it++]=i+at;
  at+=count;z.dispose();
 }
 geo.setIndex(new T.BufferAttribute(ind,1));g.clear();g.add(new T.Mesh(geo,material));return g;
}

export function box(p,col,x,y,z,w,h,d,pen=.9,material=0){
 let m=paint(new T.BoxGeometry(w,h,d),col,p,pen,material);m.position.set(x,y,z);return m;
}
// Sample a surface in its own coordinates, with consistent UVs and normals.
export function patch(p,col,steps,width,at,pen=.84,material=0){
 const xyz=[],ix=[],uv=[];
 for(let i=0;i<=steps;i++)for(let j=0;j<=width;j++){
  let a=at(i/steps,j/width);xyz.push(...(a.isVector3?a.toArray():a));uv.push(i/steps,j/width);
  let k=i*(width+1)+j;if(i*j)ix.push(k-width-2,k-width-1,k,k-width-2,k,k-1);
 }
 return paint(geom(xyz,ix,uv),col,p,pen,material)
}
