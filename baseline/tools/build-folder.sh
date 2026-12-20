#!/bin/zsh
# Build the baseline as a folder of Sketch documents (steps 10 and 11, Meridian, 6 December).
# One sketchtool run per document; each writes "Prismata Baseline/<name>.sketch" with its own
# swatches and styles. sketchtool gives up waiting after 60 seconds while Sketch keeps building,
# so each run waits for build-log.json to name its own document as saved.
#   zsh tools/build-folder.sh                 every document
#   zsh tools/build-folder.sh "02 Guides" …   the named documents only
# After a change to the builder or the record, build every document: the check fails any
# document built before the change.
set -u
ROOT=${0:A:h:h}
cd "$ROOT"
mkdir -p "Prismata Baseline"
rm -f build-only.txt
DOCS=("$@")
if [ ${#DOCS[@]} -eq 0 ]; then
  DOCS=("${(@f)$(node -e "const s=require('fs').readFileSync('PrismataBaseline.sketchplugin/Contents/Sketch/build.js','utf8');const m=s.match(/\{ file: '([^']+)', pages:/g);console.log(m.map(x=>x.slice(9,x.indexOf(\"', pages\"))).join('\n'))")}")
fi
# R-54: the colour-atmosphere guide draws palettes derived from the record by the one formula
node tools/atmosphere.mjs --write >/dev/null || { echo "tools/atmosphere.mjs failed"; exit 1; }
FAILED=0
for D in "${DOCS[@]}"; do
  printf '%s' "$D" > build-doc.txt
  T0=$(date +%s)
  H=$(node tools/build-stamp.mjs hashes) # the builder and the record this build starts from
  OUT=$(/Applications/Sketch.app/Contents/MacOS/sketchtool run PrismataBaseline.sketchplugin build --without-activating 2>&1)
  # a script error is reported at once (and Sketch writes no log): stop rather than wait
  if print -r -- "$OUT" | grep -q "Error"; then echo "$D: FAILED $(print -r -- "$OUT" | grep -m1 -A1 Error)"; FAILED=1; continue; fi
  for i in $(seq 1 180); do
    M=$(stat -f %m build-log.json 2>/dev/null || echo 0)
    if [ "$M" -ge "$T0" ] && node -e "const l=require('./build-log.json');process.exit(l.doc==='$D'&&(l.ok||l.error)?0:1)" 2>/dev/null; then break; fi
    sleep 5
  done
  R=$(node -e "const l=require('./build-log.json');console.log(l.doc==='$D'&&l.ok?'ok':'FAILED '+(l.error||'no result').slice(0,500))")
  echo "$D: $R"
  # an ok build is stamped with what it was built from; tools/check.mjs fails a document that
  # is older than the builder or the record (tools/build-stamp.mjs)
  if [ "$R" = "ok" ]; then node tools/build-stamp.mjs write "$D" ${=H} >/dev/null || FAILED=1; else FAILED=1; fi
done
rm -f build-doc.txt
exit $FAILED
