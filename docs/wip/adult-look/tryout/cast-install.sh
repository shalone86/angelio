#!/bin/sh
# Put the try-out into the workshop so the Lesson Studio can play it (cast-install.sh), or take it out again
# (cast-install.sh out). NEVER commit the copies: the workshop's tests play every lesson in courses/, and his
# character folder is for his own models.
cd "$(dirname "$0")" && W=../../../../workshop
if [ "$1" = out ]; then
  rm -rf $W/courses/adult-mock $W/three/kits/adult-mock.js $W/three/kits/tall-styles.js $W/voxels/tall-host-idle.vox $W/voxels/tall-host-poses.vox \
    $W/voxels/tall-priest-idle.vox $W/voxels/tall-priest-poses.vox $W/voxels/tall-woman-idle.vox $W/voxels/tall-woman-poses.vox
  echo "taken out"; exit 0
fi
mkdir -p $W/courses/adult-mock
cp course.yml $W/courses/adult-mock/course.yml
for l in "01-confession:lesson.yml" "02-tall-styles:tall-styles.lesson.yml" "03-host-poses:host-poses.lesson.yml" "04-host-cast:host-cast.lesson.yml" "05-three-cast:three-cast.lesson.yml" "06-cards:cards.lesson.yml"; do
  d=$W/courses/adult-mock/${l%%:*}; mkdir -p $d/images; cp ${l##*:} $d/lesson.yml; cp images/* $d/images/
done
cp adult-mock.js tall-styles.js $W/three/kits/
for who in host priest woman; do cp ../vox/cast/tall-$who-idle.vox ../vox/cast/tall-$who-poses.vox $W/voxels/; done
echo "in: cd workshop && node studio/server.mjs --no-open, then http://localhost:5178/three?id=adult-mock/05-three-cast (or 04-host-cast)"
