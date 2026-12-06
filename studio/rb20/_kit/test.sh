#!/bin/bash
# rb20/_kit/test.sh <name> t1,t2,... : quick low-res contact strip of the 3D story -> scratchpad/<name>/sheet.jpg
cd "$(dirname "$0")/../$1"; S=/tmp/claude-0/-home-user-Yutub-hthub/f05711ed-fd5c-533c-82b2-57bf8eaef91c/scratchpad/t-$1; mkdir -p $S
node world3d/capture.js 0 1 $S --only $2 --scale 0.3 2>&1 | grep -iE "error|exception" | head -5
ins=""; for t in ${2//,/ }; do f=$(python3 -c "print('test_%s.jpg' % ('%g' % float('$t')))"); ins="$ins -i $S/$f"; done
ffmpeg -nostdin -y -loglevel error $ins -filter_complex hstack=$(echo $2 | tr ',' '\n' | wc -l) $S/sheet.jpg && echo $S/sheet.jpg
