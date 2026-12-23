import {T,U,mat,mesh,loft,cutDepth} from './lib.js';
// Cream machined tray with one long cut-out. a,b half sizes of the opening, m margins.
export function tray(a,b,{m=.5,front=0,H0=1,floor=.15,body='#dedbd5',r=.5}={}){const G=new T.Group(),A=a+m,B=b+m+front/2;U.cuts.value[0].set(0,-front/2,a,b);
  const L=[[.2,0],[.18,.12],[.05,.13],[0,.18],[0,H0*.42],[0,H0*.42+.005],[.03,H0*.42+.015],[.03,H0*.42+.045],[0,H0*.42+.055],[0,H0*.42+.06],[0,H0-.12],[.004,H0-.11],[.012,H0-.1],[.09,H0-.012],[.1,H0-.004],[.115,H0]].map(([i,y])=>({a:A-i,b:B-i,r:r-i*.8,y}));for(let i=1;i<=10;i++)L.push({a:A-.115,b:B-.115,r:r-.09,y:H0,s:Math.max(.0001,1-i/10)});
  const bm=mesh(loft(L,{nc:14,ne:30}),mat({color:body,metalness:.62,roughness:.4,side:T.DoubleSide},{cut:true}),null,G);bm.customDepthMaterial=cutDepth();
  const wm=mat({color:0x1b1a1e,roughness:.8,envMapIntensity:.12});mesh(loft([{a:a+.004,b:b+.004,r:.17,y:H0+.003},{a:a-.03,b:b-.03,r:.15,y:H0-.03},{a:a-.03,b:b-.03,r:.15,y:floor-.05}]),wm,[0,0,-front/2],G,{cast:false});
  const fm=mat({color:0x1b1a1e,roughness:.8,envMapIntensity:.12});mesh(new T.PlaneGeometry(a*2,b*2).rotateX(-Math.PI/2),fm,[0,floor,-front/2],G,{cast:false});return{G,A,B,H0,fm,zc:-front/2}}
