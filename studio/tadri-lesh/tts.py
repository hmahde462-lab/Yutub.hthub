#!/usr/bin/env python3
"""صوت السارد (Gemini TTS) لكل فيديو، طلب واحد لكل فيديو -> voice/NN/all.wav (الجمل تنقسم بعدين على السكتات)"""
import json, os, sys, time, base64, urllib.request, subprocess
H = os.path.dirname(os.path.abspath(__file__))
MODEL = os.environ.get('TTS_MODEL', 'gemini-2.5-flash-preview-tts')
VOICE = os.environ.get('TTS_VOICE', 'Charon')
STYLE = ('Narrate in a warm, deep, captivating documentary voice with an Iraqi Arabic accent, clear and engaging, '
         'like a top science storyteller. Calm confidence, natural pauses, slight wonder in the voice: ')


def tts(text, out):
    body = {'contents': [{'parts': [{'text': STYLE + text}]}], 'generationConfig': {'responseModalities': ['AUDIO'],
            'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': VOICE}}}}}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',
                                 data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': 'dummy'})
    for k in range(10):
        try:
            r = json.load(urllib.request.urlopen(req, timeout=300))
            if 'content' in r['candidates'][0]: break
            print('  no content', r['candidates'][0].get('finishReason'), flush=True)
        except urllib.error.HTTPError as e:
            print('  http', e.code, flush=True)
        time.sleep(22)
    else:
        raise SystemExit('tts failed: ' + text)
    pcm = base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    open(out + '.pcm', 'wb').write(pcm)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', out + '.pcm', '-af',
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                    '-ar', '48000', out], check=True)
    os.remove(out + '.pcm')


if __name__ == '__main__':
    T = json.load(open(os.path.join(H, 'topics.json')))
    ids = [int(x) for x in sys.argv[1:]] or [t['id'] for t in T]
    for t in T:
        if t['id'] not in ids: continue
        d = os.path.join(H, 'voice', f"{t['id']:02d}"); os.makedirs(d, exist_ok=True)
        f = os.path.join(d, 'all.wav')
        if not os.path.exists(f): tts('\n\n'.join(t['s']), f)
        print('ok', t['id'], flush=True)
