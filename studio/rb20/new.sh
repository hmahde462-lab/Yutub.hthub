#!/bin/bash
# rb20/new.sh <name>: scaffold one short (engine + graded film.js + 3D kit + its voices)
set -e; cd "$(dirname "$0")"; N=$1; D=$N
mkdir -p $D/audio $D/assets/game $D/out $D/world3d
cp -r ../rb-power/engine ../rb-power/index.html ../rb-power/package.json ../rb-power/.gitignore $D/
cp _kit/film.js $D/; cp -r _kit/vendor _kit/rbx.js _kit/sets.js _kit/kit.js _kit/look.js _kit/capture.js _kit/index.html $D/world3d/
cp ../rb20-voices/$N/*.wav $D/audio/
