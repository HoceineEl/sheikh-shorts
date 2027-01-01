#!/bin/sh
# still.sh <id> t[,t,t] : full-size frames (1080x1920) in stills/full-<id>-<t>.jpg, for hands, feet and faces. Times as in sheet.sh
cd "$(dirname "$0")/.."; node render.mjs build "$1" && FULL=1 tools/lock.sh sheet 1 node render.mjs sheet "$1" "$2" "_full-$1.jpg" && rm -f "stills/_full-$1.jpg" && for f in "stills/_$1-"*.jpg; do mv "$f" "stills/full-${f#stills/_}"; echo "stills/full-${f#stills/_}"; done
