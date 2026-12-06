set -x
python3 voices.py chars
cd narr && TTS_MODEL=gemini-2.5-flash-preview-tts bash tts8.sh && ffmpeg -v error -y -i vo.wav -b:a 96k chunk0.mp3 && echo NARR_OK
