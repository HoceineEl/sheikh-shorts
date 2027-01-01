#!/bin/sh
# patch.sh <id> a-b [c-d ...] : render only these seconds again (caption times) and join them into the newest version, as the next one
cd "$(dirname "$0")/.."; exec python3 tools/patch.py "$@"
