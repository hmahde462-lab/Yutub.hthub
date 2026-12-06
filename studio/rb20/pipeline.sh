#!/bin/bash
# rb20/pipeline.sh: re-mux the ones whose picture is done, then full builds (each waits for its frames). Skips shorts already in videos/hamoudi/rb20 unless FORCE=1.
cd "$(dirname "$0")"; OUT=../../videos/hamoudi/rb20
for n in $REMUX; do SKIPVIDEO=1 ./build.sh $n; done
for n in $FULL; do
  need=$(node -e "console.log(require('./$n/score.js').cfg.frames)")
  until [ "$(ls $n/assets/game/story/f*.jpg 2>/dev/null | wc -l)" -ge "$need" ]; do sleep 20; done
  ./build.sh $n
done
echo PIPELINE-DONE
