#!/bin/bash
# rb20/regrade.sh: re-render the older Roblox shorts with the rb20 grade at 4K (frames already captured).
cd "$(dirname "$0")/.."; OUT=../videos/hamoudi
for pair in rb-guests:roblox-guests rb-power:roblox-power rb-santa:roblox-santa rb-school:roblox-school rb-spider:roblox-spider roblox-bunker:roblox-bunker roblox-thief:roblox-thief; do
  d=${pair%%:*}; n=${pair##*:}; echo "=== $d"
  (cd $d && node song.js && node engine/render.js video 2 --res 2160 && node engine/render.js mux $n --res 2160; node engine/render.js verify $n --res 2160 || echo "VERIFY-FAIL $d"
   ffmpeg -nostdin -y -loglevel error -i out/$n-2160p.mp4 -vf "unsharp=5:5:0.45:5:5:0,format=yuv420p" -c:v libx264 -preset slow -crf 17 -profile:v high -tune animation -movflags +faststart -c:a copy ../$OUT/$n-4k.mp4 && echo "DONE $n $(du -h ../$OUT/$n-4k.mp4 | cut -f1)")
done
echo REGRADE-DONE
