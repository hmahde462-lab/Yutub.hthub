#!/bin/bash
# rb20/_kit/patch.sh <name> <from> <to>: re-capture just [from,to) into the existing frame sequence (frame 1 = t 0).
set -e; cd "$(dirname "$0")/../$1"; TMP=assets/game/patch; mkdir -p $TMP
node world3d/capture.js $2 $3 $TMP
OFF=$(python3 -c "print(round($2*30))")
for f in $TMP/f*.jpg; do k=$((10#$(basename $f .jpg | tr -d f))); mv $f assets/game/story/f$(printf %03d $((OFF + k))).jpg; done
rmdir $TMP; echo "patched $1 $2-$3"
