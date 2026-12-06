#!/usr/bin/env python3
"""ElevenLabs mp3 + word timestamps -> voice/NN/all.wav (slowed slightly to 0.9x) + segs.json (sentence cut points)"""
import json, os, sys, subprocess
H = os.path.dirname(os.path.abspath(__file__)); TEMPO = float(os.environ.get('TEMPO', 0.9))
nn, mp3, words_json = int(sys.argv[1]), sys.argv[2], sys.argv[3]
t = [x for x in json.load(open(os.path.join(H, 'topics.json'))) if x['id'] == nn][0]
d = os.path.join(H, 'voice', f'{nn:02d}'); os.makedirs(d, exist_ok=True)
if os.path.exists(words_json):
    words = [w for w in json.load(open(words_json)) if w.get('type', 'word') == 'word']
    counts = [len(s.split()) for s in t['s']]
    assert sum(counts) == len(words), (sum(counts), len(words))
    raw, i = [], 0
    for c in counts[:-1]:
        i += c; raw.append((words[i - 1]['end'] + words[i]['start']) / 2)
else:  # comma separated raw cut times (seconds, before tempo change)
    raw = [float(x) for x in words_json.split(',')]
assert len(raw) == len(t['s']) - 1
cuts = [r / TEMPO for r in raw]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', f'atempo={TEMPO}', '-ac', '1', '-ar', '48000',
                os.path.join(d, 'all.wav')], check=True)
json.dump(cuts, open(os.path.join(d, 'segs.json'), 'w'))
print('ok', nn, [round(c, 2) for c in cuts])
