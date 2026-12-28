// 描画の土台: 光と影、環境光、にじみ(bloom)、色調整、モンスターの質感
import * as T from 'three';

// ノイズは毎回計算せず、先に作った表から引く(見た目は同じで軽い)
const nr = (() => { let s = 1234567; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const ntex = (t, f) => { t.format = f; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.RepeatWrapping; if (t.isData3DTexture) t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return { value: t }; };
export const NZ = ntex(new T.DataTexture(Uint8Array.from({ length: 65536 }, () => nr() * 256 | 0), 256, 256), T.RedFormat);
export const NZ3 = ntex(new T.Data3DTexture(Uint8Array.from({ length: 131072 }, () => nr() * 256 | 0), 32, 32, 32), T.RGBAFormat);
export const NOI = 'uniform sampler2D uNz;float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.);}float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(uNz,(i+f+.5)*.00390625).r;}';
const FS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (frag, uni) => new T.ShaderMaterial({ vertexShader: FS, fragmentShader: 'varying vec2 u;\n' + frag, uniforms: uni, depthTest: false, depthWrite: false, toneMapped: false });

export class Gfx {
  constructor(canvas) {
    const R = this.R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; R.info.autoReset = false; R.shadowMap.autoUpdate = false; this.sf = 0;
    this.camera = new T.PerspectiveCamera(46, 2, .15, 420); this.scale = 1; this.q = 2; this.time = { value: 0 };
    const hf = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'); this.type = hf ? T.HalfFloatType : T.UnsignedByteType;
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.quad); this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tx = { value: null }, px = { value: new T.Vector2() };
    this.mBright = pass('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;c+=min(texture2D(t,u+o).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.9,l),1.);}', { t: tx, px, th: { value: 1 } });
    this.mDown = pass('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px*vec2(1.,1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u-px).rgb;gl_FragColor=vec4(c/8.,1.);}', { t: tx, px });
    this.mUp = pass('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);c+=texture2D(t,u+px*vec2(2.,0.)).rgb+texture2D(t,u-px*vec2(2.,0.)).rgb+texture2D(t,u+px*vec2(0.,2.)).rgb+texture2D(t,u-px*vec2(0.,2.)).rgb;c+=2.*(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb);gl_FragColor=vec4(c/12.,1.);}', { t: tx, px }); this.mUp.blending = T.AdditiveBlending; this.mUp.transparent = true;
    this.grade = { exp: { value: 1 }, sat: { value: 1.12 }, con: { value: 1.06 }, tint: { value: new T.Color(1, 1, 1) }, shade: { value: new T.Color(0, 0, 0) }, vig: { value: .32 }, blo: { value: .55 }, flash: { value: new T.Vector4(1, 1, 1, 0) }, blur: { value: 0 } };
    this.mOut = pass(`uniform sampler2D t,b;uniform float exp_,sat,con,vig,blo,blur;uniform vec3 tint,shade;uniform vec4 flash;
vec3 tm(vec3 x){x*=.82;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=u-.5;vec3 c=texture2D(t,u).rgb;if(blur>0.){for(int i=1;i<6;i++)c+=texture2D(t,u-d*blur*float(i)*.03).rgb;c/=6.;}
c+=texture2D(b,u).rgb*blo;c*=exp_*tint;c*=1.-vig*smoothstep(.25,.85,length(d*vec2(1.,.86))*1.15);c=tm(c);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c+=shade*(1.-l)*(1.-l);c=mix(c,c*c*(3.-2.*c),(con-1.)*2.5);c=mix(c,flash.rgb,flash.a);
c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, exp_: this.grade.exp, sat: this.grade.sat, con: this.grade.con, vig: this.grade.vig, blo: this.grade.blo, blur: this.grade.blur, tint: this.grade.tint, shade: this.grade.shade, flash: this.grade.flash });
    this.pm = new T.PMREMGenerator(R);
  }
  size(w, h, dpr) {
    const R = this.R; R.setPixelRatio(dpr); R.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr)); if (this.rt && this.W === W && this.H === H && this.rq === this.q) return; this.W = W; this.H = H; this.rq = this.q;
    this.rt?.dispose(); this.chain?.forEach(r => r.dispose()); this.rt = new T.WebGLRenderTarget(W, H, { type: this.type, samples: this.q > 0 ? 4 : 0, depthBuffer: true });
    this.chain = []; for (let i = 0, a = W >> 1, b = H >> 1; i < (this.q > 0 ? 5 : 4); i++, a >>= 1, b >>= 1) this.chain.push(new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), { type: this.type, depthBuffer: false }));
  }
  draw(m, src, dst, k = 1) { m.uniforms.t.value = src.texture; if (m.uniforms.px) m.uniforms.px.value.set(k / src.width, k / src.height); this.quad.material = m; this.R.setRenderTarget(dst); this.R.render(this.qs, this.qc); }
  render(scene, cam = this.camera) {
    this.pre?.(); const R = this.R; R.info.reset(); if (scene !== this.ls || !(this.sf++ & 1)) { R.shadowMap.needsUpdate = true; this.ls = scene; } R.setRenderTarget(this.rt); R.autoClear = true; R.render(scene, cam); this.calls = R.info.render.calls; this.tris = R.info.render.triangles; const C = this.chain; R.autoClear = false;
    this.draw(this.mBright, this.rt, C[0]); for (let i = 1; i < C.length; i++) this.draw(this.mDown, C[i - 1], C[i]); for (let i = C.length - 1; i > 0; i--) this.draw(this.mUp, C[i], C[i - 1], .9);
    this.mOut.uniforms.b.value = C[0].texture; this.draw(this.mOut, this.rt, null); R.autoClear = true;
  }
  // 空の色から環境光を作る
  env(top, mid, bot, sunDir, sunCol, k = 1) {
    const s = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(top) }, b: { value: new T.Color(mid) }, c: { value: new T.Color(bot) }, d: { value: sunDir.clone().normalize() }, e: { value: new T.Color(sunCol) }, k: { value: k } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,c,d,e;uniform float k;void main(){vec3 n=normalize(p);vec3 q=n.y>0.?mix(b,a,pow(n.y,.55)):mix(b*.7,c,pow(-n.y,.4));q+=e*pow(max(dot(n,d),0.),24.)*3.;gl_FragColor=vec4(q*k,1.);}' });
    s.add(new T.Mesh(g, m)); this.et?.dispose(); this.et = this.pm.fromScene(s, .03); g.dispose(); m.dispose(); return this.et.texture;
  }
}
// 太陽: 影は注目している場所のまわりだけ
export function sun(col, k, dir, size = 2048, ext = 24) {
  const L = new T.DirectionalLight(col, k); L.castShadow = true; L.shadow.mapSize.set(size, size); const c = L.shadow.camera; c.left = c.bottom = -ext; c.right = c.top = ext; c.near = 1; c.far = 120; L.shadow.bias = -.0006; L.shadow.normalBias = .035; L.shadow.radius = 2.5; L.userData.d = dir.clone().normalize();
  L.userData.follow = p => { const d = L.userData.d, s = ext * 2 / size * 4, x = Math.round(p.x / s) * s, z = Math.round(p.z / s) * s, y = Math.round(p.y / s) * s; L.target.position.set(x, y, z); L.position.set(x + d.x * 55, y + d.y * 55, z + d.z * 55); L.target.updateMatrixWorld(); }; return L;
}
// ---- モンスターの質感 ----
export const G = { t: { value: 0 }, rim: { value: new T.Color('#ffe9c8') }, rimK: { value: .55 }, wind: { value: 1 } };
const NOISE = `uniform sampler3D uN3;float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return texture(uN3,(i+f+.5)*.03125).r;}vec3 n3v(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return texture(uN3,(i+f+.5)*.03125).gba;}
float cel(vec3 x){vec3 i=floor(x),f=x-i;ivec3 j=ivec3(i);float m=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){ivec3 o=ivec3(a,b,c);vec3 r=vec3(o)+texelFetch(uN3,(j+o)&31,0).gba*.6+.2-f;m=min(m,dot(r,r));}return sqrt(m);}`;
const KIND = { // 粗さ, 金属, でこぼこの種類, 強さ
  fur: [.86, 0, 'n3(p*60.)', .0016], skin: [.6, 0, 'n3(p*48.)+.5*n3(p*110.)', .0016], slime: [.2, 0, 'n3(p*16.)', .004], scale: [.42, .05, '-cel(p*vec3(26.,30.,26.))', .006], stone: [.92, 0, 'n3(p*14.)+.6*n3(p*37.)', .007], metal: [.34, .85, 'n3(p*22.)', .0015], shell: [.32, 0, 'n3(p*20.)', .003], ghost: [.5, 0, 'n3(p*8.)', .002], cloth: [.9, 0, 'n3(p*vec3(90.,20.,90.))', .003], leaf: [.7, 0, 'n3(p*30.)', .005], wood: [.8, 0, 'n3(p*vec3(50.,8.,50.))', .006]
};
const inject = (s, kind, o) => {
  s.uniforms.uN3 = NZ3; s.uniforms.uT = G.t; s.uniforms.uRim = G.rim; s.uniforms.uRimK = G.rimK; s.uniforms.uS = o.s; s.uniforms.uDis = o.dis; s.uniforms.uTint = o.tint; const K = KIND[kind] || KIND.skin;
  s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vP;varying float vA;uniform float uS;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vP=position*uS;\n#ifdef USE_COLOR_ALPHA\n vA=color.a;\n#else\n vA=0.;\n#endif');
  s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vP;varying float vA;uniform float uT,uRimK,uDis;uniform vec3 uRim;uniform vec4 uTint;\n${NOISE}\nfloat hh(vec3 p){return ${K[2]};}\nvoid main() {`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float h=hh(vP);float far=smoothstep(.02,.004,length(fwidth(vP)));vec2 dh=vec2(dFdx(h),dFdy(h))*${K[3].toFixed(4)}*far;vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dh.x*r1+dh.y*r2);normal=normalize(abs(det)*normal-g);}`)
    .replace('#include <color_fragment>', '#include <color_fragment>\n float glo=smoothstep(.785,1.,vA);diffuseColor.a=1.;')
    .replace('#include <opaque_fragment>', `{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);vec3 wn=inverseTransformDirection(normal,viewMatrix);outgoingLight+=uRim*uRimK*fr*(.35+.65*saturate(wn.y+.35))*(diffuseColor.rgb*.75+.25);
 outgoingLight=mix(outgoingLight,diffuseColor.rgb*(1.6+2.6*glo),glo);outgoingLight=mix(outgoingLight,uTint.rgb,uTint.a);${kind === 'ghost' ? 'outgoingLight+=diffuseColor.rgb*(.25+1.1*fr);diffuseColor.a=.5+.5*fr;' : ''}
 if(uDis>0.){float dn=n3(vP*14.);if(dn<uDis)discard;outgoingLight+=vec3(1.,.5,.15)*3.*smoothstep(uDis+.09,uDis,dn);}}\n#include <opaque_fragment>`);
};
export function bodyMat(kind, o) { const K = KIND[kind] || KIND.skin, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: K[0], metalness: K[1], side: T.DoubleSide, shadowSide: T.BackSide, envMapIntensity: 1 }); if (kind === 'ghost') { m.transparent = true; } m.onBeforeCompile = s => inject(s, kind, o); m.customProgramCacheKey = () => 'b' + kind; return m; }
export function furMat(o, N, soft, map) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...(map ? { map } : {}), roughness: .92, metalness: 0, alphaToCoverage: true, envMapIntensity: .9 }); o.n = { value: N };
  m.onBeforeCompile = s => {
    s.uniforms.uN3 = NZ3; s.uniforms.uT = G.t; s.uniforms.uW = G.wind; s.uniforms.uRim = G.rim; s.uniforms.uRimK = G.rimK; s.uniforms.uS = o.s; s.uniforms.uN = o.n; s.uniforms.uDis = o.dis; s.uniforms.uTint = o.tint;
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vP;varying float vH;varying float vL;uniform float uS,uN,uT,uW;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>
 vP=position*uS;vH=(float(gl_InstanceID)+1.)/uN;vL=color.a>.79?0.:color.a*.2;{vec3 cb=vec3(.16*sin(uT*2.1+vP.y*6.+vP.x*4.)*uW,-.7,-.8);cb-=objectNormal*dot(cb,objectNormal);transformed+=(objectNormal*vH*(1.-.38*vH)+cb*vH*(.35+.65*vH)*1.05)*vL/uS;}`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vP;varying float vH;varying float vL;uniform float uT,uRimK,uDis;uniform vec3 uRim;uniform vec4 uTint;\n${NOISE}\nvoid main() {\n if(vL<.004)discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 {vec3 q=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*vP*190.;float cl=n3(vP*vec3(24.,13.,24.));if(vH>.42+.8*cl)discard;q+=1.6*n3v(vP*21.);vec3 id=floor(q);float r=h3(id),r2=h3(id+31.);vec3 f=fract(q)-.5-(vec3(r,r2,h3(id+57.))-.5)*.3;float len=(.45+.55*r)*(.42+.8*cl);float d=mix(length(f),.3,smoothstep(.35,1.1,length(fwidth(q))));float w=.62*(1.-vH/len*.86);float a=smoothstep(w,w-.16,d)*step(vH,len);if(a<.06)discard;diffuseColor.a=a;diffuseColor.rgb*=mix(.62,1.08,pow(vH,.6))*(.9+.14*r2)*(.8+.3*cl);if(uDis>0.&&n3(vP*14.)<uDis)discard;}`)
      .replace('#include <opaque_fragment>', `{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.5);vec3 wn=inverseTransformDirection(normal,viewMatrix);outgoingLight+=uRim*uRimK*fr*vH*(.4+.6*saturate(wn.y+.4))*(diffuseColor.rgb*.8+.2);outgoingLight=mix(outgoingLight,uTint.rgb,uTint.a);}\n#include <opaque_fragment>`);
    if (soft) s.fragmentShader = s.fragmentShader.replace('vP*190.', 'vP*230.').replace('w=.62*', 'w=.86*').replace('mix(.62,1.08', 'mix(.80,1.10').replace('(.9+.14*r2)*(.8+.3*cl)', '(.93+.12*r2)*(.86+.22*cl)');
  }; m.customProgramCacheKey = () => (soft ? 'fur2' : 'fur') + (map ? 'm' : ''); return m;
}
export function eyeMat(map, o, em) { const m = new T.MeshPhysicalMaterial({ map, roughness: .12, metalness: 0, clearcoat: .8, clearcoatRoughness: .06, envMapIntensity: 1.1, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: em ? 1.6 : .22 }); m.onBeforeCompile = s => { s.uniforms.uTint = o.tint; s.uniforms.uDis = o.dis; s.uniforms.uEye = o.eye; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec4 uTint,uEye;uniform float uDis;\nvoid main() {\n if(uDis>.5)discard;').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,uEye.rgb*2.4,uEye.a);outgoingLight=mix(outgoingLight,uTint.rgb,uTint.a);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'eye'; return m; }
