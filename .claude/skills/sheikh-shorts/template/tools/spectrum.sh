#!/bin/sh
# spectrum.sh <id> : stills/spectrum-<id>.png. Steady horizontal lines that continue through his pauses are music or a hum.
cd "$(dirname "$0")/.."; ffmpeg -v error -y -t "${2:-90}" -i "source/$1.wav" -lavfi "showspectrumpic=s=1600x700:legend=1:scale=log:stop=8000" "stills/spectrum-$1.png" && echo "stills/spectrum-$1.png"
