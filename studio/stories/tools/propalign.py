# Build narr/align.json without Gemini: line start targets proportional to text length inside each vo_pJ part (parts concatenated with 0.6s gaps).
import json, subprocess, sys, re
d = sys.argv[1]
sc = json.load(open(f'{d}/narr/script.json')); n = len(sc); k = 4
def probe(p): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
def w(t): return len(re.sub(r'[^\w]', '', t)) + 6 * (len(re.findall(r'\.\.\.|…|،|\.|؟|!', t)))
tg = []; off = 0.0
for j in range(k):
    a, b = j*n//k, (j+1)*n//k; D = probe(f'{d}/narr/vo_p{j}.wav')
    ws = [w(x['vo']) for x in sc[a:b]]; tot = sum(ws); c = 0
    for x in ws: tg.append(round(off + 0.15 + (D - 0.3) * c / tot, 2)); c += x
    off += D + 0.6
json.dump({'0': tg}, open(f'{d}/narr/align.json', 'w')); print(d, n, tg[:6])
