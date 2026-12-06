# usage: python3 elfetch.py <story_dir> <status_json_file>   (maps session ids from el_sess.txt -> el/NN.mp3 -> lines/lineNN.wav)
import json, sys, subprocess, os
d, f = sys.argv[1], sys.argv[2]
sess = {l.split()[1]: int(l.split()[0]) for l in open(f'{d}/el_sess.txt') if l.strip()}
st = json.load(open(f))
AF = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
for g in st['generations']:
    if g.get('status') != 'completed': print('not done', g.get('id')); continue
    sid = g['content_url'].split('/content_generation/')[1].split('/')[0]
    if sid not in sess: continue
    i = sess[sid]; mp = f'{d}/el/{i:02d}.mp3'
    subprocess.run(['curl', '-sSfL', g['content_url'], '-o', mp], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp, '-af', AF, '-ar', '48000', '-ac', '1', f'{d}/lines/line{i:02d}.wav'], check=True)
    print('ok', i, g.get('duration_secs'))
