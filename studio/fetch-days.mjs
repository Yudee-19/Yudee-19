// Writes days.json: [["YYYY-MM-DD",count],...] for the past year, oldest first.
//   node fetch-days.mjs [login] [--file page.html] [--out days.json]
// Reads the public contributions page; if that fails or does not add up, asks the GraphQL API (needs GITHUB_TOKEN).
// Nothing is written unless every check passes.
import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const day=86400000;

export function parsePage(html){
  const head=html.match(/<h2[^>]*>\s*([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/);if(!head)throw new Error('heading with the total not found');
  const attr=(t,n)=>t.match(new RegExp(`\\s${n}="([^"]*)"`))?.[1];
  const tips=new Map();for(const[,tag,text]of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)){const m=text.trim().match(/^(No|[\d,]+) contributions? on /);if(m)tips.set(attr(tag,'for'),m[1]==='No'?0:Number(m[1].replaceAll(',','')))}
  // cells are grouped by weekday, so they are sorted by date here
  const days=[];for(const[,tag]of html.matchAll(/<td\b([^>]*)>/g)){const d=attr(tag,'data-date');if(!d)continue;const n=tips.get(attr(tag,'id'));if(n===undefined)throw new Error('no count for '+d);
    if((attr(tag,'data-level')==='0')!==(n===0))throw new Error(`${d}: count ${n} does not fit its colour level`);days.push([d,n])}
  days.sort((a,b)=>a[0]<b[0]?-1:1);return{days,total:Number(head[1].replaceAll(',',''))}}

export function parseCalendar(j){const c=j?.data?.user?.contributionsCollection?.contributionCalendar;if(!c)throw new Error('no calendar in the API answer '+JSON.stringify(j?.errors??'').slice(0,200));
  return{days:c.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount])),total:c.totalContributions}}

export function verify({days,total},now=Date.now()){
  if(days.length<360||days.length>372)throw new Error(`${days.length} days, expected 360 to 372`);
  days.forEach(([d,n],i)=>{if(!/^\d{4}-\d\d-\d\d$/.test(d)||new Date(d+'T00:00Z').toISOString().slice(0,10)!==d)throw new Error('bad date '+d);if(!Number.isInteger(n)||n<0)throw new Error(`bad count on ${d}: ${n}`);
    if(i&&Date.parse(d)-Date.parse(days[i-1][0])!==day)throw new Error(`gap or wrong order between ${days[i-1][0]} and ${d}`)});
  const sum=days.reduce((s,d)=>s+d[1],0);if(sum!==total)throw new Error(`days add up to ${sum}, the page says ${total}`);
  if(now!==null&&Math.abs(now-Date.parse(days.at(-1)[0]))>3*day)throw new Error('data ends on '+days.at(-1)[0]);return days}

async function fromPage(login){const r=await fetch(`https://github.com/users/${login}/contributions`,{headers:{'X-Requested-With':'XMLHttpRequest','Accept-Language':'en-US'},signal:AbortSignal.timeout(30000)});if(!r.ok)throw new Error('page answered '+r.status);return parsePage(await r.text())}
async function fromApi(login){const token=process.env.GITHUB_TOKEN;if(!token)throw new Error('GITHUB_TOKEN is not set');
  const query='query($l:String!){user(login:$l){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}';
  const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json','user-agent':'readme-contributions'},body:JSON.stringify({query,variables:{l:login}}),signal:AbortSignal.timeout(30000)});if(!r.ok)throw new Error('API answered '+r.status);return parseCalendar(await r.json())}

async function main(){const a=process.argv.slice(2),opt=n=>{const i=a.indexOf(n);return i<0?undefined:a.splice(i,2)[1]};
  const file=opt('--file'),out=opt('--out')??path.join(path.dirname(fileURLToPath(import.meta.url)),'days.json'),login=a[0]||'Yudee-19';if(!/^[A-Za-z0-9-]{1,39}$/.test(login))throw new Error('not a GitHub login: '+login);
  let days,from;if(file){const s=fs.readFileSync(file,'utf8');days=verify(file.endsWith('.json')?parseCalendar(JSON.parse(s)):parsePage(s),null);from=file}
  else try{days=verify(await fromPage(login));from='contributions page'}catch(e){console.warn('Contributions page not usable:',e.message);days=verify(await fromApi(login));from='GraphQL API'}
  fs.writeFileSync(out+'.tmp',JSON.stringify(days)+'\n');fs.renameSync(out+'.tmp',out);
  const best=days.reduce((q,d)=>d[1]>=q[1]?d:q);console.log(`${out}: ${days.length} days, ${days[0][0]} to ${days.at(-1)[0]}, total ${days.reduce((s,d)=>s+d[1],0)}, busiest ${best[1]} on ${best[0]} (${from})`)}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)main().catch(e=>{console.error('FAILED, days.json left as it was:',e.message);process.exit(1)});
