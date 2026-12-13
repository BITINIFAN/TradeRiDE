#!/bin/sh
# TradeRiDE secret guard. Usage: secret-guard.sh staged | secret-guard.sh range <from> <to>
ROOT=$(git rev-parse --show-toplevel)
PAT="$ROOT/tools/secret-patterns.txt"
BAD_NAMES='(^|/)(\.env(\..*)?|\.clasprc\.json|credentials[^/]*\.json|service-account[^/]*\.json|[^/]*\.(pem|key|p12|pfx))$'
fail=0
if [ "$1" = "staged" ]; then
  files=$(git diff --cached --name-only --diff-filter=ACMR)
  content() { git show ":$1" 2>/dev/null; }
else
  files=$(git diff --name-only --diff-filter=ACMR "$2" "$3")
  content() { git show "$3:$1" 2>/dev/null; }
fi
IFS='
'
for f in $files; do
  case "$f" in *.env.example) ;; *)
    if echo "$f" | grep -qE "$BAD_NAMES"; then echo "BLOCKED (secret file name): $f"; fail=1; continue; fi;;
  esac
  hit=$(if [ "$1" = "staged" ]; then content "$f"; else git show "$3:$f" 2>/dev/null; fi | grep -nIE -f "$PAT" | cut -d: -f1 | head -5 | tr "\n" " ")
  if [ -n "$hit" ]; then echo "BLOCKED (looks like a key/token): $f"; echo "    line(s): $hit (value hidden)"; fail=1; fi
done
if [ $fail -ne 0 ]; then
  echo "Secret guard: remove the key and keep it in Script Properties / .env (ignored). Nothing was committed or pushed."
  exit 1
fi
exit 0
