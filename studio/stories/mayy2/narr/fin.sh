python3 - <<"P"
import subprocess
args=[]
for j in range(8): args+=["-i",f"vo_p{j}.wav","-i","s.wav"]
args=args[:-2]
subprocess.run(["ffmpeg","-nostdin","-v","error","-y"]+args+["-filter_complex","".join(f"[{i}]" for i in range(15))+"concat=n=15:v=0:a=1","-ar","24000","-ac","1","vo.wav"],check=True)
P
ffmpeg -v error -y -i vo.wav -b:a 96k chunk0.mp3 && echo NARR_OK
