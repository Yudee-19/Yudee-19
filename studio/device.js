import {T,U,mat,mesh,loft,keycap,slab,knob,cutDepth,legend,P,ease,lerp,canvas,tex,screens,SW,SH} from './lib.js';
// The macropad. Units are roughly 1.3 cm. x right, z towards the typist.
export const A=4.95,B=4.87,H0=1.15,Z0=-.17,SL=Math.tan(25*Math.PI/180);
const Hy=z=>{const d=Z0-z,k=.22;return H0+SL*(d<-k?0:d>k?d:(d+k)*(d+k)/(4*k))};
export const KEYS=['ribbon','tween','seek'];const KX=[-3.08,0,3.08],KZ=1.27,KA=1.42,KB=1.06;const SX=[-3.68,-1.84,0,1.84,3.68],SZ=3.45,SA=.835,SB=.8;
export async function device({body='#d6d3cc',small='#eeebe4',metal=.35,rough=.42,cable='#f2b544'}={}){
  const G=new T.Group(),scr=await screens();
  KX.forEach((x,i)=>U.cuts.value[i].set(x,KZ,KA+.085,KB+.085));SX.forEach((x,i)=>U.cuts.value[3+i].set(x,SZ,SA+.075,SB+.075));
  const top=(ins,dy=0)=>({a:A-ins,b:B-ins,r:.62-ins,y:(x,z)=>Hy(z)-dy}),L=[{a:A-.22,b:B-.22,r:.45,y:.0},{a:A-.2,b:B-.2,r:.45,y:.16},{a:A-.06,b:B-.06,r:.58,y:.17},{a:A,b:B,r:.62,y:.24}];
  L.push({a:A,b:B,r:.62,y:.47},{a:A,b:B,r:.62,y:.48},{a:A-.035,b:B-.035,r:.59,y:.49},{a:A-.035,b:B-.035,r:.59,y:.525},{a:A,b:B,r:.62,y:.535},{a:A,b:B,r:.62,y:.545});for(let i=1;i<=6;i++)L.push({a:A,b:B,r:.62,y:(x,z)=>lerp(.55,Hy(z)-.13,i/6)});
  L.push({...top(.004,.125)},{...top(.012,.115)},{...top(.105,.012)},{...top(.115,.004)},{...top(.13,0)});
  const bm=mat({color:body,metalness:metal,roughness:rough,side:T.DoubleSide},{cut:true});
  // sides and chamfer, then the top as a grid of shrinking contours
  const last=top(.13);for(let i=1;i<=70;i++)L.push({...last,s:Math.max(1-i/70,.0001)});
  const bodyM=mesh(loft(L,{nc:14,ne:46}),bm,null,G);bodyM.customDepthMaterial=cutDepth();
  const dark=mat({color:0x17161a,roughness:.7});
  // cut-out lips and wells
  const lip=mat({color:body,metalness:.1,roughness:.5,envMapIntensity:.3});const wells=[];
  const well=(x,z,a,b,i)=>{mesh(loft([{a:a+.005,b:b+.005,r:.17,y:H0+.004},{a:a-.03,b:b-.03,r:.15,y:H0-.035},{a:a-.03,b:b-.03,r:.15,y:H0-.2}],{}),lip,[x,0,z],G,{cast:false});
    const wm=mat({color:0x26242a,roughness:.75,envMapIntensity:.15});mesh(loft([{a:a-.03,b:b-.03,r:.15,y:H0-.2},{a:a-.03,b:b-.03,r:.15,y:.3}],{}),wm,[x,0,z],G,{cast:false});const fm=mat({color:0x2a282e,roughness:.8,envMapIntensity:.15});const f=mesh(new T.PlaneGeometry(a*2,b*2),fm,[x,.32,z],G,{cast:false});f.rotation.x=-Math.PI/2;wells.push([wm,fm])};
  KX.forEach((x,i)=>well(x,KZ,KA+.085,KB+.085));SX.forEach(x=>well(x,SZ,SA+.075,SB+.075));
  // caps
  const caps=[],asp=(KA-.17)/(KB-.17);
  KEYS.forEach((k,i)=>{const p=P[k],lt=legend(p.cap,(g,W,H)=>p.mark(g,W/2,H/2,H*(k==='tween'?.7:k==='seek'?.6:.56),k==='tween'?p.under:undefined),asp);const em=canvas(8,8);
    const m=mat({map:lt,color:0xffffff,roughness:.56,specularIntensity:.6,envMapIntensity:.7});const o=mesh(keycap(KA,KB,.98),m,[KX[i],H0-.12,KZ],G);caps.push(o)});
  [...'yudee'].forEach((ch,i)=>{const lt=legend(small,(g,W,H)=>{g.fillStyle='#26242a';g.font='500 '+W*.56+'px Geist';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(ch,W/2,H*.64)},1,512);mesh(keycap(SA,SB,.82,{taper:.15}),mat({map:lt,roughness:.52}),[SX[i],H0-.12,SZ],G)});
  // ramp: display glass and knob share the slope
  const ramp=new T.Group(),zc=(Z0-B)/2-.02;ramp.position.set(0,Hy(zc),zc);ramp.rotation.x=Math.atan(SL);G.add(ramp);
  const dh=2.13,dw=dh*SW/SH,dx=-A+.32+dw+.1;
  mesh(slab(dw+.13,dh+.13,.2,-.1,.035,.03),mat({color:0x08080a,roughness:.22,clearcoat:.6,clearcoatRoughness:.05,envMapIntensity:.5},{noSpec:true}),[dx,0,.0],ramp);
  const sm=mat({color:0x000000,roughness:.12,emissive:0xffffff,emissiveMap:scr.t,emissiveIntensity:1.12,envMapIntensity:.18},{noSpec:true});
  const sg=slab(dw,dh,.09,.03,.04,.002);const screen=mesh(sg,sm,[dx,0,0],ramp,{cast:false,recv:false});
  const kx=(dx+dw+.13+A-.1)/2,R=.7;
  mesh(slab(R+.13,R+.13,R+.13,-.05,.02,.015),mat({color:0x1c1b1f,roughness:.5}),[kx,0,-.85],ramp);
  const kg=new T.Group();kg.position.set(kx,.02,-.85);ramp.add(kg);const km=mat({color:0xd9d9dc,metalness:1,roughness:.24,envMapIntensity:1.25},{spin:.16});const kn=mesh(knob(R,.92),km,[0,0,0],kg);
  mesh(slab(.045,.2,.045,.0,.012,.004),mat({color:0xe8571f,roughness:.5}),[0,.90,-R+.37],kg);
  // small machined details: status light and speaker slots under the knob
  for(let i=0;i<5;i++)mesh(slab(.05,.36,.05,-.02,.006,.003),mat({color:0x0c0c0e,roughness:.9}),[kx-.5+i*.25,0,1.15],ramp,{cast:false});
  // braided lead leaving the back edge
  if(cable){const cv=new T.CatmullRomCurve3([[2.6,.75,-B+.1],[2.6,.72,-B-.7],[2.75,.4,-B-1.7],[3.6,.19,-B-3.0],[5.6,.17,-B-3.7],[8.2,.17,-B-3.0],[11,.17,-B-3.4],[16,.17,-B-7]].map(p=>new T.Vector3(...p)));
    const c=canvas(64,64),g=c.getContext('2d');g.fillStyle=cable;g.fillRect(0,0,64,64);g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=7;for(let i=-64;i<128;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.moveTo(i+64,0);g.lineTo(i,64);g.stroke()}const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(150,3);
    mesh(new T.TubeGeometry(cv,400,.16,16),mat({map:t,roughness:.8}),null,G);const pl=mesh(new T.CapsuleGeometry(.24,.7,8,24).rotateX(Math.PI/2),mat({color:0x1b1a1e,roughness:.5}),[2.6,.74,-B-.35],G)}
  const lights=KX.map((x,i)=>{const l=new T.PointLight(P[KEYS[i]].glow,0,5,1.6);l.position.set(x,H0-.38,KZ);G.add(l);return l});
  const spill=new T.PointLight(0xffffff,0,7,1.5);spill.position.set(dx,Hy(zc)+1.6,zc+1.2);G.add(spill);
  const pose=(press,turn,glow=press)=>{KEYS.forEach((k,i)=>{caps[i].position.y=H0-.12-.42*press[i];lights[i].intensity=glow[i]*15;const c=new T.Color(P[k].glow);U.glow.value[i].set(c.r,c.g,c.b).multiplyScalar(glow[i]*2.6);wells[i].forEach(m=>{m.emissive.copy(c);m.emissiveIntensity=glow[i]*2.6})});kg.rotation.y=-turn};
  return{G,scr,pose,spin:[[km,kn]],screen,ramp,bm,spill}}
