#!/bin/bash
# rb20/zipbatch.sh <k>: zip shorts 5k-4..5k into videos/hamoudi/rb20/roblox-<a>-<b>.zip (with publish.md)
cd "$(dirname "$0")/../../videos/hamoudi/rb20"; ALL=(eid roach thermo report pot bill wifi robrun cold aunt market amper guest tiktok gift thief2 newyear suhoor hide valentine)
k=$1; a=$(( (k-1)*5 )); F=(); for n in "${ALL[@]:$a:5}"; do [ -f $n-4k.mp4 ] || { echo "MISSING $n"; exit 1; }; F+=($n-4k.mp4); done
Z=roblox-$((a+1))-$((a+5)).zip; zip -q -0 -j $Z "${F[@]}" publish.md && echo "ZIPPED $Z $(du -h $Z | cut -f1)"
