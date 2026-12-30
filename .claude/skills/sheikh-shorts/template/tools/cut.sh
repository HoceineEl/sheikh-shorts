#!/bin/sh
# cut.sh <id> <new-id> a-b [c-d]... : join whole passages of one clip into source/<new-id>.wav. Cut only in pauses, in the original order.
cd "$(dirname "$0")/.."; I="source/$1.wav"; O="source/$2.wav"; W="$*"; shift 2; F=""; n=0; L=""
for r in "$@"; do a=${r%-*}; b=${r#*-}; d=$(awk "BEGIN{printf \"%.3f\", $b - $a}"); F="$F[0:a]atrim=$a:$b,asetpts=N/SR/TB,afade=t=in:d=0.04,afade=t=out:st=$(awk "BEGIN{printf \"%.3f\", $d - 0.08}"):d=0.08[s$n];"; L="$L[s$n]"; n=$((n+1)); done
rm -f "${O%.wav}.json"; echo "$W" > "${O%.wav}.from"; ffmpeg -v error -y -i "$I" -filter_complex "$F${L}concat=n=$n:v=0:a=1" "$O" && echo "$O" && bin/py tools/transcribe.py "$(basename "$O" .wav)"
