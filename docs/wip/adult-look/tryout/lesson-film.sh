#!/bin/sh
# sh lesson-film.sh <work folder> <course>/<lesson> <name> <from>-<to> [<from>-<to> …]: stretches of a real 3D lesson as
# one clip (../<name>.mp4, 1280 wide like the real video, 8 frames a second, no sound). The studio must be running
# (cd workshop && node studio/server.mjs --no-open). Three browsers draw at once: about 2 seconds a frame.
# FRAMES=1 keeps the frames already in <work folder>.
set -e
cd "$(dirname "$0")"; S=$1; ID=$2; NAME=$3; shift 3; FPS=8
if [ -z "$FRAMES" ]; then
  rm -rf "$S"/st-*; i=0
  for R in "$@"; do
    i=$((i + 1)); D="$S/st-$(printf %02d $i)"; mkdir -p "$D"
    ID=$ID W=1280 node cast-shots.cjs "$D" film "${R%-*}" "${R#*-}" $FPS > "$D/log.txt" 2>&1 &
    [ $((i % 3)) -eq 0 ] && wait
  done
  wait
fi
rm -rf "$S/frames"; mkdir -p "$S/frames"; n=0
for D in "$S"/st-*; do for f in "$D"/f-*.jpg; do n=$((n + 1)); cp "$f" "$S/frames/f-$(printf %05d $n).jpg"; done; done
ffmpeg -y -loglevel error -framerate $FPS -i "$S/frames/f-%05d.jpg" -vf "scale=1280:-2:flags=lanczos,format=yuv420p" -c:v libx264 -crf 24 -r 24 -movflags +faststart "../$NAME.mp4"
echo "$n frames"; ls -la "../$NAME.mp4"
