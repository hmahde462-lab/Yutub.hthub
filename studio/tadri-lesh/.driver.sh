#!/bin/bash
# يرندر كل فيديو أول ما تكمل صوره وصوته، ويرفعه للريبو
cd /home/user/yutub.hthub/studio/tadri-lesh
python3 fetch_images.py >> .fetch.log 2>&1 &
while true; do
  left=0
  for n in $(seq 2 20); do
    t=$(printf %02d $n)
    [ -f ../../videos/tadri/tadri-$t.mp4 ] && continue
    left=1
    if [ -f voice/$t/all.wav ] && python3 -c "import json,sys;c=json.load(open('credits.json'));sys.exit(0 if len(c.get('$n',[]))>=5 else 1)" 2>/dev/null; then
      python3 make.py $n >> .make.log 2>&1 && cp out/tadri-$t.mp4 ../../videos/tadri/ && (cd ../.. && git add videos/tadri/tadri-$t.mp4 studio/tadri-lesh/credits.json studio/tadri-lesh/img studio/tadri-lesh/voice && git commit -qm "Tadri Lesh: video $t

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01QEbwXBNkhHZEXtJxSC2Xhx" && for i in 1 2 3; do git fetch -q origin main && git rebase -q FETCH_HEAD && git push -q origin HEAD:main && break; sleep 10; done) && echo "rendered $t"
    fi
  done
  [ $left = 0 ] && break
  sleep 60
done
echo ALLDONE
