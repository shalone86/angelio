#!/bin/sh
# sh cast-film.sh <work folder>: the cast try-out as a clip, a small GIF and a sheet of stills in docs/wip/adult-look/.
# First: ./cast-install.sh, and the studio running (cd workshop && node studio/server.mjs --no-open). About 10 minutes.
# FRAMES=1 keeps the frames already in <work folder>/frames (just builds the pictures again).
set -e
cd "$(dirname "$0")"; S=$1; OUT=..; FPS=12; END=30.5
if [ -z "$FRAMES" ]; then rm -rf "$S/frames"; mkdir -p "$S/frames"; W=1000 node cast-shots.cjs "$S/frames" film 0 $END $FPS; fi
ffmpeg -y -loglevel error -framerate $FPS -i "$S/frames/f-%04d.jpg" -vf "scale=960:-2:flags=lanczos,format=yuv420p" -c:v libx264 -crf 23 -r 24 -movflags +faststart $OUT/host-cast.mp4
ffmpeg -y -loglevel error -framerate $FPS -i "$S/frames/f-%04d.jpg" -vf "fps=8,scale=480:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" $OUT/host-cast.gif
python3 cast-sheet.py "$S/frames" $FPS $OUT/host-cast.jpg "3.0:Points, turns his head to us" "10.85:Walks to the bench" "15.6:Sits, looks up at it" "19.8:Walks up the aisle" "24.6:Kneels, bows his head" "29.0:Prays standing up"
ls -la $OUT/host-cast.mp4 $OUT/host-cast.gif $OUT/host-cast.jpg
