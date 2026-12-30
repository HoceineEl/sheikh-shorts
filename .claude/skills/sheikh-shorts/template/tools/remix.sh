#!/bin/sh
# remix.sh <id> : after changing only sfx, coins or af in the film: new sound on the finished picture, as the next version (no render)
cd "$(dirname "$0")/.."; set -e; v=$(ls videos | sed -nE "s/^$1-v([0-9]+)\.mp4$/\1/p" | sort -n | tail -1); [ -n "$v" ] || { echo "no finished video of $1"; exit 1; }
node render.mjs build "$1"; tools/lock.sh sheet 1 node render.mjs meta "$1"; bin/py tools/mix.py "$1"; O="videos/$1-v$((v+1)).mp4"
ffmpeg -v error -n -i "videos/$1-v$v.mp4" -i "audio/$1.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$O"; bin/py tools/qa.py "$1" "$O"; echo "$O"
