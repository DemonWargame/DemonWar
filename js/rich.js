// 新しい仲間とざこ敵の質感。絵3枚: 色 / でこぼこ(赤緑)と布の織り目(青) / 光る(赤)、粗さ(緑)、金属(青)
import * as T from 'three';
import { G } from './gfx.js';
export function richMat(src, map, nor, orm, u) {
  const slime = src === 'slime', ghost = src === 'ghost', m = new T.MeshStandardMaterial({ vertexColors: false, map, normalMap: nor, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, shadowSide: T.BackSide, side: T.DoubleSide, envMapIntensity: 1.15 }); if (ghost) m.transparent = true;
  m.onBeforeCompile = s => { s.uniforms.uT = G.t; s.uniforms.uRim = G.rim; s.uniforms.uRimK = G.rimK; s.uniforms.uTint = u.tint; s.uniforms.uDis = u.dis; s.uniforms.uS = u.s;
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vP;uniform float uS;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vP=position*uS;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vP;uniform vec3 uRim;uniform vec4 uTint;uniform float uRimK,uDis,uT;float hq(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nvoid main() {')
      .replace('#include <normal_fragment_maps>', `vec3 nt=texture2D(normalMap,vNormalMapUv).xyz;float wea=nt.z;nt.xy=nt.xy*2.-1.;nt.z=sqrt(max(.05,1.-dot(nt.xy,nt.xy)));normal=normalize(tbn*nt);
{float far=smoothstep(.0042,.0012,length(fwidth(vP)))*wea;if(far>.01){vec3 q=vP*560.;float h=sin(q.x)*sin(q.y+q.z*.7)+.5*sin(q.z);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec2 dh=vec2(dFdx(h),dFdy(h))*.0011*far;vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));diffuseColor.rgb*=1.+.07*h*far;}}`)
      .replace('#include <opaque_fragment>', `{vec3 V=normalize(vViewPosition),A=diffuseColor.rgb;float nv=saturate(dot(normal,V)),fr=pow(1.-nv,3.),glo=texture2D(roughnessMap,vRoughnessMapUv).r;glo=smoothstep(.35,.7,glo);vec3 wn=inverseTransformDirection(normal,viewMatrix);float di=1.-metalnessFactor;
 float nl=0.;
#if NUM_DIR_LIGHTS>0
 nl=dot(normal,directionalLights[0].direction);
#endif
 outgoingLight+=A*A*vec3(1.,.72,.62)*smoothstep(-.6,.05,nl)*smoothstep(.55,.0,nl)*.42*di;outgoingLight+=A*.07*di;outgoingLight+=(A*.55+.06)*fr*wea*.6;
 outgoingLight+=uRim*uRimK*fr*(.35+.65*saturate(wn.y+.35))*(A*.75+.25)*.85;
 ${slime ? 'outgoingLight+=A*(.12+.5*pow(1.-nv,2.));' : ''}${ghost ? 'outgoingLight+=A*(.22+1.1*fr);diffuseColor.a=mix(.62+.38*fr,1.,glo);' : ''}
 outgoingLight=mix(outgoingLight,A*(1.75+.2*sin(uT*3.+vP.y*9.)),glo);outgoingLight=mix(outgoingLight,uTint.rgb,uTint.a);
 if(uDis>0.){float dn=hq(floor(vP*46.))*.6+.4*hq(floor(vP*12.));if(dn<uDis)discard;outgoingLight+=vec3(1.,.5,.15)*3.*smoothstep(uDis+.09,uDis,dn);}}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'rich' + (slime ? 's' : ghost ? 'g' : ''); return m;
}
