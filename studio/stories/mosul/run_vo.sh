#!/bin/bash
cd "$(dirname "$0")"
export TTS_MODEL=gemini-3.1-flash-tts-preview
python3 voices.py chars > chars.log 2>&1
cd narr && bash tts8.sh > tts.log 2>&1 && ffmpeg -nostdin -v error -y -i vo.wav -b:a 192k chunk0.mp3 && echo '[{"v":"A","idx":[]}]' > chunks.json && echo NARR_OK
