#!/usr/bin/env python3
"""يطلع كل فيديوهات plan.json (يتخطى الجاهز)."""
import json, os, sys, time, traceback
import make
p = json.load(open(os.path.join(make.HERE, 'plan.json')))
only = sys.argv[1] if len(sys.argv) > 1 else None
jobs = [j for k in ('shorts', 'long') if not only or k == only for j in p[k]]
for i, j in enumerate(jobs):
    out = os.path.join(make.ROOT, 'videos', 'sakina', j['folder'], j['tag'] + '.mp4')
    if os.path.exists(out) and (not j['long'] or os.path.exists(out[:-4] + '.jpg')):
        continue
    t = time.time()
    try:
        o, d = make.render(j)
        print(f'[{i + 1}/{len(jobs)}] {j["tag"]} {d:.1f}s in {time.time() - t:.0f}s', flush=True)
    except Exception:
        print(f'[{i + 1}/{len(jobs)}] FAIL {j["tag"]}', flush=True); traceback.print_exc()
print('DONE', flush=True)
