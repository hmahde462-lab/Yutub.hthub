#!/bin/bash
# stdin: "<dir> <idx> <content_url>" lines
AF='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
while read d i u; do [ -z "$u" ] && continue; n=$(printf %02d $i); mkdir -p $d/el $d/lines
curl -sSfL "$u" -o $d/el/$n.mp3 </dev/null && ffmpeg -nostdin -v error -y -i $d/el/$n.mp3 -af "$AF" -ar 48000 -ac 1 $d/lines/line$n.wav && echo ok $d $i; done
