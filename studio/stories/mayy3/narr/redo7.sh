for p in a b; do
  for try in 1 2 3 4 5 6; do
    [ -s vo_p7$p.wav ] && break
    for m in gemini-2.5-flash-preview-tts gemini-3.8-flash-tts; do
      TTS_MODEL=$m python3 ../../../whiteboard-p3/tts.py Algieba vo_p7$p.wav vo_p7$p.txt > tts_p7$p.log 2>&1 && { echo "ok 7$p $m"; break; }
      sleep 40
    done
  done
done
ffmpeg -nostdin -v error -y -i vo_p7a.wav -i s.wav -i vo_p7b.wav -filter_complex "[0][1][2]concat=n=3:v=0:a=1" -ar 24000 -ac 1 vo_p7.wav && echo P7_OK
