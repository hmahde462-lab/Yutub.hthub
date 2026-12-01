# Gemini TTS, one line per file -> voice/lN.wav (key injected by the network proxy)
import json,base64,urllib.request,os,sys,time
model=os.environ.get("TTS_MODEL","gemini-2.5-flash-preview-tts")
V={"mama":"Sulafat","hamoudi":"Puck"}
LINES=[("mama","رجعتلكم! اليوم أكمّل اللي بديته!"),("mama","وين رايحين؟ بعدني ما خلصت الحساب!"),
("hamoudi","يمّه! شنو سويتي؟! وقّعتي الطيارة!"),("hamoudi","يمّه… هاي النجمة السابعة مو موجودة باللعبة أصلاً!"),("mama","هسّه صارت.")]
STY={"mama":"a funny confident Iraqi mother, Baghdadi accent, comedic cartoon energy","hamoudi":"a shocked cheeky Iraqi teen boy, Baghdadi accent, comedic cartoon energy"}
for i,(w,t) in enumerate(LINES,1):
  f=f"voice/l{i}.wav"
  if os.path.exists(f): continue
  body={"contents":[{"parts":[{"text":f"Say it as {STY[w]}: {t}"}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":V[w]}}}}}
  req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"dummy"})
  for k in range(6):
    try:
      r=json.load(urllib.request.urlopen(req,timeout=300))
      if "content" in r["candidates"][0]: break
      print(i,"no content",r["candidates"][0].get("finishReason"),flush=True)
    except urllib.error.HTTPError as e: print(i,e.code,flush=True)
    time.sleep(25)
  else: sys.exit(1)
  d=base64.b64decode(r["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
  open("voice/t.pcm","wb").write(d)
  os.system(f"ffmpeg -v error -y -f s16le -ar 24000 -ac 1 -i voice/t.pcm -af silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse -ar 48000 {f} && rm voice/t.pcm")
  print("ok",i,flush=True)
