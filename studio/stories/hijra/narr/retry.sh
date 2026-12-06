ffmpeg -nostdin -v error -y -f lavfi -t 0.6 -i anullsrc=r=24000:cl=mono s.wav
python3 - <<'P'
import json
s=json.load(open('script.json')); n=len(s); k=8
for j in range(k):
    a,b=j*n//k,(j+1)*n//k
    open(f'vo_p{j}.txt','w').write('\n\n'.join(x['vo'] for x in s[a:b])+'\n')
P
for round in 1 2 3 4 5 6 7 8; do
  miss=0
  for j in 0 1 2 3 4 5 6 7; do
    [ -s vo_p$j.wav ] && continue
    miss=1
    for m in gemini-2.5-flash-preview-tts gemini-3.8-flash-tts; do
      TTS_MODEL=$m python3 ../../../whiteboard-p3/tts.py Algieba vo_p$j.wav vo_p$j.txt > tts_p$j.log 2>&1 && { echo "ok $j $m"; break; }
      sleep 30
    done
  done
  [ $miss = 0 ] && break
  sleep 90
done
ls vo_p*.wav | wc -l
python3 - <<"P"
import subprocess
args=[]
for j in range(8): args+=["-i",f"vo_p{j}.wav","-i","s.wav"]
args=args[:-2]
subprocess.run(["ffmpeg","-nostdin","-v","error","-y"]+args+["-filter_complex","".join(f"[{i}]" for i in range(15))+"concat=n=15:v=0:a=1","-ar","24000","-ac","1","vo.wav"],check=True)
P
ffmpeg -v error -y -i vo.wav -b:a 96k chunk0.mp3 && echo NARR_OK
