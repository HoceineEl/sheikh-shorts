#!/bin/sh
# lock.sh <name> <slots> <command...> : first come, first served, so parallel agents never overload the Mac
cd "$(dirname "$0")/.."; n=$1; k=$2; shift 2; Q="out/tickets/$n"; mkdir -p out/locks "$Q"; T="$Q/$(date +%s)-$$"; : > "$T"; trap 'rm -f "$T"; exit 1' INT TERM; trap 'rm -f "$T"' EXIT
free() { df -m . | awk 'END {print $4}'; }
while :; do for x in $(ls "$Q" | head -3); do kill -0 "${x##*-}" 2>/dev/null || rm -f "$Q/$x"; done
if ls "$Q" | head -"$k" | grep -q -- "-$$\$"; then while [ "$(free)" -lt 2500 ]; do sleep 20; done; i=1; while [ $i -le $k ]; do d="out/locks/$n.$i"; if mkdir "$d" 2>/dev/null; then echo $$ > "$d/pid"; rm -f "$T"; trap 'rm -rf "$d"; exit 1' INT TERM; trap 'rm -rf "$d"' EXIT; export SLOT="$n$i"; "$@"; exit $?; fi; p=$(cat "$d/pid" 2>/dev/null); [ -n "$p" ] && ! kill -0 "$p" 2>/dev/null && rm -rf "$d"; i=$((i+1)); done; sleep 2; else sleep 9; fi; done
