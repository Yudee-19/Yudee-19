import {T,U,Q,studio,mat,mesh,fonts,canvas,tex,ease,smooth,lerp,SW} from './lib.js';import {device,KEYS} from './device.js';
await fonts();
// ?phone=1: 400 css px wide, name and copy above the device, display content enlarged
const PH=Q.get('phone')==='1'?{H:552,pool:[-2,-8,13,.25],ry:-.2,at:[-.24,0,-3.25],fov:35.9,zoom:{ribbon:[190,40,1.42],tween:[0,228,1.45]}}:null;const W=PH?400:880,H=PH?PH.H:600;
const theme={red:{bg:0xa82715,pool:[-3.5,-3,11.5,.2]},petrol:{bg:0x0d4a52,pool:[-1,-1,15,.25]},ox:{bg:0x6e1620,pool:[-1,-1,15,.3]},ochre:{bg:0xb8791c,pool:[-1,-1,15,.3]}}[Q.get('c')||'red'];
const S=studio({w:W,h:H,bg:theme.bg,view:11,lens:.05,key:{dir:[-.68,.55,-.5],size:.16,I:4.5,col:0xfff0dc},sky:{I:1.75,col:0xf2f5ff},bounce:.16});
// name lies on the seamless, so it takes the same light and shadow as the object
const tc=canvas(S.W,S.H),g=tc.getContext('2d');g.scale(S.W/W,S.H/H);g.fillStyle='#fff';
if(PH){g.font='600 72px Geist';g.letterSpacing='-3.4px';g.fillText('Uday Singh',20,84);g.letterSpacing='-.1px';g.font='450 18.5px Geist';['Full-stack software engineer in India.','Goes by yudee.'].forEach((l,i)=>g.fillText(l,25,121+i*26))}
else{g.font='600 86px Geist';g.letterSpacing='-4px';g.fillText('Uday',38,108);g.fillText('Singh',38,188);g.letterSpacing='-.1px';g.font='450 20px Geist';['Full-stack software','engineer in India.','Goes by yudee.'].forEach((l,i)=>g.fillText(l,44,498+i*27));}
const ft=tex(tc);ft.generateMipmaps=false;ft.minFilter=T.LinearFilter;U.floorTex.value=ft;U.textCol.value.set(0xffffff);U.pool.value.set(...(PH?PH.pool:theme.pool));
const fl=mesh(new T.PlaneGeometry(120,120).rotateX(-Math.PI/2),mat({color:theme.bg,roughness:.95,specularIntensity:.25},{floor:true}),[0,0,0],S.s,{cast:false});
const D=await device({metal:+(Q.get('m')||.62),rough:+(Q.get('r')||.4),body:Q.get('b')||'#dedbd5'});D.G.rotation.y=-.34;D.G.position.set(2.15,0,.3);S.s.add(D.G);S.spin.push(...D.spin);
S.look([-1.2,21,18.6],[.05,.6,.05],25.3);
if(PH){D.G.rotation.y=PH.ry;D.G.position.set(0,0,0);const[x,,z]=PH.at;S.look([x-1.2,21,z+18.6],[x,.6,z],PH.fov);D.G.traverse(o=>{if(o.material?.emissiveMap)o.material.specularIntensity=.2})}
const SEG=2.5,DUR=7.5,mod=(a,b)=>((a%b)+b)%b;
// key i goes down at i*SEG+.35; the display changes as it bottoms out
const T0=.35,down=x=>x<0?0:x<.12?smooth(x/.12):x<.75?1:1-ease((x-.75)/.5),glow=x=>x<.03?0:x<.16?(x-.03)/.13:x<.75?1:1-smooth((x-.75)/.9);
const st=t=>{const pr=[0,1,2].map(i=>down(mod(t-i*SEG-T0,DUR))),gl=[0,1,2].map(i=>glow(mod(t-i*SEG-T0,DUR)));let turn=0;for(let i=0;i<3;i++)turn+=ease((t-i*SEG-T0-.05)/.6)*[.6,.6,-1.2][i];return{pr,gl,turn}};
// phone Seek: four whole rows, magnified, with the empty middle of each row taken out
const seekPhone=(u,ox)=>{const g=D.scr.g,im=D.scr.sk[Math.max(0,Math.min(6,Math.floor((u-.2)/.075)+1))],vw=846,vh=vw*741/SW,l=500,r=vw-l,q=SW/vw;g.save();g.beginPath();g.rect(ox,0,SW,741);g.clip();g.translate(ox,0);g.drawImage(im,0,0,l,vh,0,0,l*q+1,741);g.drawImage(im,1520-r,0,r,vh,l*q,0,r*q,741);g.restore()};
// draws one app into the display, optionally magnified around a corner, shifted by ox while it slides in
const show=(k,u,ox)=>{if(!PH)return D.scr.draw[k](u,ox);const g=D.scr.g;if(k==='seek')return seekPhone(u,ox);const [x,y,z]=PH.zoom[k];g.save();g.beginPath();g.rect(ox,0,SW,741);g.clip();g.translate(ox,0);g.scale(z,z);g.translate(-x,-y);D.scr.draw[k](u,0);g.restore()};
let last=-1;window.seek=t=>{t=mod(t,DUR);const x=mod(t-T0-.1,DUR),i=Math.floor(x/SEG),u=(x-i*SEG)/SEG,k=ease(u*SEG/.55),o=(i+2)%3;
  if(k<1)show(KEYS[o],1,-k*SW);show(KEYS[i],u,(1-k)*SW);D.scr.t.needsUpdate=true;
  S.render(t,tt=>{const s=st(tt);D.pose(s.pr,s.turn,s.gl)})};
window.ready=true;
