#!/bin/sh
# search.sh "query" [n] [min s] [max s] | search.sh <channel or playlist url> [n] [min s] [max s] : id|seconds|views|channel|title, most viewed first
# Default 25 to 170 s. For long lessons to cut: search.sh "query" 40 170 3600. USED marks a clip that already has a film.
cd "$(dirname "$0")/.."; case "$1" in http*) Q="$1"; X="-I 1:${2:-300}";; *) Q="ytsearch${2:-40}:$1"; X="";; esac; C="$HOME/.claude/skills/sheikh-shorts/references/catalogue.md"
bin/yt --flat-playlist $X --print '%(id)s|%(duration)s|%(view_count)s|%(channel)s|%(title)s' "$Q" 2>/dev/null | awk -F'|' -v a="${3:-25}" -v b="${4:-170}" '$2=="NA" || ($2>=a && $2<=b)' | sort -u | sort -t'|' -k3 -nr | while IFS= read -r l; do i=${l%%|*}; if grep -qsF -e "| $i |" "$C" || grep -qsF -e "'$i'" films/*.js; then echo "USED $l"; else echo "$l"; fi; done
