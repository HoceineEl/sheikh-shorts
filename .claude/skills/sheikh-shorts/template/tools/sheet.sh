#!/bin/sh
# sheet.sh <id> [auto | t,t,t] : build one film and write stills/<id>.jpg
cd "$(dirname "$0")/.."; node render.mjs build "$1" && tools/lock.sh sheet 1 node render.mjs sheet "$1" "${2:-auto}" "$1.jpg" && echo "stills/$1.jpg"
