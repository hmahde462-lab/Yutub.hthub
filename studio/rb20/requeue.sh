#!/bin/bash
# rb20/requeue.sh a b: re-mux (no picture re-render) after a sound fix, waiting for any running build
cd "$(dirname "$0")"
for n in "$@"; do until ! pgrep -f "build.sh" >/dev/null; do sleep 15; done; SKIPVIDEO=1 ./build.sh $n; done
