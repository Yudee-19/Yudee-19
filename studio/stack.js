import {T,U,Q,studio,mat,mesh,fonts,canvas,tex,keycap,icon,smooth,ease} from './lib.js';import {tray} from './tray.js';
// ?phone=1 is the 400px wide version: same keys, same order, five rows.
await fonts();const phone=Q.get('phone')==='1',W=phone?400:880,H=phone?484:300;
const S=studio({w:W,h:H,bg:0xa82715,view:11,lens:0,key:{dir:phone?[-.68,.56,-.46]:[-.72,.5,-.48],size:.15,I:4.6,col:0xfff0dc},sky:{I:1.8,col:0xf2f5ff},bounce:.16});
const ft=tex(canvas(8,8));U.floorTex.value=ft;U.pool.value.set(-3,-3,11,.25);
mesh(new T.PlaneGeometry(140,140).rotateX(-Math.PI/2),mat({color:0xa82715,roughness:.95,specularIntensity:.25},{floor:true}),null,S.s,{cast:false});
const cream=['#eeebe4','#26242a'],lang=['#1d2757','#ffffff'],data=['#d77d9c','#241a20'],infra=['#f0ab35','#26242a'];
// colour groups: languages, frameworks, databases, infrastructure
const R=[[['TypeScript','typescript',1.22,lang],['Python','python',1,lang],['C#',null,.8,lang],['Rust',null,.92,lang],['React','react',.95],['Next.js','nextdotjs',.95],['Node.js','nodedotjs',.95]],[['FastAPI','fastapi',1],['.NET',null,.92],['PostgreSQL','postgresql',1.3,data],['MongoDB','mongodb',1.2,data],['Redis','redis',.9,data],['Docker','docker',.95,infra],['AWS',null,.85,infra],['Cloudflare Workers','cloudflareworkers',2.02,infra]]];
// phone rows: how many keys, and their relative widths
if(phone){const all=R.flat(),w=[2.4,1.65,1.1,1.55, 1.9,2.2,2.2, 2.2,1.7,2.75, 2.65,1.9,2.05, 1.75,3.75];let i=0;R.length=0;for(const n of[4,3,3,3,2])R.push(all.slice(i,i+n).map((k,j)=>[k[0],k[1],w[i+j],k[3]])),i+=n}
const WW=phone?7.3:16,gap=.12,KD=1.62,NR=R.length;const X=tray(WW/2+.07,NR*KD/2+(NR-1)*gap/2+.06,{m:.46,H0:.85,floor:.2,r:.6}),G=new T.Group();G.add(X.G);G.rotation.y=-.02;G.position.set(0,0,.1);S.s.add(G);const keys=[];
for(const[ri,row]of R.entries()){const u=row.reduce((s,k)=>s+k[2],0),pw=(WW-gap*(row.length-1))/u;let x=-WW/2;for(const[name,ic,w,c]of row){const kw=w*pw,a=kw/2,b=KD/2,[bg,fg]=c||cream,ta=a-.14,tb=b-.14,px=150,cw=Math.round(ta*2*px),ch=Math.round(tb*2*px);
  const paint=async(bgc,fgc)=>{const cv=canvas(cw,ch),g=cv.getContext('2d');g.fillStyle=bgc;g.fillRect(0,0,cw,ch);g.fillStyle=fgc;g.textBaseline='alphabetic';if(ic){const s=.52*px;g.drawImage(await icon(ic,fgc,512),.17*px,.15*px,s,s);let fs=(phone?.36:.3)*px;g.font=`600 ${fs}px Geist`;const mw=cw-(phone?.3:.38)*px,tw=g.measureText(name).width;if(tw>mw)g.font=`600 ${fs*mw/tw}px Geist`;g.fillText(name,.165*px,ch-.2*px)}else{g.font=`600 ${.44*px}px Geist`;g.textAlign='center';g.fillText(name,cw/2,ch/2+.17*px)}return cv};
  const m=mat({map:tex(await paint(bg,fg)),bumpMap:tex(await paint('#fff','#000'),false),bumpScale:1.2,roughness:.54,specularIntensity:.75,envMapIntensity:.8});keys.push(mesh(keycap(a,b,.78,{taper:.14,fil:.09,dish:.07}),m,[x+a,.62,(ri-(NR-1)/2)*(KD+gap)],X.G));x+=kw+gap}}
if(phone){S.c.near=60;S.look([-.6,92,46],[0,.3,.12],2*Math.atan(H/W*(WW+1.06)*1.075/2/102.9)*180/Math.PI)}else S.look([-.15,19,10.5],[0,.55,.2],17.2);
window.seek=t=>S.render(t,()=>{});window.ready=true;
