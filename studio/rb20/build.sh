#!/bin/bash
# rb20/build.sh <name>: music -> 4K video -> mux -> verify -> final grade/sharpen encode into videos/hamoudi/rb20/<name>-4k.mp4
set -e; cd "$(dirname "$0")/$1"; N=$1
node song.js
[ -n "$SKIPVIDEO" ] || node engine/render.js video 2 --res 2160
node engine/render.js mux $N --res 2160
node engine/render.js verify $N --res 2160 || echo "VERIFY-FAIL $N"
mkdir -p ../../../videos/hamoudi/rb20
ffmpeg -nostdin -y -loglevel error -i "$(ls -t out/$N*.mp4 | head -1)" -vf "unsharp=5:5:0.45:5:5:0,format=yuv420p" -c:v libx264 -preset slow -crf 17 -profile:v high -tune animation -movflags +faststart -c:a copy ../../../videos/hamoudi/rb20/$N-4k.mp4
echo DONE $N $(du -h ../../../videos/hamoudi/rb20/$N-4k.mp4 | cut -f1)
