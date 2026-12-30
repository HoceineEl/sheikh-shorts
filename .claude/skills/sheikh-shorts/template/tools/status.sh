#!/bin/sh
# status.sh : every film and clip in this project and the next step for each
cd "$(dirname "$0")/.."; for f in films/*.js; do k=$(basename "$f" .js); case "$k" in _*) continue;; esac; s=$(sed -nE "s/.*source: '([^']*)'.*/\1/p" "$f" | head -1)
v=$(ls videos 2>/dev/null | grep -E "^$k-v[0-9]+\.mp4$" | sort -V | tail -1); if [ -n "$v" ]; then [ "$f" -nt "videos/$v" ] && n="done $v, film edited since" || n="done $v"; elif [ -f "out/ready/$k" ]; then n="waiting in the queue"; elif [ -f "stills/$k.jpg" ]; then n="previewed: fix or render"; elif [ -f "source/$s.json" ]; then n="written: run sheet.sh"; elif [ -f "source/$s.wav" ]; then n="needs a transcript"; else n="needs the audio: get.sh $s"; fi; echo "$k | $s | $n"; done
for w in source/*.wav; do [ -f "$w" ] || continue; i=$(basename "$w" .wav); grep -qsF -e "'$i'" films/*.js || grep -qsF -e "$i" source/*.from "$HOME/.claude/skills/sheikh-shorts/references/catalogue.md" || echo "- | $i | clip with no film"; done
