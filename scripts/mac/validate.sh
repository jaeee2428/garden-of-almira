#!/bin/bash
# Model + UI checks inside the real scene (public/js/dev/validate.js), headless. Run after EVERY model or UI change.
#   scripts/mac/validate.sh            story, chapter I, walking at the gate
#   scripts/mac/validate.sh "<extra query>"   e.g. "chapter=5" or "storyshot=journal"
# Prints the VALIDATE lines; exits 1 when any check warns. One headless Chrome at a time (pkill stale ones first).
cd "$(dirname "$0")" || exit 1
pkill -f "headless=new" 2>/dev/null
OUT=$(./console.sh "story=1&fresh=1&nomusic=1&notitle=1&procavatar=1&storyshot=sub&validate=1&${1:-chapter=2}" ${2:-300000} 2>&1 | grep -E "VALIDATE|UNCAUGHT|ERROR")
echo "$OUT"; [ -z "$OUT" ] && { echo "VALIDATE did not run (page never got ready? try a longer budget)"; exit 2; }
echo "$OUT" | grep -qE "VALIDATE WARN|UNCAUGHT|ERROR" && exit 1 || exit 0
