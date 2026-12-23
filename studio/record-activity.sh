#!/usr/bin/env bash
# Draws the four contributions images from days.json into ../assets (or the folder given as $1) and checks them.
# Used by hand and by .github/workflows/contributions.yml. On a machine without a GPU set SWIFTSHADER=1.
# Refresh the data first with: node fetch-days.mjs
set -euo pipefail
cd "$(dirname "$0")"
out="${1:-../assets}"; mkdir -p "$out"
new="$out/.new"; rm -rf "$new"; mkdir -p "$new"
# Below about q 85 the encoder skips the last faint steps as the light fades, which leaves streaks beside the tray.
node rec.mjs "activity.html" "$new/activity.webp" --dur 8 --fps 15 --w 880 --h 356 --dpr 2 --q 88 --alpha 1 --still "$new/activity-still.webp" --still-at 40
node rec.mjs "activity.html?phone=1" "$new/activity-phone.webp" --dur 8 --fps 15 --w 400 --h 530 --dpr 2 --q 88 --alpha 1 --still "$new/activity-phone-still.webp" --still-at 32
# Going over the size budget is only reported: a busier year must not stop the daily update. Half as much again fails.
# Size, dimensions, transparency, frames and running time, read straight from the WebP chunks.
node --input-type=module - "$new" <<'JS'
import fs from 'fs';
const dir=process.argv[2],want={'activity.webp':[1760,712,true,150e3,2.3e6],'activity-phone.webp':[800,1060,true,150e3,2e6],'activity-still.webp':[1760,712,false,30e3,500e3],'activity-phone-still.webp':[800,1060,false,30e3,500e3]};let bad=0;
for(const[f,[w,h,anim,min,max]]of Object.entries(want)){const b=fs.readFileSync(`${dir}/${f}`),e=[];if(b.toString('latin1',0,4)!=='RIFF'||b.toString('latin1',8,12)!=='WEBP'||b.readUInt32LE(4)+8!==b.length)e.push('damaged file');
  let W=0,H=0,alpha=false,n=0,ms=0;for(let i=12;i+8<=b.length;){const id=b.toString('latin1',i,i+4),z=b.readUInt32LE(i+4);if(id==='VP8X'){alpha=!!(b[i+8]&16);W=b.readUIntLE(i+12,3)+1;H=b.readUIntLE(i+15,3)+1}if(id==='ANMF'){n++;ms+=b.readUIntLE(i+20,3)}i+=8+z+(z&1)}
  if(W!==w||H!==h)e.push(`is ${W}x${H}, expected ${w}x${h}`);if(!alpha)e.push('no transparency');if(b.length<min||b.length>max*1.5)e.push(`${b.length} bytes, expected ${min} to ${max}`);else if(b.length>max)console.log(`note: ${f} is over its budget of ${max} bytes`);
  if(anim&&(n<60||n>120||Math.abs(ms-8000)>150))e.push(`${n} frames, ${ms} ms, expected up to 120 frames in 8000 ms`);if(!anim&&n)e.push('should not move'); // equal frames are merged, so there can be fewer than 120
  console.log(e.length?'BAD':'ok',f,`${W}x${H}`,(b.length/1e6).toFixed(2)+'MB',anim?`${n} frames ${ms} ms`:'',e.join('; '));bad+=e.length}
process.exit(bad?1:0);
JS
mv "$new"/*.webp "$out"/; rmdir "$new"
