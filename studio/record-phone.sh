# Phone versions of the four animated images (400 css px wide, dpr 2). Run from studio/: bash record-phone.sh
set -e
R="node rec.mjs"
$R "hero.html?phone=1&n=40" ../assets/hero-phone.webp --dur 7.5 --fps 16 --w 400 --h 552 --dpr 2 --q 80 --alpha 1
$R "proj.html?k=ribbon&phone=1&n=40" ../assets/ribbonwin-phone.webp --dur 6 --fps 16 --w 400 --h 508 --dpr 2 --q 77 --alpha 1
$R "proj.html?k=tween&phone=1&n=40" ../assets/tweenus-phone.webp --dur 6 --fps 16 --w 400 --h 508 --dpr 2 --q 81 --alpha 1
$R "proj.html?k=seek&phone=1&n=40" ../assets/seek-phone.webp --dur 5 --fps 16 --w 400 --h 508 --dpr 2 --q 86 --alpha 1
echo ALLDONE
