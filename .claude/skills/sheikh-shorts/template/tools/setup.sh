#!/bin/sh
# Install what this project needs. Safe to run again.
set -e; cd "$(dirname "$0")/.."; mkdir -p bin source out stills videos audio
Q="$(uname -s)"
if ! command -v ffmpeg >/dev/null; then [ "$Q" = Linux ] && { A=; [ "$(id -u)" = 0 ] || A=sudo; $A apt-get update -qq; $A apt-get install -y -qq ffmpeg; } || { echo 'install ffmpeg first'; exit 1; }; fi
[ "$Q-$(uname -m)" = Darwin-arm64 ] && K='mlx-whisper' I=mlx_whisper || { K='faster-whisper' I=faster_whisper; }
[ -d node_modules/three ] || npm i --no-audit --no-fund --silent
node -e "import('playwright').then(async p => (await p.chromium.launch({channel:'chromium'})).close())" 2>/dev/null || npx playwright install $([ "$Q" = Linux ] && echo --with-deps) chromium || node -e "import('playwright').then(async p => (await p.chromium.launch({channel:'chrome'})).close())" || { echo 'no browser to render with: retry later or install Google Chrome'; exit 1; }
H="$HOME/.local/share/sheikh-shorts"; V="$H/venv"; "$V/bin/python" -c 'import '$I', soundfile, numpy' 2>/dev/null || { command -v uv >/dev/null || python3 -m pip install -q --break-system-packages uv 2>/dev/null || python3 -m pip install -q uv; uv venv -q --clear --python 3.12 "$V"; uv pip install -q --python "$V/bin/python" $K soundfile numpy; }
rm -f bin/py; printf '#!/bin/sh\nexport HF_HOME="%s/hf" HF_HUB_OFFLINE="${HF_HUB_OFFLINE:-1}" HF_HUB_DISABLE_PROGRESS_BARS=1\nexec "%s/bin/python" "$@"\n' "$H" "$V" > bin/py; chmod +x bin/py
for n in 1 2 3 4; do HF_HUB_OFFLINE=0 bin/py -c "import sys; sys.path.insert(0, 'tools'); from asr import REPO; from huggingface_hub import snapshot_download as d; d(REPO)" 2>/dev/null && break; sleep 5; done; bin/py -c "import $I, soundfile" || { echo "speech tools missing"; exit 1; }
if [ ! -s bin/yt-dlp ]; then R=https://github.com/yt-dlp/yt-dlp/releases/latest/download; curl -sSL -o bin/yt-dlp $R/yt-dlp; W=$(curl -sSL $R/SHA2-256SUMS | awk '$2=="yt-dlp"{print $1}'); [ "$W" = "$({ shasum -a 256 bin/yt-dlp 2>/dev/null || sha256sum bin/yt-dlp; } | cut -d' ' -f1)" ] || { rm bin/yt-dlp; echo 'yt-dlp checksum mismatch'; exit 1; }; fi
printf '#!/bin/sh\nd=$(dirname "$0"); exec "$d/py" "$d/yt-dlp" --no-warnings "$@"\n' > bin/yt; chmod +x bin/yt; echo "yt-dlp $(bin/yt --version)"; df -h . | awk 'NR==2{print "free disk " $4}'; echo READY
