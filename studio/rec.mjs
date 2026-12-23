// STILLS:  node rec.mjs page.html out.png --at 0,1.5,3 --w 880 --h 500 [--dpr 2]   -> out.0.png out.1.5.png ...
// LOOP:    node rec.mjs page.html out.webp --dur 6 --fps 15 --w 880 --h 500 [--dpr 1.6] [--q 72]
//          add --still out-still.webp --still-at 35 to also save frame 35 of the loop as a still (needs --alpha 1).
// The page must define async window.seek(t) (seconds) that draws exactly time t, and set window.ready=true when loaded.
// Only one render runs at a time machine-wide (lock), the computer has little free memory.
// Env: CHROME_PATH (browser to use), SWIFTSHADER=1 (draw on the CPU, for machines without a GPU), CI (adds --no-sandbox).
// Exits non-zero when the page throws, a shader fails, a file is missing or ffmpeg fails.
import p from 'puppeteer-core';import fs from 'fs';import {spawn} from 'child_process';import {serve} from './srv.mjs';
const [,,page,out,...r]=process.argv;const o={};for(let i=0;i<r.length;i+=2)o[r[i].slice(2)]=r[i+1];
const w=+o.w||880,h=+o.h||500,dpr=+o.dpr||(o.at?1:1.6),soft=process.env.SWIFTSHADER==='1';
const chrome=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/opt/google/chrome/chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f=>fs.existsSync(f));
if(!chrome){console.error('Chrome not found, set CHROME_PATH');process.exit(1)}
const args=['--hide-scrollbars','--font-render-hinting=none',...(soft?['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:[process.platform==='win32'?'--use-angle=d3d11':'--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist']),...(process.env.CI?['--no-sandbox','--disable-dev-shm-usage']:[])];
const run=(cmd,a)=>{const f=spawn(cmd,a,{stdio:['pipe','inherit','inherit']});let err=null;f.stdin.on('error',e=>err??=e);const done=new Promise((ok,no)=>{f.on('error',no);f.on('close',c=>c||err?no(new Error(`${cmd} failed (${c??err})`)):ok())});done.catch(()=>{});return{f,done}};
const L='render.lock';const alive=pid=>{try{process.kill(pid,0);return true}catch{return false}};
for(;;){try{fs.writeFileSync(L,String(process.pid),{flag:'wx'});break}catch{let q=0;try{q=+fs.readFileSync(L,'utf8')}catch{}if(q&&!alive(q)){try{fs.unlinkSync(L)}catch{}}await new Promise(r=>setTimeout(r,700+Math.random()*600))}}
let s,b;const bad=[];const check=()=>{if(bad.length)throw new Error('page failed: '+bad[0])};
try{s=await serve();b=await p.launch({executablePath:chrome,headless:true,args,protocolTimeout:soft?1800000:300000});
const g=await b.newPage();g.on('console',m=>{const t=m.text();if(['error','warn'].includes(m.type()))console.log('page:',t.slice(0,300));if(m.type()==='error'&&/shader|program|context/i.test(t))bad.push(t.slice(0,300))});
g.on('pageerror',e=>{console.log('PAGE ERROR',String(e).slice(0,400));bad.push(String(e).slice(0,300))});g.on('error',e=>bad.push('crash '+e));
g.on('response',q=>{if(q.status()>=400&&!q.url().endsWith('/favicon.ico'))bad.push(q.status()+' '+q.url())});
await g.setViewport({width:w,height:h,deviceScaleFactor:dpr});await g.goto(`http://127.0.0.1:${s.port}/${page}`,{waitUntil:'load',timeout:soft?180000:30000});
{const t0=Date.now(),max=soft?300000:40000;while(!await g.evaluate('window.ready===true')){check();if(Date.now()-t0>max)throw new Error('page was not ready in time');await new Promise(r=>setTimeout(r,100))}}
await g.evaluate(()=>document.fonts.ready);
const shot=async(t,type)=>{await g.evaluate(async t=>{await window.seek(t);if(!window.out)await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},t);const hasOut=await g.evaluate(()=>!!window.out);let d;if(hasOut){const u=await g.evaluate(type=>window.out.toDataURL('image/'+type,.97),type);d=Buffer.from(u.split(',')[1],'base64')}else d=Buffer.from(await g.screenshot({type,omitBackground:o.alpha==='1',...(type==='jpeg'?{quality:97}:{})}));check();return d};
if(o.at){for(const t of o.at.split(',')){const f=out.replace(/\.png$/,`.${t}.png`);fs.writeFileSync(f,await shot(+t,'png'));console.log(f)}}
else{const fps=+o.fps||15,n=Math.round((+o.dur||6)*fps);const ty=o.alpha==='1'?'png':'jpeg';const {f,done}=run('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v',ty==='png'?'png':'mjpeg','-i','-','-c:v','libwebp_anim','-lossless','0','-q:v',o.q||'72','-compression_level',o.c||'3','-loop','0',out]);
let dead=false;done.catch(()=>{dead=true});
const t0=Date.now();let first=0;for(let i=0;i<n;i++){const d=await shot(i/fps,ty);if(!i)first=Date.now()-t0;if(dead)break;
  if(o.still&&i===(+o['still-at']||0)){const q=run('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v',ty==='png'?'png':'mjpeg','-i','-','-frames:v','1','-c:v','libwebp','-lossless','0','-q:v',o['still-q']||'92','-compression_level','6',o.still]);q.f.stdin.end(d);await q.done;console.log(o.still,(fs.statSync(o.still).size/1e3).toFixed(0)+'kB')}
  if(!f.stdin.write(d))await Promise.race([new Promise(r=>f.stdin.once('drain',r)),done.catch(()=>{})])}
f.stdin.end();await done;console.log(out,n,'frames',(fs.statSync(out).size/1e6).toFixed(2)+'MB',Math.round((Date.now()-t0)/1000)+'s, first frame',Math.round(first/1000)+'s')}
}catch(e){console.error('FAILED',e?.message||e);process.exitCode=1
}finally{await b?.close().catch(()=>{});s?.close();try{fs.unlinkSync(L)}catch{}}
