#!/bin/sh
# sh pose-pictures.sh <S>: the quick pose pictures (no studio needed), for pose-sheets.py.
#   <S>/pv/sheet-a.png, sheet-b.png: every pose in two rows, turned toward the light.
#   <S>/film/: the walk film. One walker crosses toward the light, 2 pictures a pose, so 8 pictures a second show
#   4 poses a second: two steps. A step is about 10.5 blocks (0.29), so each picture moves him a quarter of that.
S=$1; HERE=$(cd "$(dirname "$0")" && pwd); mkdir -p "$S/pv" "$S/film"; rm -f "$S"/film/*.png
node "$HERE/pose-shot.cjs" "$S/pv/sheet-a.png" "light=warm&view=front&poses=stand,idle,walk-1,walk-2,walk-3,walk-4&faces=-0.5&gap=0.78&cy=0.6&dist=6.1&fov=22" 2000 760
node "$HERE/pose-shot.cjs" "$S/pv/sheet-b.png" "light=warm&view=front&poses=kneel,sit,point,point-up,pray&faces=-0.5,-0.5,-0.95,-0.95,-0.5&gap=0.95&cy=0.6&dist=6.1&fov=22" 2000 760
i=0
while [ $i -lt 52 ]; do
  n=$(( (i / 2) % 4 + 1 )); x=$(python3 -c "print(round(1.9 - $i * 0.0733, 4))")
  node "$HERE/pose-shot.cjs" "$S/film/$(printf %03d $i).png" "light=warm&view=front&poses=walk-$n&face=-1.2&walk=$x&cy=0.6&dist=4.6&fov=22" 900 500
  i=$((i + 1))
done
