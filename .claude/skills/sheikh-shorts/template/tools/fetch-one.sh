#!/bin/sh
# fetch-one.sh <id | link | file> : used by get.sh. Prints "got <id>", "have <id>" or "FAILED <input>".
if [ -f "$1" ]; then i=$(basename "$1" | sed 's/\.[^.]*$//' | tr -cs 'A-Za-z0-9_\n' '-' | sed 's/^-*//; s/-*$//'); [ -n "$i" ] || i="clip-$(cksum < "$1" | cut -d' ' -f1)"
[ -f "source/$i.wav" ] && { echo "have $i"; exit 0; }; ffmpeg -v error -y -i "$1" -vn -ar 48000 "source/$i.tmp.wav" && mv "source/$i.tmp.wav" "source/$i.wav" && echo "got $i" || echo "FAILED $1"; exit 0; fi
for n in 1 2 3; do i=$(bin/yt --no-playlist --print id -- "$1" 2>/dev/null) && [ -n "$i" ] && break; sleep 3; done; [ -n "$i" ] || { echo "FAILED $1"; exit 0; }
[ -f "source/$i.wav" ] && { echo "have $i"; exit 0; }
for n in 1 2 3; do bin/yt -q --no-playlist -f ba/b --write-info-json -o 'source/%(id)s.src' -- "$1" 2>/dev/null && break; sleep 3; done
[ -f "source/$i.src" ] || { echo "FAILED $1"; exit 0; }
ffmpeg -v error -y -i "source/$i.src" -vn -ar 48000 "source/$i.tmp.wav" && mv "source/$i.tmp.wav" "source/$i.wav" && rm "source/$i.src" && echo "got $i"
