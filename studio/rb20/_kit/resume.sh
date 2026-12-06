#!/bin/bash
# rb20/_kit/resume.sh <name> <end>: continue a 3D frame capture from the last saved frame (renders into a temp dir, then renumbers)
cd "$(dirname "$0")/../$1"; D=assets/game/story; n=$(ls $D/f*.jpg 2>/dev/null | wc -l); need=$(python3 -c "print(round($2*30))")
[ "$n" -ge "$need" ] && { echo "$1 complete"; exit 0; }
rm -f "$D/f$(printf %03d $n).jpg"; n=$((n-1)); [ $n -lt 0 ] && n=0   # the last frame may be half-written
tmp=$(mktemp -d); node world3d/capture.js $(python3 -c "print($n/30)") $2 $tmp
i=$n; for f in $(ls $tmp/f*.jpg | sort); do i=$((i+1)); mv $f $D/f$(printf %03d $i).jpg; done; rmdir $tmp; echo "$1 resumed -> $i frames"
