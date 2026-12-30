#!/bin/sh
# queue.sh : renders every film marked out/ready/<id>, one at a time, until out/ready/STOP exists
cd "$(dirname "$0")/.."; while [ ! -f out/ready/STOP ]; do f=$(ls -tr out/ready 2>/dev/null | grep -v STOP | head -1); [ -z "$f" ] && { sleep 10; continue; }
v=1; while [ -f "videos/$f-v$v.mp4" ]; do v=$((v+1)); done; mv "out/ready/$f" "out/log-$f.txt"; tools/make.sh "$f" "v$v" 1 >> "out/log-$f.txt" 2>&1 && echo "$f v$v $(grep -m1 -E '^(OK|BAD)' out/log-$f.txt)" >> out/queue.log || echo "FAILED $f v$v" >> out/queue.log; done
