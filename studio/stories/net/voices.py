# Narrator lines -> narr/ (tts8 + align + cut); character lines -> one TTS call each with its own voice + style.
import json, os, subprocess, sys, time, shutil
D = os.path.dirname(os.path.abspath(__file__)); os.chdir(D)
s = json.load(open('script.json'))
VO = {'teacher': 'Gacrux', 'doctor': 'Algenib', 'nurse': 'Aoede', 'abuali': 'Orus', 'kadhim': 'Schedar', 'abuhassan': 'Enceladus', 'driver': 'Alnilam'}
step = sys.argv[1]
def dur(p): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
if step == 'chars':
    for i, x in enumerate(s):
        if x.get('v') != 'C' or x['who'] not in VO: continue
        out = f'lines/line{i:02d}.wav'
        if os.path.exists(out): continue
        for k, txt in enumerate([f"{x['say']}: {x['vo']}"] * 3 + [x['vo']] * 2):
            open('ct.txt', 'w').write(txt)
            env = dict(os.environ, TTS_MODEL=os.environ.get('TTS_MODEL', 'gemini-2.5-flash-preview-tts'))
            r = subprocess.run(['python3', '../../whiteboard-p3/tts.py', VO[x['who']], 'ct.wav', 'ct.txt'], capture_output=True, text=True, env=env)
            if r.returncode == 0 and dur('ct.wav') > 0.4: break
            print('retry', i, r.stderr[-200:], flush=True); time.sleep(25)
        else:
            print('FAIL', i); continue
        af = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
        if x['who'] == 'rahaf': af = 'asetrate=24000*1.18,aresample=24000,atempo=0.85,' + af
        subprocess.run(['ffmpeg','-v','error','-y','-i','ct.wav','-af',af,'-ar','48000','-ac','1',out], check=True)
        print('char', i, x['who'], round(dur(out), 2), flush=True); time.sleep(4)
elif step == 'narr_prep':
    idx = [i for i, x in enumerate(s) if x.get('v') != 'C']
    json.dump([s[i] for i in idx], open('narr/script.json', 'w'), ensure_ascii=False)
    json.dump(idx, open('narr/idx.json', 'w'))
elif step == 'merge':
    idx = json.load(open('narr/idx.json'))
    for k, i in enumerate(idx): shutil.copy(f'narr/lines/line{k:02d}.wav', f'lines/line{i:02d}.wav')
    json.dump([{'i': i, 'dur': round(dur(f'lines/line{i:02d}.wav'), 3)} for i in range(len(s))], open('lines.json', 'w'))
    print('merged', len(s))
