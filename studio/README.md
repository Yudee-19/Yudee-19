# Macropad studio

The three.js scenes behind the images in the profile README. Each scene is a page that `rec.mjs` records with Chrome and ffmpeg.

| To rebuild | Run from this folder |
|---|---|
| Desktop images | `bash record-desktop.sh` |
| Phone images | `bash record-phone.sh` |
| Contributions images | `node fetch-days.mjs Yudee-19`, then `bash record-activity.sh` |

Run `npm ci` once first. You need Chrome and ffmpeg, and Python with Pillow for the desktop images. Without a graphics card, set `SWIFTSHADER=1`.

The Contributions workflow redraws the contributions images once a day, just after midnight in India, and publishes them to the `live` branch. It can also be started by hand from the Actions tab.

The font is Geist, under the SIL Open Font License. See `media/geist-LICENSE.txt`.
