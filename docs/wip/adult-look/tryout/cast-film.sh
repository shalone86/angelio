#!/bin/sh
# sh cast-film.sh <work folder> [host|three|cards]: a cast try-out as a clip, a small GIF and a sheet of stills in
# docs/wip/adult-look/ (host: the host alone, host-cast.*; three: all three, a confession and a wedding, three-cast.*;
# cards: the missal cards in the real player, cards-missal.*).
# First: ./cast-install.sh, and the studio running (cd workshop && node studio/server.mjs --no-open). About 10 minutes
# (three browsers draw a third of the film each). FRAMES=1 keeps the frames already in <work folder>/frames.
set -e
cd "$(dirname "$0")"; S=$1; OUT=..; FPS=12
if [ "$2" = three ]; then LESSON=05-three-cast; END=27.2; NAME=three-cast; elif [ "$2" = cards ]; then LESSON=06-cards; END=31; NAME=cards-missal; else LESSON=04-host-cast; END=30.5; NAME=host-cast; fi
if [ -z "$FRAMES" ]; then
  rm -rf "$S/frames" "$S"/part-*; mkdir -p "$S/frames"
  N=$(python3 -c "print(round($END * $FPS))"); PER=$(( (N + 2) / 3 ))
  for i in 0 1 2; do
    A=$((i * PER)); B=$(( (i + 1) * PER )); [ $B -gt $N ] && B=$N; mkdir -p "$S/part-$i"
    LESSON=$LESSON W=1000 node cast-shots.cjs "$S/part-$i" film $(python3 -c "print($A / $FPS)") $(python3 -c "print($B / $FPS)") $FPS &
  done
  wait
  for i in 0 1 2; do A=$((i * PER)); j=0; for f in "$S/part-$i"/f-*.jpg; do j=$((j + 1)); mv "$f" "$S/frames/f-$(printf %04d $((A + j))).jpg"; done; done
fi
ffmpeg -y -loglevel error -framerate $FPS -i "$S/frames/f-%04d.jpg" -vf "scale=960:-2:flags=lanczos,format=yuv420p" -c:v libx264 -crf 23 -r 24 -movflags +faststart $OUT/$NAME.mp4
ffmpeg -y -loglevel error -framerate $FPS -i "$S/frames/f-%04d.jpg" -vf "fps=8,scale=420:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" $OUT/$NAME.gif
if [ "$2" = cards ]; then
  python3 cast-sheet.py "$S/frames" $FPS $OUT/$NAME.jpg "2.5:The title" "6.2:The words as they are said" "15.5:A quotation, word by word" "25.5:A question" "29.5:The answer" "30.8:True or false"
elif [ "$2" = three ]; then
  python3 cast-sheet.py "$S/frames" $FPS $OUT/$NAME.jpg "3.6:The priest comes up the aisle" "9.6:She waits her turn, praying" "13.4:He kneels; the priest absolves him" "17.8:Up the aisle, arm in arm" "22.4:They look at each other" "26.2:They kneel; he blesses them"
else
  python3 cast-sheet.py "$S/frames" $FPS $OUT/$NAME.jpg "3.0:Points, turns his head to us" "10.85:Walks to the bench" "15.6:Sits, looks up at it" "19.8:Walks up the aisle" "24.6:Kneels, bows his head" "29.0:Prays standing up"
fi
ls -la $OUT/$NAME.mp4 $OUT/$NAME.gif $OUT/$NAME.jpg
