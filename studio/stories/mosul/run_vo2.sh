#!/bin/bash
cd "$(dirname "$0")"
(cd narr && TTS_MODEL=gemini-3.8-flash-tts bash tts8.sh > tts.log 2>&1 && ffmpeg -nostdin -v error -y -i vo.wav -b:a 192k chunk0.mp3 && echo NARR_OK)
TTS_MODEL=gemini-2.5-flash-preview-tts python3 voices.py chars > chars2.log 2>&1
grep -c ^char chars2.log
