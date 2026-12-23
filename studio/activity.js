// One key for each day of the past year, from days.json. ?phone=1 stacks the year in two trays for a 400px wide image.
// Everything that depends on the data (total, busiest day, colours, heights, columns, months) is worked out here.
import {T,U,Q,studio,mat,mesh,fonts,canvas,tex,smooth,lerp,keycap} from './lib.js';import {tray} from './tray.js';
await fonts();const phone=Q.get('phone')==='1',DUR=8;const days=await(await fetch('./days.json')).json();
if(!Array.isArray(days)||days.length<7||days.some(d=>!/^\d{4}-\d\d-\d\d$/.test(d[0])||!Number.isInteger(d[1])||d[1]<0))throw new Error('days.json is not usable');
const L=phone?{W:400,H:+Q.get('h')||530,trays:+Q.get('trays')||2,rot:-.05,month:.5,view:13,num:[24,68,52],copy:19,lines:[102,127],lab:18,sub:17}
  :{W:880,H:356,trays:1,rot:-.1,month:.44,view:15,num:[38,78,50],copy:20,lines:[112,138],lab:20,sub:16};
const {W,H}=L,NT=L.trays;
const S=studio({w:W,h:H,bg:0xa82715,view:L.view,lens:.07,key:{dir:[-.78,.46,.1],size:.13,I:5,col:0xffeed8},sky:{I:1.7,col:0xf2f5ff},bounce:.16});

// ---------- data ----------
const total=days.reduce((s,d)=>s+d[1],0),best=days.reduce((q,d,i)=>d[1]&&d[1]>=q.n?{n:d[1],i}:q,{n:0,i:-1}); // ties: most recent
const date=(d,o)=>new Date(d+'T00:00Z').toLocaleString('en-GB',{timeZone:'UTC',...o});
// Counts are placed on a 0 to 48 scale (the ramp below). The top of the scale is the busiest day, but one freak day may
// not flatten the rest (2.5 times the 95th percentile at most), and a very quiet year stays low (8 at least).
const some=days.map(d=>d[1]).filter(Boolean).sort((a,b)=>a-b),top=Math.max(8,Math.min(best.n,2.5*(some[Math.floor(some.length*.95)]||0)));
const level=n=>n?Math.min(48,Math.max(1,n/top*48)):0;
const ramp=[[0,'#d9d4ca'],[1,'#e9c98e'],[5,'#efad3a'],[14,'#ee7a22'],[28,'#dd3a1c'],[48,'#a5101f']].map(([n,c])=>[n,new T.Color(c)]);
const col=n=>{for(let i=1;i<ramp.length;i++)if(n<=ramp[i][0]){const f=(n-ramp[i-1][0])/(ramp[i][0]-ramp[i-1][0]);return ramp[i-1][1].clone().lerp(ramp[i][1],f)}return ramp.at(-1)[1]};
const lead=new Date(days[0][0]+'T00:00Z').getUTCDay(),NC=Math.ceil((lead+days.length)/7),per=Math.ceil(NC/NT); // columns, columns per tray

// ---------- scene ----------
const p=.4,a=(phone?per:NC)*p/2+.06,b=7*p/2+.06,G=new T.Group();S.s.add(G);if(!phone)G.rotation.y=L.rot;
mesh(new T.PlaneGeometry(200,200).rotateX(-Math.PI/2),mat({color:0xa82715,roughness:.95,specularIntensity:.25},{floor:true}),null,S.s,{cast:false});
const labelTray=best.i<0?0:Math.min(NT-1,Math.floor((lead+best.i)/7/per));
let zs=[0];
if(phone){ // screen heights of the tray centres: the busiest day's label sits in the gap above its own tray
  const deep=+Q.get('deep')||122,gap=+Q.get('gap')||38,room=+Q.get('room')||58,y0=H-30-deep*NT-gap*(NT-1)-room;const e=60*Math.PI/180,ppu=W/((a+.42)*2*1.085),D=260;
  S.c.near=200;S.c.far=320;zs=[];let y=y0;for(let j=0;j<NT;j++){if(j===labelTray)y+=room;zs.push((y+deep/2-H/2)/(ppu*Math.sin(e)));y+=deep+gap}
  U.pool.value.set(-2,-5,13,.3);S.look([0,D*Math.sin(e),D*Math.cos(e)],[0,0,0],2*Math.atan(H/2/ppu/D)*180/Math.PI);S.focus.set(0,0,0)}
else{G.position.set(0,0,1);G.scale.setScalar((53*p/2+.48)/(a+.42));U.pool.value.set(-4,-5,17,.22);S.look([-1.2,19.5,12.5],[.0,.35,-1.75],25.6);S.focus.set(0,.35,-1.0)}
// caps are taller and warmer with the day's count; one mesh per week, so far weeks can be skipped while the light moves
const geo=keycap(p*.455,p*.455,.42,{taper:.034,fil:.028,dish:.022,r:.035,rt:.04,nc:4,ne:4,wall:2,edge:5,top:5}),cm=mat({color:0xffffff,roughness:.5,specularIntensity:.7,envMapIntensity:.8});
const TR=zs.map((z,j)=>{const X=tray(a,b,{m:.42,front:.5,H0:.62,floor:.12,r:.42}),n=phone?Math.min(per,NC-j*per):NC,pitch=phone?per*p/n:p,at=c=>(c-(n-1)/2)*pitch,weeks=[],strips=[];X.G.position.z=z;if(phone)X.G.rotation.y=L.rot;G.add(X.G);
  // light strips under the caps; in the first and last week only below days that exist, bare floor must not light up
  const floor=()=>mat({color:0x111013,roughness:.9,envMapIntensity:.1}),strip=(i,m,d,z,y)=>mesh(new T.PlaneGeometry(pitch,d).rotateX(-Math.PI/2),m,[at(i),y,X.zc+z],X.G,{cast:false});
  for(let i=0;i<n;i++){const m=floor(),k=(j*per+i)*7-lead,r0=Math.max(0,-k),r1=Math.min(7,days.length-k);m.emissive.set(0xff8a1e);m.emissiveIntensity=0;strips.push({x:at(i),m});
    if(r1-r0===7)strip(i,m,b*2,0,.13);else{strip(i,floor(),b*2,0,.13);strip(i,m,(r1-r0)*p-.06,((r0+r1)/2-3.5)*p,.135)}}
  const wl=new T.PointLight(0xffa040,0,3.2,1.4);X.G.add(wl);
  // month names on the front lip, starting at the week that holds the 1st
  const mc=canvas(4096,Math.round(4096*(phone?.7:.4131)/(a*2))),g=mc.getContext('2d'),px=4096/(a*2),mz=phone?.7:a*2*mc.height/4096;g.fillStyle='#1b191d';g.font=`600 ${L.month*px}px Geist`;
  const M=new T.Matrix4();for(let c=0;c<n;c++){const list=[];for(let r=0;r<7;r++){const i=(j*per+c)*7+r-lead;if(i>=0&&i<days.length)list.push({i,r})}
    const im=new T.InstancedMesh(geo,cm,list.length);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;
    list.forEach(({i,r},k)=>{const v=level(days[i][1]),h=v?1.1+Math.pow(v/48,.75)*3.3:.98;M.makeScale(1,h,1).setPosition(at(c),.2,X.zc+(r-3)*p);im.setMatrixAt(k,M);im.setColorAt(k,col(v));if(i===best.i)best.top=[X.G,new T.Vector3(at(c),.12+h*.42+.03,X.zc+(r-3)*p)];
      if(days[i][0].endsWith('-01')){const t=date(days[i][0],{month:'short'}).slice(0,3);g.fillText(t,Math.min((at(c)+a-p/2)*px,4096-g.measureText(t).width-4),(phone?.5:.327)*px)}});X.G.add(im);weeks.push({x:at(c),im})}
  mesh(new T.PlaneGeometry(a*2,mz).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:tex(mc),transparent:true,roughness:.6}),[0,X.H0+.004,X.zc+b+(phone?.42:.4)],X.G,{cast:false});
  return{X,weeks,strips,wl}});
S.c.position.copy(S.pos);S.c.lookAt(S.focus);S.c.updateMatrixWorld();S.s.updateMatrixWorld();
const screen=(g,v)=>{g.localToWorld(v);v.project(S.c);return[(v.x+1)/2*W,(1-v.y)/2*H]};

// ---------- text: headline printed on the desk, busiest day on top ----------
const tc=canvas(S.W,S.H),g=tc.getContext('2d');g.scale(S.W/W,S.H/H);g.fillStyle='#fff';const[nx,ny,ns]=L.num;g.font=`600 ${ns}px Geist`;g.letterSpacing=-.038*ns+'px';const num=total.toLocaleString('en-US'),numEnd=nx+g.measureText(num).width;g.fillText(num,nx,ny);
g.letterSpacing='-.1px';g.font=`450 ${L.copy}px Geist`;const copy=[`contribution${total===1?'':'s'} in the past year,`,'one key for each day'];copy.forEach((s,i)=>g.fillText(s,nx+(phone?1:2),L.lines[i]));const headEnd=Math.max(numEnd,nx+2+g.measureText(copy[0]).width);
const ft=tex(tc);ft.generateMipmaps=false;ft.minFilter=T.LinearFilter;U.floorTex.value=ft;
if(best.top){const o=S.og,[x,y]=screen(...best.top),t=`${best.n.toLocaleString('en-US')} on ${date(days[best.i][0],{day:'numeric',month:'long'})}`;o.setTransform(S.W/W,0,0,S.H/H,0,0);o.font=`600 ${L.lab}px Geist`;const tw=o.measureText(t).width,edge=phone?24:40;
  let ty=86,right=Math.max(Math.min(W-edge,x+70),Math.min(W-28,x+1)),lx=x;
  if(phone){const q=TR[labelTray].X,back=screen(q.G,new T.Vector3(0,q.H0,-q.B))[1];ty=back-30;right=Math.min(W-edge,Math.max(edge+tw,x+70))}
  else if(right-tw<headEnd+28){right=headEnd+28+tw;lx=Math.max(x,right-70)} // the label steps aside for the headline and the line bends
  o.strokeStyle='#f6ece2';o.lineWidth=1.25;o.lineJoin='round';o.beginPath();o.moveTo(x,y-4);if(lx!==x){o.lineTo(x,154);o.lineTo(lx,154)}o.lineTo(lx,ty+10);o.stroke();o.fillStyle='#f6ece2';o.beginPath();o.arc(x,y-4,2.6,0,7);o.fill();
  o.textAlign='right';o.fillText(t,right,ty-22);o.font=`450 ${L.sub}px Geist`;o.fillText('busiest day',right,ty)}

// ---------- a light under the caps runs through the year ----------
// The big lights never change, so they are drawn once with many samples; each frame adds only the running light.
const mod=(a,b)=>((a%b)+b)%b,step=2*a+2.4,end=a+3.2+(NT-1)*step,wave=(t,j)=>lerp(-a-3.2,end,mod(t,DUR)/DUR)-j*step,on=x=>Math.abs(x)<a+3;
const NB=+Q.get('n')||96,NG=+Q.get('g')||10;let ready=false;
const area=t=>{let q=null;TR.forEach(({X},j)=>{const w=wave(t,j);if(!on(w))return;for(const x of[-3.6,3.6])for(const y of[0,2.3])for(const z of[-3,3]){const[u,v]=screen(X.G,new T.Vector3(w+x,y,X.zc+z));q??=[u,v,u,v];q=[Math.min(q[0],u),Math.min(q[1],v),Math.max(q[2],u),Math.max(q[3],v)]}});return q&&[q[0]/W,q[1]/H,(q[2]-q[0])/W,(q[3]-q[1])/H]};
window.seek=t=>{if(!ready){TR.forEach(q=>q.wl.visible=false);S.base(NB);TR.forEach(q=>q.wl.visible=true);ready=true}
  S.c.clearViewOffset();S.c.position.copy(S.pos);S.c.lookAt(S.focus);S.c.updateMatrixWorld();
  TR.forEach(({weeks},j)=>weeks.forEach(k=>k.im.visible=Math.abs(k.x-wave(t,j))<3.8));
  S.glow(t,tt=>TR.forEach(({X,strips,wl},j)=>{const w=wave(tt,j);strips.forEach(({x,m})=>m.emissiveIntensity=4.5*Math.exp(-(((x-w)/.8)**2)));wl.position.set(w,.75,X.zc);wl.intensity=8*smooth((a+1-Math.abs(w))/1.2)}),NG,area(t))};
window.ready=true;
