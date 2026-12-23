#!/usr/bin/env bash
# Records the desktop images into ../assets. Needs Chrome, ffmpeg and Python with Pillow. Run "npm ci" first.
set -euo pipefail
cd "$(dirname "$0")"
node rec.mjs "hero.html" ../assets/hero.webp --dur 7.5 --fps 20 --w 880 --h 600 --dpr 2 --q 78 --alpha 1
node rec.mjs "proj.html?k=ribbon&n=40" ../assets/ribbonwin.webp --dur 6 --fps 20 --w 880 --h 480 --dpr 2 --q 76 --alpha 1
node rec.mjs "proj.html?k=tween&n=40" ../assets/tweenus.webp --dur 6 --fps 20 --w 880 --h 480 --dpr 2 --q 76 --alpha 1
node rec.mjs "proj.html?k=seek&n=40" ../assets/seek.webp --dur 5 --fps 20 --w 880 --h 480 --dpr 2 --q 80 --alpha 1
node rec.mjs "stack.html?n=200" stack.png --at 0 --w 880 --h 300 --dpr 2
python -c "from PIL import Image;Image.open('stack.0.png').save('../assets/stack.webp',quality=96,method=6,use_sharp_yuv=True)"
rm stack.0.png
