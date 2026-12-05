#!/bin/bash
# usage: ttsparts.sh  (in a story dir) — TTS vo.txt in 4 parts with TTS_MODEL, concat to vo.wav
set -e
python3 - <<'P'
import json
s=json.load(open('script.json')); n=len(s); k=8
for j in range(k):
    a,b=j*n//k,(j+1)*n//k
    open(f'vo_p{j}.txt','w').write('\n\n'.join(x['vo'] for x in s[a:b])+'\n')
P
for j in 0 1 2 3 4 5 6 7; do
  [ -s vo_p$j.wav ] && continue
  for t in 1 2 3; do python3 ../../../whiteboard-p3/tts.py Algieba vo_p$j.wav vo_p$j.txt > tts_p$j.log 2>&1 && break; sleep 20; done
done
ffmpeg -nostdin -v error -y -f lavfi -t 0.6 -i anullsrc=r=24000:cl=mono s.wav
python3 - <<"P"
import subprocess
args=[]
for j in range(8): args+=["-i",f"vo_p{j}.wav","-i","s.wav"]
args=args[:-2]
subprocess.run(["ffmpeg","-nostdin","-v","error","-y"]+args+["-filter_complex","".join(f"[{i}]" for i in range(15))+"concat=n=15:v=0:a=1","-ar","24000","-ac","1","vo.wav"],check=True)
P
rm -f vo_p*.txt vo_p*.wav s.wav
