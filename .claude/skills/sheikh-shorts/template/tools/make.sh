#!/bin/sh
# make.sh <id> <v1> [workers] : build, mix, render, join, check. Never overwrites a delivered version.
cd "$(dirname "$0")/.."; O="videos/$1-$2.mp4"; [ -f "$O" ] && { echo "$O exists: use a new version"; exit 1; }
set -e; node render.mjs build "$1"; tools/lock.sh video 1 node render.mjs video "$1" "${3:-3}"; bin/py tools/mix.py "$1"
ffmpeg -v error -n -i "out/silent-$1.mp4" -i "audio/$1.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$O"; rm "out/silent-$1.mp4"
tools/lock.sh qa 1 bin/py tools/qa.py "$1" "$O"; ffmpeg -v error -y -i "$O" -vf "fps=24/$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O"),scale=220:-1,tile=8x3" -frames:v 1 "stills/final-$1.jpg"; echo "$O"
