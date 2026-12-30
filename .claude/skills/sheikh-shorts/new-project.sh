#!/bin/sh
# new-project.sh <folder> : a ready project with the engine, sets, tools and two example films
set -e; [ -n "$1" ] || { echo "usage: new-project.sh <folder>"; exit 1; }; [ -e "$1" ] && { echo "$1 exists"; exit 1; }
D=$(cd "$(dirname "$0")" && pwd -P); L="$HOME/.claude/skills/sheikh-shorts"; [ -e "$L" ] || { mkdir -p "$HOME/.claude/skills"; ln -s "$D" "$L"; }
cp -R "$D/template" "$1"; sh "$1/tools/setup.sh"
