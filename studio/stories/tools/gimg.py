# usage: python3 gimg.py <story_dir> <model> idx [idx...]  -> img_jpg/idx.jpg (1536x864)
import json,sys,base64,subprocess,urllib.request,os,time
d,model=sys.argv[1],sys.argv[2]
s=json.load(open(f'{d}/script.json'));sc=s['scenes'] if isinstance(s,dict) else s
extra=json.load(open(f'{d}/gprompts.json')) if os.path.exists(f'{d}/gprompts.json') else {}
for a in sys.argv[3:]:
    i=int(a); p=extra.get(a) or sc[i]['prompt']
    body={"contents":[{"parts":[{"text":p}]}],"generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"16:9"}}}
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"})
    try: r=json.load(urllib.request.urlopen(req,timeout=180))
    except urllib.error.HTTPError as e: print(i,'ERR',e.code,e.read()[:300]);continue
    img=None
    for c in r.get('candidates',[]):
        for pt in c.get('content',{}).get('parts',[]):
            if 'inlineData' in pt: img=base64.b64decode(pt['inlineData']['data'])
    if not img: print(i,'NOIMG',str(r)[:300]);continue
    tmp=f'{d}/img_jpg/_{i}.bin';open(tmp,'wb').write(img)
    subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-i',tmp,'-vf','scale=1536:864:force_original_aspect_ratio=increase,crop=1536:864','-q:v','3',f'{d}/img_jpg/{i}.jpg'])
    os.remove(tmp);print(i,'ok')
