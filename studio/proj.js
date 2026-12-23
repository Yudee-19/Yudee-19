import {T,U,Q,P,studio,mat,mesh,fonts,canvas,tex,ease,smooth,lerp,SW,SH,screens,loft,slab,keycap,legend,cutDepth} from './lib.js';
await fonts();const PH=Q.get('phone')==='1',W=PH?400:880,k=Q.get('k')||'ribbon',p=P[k];
const C={ribbon:{bg:0x1c2a6b,name:'RibbonWin',l:['A window manager for','Windows 11. Every window','stays full size on one strip.'],f:['Free on the Microsoft Store.','C#, .NET 10, 770+ unit tests.'],d:6,pr:[.4,2.4,4.4]},
 tween:{bg:0xaa3f62,name:'\u2019Tween Us',l:['A shared YouTube queue.','Everyone hears the same','song at the same second.'],f:['Up to 20 people in a room.','Runs on Cloudflare Workers.'],d:6,pr:[.4,2.4,4.4]},
 seek:{bg:0x9d5908,name:'Seek',l:['Instant search for apps,','files and folders on','Windows and Linux.'],f:['Being built now, in Rust.','Median 4 to 16 ms a search','across 3.4 million items.'],d:5,pr:[.4]}}[k];
// ?phone=1: 400 css px wide, title and copy on top, object below, facts in the corner the key leaves free
if(PH)Object.assign(C,{ribbon:{l:['A window manager for Windows 11.','Every window stays full size on one strip.']},tween:{l:['A shared YouTube queue. Everyone','hears the same song at the same second.']},seek:{l:['Instant search for apps, files and','folders on Windows and Linux.']}}[k]);
// each project has its own staging: display and key placement, camera, light side and text column
const V0={ribbon:{H:480,key:[-.15,0,1.98,.2,.88],d:[3.22,.06,-.62,-.13,.86],dh:3.0,cam:[-.2,13.2,16.6],at:[.45,2.6,.12],fov:28.5,tx:38,lx:-.68,pool:[-3,-2]},
 tween:{H:480,key:[.25,0,1.98,-.24,.88],d:[-3.22,.06,-.62,.15,.86],dh:3.0,cam:[-.3,13.2,16.6],at:[-.45,2.6,.12],fov:28.5,tx:609,lx:.68,pool:[4,-2]},
 seek:{H:480,key:[5.75,0,.85,-.3,.95],d:[3.42,.06,-.62,.03,.74],dh:3.2,cam:[-.6,17,13],at:[.3,1.3,-2.6],fov:28.9,tx:38,lx:-.68,pool:[-3,-2]}}[k];
if(PH)Object.assign(V0,{ribbon:{key:[2.92,0,1.35,-.24,.82],d:[.2,.06,-1.2,.1,.86],cam:[0,13.2,12.8],at:[0,2.6,-3.7],fov:44.2,fx:24,zoom:[190,40,1.35],pool:[-1,-7]},
 tween:{key:[-2.92,0,1.35,.28,.82],d:[-.2,.06,-1.2,-.1,.86],cam:[0,13.2,12.8],at:[0,2.6,-3.7],fov:44.2,fx:177,zoom:[0,0,1],pool:[1,-7]},
 seek:{key:[3.35,0,.75,-.3,.92],d:[.12,.06,-1.2,.03,.74],cam:[0,17,9.2],at:[0,1.3,-5.4],fov:46.6,fx:24,zoom:[0,0,1],pool:[-1,-7]}}[k],{H:508,tx:24});
// phone Seek: four whole rows, magnified, with the empty middle of each row taken out
const seekPhone=i=>{const im=scr.sk[i],vw=846,vh=vw*SH/SW,l=500,r=vw-l,q=SW/vw;scr.g.drawImage(im,0,0,l,vh,0,0,l*q+1,SH);scr.g.drawImage(im,1520-r,0,r,vh,l*q,0,r*q,SH)};
// phone 'Tween Us: magnification of each of the three views, so the first one shows the song instead of the whole room
const TZ=[[2,118,1.535],[0,0,1],[0,0,1]];
const H=V0.H;
const S=studio({w:W,h:H,bg:C.bg,view:9,lens:.055,key:{dir:[V0.lx,.6,-.32],size:.16,I:4.6,col:0xfff0dc},sky:{I:1.8,col:0xf2f5ff},bounce:.16,center:[1,0,0]});
const tc=canvas(S.W,S.H),g=tc.getContext('2d');g.scale(S.W/W,S.H/H);g.fillStyle='#fff';
if(PH){g.font='600 54px Geist';g.letterSpacing='-2.1px';g.fillText(C.name,V0.tx-(k==='tween'?2:3),68);g.letterSpacing='-.1px';g.font='450 18px Geist';C.l.forEach((l,i)=>g.fillText(l,V0.tx,102+i*25));g.font='450 15.5px Geist';C.f.forEach((l,i)=>g.fillText(l,V0.fx,H-26-(C.f.length-1-i)*21))}
else{g.font='600 50px Geist';g.letterSpacing='-1.9px';g.fillText(C.name,V0.tx-(k==='tween'?2:0),80);g.letterSpacing='-.1px';g.font='450 20px Geist';C.l.forEach((l,i)=>g.fillText(l,V0.tx+2,118+i*27));g.font='450 16px Geist';C.f.forEach((l,i)=>g.fillText(l,V0.tx+2,H-36-(C.f.length-1-i)*22));}
const ft=tex(tc);ft.generateMipmaps=false;ft.minFilter=T.LinearFilter;U.floorTex.value=ft;U.textCol.value.set(0xffffff);U.pool.value.set(...V0.pool,11,.22);
mesh(new T.PlaneGeometry(140,140).rotateX(-Math.PI/2),mat({color:C.bg,roughness:.95,specularIntensity:.25},{floor:true}),null,S.s,{cast:false});
const body='#dedbd5',al={color:body,metalness:.62,roughness:.4};
// one-key base
const KA=1.62,KB=1.3,H0=1.1,A=KA+.62,B=KB+.62;U.cuts.value[0].set(0,0,KA+.09,KB+.09);
const K=new T.Group();K.position.set(...V0.key.slice(0,3));K.rotation.y=V0.key[3];K.scale.setScalar(V0.key[4]);S.s.add(K);
const L=[[.2,0,.4],[.18,.15,.4],[.05,.16,.5],[0,.22,.55],[0,.47,.55],[0,.475,.55],[.035,.485,.52],[.035,.52,.52],[0,.53,.55],[0,.54,.55],[0,H0-.14,.55],[.004,H0-.125,.55],[.012,H0-.115,.54],[.105,H0-.012,.46],[.115,H0-.004,.45],[.13,H0,.44]].map(([i,y,r])=>({a:A-i,b:B-i,r,y}));for(let i=1;i<=20;i++)L.push({a:A-.13,b:B-.13,r:.44,y:H0,s:Math.max(.0001,1-i/20)});
const bm=mesh(loft(L,{nc:14,ne:20}),mat({...al,side:T.DoubleSide},{cut:true}),null,K);bm.customDepthMaterial=cutDepth();
const a=KA+.09,b=KB+.09;mesh(loft([{a:a+.005,b:b+.005,r:.17,y:H0+.004},{a:a-.03,b:b-.03,r:.15,y:H0-.035},{a:a-.03,b:b-.03,r:.15,y:H0-.2}]),mat({color:body,metalness:.1,roughness:.5,envMapIntensity:.3}),null,K,{cast:false});
const wm=mat({color:0x26242a,roughness:.75,envMapIntensity:.15});mesh(loft([{a:a-.03,b:b-.03,r:.15,y:H0-.2},{a:a-.03,b:b-.03,r:.15,y:.2}]),wm,null,K,{cast:false});mesh(new T.PlaneGeometry(a*2,b*2).rotateX(-Math.PI/2),wm,[0,.22,0],K,{cast:false});
const cap=mesh(keycap(KA,KB,1.2,{taper:.2,fil:.13,dish:.13}),mat({map:legend(p.cap,(g,W,H)=>p.mark(g,W/2,H/2,H*(k==='tween'?.7:k==='seek'?.6:.56),k==='tween'?p.under:undefined),(KA-.2)/(KB-.2),1024),roughness:.56,specularIntensity:.6,envMapIntensity:.7}),[0,H0-.12,0],K);
const li=new T.PointLight(p.glow,0,6,1.6);li.position.set(0,H0-.4,0);K.add(li);
// display on its own foot
const scr=await screens(),D=new T.Group();D.position.set(...V0.d.slice(0,3));D.rotation.y=V0.d[3];S.s.add(D);const R=new T.Group();R.rotation.x=V0.d[4];D.add(R);
const dh=V0.dh,dw=dh*SW/SH,X=dw+.42,Z=dh+.42;const V=new T.Group();V.position.z=-Z;R.add(V);
const hs=[[.14,-.62,.4],[.02,-.6,.5],[0,-.55,.52],[0,-.32,.52],[0,-.315,.52],[.035,-.305,.5],[.035,-.27,.5],[0,-.26,.52],[0,-.255,.52],[0,-.12,.52],[.012,-.108,.51],[.1,-.015,.44],[.115,-.004,.43],[.13,0,.42]].map(([i,y,r])=>({a:X-i,b:Z-i,r,y}));for(let i=1;i<=6;i++)hs.push({a:X-.13,b:Z-.13,r:.42,y:0,s:Math.max(.0001,1-i/6)});
mesh(loft(hs,{nc:14,ne:10}),mat(al),null,V);
mesh(slab(dw+.13,dh+.13,.2,-.1,.03,.03),mat({color:0x08080a,roughness:.22,clearcoat:.15,clearcoatRoughness:.3,envMapIntensity:.15},{noSpec:true}),null,V);
mesh(slab(dw,dh,.09,.025,.036,.002),mat({color:0,roughness:.12,emissive:0xffffff,emissiveMap:scr.t,emissiveIntensity:1.12,envMapIntensity:.05,specularIntensity:.4},{noSpec:true}),null,V,{cast:false,recv:false});
S.look(V0.cam,V0.at,V0.fov);
const mod=(a,b)=>((a%b)+b)%b,down=x=>x<.12?smooth(x/.12):x<.6?1:1-ease((x-.6)/.45),glow=x=>x<.03?0:x<.16?(x-.03)/.13:x<.8?1:1-smooth((x-.8)/.8);const gc=new T.Color(p.glow);
window.seek=t=>{t=mod(t,C.d);const sg=scr.g;if(PH){let[x,y,z]=V0.zoom;if(k==='tween'){const e=mod(t-.5,6),i=Math.floor(e/2),q=ease((e-i*2)/.8);[x,y,z]=TZ[i].map((v,j)=>lerp(v,TZ[(i+1)%3][j],q))}sg.save();sg.scale(z,z);sg.translate(-x,-y)}
  if(k==='seek'){const x=mod(t-.5,C.d);const n=x<.35?0:Math.min(6,1+Math.floor((x-.35)/.17));PH?seekPhone(n):scr.seekUI(n)}
  else{const x=mod(t-.5,6),i=Math.floor(x/2),q=ease((x-i*2)/.8);k==='ribbon'?scr.strip([1,2,3][i],[2,3,1][i],q):scr.tour(i,(i+1)%3,q,.31+.05*(t<5.6?t/5.6:1-ease((t-5.6)/.4)))}
  if(PH)sg.restore();scr.t.needsUpdate=true;
  S.render(t,tt=>{let d=0,gl=0;for(const q of C.pr){const x=mod(tt-q,C.d);d=Math.max(d,down(x));gl=Math.max(gl,glow(x))}cap.position.y=H0-.12-.46*d;li.intensity=gl*15;U.glow.value[0].set(gc.r,gc.g,gc.b).multiplyScalar(gl*2.6);wm.emissive.copy(gc);wm.emissiveIntensity=gl*2.6})};
window.ready=true;
