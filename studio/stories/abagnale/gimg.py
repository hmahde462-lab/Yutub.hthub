import json,sys,base64,urllib.request,subprocess
s=json.load(open('script.json')); M=sys.argv[1]
ref=base64.b64encode(open('img_jpg/0.jpg','rb').read()).decode()
for i in map(int,sys.argv[2:]):
    p=s[i]['prompt']
    body={"contents":[{"parts":[{"inline_data":{"mime_type":"image/jpeg","data":ref}},{"text":"Match the exact art style of the reference image (cartoon characters with round white heads composited into photorealistic scenes). Do not copy its composition. New scene: "+p}]}],
          "generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":"16:9"}}}
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"})
    try:
        r=json.load(urllib.request.urlopen(req,timeout=180))
        for part in r['candidates'][0]['content']['parts']:
            if 'inlineData' in part:
                open('/tmp/claude-0/g.png','wb').write(base64.b64decode(part['inlineData']['data']))
                subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i','/tmp/claude-0/g.png','-vf','scale=1536:864','-q:v','2',f'img_jpg/{i}.jpg']); print('ok',i,flush=True); break
        else: print('noimg',i,str(r)[:300])
    except Exception as e: print('ERR',i,str(e)[:300], getattr(e,'read',lambda:b'')()[:300])
