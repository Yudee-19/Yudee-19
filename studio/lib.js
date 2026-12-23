// Shared studio: accumulation renderer (soft area lights, dome occlusion, lens blur, antialiasing), materials and lofted parts.
import * as T from 'three';
export {T};
export const Q=new URLSearchParams(location.search);
const A='./media/';
export const ease=x=>{x=Math.min(1,Math.max(0,x));return x<.5?8*x**4:1-(-2*x+2)**4/2};
export const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export async function fonts(){await Promise.all([['Geist','geist']].map(async([n,f])=>{const F=new FontFace(n,`url(${A}${f}.ttf)`,{weight:'100 900'});await F.load();document.fonts.add(F)}))}
export const img=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(u);i.src=u});
export const icon=async(n,color,s=256)=>{let x=await(await fetch(`${A}icons/${n}.svg`)).text();x=x.replace('<svg ',`<svg width="${s}" height="${s}" fill="${color}" `);return img('data:image/svg+xml,'+encodeURIComponent(x))};
export const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=16;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t};
export function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}

// ---------- geometry: stacked rounded-rectangle contours ----------
export function contour(a,b,r,nc=10,ne=8){r=Math.min(r,a,b);const P=[],cs=[[a-r,-(b-r),0],[-(a-r),-(b-r),90],[-(a-r),b-r,180],[a-r,b-r,270]];
  for(let k=0;k<4;k++){const[cx,cz,a0]=cs[k];for(let i=0;i<=nc;i++){const t=(a0+90*i/nc)*Math.PI/180;P.push([cx+r*Math.cos(t),cz-r*Math.sin(t)])}
    const p=P[P.length-1],n=cs[(k+1)%4],t=n[2]*Math.PI/180,q=[n[0]+r*Math.cos(t),n[1]-r*Math.sin(t)];for(let i=1;i<ne;i++)P.push([p[0]+(q[0]-p[0])*i/ne,p[1]+(q[1]-p[1])*i/ne])}return P}
export function loft(loops,{nc=10,ne=8,inside=false}={}){const pos=[],uv=[],ix=[];let n=0;const last=loops[loops.length-1];
  for(const L of loops){const P=contour(L.a,L.b,L.r,nc,ne);n=P.length;const s=L.s??1;for(const[x,z]of P){const X=x*s,Z=z*s;pos.push(X,typeof L.y==='function'?L.y(X,Z):L.y,Z);uv.push(X/(2*(L.ua??1))+.5,.5-Z/(2*(L.ub??1)))}}
  for(let j=0;j<loops.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;inside?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
// sculpted keycap: tapered walls, rolled edge, dished top. a,b are half sizes at the skirt.
export function keycap(a,b,h=1,{taper=.17,fil=.11,dish=.11,r=.13,rt=.2,front=.0,nc=10,ne=14,wall=6,edge=8,top=14}={}){const L=[],ta=a-taper,tb=b-taper,f=(x,z)=>dish*Math.min(1.25,(x/ta)**2*.62+(z/tb)**2*.38)-dish+front*z/tb;
  const add=(o)=>L.push({ua:ta,ub:tb,...o});add({a:a-.03,b:b-.03,r,y:0});add({a,b,r,y:.03});add({a,b,r,y:.06});
  for(let i=1;i<=wall;i++){const t=i/wall,k=t*t*.35+t*.65;add({a:lerp(a,ta,k),b:lerp(b,tb,k),r:lerp(r,rt,t),y:(x,z)=>lerp(.06,h-fil+f(x,z),t)})}
  for(let i=1;i<=edge;i++){const t=i/edge*Math.PI/2,ins=fil*(1-Math.cos(t));add({a:ta-ins,b:tb-ins,r:rt-ins*.5,y:(x,z)=>h-fil+f(x,z)+fil*Math.sin(t)})}
  const ia=ta-fil,ib=tb-fil;for(let i=1;i<=top;i++){const s=1-i/top;add({a:ia,b:ib,r:rt-fil*.5,s:Math.max(s,.0001),y:(x,z)=>h+f(x,z)})}
  return loft(L,{nc,ne})}
// slab with small chamfer; y0..y1
export function slab(a,b,r,y0,y1,ch=.05,{ua,ub,ne=6}={}){const c=ch*.3,L=[{a:a-ch,b:b-ch,r:Math.max(.01,r-ch),y:y0},{a,b,r,y:y0+ch},{a,b,r,y:y0+ch+.001},{a,b,r,y:y1-ch-.004},{a,b,r,y:y1-ch},{a:a-ch+c*.02,b:b-ch+c*.02,r:Math.max(.01,r-ch),y:y1-.002},{a:a-ch-c*.4,b:b-ch-c*.4,r:Math.max(.01,r-ch),y:y1}];
  for(let i=1;i<=4;i++)L.push({a:a-ch-c*.4,b:b-ch-c*.4,r:Math.max(.01,r-ch),s:Math.max(1-i/4,.0001),y:y1});return loft(L.map(l=>({ua:ua??a,ub:ub??b,...l})),{nc:12,ne})}
export function knob(R,h,teeth=84){const S=teeth*6,pos=[],ix=[];const prof=[];const g=.028;
  prof.push([R*.93,0,0],[R*.93,.10,0],[R-.02,.11,0],[R,.14,1],[R,h-.16,1],[R-.02,h-.13,0],[R-.035,h-.125,0],[R-.035,h-.07,0]);for(let i=1;i<=5;i++){const t=i/5*Math.PI/2;prof.push([R-.035-.07*(1-Math.cos(t)),h-.07+.07*Math.sin(t),0])}
  const rt=R-.105;for(let i=1;i<=10;i++)prof.push([Math.max(.0001,rt*(1-i/10)),h-.03*Math.sin(Math.min(1,i/3)*Math.PI/2),0]);
  for(const[r,y,k]of prof)for(let i=0;i<S;i++){const t=i/S*Math.PI*2,tw=Math.abs(((i/S*teeth)%1)*2-1);const R2=r-(k?g*2*(1-Math.min(1,tw*1.7)):0);pos.push(R2*Math.cos(t),y,-R2*Math.sin(t))}
  for(let j=0;j<prof.length-1;j++)for(let i=0;i<S;i++){const a=j*S+i,b=j*S+(i+1)%S,c=a+S,d=b+S;ix.push(a,b,c,b,d,c)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setIndex(ix);q.computeVertexNormals();return q}

// ---------- materials ----------
export const U={slope:{value:0},grain:{value:new T.Vector2()},cuts:{value:Array.from({length:12},()=>new T.Vector4(99,99,.1,.1))},glow:{value:Array.from({length:12},()=>new T.Vector3())},floorTex:{value:null},res:{value:new T.Vector2()},pool:{value:new T.Vector4(0,0,10,.3)},textCol:{value:new T.Color(1,1,1)}};
const noIBL=T.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );','');
const SD=`uniform vec4 uCuts[12];uniform vec3 uGlow[12];varying vec3 vObj;float sdr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}`;
export function mat(o={},{cut=false,spin=0,noSpec=false,floor=false,ao=null}={}){const m=new T.MeshPhysicalMaterial(o);m.envMapIntensity=o.envMapIntensity??1;
  m.onBeforeCompile=s=>{s.uniforms.uSlope=U.slope;s.uniforms.uCuts=U.cuts;s.uniforms.uGlow=U.glow;s.uniforms.uText=U.floorTex;s.uniforms.uRes=U.res;s.uniforms.uPool=U.pool;s.uniforms.uTextCol=U.textCol;
    let f=s.fragmentShader.replace('#include <lights_fragment_maps>',noIBL),v=s.vertexShader;
    v=v.replace('#include <common>','#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>','#include <begin_vertex>\nvObj=position;');
    f=f.replace('#include <common>','#include <common>\n'+SD+'uniform float uSlope;uniform sampler2D uText;uniform vec2 uRes;uniform vec4 uPool;uniform vec3 uTextCol;');
    if(cut){f=f.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nvec3 glo=vec3(0.);for(int i=0;i<12;i++){float d=sdr(vObj.xz-uCuts[i].xy,uCuts[i].zw,.17);if(d<0.)discard;glo+=uGlow[i]*(exp(-d*5.5)*.8+exp(-d*1.6)*.12);}')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glo*step(.8,abs(normalize(cross(dFdx(vObj),dFdy(vObj))).y))*.55;')}
    if(spin)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec2 q=vObj.xz;float L=length(q);vec3 oN=vec3(0.,1.,0.);if(L>.01){vec3 rd=normalize(vec3(q.x,0.,q.y)/L);float up=smoothstep(.9,.99,abs(normalize(cross(dFdx(vObj),dFdy(vObj))).y));normal=normalize(normal+normalize(normalMatrix_*rd)*uSlope*up*${spin.toFixed(2)});}}`).replace('void main() {','uniform mat3 normalMatrix_;\nvoid main() {');
    if(spin)s.uniforms.normalMatrix_=m.userData.nm=m.userData.nm||{value:new T.Matrix3()};
    if(floor)f=f.replace('#include <color_fragment>','#include <color_fragment>\nfloat fall=exp(-dot((vObj.xz-uPool.xy)*vec2(1.,1.),(vObj.xz-uPool.xy))/(uPool.z*uPool.z));vec4 tx=texture2D(uText,gl_FragCoord.xy/uRes);diffuseColor.rgb*=mix(uPool.w,1.,fall);diffuseColor.rgb=mix(diffuseColor.rgb,uTextCol,tx.a);');
    if(noSpec)f=f.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=0.;');
    s.fragmentShader=f;s.vertexShader=v};
  m.customProgramCacheKey=()=>JSON.stringify([cut,spin,noSpec,floor]);
  return m}
// matching shadow material so cut-outs let light in
export function cutDepth(){const m=new T.MeshDepthMaterial({side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uCuts=U.cuts;s.uniforms.uGlow=U.glow;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>','#include <begin_vertex>\nvObj=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+SD).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfor(int i=0;i<12;i++)if(sdr(vObj.xz-uCuts[i].xy,uCuts[i].zw,.17)<0.)discard;')};return m}

// ---------- studio ----------
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
export function studio({w,h,bg=0x7a1f16,N,radius=16,key={dir:[-.55,.75,-.45],size:.34,I:3.2,col:0xfff1e0},sky={I:2.4,col:0xffffff},bounce=.5,exposure=1,lens=0,view=12,env=1,center=[0,0,0]}){
  N=+(Q.get('n')||N||48);const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});r.setPixelRatio(devicePixelRatio);r.setSize(w,h);document.body.append(r.domElement);r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
  const W=r.domElement.width,H=r.domElement.height;U.res.value.set(W,H);
  const s=new T.Scene();s.background=new T.Color(bg);
  // reflection room: dark, one big softbox near the key, a strip opposite, warm floor
  const e=new T.Scene(),panel=(c,i,x,y,z,pw,ph)=>{const m=new T.Mesh(new T.PlaneGeometry(pw,ph),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
  e.background=new T.Color(bg).lerp(new T.Color(0x8a8f98),.35).multiplyScalar(.35);const k=new T.Vector3(...key.dir).normalize();
  panel(0xfff4e6,9,k.x*9,k.y*9,k.z*9,8,6);panel(0xdfe8ff,3.2,9,3.5,2,2,9);panel(0xffffff,1.1,0,9,3,9,5);panel(0xffffff,1.6,-9,1.6,3,1.2,8);panel(new T.Color(bg).lerp(new T.Color(0x6b6660),.55),.55,0,-6,0,30,30);panel(0xfff3e6,1.5,1,-5,8,16,2.6);panel(0xffffff,.5,-6,-5.5,6,5,3);
  s.environment=new T.PMREMGenerator(r).fromScene(e,.03).texture;s.environmentIntensity=env;
  const mk=(c)=>{const l=new T.DirectionalLight(c,1);l.castShadow=true;const v=l.shadow.camera;v.left=v.bottom=-view;v.right=v.top=view;v.near=1;v.far=70;l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.012;l.shadow.bias=-.0006;l.shadow.radius=1.6;s.add(l,l.target);l.target.position.set(...center);return l};
  const K=mk(key.col),D=mk(sky.col);K.intensity=key.I;D.intensity=sky.I;const hemi=new T.HemisphereLight(0x000000,bg,bounce);s.add(hemi);
  const kx=new T.Vector3().crossVectors(k,new T.Vector3(0,1,0)).normalize(),ky=new T.Vector3().crossVectors(kx,k);
  const c=new T.PerspectiveCamera(24,w/h,1,120);
  const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:0}),ac=new T.WebGLRenderTarget(W,H,{type:T.FloatType,depthBuffer:false,generateMipmaps:false});
  const qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene();qm.frustumCulled=false;qs.add(qm);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const add=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(24.))*k,1.);}',uniforms:{t:{value:rt.texture},k:{value:1/N}},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,transparent:true});
  // bloom at quarter size
  const b1=new T.WebGLRenderTarget(W>>2,H>>2,{type:T.HalfFloatType,depthBuffer:false}),b2=b1.clone();
  const blur=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float W=0.;for(int i=-14;i<=14;i++){float w=exp(-float(i*i)/72.);vec3 s=texture2D(t,v+d*float(i)).rgb;if(th>0.)s=max(s-th,0.);c+=s*w;W+=w;}gl_FragColor=vec4(c/W,1.);}',uniforms:{t:{value:null},d:{value:new T.Vector2()},th:{value:0}},depthTest:false,depthWrite:false});
  const over=canvas(W,H),ot=tex(over);ot.generateMipmaps=false;ot.minFilter=T.LinearFilter;
  const fin=new T.ShaderMaterial({vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t,b,o;uniform vec2 R;uniform float ex,rad,bl;
    vec3 sh(vec3 x){vec3 y=.72+.28*(1.-exp(-(x-.72)/.28));return mix(x,y,step(.72,x));}vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
    float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=texture2D(t,v).rgb*ex+texture2D(b,v).rgb*bl;c=sh(c);vec4 q=texture2D(o,v);c=enc(c);c=mix(c,enc(q.rgb),q.a);c+=(hash(gl_FragCoord.xy)-.5)/255.;
    vec2 p=abs(gl_FragCoord.xy-R*.5)-R*.5+rad;float d=length(max(p,0.))-rad;float a=clamp(.5-d,0.,1.);gl_FragColor=vec4(c*a,a);}`,uniforms:{t:{value:ac.texture},b:{value:b2.texture},o:{value:ot},R:{value:new T.Vector2(W,H)},ex:{value:exposure},rad:{value:radius*devicePixelRatio},bl:{value:.22}},depthTest:false,depthWrite:false});
  const pass=(m,t)=>{qm.material=m;r.setRenderTarget(t);r.render(qs,qc)};
  const S={r,s,c,W,H,N,K,D,hemi,over,ot,og:over.getContext('2d'),focus:new T.Vector3(),pos:new T.Vector3(0,14,14),lens,bloom:1.02,shutter:.5/15,fin};
  S.look=(p,f,fov)=>{S.pos.set(...p);S.focus.set(...f);c.fov=fov;c.updateProjectionMatrix()};
  S.spin=[];
  const R=new T.Vector3(),Up=new T.Vector3(),F=new T.Vector3();
  const aim=()=>{c.position.copy(S.pos);c.lookAt(S.focus);c.updateMatrixWorld();R.setFromMatrixColumn(c.matrixWorld,0);Up.setFromMatrixColumn(c.matrixWorld,1)};
  // moves camera, key and sky light to sample i
  const jitter=i=>{const j=i+1,u=(k,b)=>(.5+j*b+k)%1;
      const jx=halton(j,2)-.5,jy=halton(j,3)-.5;c.setViewOffset(W,H,jx*1.25,jy*1.25,W,H);
      const la=u(.13,.7548776662)*Math.PI*2,lr=Math.sqrt(u(.71,.5698402910))*S.lens;c.position.copy(S.pos).addScaledVector(R,Math.cos(la)*lr).addScaledVector(Up,Math.sin(la)*lr);c.lookAt(S.focus);c.updateMatrixWorld();
      const a=(halton(j,2)-.5)*2*key.size,b=(halton(j,3)-.5)*2*key.size;F.copy(k).addScaledVector(kx,a*1.25).addScaledVector(ky,b).normalize();K.position.copy(F).multiplyScalar(34).add(K.target.position);
      const ph=halton(j,5)*Math.PI*2,y=.06+.94*halton(j,7),q=Math.sqrt(1-y*y);F.set(Math.cos(ph)*q,y,Math.sin(ph)*q);D.position.copy(F).multiplyScalar(34).add(D.target.position);
      U.slope.value=(u(.37,.6180339887)-.5)*2;for(const[m,o]of S.spin)m.userData.nm&&m.userData.nm.value.getNormalMatrix(new T.Matrix4().multiplyMatrices(c.matrixWorldInverse,o.matrixWorld))};
  const shoot=to=>{r.setRenderTarget(rt);r.render(s,c);r.autoClear=false;pass(add,to);r.autoClear=true};
  const finish=()=>{blur.uniforms.t.value=ac.texture;blur.uniforms.th.value=S.bloom;blur.uniforms.d.value.set(4/W,0);pass(blur,b1);blur.uniforms.t.value=b1.texture;blur.uniforms.th.value=0;blur.uniforms.d.value.set(0,4/H);pass(blur,b2);
    ot.needsUpdate=S.dirty!==false;S.dirty=false;r.setClearColor(0,0);pass(fin,null);r.getContext().finish()};
  S.render=(t,update)=>{r.autoClear=true;r.setRenderTarget(ac);r.setClearColor(0,0);r.clear();aim();
    for(let i=0;i<N;i++){update(t+((i+.5)/N-.5)*S.shutter,i);jitter(i);shoot(ac)}finish()};
  // Light adds up, so a scene where only small lights change is drawn in two parts: S.base() once with the big
  // lights, then S.glow(t,update,n,box) per frame with only the small ones, inside box [x,y,w,h] (fractions, y from the top).
  // update() switches the small lights; S.glow turns everything else off.
  let bs,cp;const big=[K,D,hemi];
  S.base=(n=N)=>{if(!bs){bs=ac.clone();cp=new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}',uniforms:{t:{value:bs.texture}},depthTest:false,depthWrite:false})}
    r.autoClear=true;r.setRenderTarget(bs);r.setClearColor(0,0);r.clear();aim();add.uniforms.k.value=1/n;for(let i=0;i<n;i++){jitter(i);shoot(bs);if(i%8===7)r.getContext().finish()}add.uniforms.k.value=1/N};
  S.glow=(t,update,n,box)=>{pass(cp,ac);if(box){const x=Math.max(0,Math.floor(box[0]*W)),y=Math.max(0,Math.floor((1-box[1]-box[3])*H)),x1=Math.min(W,Math.ceil((box[0]+box[2])*W)),y1=Math.min(H,Math.ceil((1-box[1])*H));
      if(x1>x&&y1>y){const b0=s.background,e0=s.environment;s.background=null;s.environment=null;big.forEach(l=>l.visible=false);for(const q of[rt,ac]){q.scissorTest=true;q.scissor.set(x,y,x1-x,y1-y)}
        aim();r.setClearColor(0,1);add.uniforms.k.value=1/n;for(let i=0;i<n;i++){update(t+((i+.5)/n-.5)*S.shutter,i);jitter(i);shoot(ac)}add.uniforms.k.value=1/N;
        for(const q of[rt,ac])q.scissorTest=false;big.forEach(l=>l.visible=true);s.background=b0;s.environment=e0}}finish()};
  window.out=r.domElement;return S}

export function sync(k,v,pos){}
export const mesh=(g,m,p,parent,o={})=>{const x=new T.Mesh(g,m);if(p)x.position.set(...p);x.castShadow=o.cast??true;x.receiveShadow=o.recv??true;parent&&parent.add(x);return x};

// ---------- legends (drawn into a unit square 512 wide, aspect kept by caller) ----------
export const marks={
  ribbon(g,cx,cy,s,c1='#A9AECB',c2='#FFC233'){const k=s/160;g.fillStyle=c1;rr(g,cx-83*k,cy-60*k,45*k,120*k,14*k);g.fill();rr(g,cx+52*k,cy-60*k,30*k,120*k,14*k);g.fill();g.fillStyle=c2;rr(g,cx-23*k,cy-75*k,60*k,150*k,15*k);g.fill()},
  tween(g,cx,cy,s,under='#C96E8D'){const R=s*.36;const rec=(x,lab,dk)=>{g.fillStyle=dk;g.beginPath();g.arc(x,cy,R,0,7);g.fill();g.lineWidth=s*.006;for(const q of[.88,.78,.68,.58]){g.strokeStyle='rgba(255,255,255,.16)';g.beginPath();g.arc(x,cy,R*q,0,7);g.stroke()}g.fillStyle=lab;g.beginPath();g.arc(x,cy,R*.44,0,7);g.fill();g.fillStyle=dk;g.beginPath();g.arc(x,cy,R*.1,0,7);g.fill()};
    rec(cx-R*.62,'#8CCFC9','#1b171c');g.strokeStyle=under;g.lineWidth=s*.035;g.beginPath();g.arc(cx+R*.62,cy,R*1.02,0,7);g.stroke();rec(cx+R*.62,'#F6D3DE','#1b171c')},
  seek(g,cx,cy,s,c='#F2B544'){g.strokeStyle=c;g.lineWidth=s*.115;g.lineCap='round';g.beginPath();g.arc(cx-s*.08,cy-s*.08,s*.27,0,7);g.stroke();g.beginPath();g.moveTo(cx+s*.13,cy+s*.13);g.lineTo(cx+s*.34,cy+s*.34);g.stroke()},
};
export const P={
  ribbon:{cap:'#19224f',under:'#19224f',glow:0xffa60a,bg:0x1b2658,mark:marks.ribbon},
  tween:{cap:'#d77d9c',under:'#d77d9c',glow:0xff4f8a,bg:0xb4506f,mark:marks.tween},
  seek:{cap:'#2b292f',under:'#2b292f',glow:0xff9a14,bg:0x3a3428,mark:marks.seek}};
export function legend(cap,draw,asp=1,W=768){const H=Math.round(W/asp),c=canvas(W,H),g=c.getContext('2d');g.fillStyle=cap;g.fillRect(0,0,W,H);draw&&draw(g,W,H);return tex(c)}

// ---------- live display ----------
export const SW=1280,SH=741;
export async function screens(){const L=n=>img(A+n+'.png');const[m,w,v,o,ph,room,...sk]=await Promise.all(['rw-3','rw-1','rw-2','rw-0','rw-4','tween-room','seek-0','seek-1','seek-2','seek-3','seek-4','seek-5','seek-6'].map(L));
  const c=canvas(SW,SH),g=c.getContext('2d');g.imageSmoothingQuality='high';const t=tex(c);
  const win=[o,w,v,m,ph];const hh=645,gap=26,ws=win.map(i=>i.width/i.height*hh),X=[];let x=0;for(const q of ws){X.push(x);x+=q+gap}
  const wall=()=>{const d=g.createLinearGradient(0,0,SW*.4,SH);d.addColorStop(0,'#1d2a63');d.addColorStop(.55,'#4b3f86');d.addColorStop(1,'#c2785f');g.fillStyle=d;g.fillRect(0,0,SW,SH)};
  const draw={
    // strip slides from the browser to the editor, then on to music
    ribbon(u,ox){g.save();g.beginPath();g.rect(ox,0,SW,SH);g.clip();g.translate(ox,0);wall();const at=i=>X[i]+ws[i]/2-SW/2;const f=u<.5?lerp(at(1),at(2),ease((u-.24)/.26)):lerp(at(2),at(3),ease((u-.62)/.26));
      const foc=u<.37?1:u<.75?2:3;win.forEach((im,i)=>{const px=X[i]-f;if(px>SW||px+ws[i]<0)return;g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=40;g.shadowOffsetY=16;g.fillStyle='#111';rr(g,px,50,ws[i],hh,16);g.fill();g.restore();g.save();rr(g,px,50,ws[i],hh,16);g.clip();g.drawImage(im,px,50,ws[i],hh);g.restore();if(i===foc){g.strokeStyle='#FFC233';g.lineWidth=5;rr(g,px-2,48,ws[i]+4,hh+4,18);g.stroke()}});g.restore()},
    tween(u,ox){g.save();g.beginPath();g.rect(ox,0,SW,SH);g.clip();g.translate(ox,0);g.fillStyle='#111013';g.fillRect(0,0,SW,SH);const z=lerp(.98,.98,u),sw=1340*z,sh=sw*SH/SW,sx=lerp(28,28,u),k=ease((u-.12)/.8);
      g.drawImage(room,sx,lerp(24,room.height-24-sh,k),sw,sh,0,0,SW,SH);g.restore()},
    seek(u,ox){g.save();g.beginPath();g.rect(ox,0,SW,SH);g.clip();g.translate(ox,0);const i=Math.max(0,Math.min(6,Math.floor((u-.2)/.075)+1));g.fillStyle='#201d24';g.fillRect(0,0,SW,SH);const im=sk[i],h=SH,w=1520/880*h;seekUI(i);g.restore()}};
  // Seek in a narrower window: same UI, larger, with the empty middle of each row taken out
  function seekUI(i){const im=sk[i],z=1.3,vw=1520/z,vh=vw*SH/SW,l=700,r=vw-l,k=SW/vw;g.drawImage(im,0,0,l,vh,0,0,l*k+1,SH);g.drawImage(im,1520-r,0,r,vh,l*k,0,r*k,SH)}
  // guided views of the real room, with the waveform filling as it plays
  const vw=[[36,88,1268],[36,700,860],[868,96,880]];const wx=655,ww=775,wy=1012,wh=84;const wv=canvas(ww,wh),wg=wv.getContext('2d');wg.drawImage(room,wx,wy,ww,wh,0,0,ww,wh);const d=wg.getImageData(0,0,ww,wh),pk=wg.createImageData(ww,wh),gy=wg.createImageData(ww,wh);
  for(let i=0;i<d.data.length;i+=4){const v=Math.max(d.data[i],d.data[i+1],d.data[i+2]),x=(i/4)%ww;const top=x<258?226:60,a=Math.min(1,Math.max(0,(v-26)/(top-26)));[[pk,226,149,176],[gy,66,62,70]].forEach(([o,r,g2,b])=>{o.data[i]=lerp(20,r,a);o.data[i+1]=lerp(19,g2,a);o.data[i+2]=lerp(23,b,a);o.data[i+3]=255})}
  const cp=canvas(ww,wh),cg=canvas(ww,wh);cp.getContext('2d').putImageData(pk,0,0);cg.getContext('2d').putImageData(gy,0,0);const rc=canvas(room.width,room.height),rg=rc.getContext('2d');
  const tour=(a,b,k,p)=>{rg.drawImage(room,0,0);const f=Math.round(ww*p);if(f>0)rg.drawImage(cp,0,0,f,wh,wx,wy,f,wh);if(f<ww)rg.drawImage(cg,f,0,ww-f,wh,wx+f,wy,ww-f,wh);const A=vw[a],B=vw[b],w=1/lerp(1/A[2],1/B[2],k),h=w*SH/SW,q=A[2]===B[2]?k:(w-A[2])/(B[2]-A[2]);const x=lerp(A[0],B[0],q),y=Math.min(room.height-h-8,lerp(A[1],B[1],q));g.fillStyle='#111013';g.fillRect(0,0,SW,SH);g.drawImage(rc,x,y,w,h,0,0,SW,SH)};
  const strip=(a,b,k)=>{wall();const at=i=>X[i]+ws[i]/2-SW/2,f=lerp(at(a),at(b),k);win.forEach((im,i)=>{const px=X[i]-f;if(px>SW||px+ws[i]<0)return;g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=40;g.shadowOffsetY=16;g.fillStyle='#111';rr(g,px,48,ws[i],hh,16);g.fill();g.restore();g.save();rr(g,px,48,ws[i],hh,16);g.clip();g.drawImage(im,px,48,ws[i],hh);g.restore();if(i===(k<.5?a:b)){g.strokeStyle='#FFC233';g.lineWidth=6;rr(g,px-2,46,ws[i]+4,hh+4,18);g.stroke()}})};
  return{c,g,t,draw,tour,strip,sk,seekUI}}
