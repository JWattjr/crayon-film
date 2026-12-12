attribute vec3 tint, tone, anchor;
attribute vec4 info;
uniform mat4 light;
out vec3 world, nor, pale, deep, coord;
flat out vec4 pen; out vec4 sunUV;
out float dist;
out vec2 st;
void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 world=wp.xyz; nor=normalize(transpose(inverse(mat3(modelMatrix)))*normal);
 pale=tint;deep=tone;pen=info;st=uv;
 vec4 eye=viewMatrix*wp;
 dist=-eye.z;
 sunUV=light*wp;
 // Pigment travels with the wooden boards, leaves and moving characters.
 coord=position-anchor;
 coord.xy+=vec2(.33,-.37)*coord.z;
 if(info.y==8.)coord.xy+=vec2(.112,-.139)*uv.x;
 if(info.y==6.)coord=vec3(position.x,-position.z*.73,position.y);
 gl_Position=projectionMatrix*eye;
}
