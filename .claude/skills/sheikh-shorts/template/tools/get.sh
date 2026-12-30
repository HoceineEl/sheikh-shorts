#!/bin/sh
# get.sh <youtube id | link | audio or video file>... : the original audio in source/<id>.wav, then word times
cd "$(dirname "$0")/.."; [ -x bin/yt ] || { echo "run tools/setup.sh first"; exit 1; }
R=$(for u in "$@"; do printf '%s\0' "$u"; done | xargs -0 -P 5 -n 1 sh tools/fetch-one.sh); echo "$R"
I=$(echo "$R" | sed -nE 's/^(got|have) //p'); [ -n "$I" ] || exit 1
bin/py tools/transcribe.py $I
