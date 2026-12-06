# usage: python3 gimg.py <story_dir> <idx> [idx...]   env GIMG_MODEL, REF (comma list of ref image paths), OVR json {idx: prompt}
import base64, json, os, sys, time, urllib.request, subprocess
d = sys.argv[1]; s = json.load(open(f'{d}/script.json'))
M = os.environ.get('GIMG_MODEL', 'gemini-3.1-flash-image')
ovr = json.load(open(f'{d}/ovr.json')) if os.path.exists(f'{d}/ovr.json') else {}
refs = [r for r in os.environ.get('REF', '').split(',') if r]
for a in sys.argv[2:]:
    i = int(a); p = ovr.get(str(i)) or s[i].get('prompt')
    out = f'{d}/img_jpg/{i}.jpg'
    if not p or (os.path.exists(out) and not os.environ.get('FORCE')): continue
    parts = []
    for r in refs:
        parts.append({"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(open(r, 'rb').read()).decode()}})
    if refs: p = "Match exactly the drawing style and the character designs of the reference image(s). " + p
    parts.append({"text": p})
    body = {"contents": [{"parts": parts}], "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "16:9"}}}
    for t in range(5):
        try:
            req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": "dummy"})
            r = json.load(urllib.request.urlopen(req, timeout=240))
            img = next(x['inlineData']['data'] for x in r['candidates'][0]['content']['parts'] if 'inlineData' in x)
            open('/tmp/gimg.png', 'wb').write(base64.b64decode(img))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/gimg.png', '-vf', 'scale=1536:864:force_original_aspect_ratio=increase,crop=1536:864', '-q:v', '2', out], check=True)
            print('ok', i, flush=True); break
        except Exception as e:
            msg = e.read().decode()[:300] if hasattr(e, 'read') else str(e)
            print('err', i, msg, flush=True); time.sleep(20)
