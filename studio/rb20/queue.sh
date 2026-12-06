#!/bin/bash
# rb20/queue.sh a b c: build each short in turn once its 3D frames are complete and no other build is running
cd "$(dirname "$0")"
for n in "$@"; do
  need=$(node -e "console.log(require('./$n/score.js').cfg.frames)")
  until [ "$(ls $n/assets/game/story/f*.jpg 2>/dev/null | wc -l)" -ge "$need" ] && ! pgrep -f "rb20/build.sh|\./build.sh" >/dev/null; do sleep 20; done
  ./build.sh $n
done
