#!/bin/zsh
# Draws the proposal's documents: zsh tools/build.sh ["Native entries" …]. The baseline's builder is
# read as it is and never written; its ten documents and record are not touched.
set -e
cd "${0:A:h}/.."; ST=/Applications/Sketch.app/Contents/Resources/sketchtool/bin/sketchtool
node tools/data.mjs >/dev/null
cat ../PrismataBaseline.sketchplugin/Contents/Sketch/build.js src/common.js src/entries.js src/blocks.js src/tv.js src/feedback.js src/docs.js > NativeAdditions.sketchplugin/Contents/Sketch/build.js
[ $# -eq 0 ] && set -- "Native entries" "Native blocks" "Television" "Native motion" "Sound and haptics"
# quick look: PAGE="Native touch" zsh tools/build.sh "Native entries" writes quick.sketch and exports/quick
[ -n "$PAGE" ] && printf '%s' "$PAGE" > build-only.txt || rm -f build-only.txt
for d in "$@"; do
  printf '%s' "$d" > build-doc.txt; rm -f build-log.json
  out=$($ST run NativeAdditions.sketchplugin build --without-activating 2>&1) || true
  if [[ "$out" == *SyntaxError* ]]; then print -r -- "$d: FAILED $out"; rm -f build-doc.txt build-only.txt; exit 1; fi
  for i in {1..240}; do [ -f build-log.json ] && grep -q '"saved"\|"error"' build-log.json && break; sleep 1; done
  echo "$d: $(node -e 'const l=JSON.parse(require("fs").readFileSync("build-log.json"));console.log(l.ok?"ok":"FAILED",l.error||"",l.warnings.length?JSON.stringify(l.warnings):"",l.steps.slice(-6).join(" | "))')"
done
rm -f build-doc.txt build-only.txt
if [ -n "$PAGE" ]; then rm -rf exports/quick; $ST export artboards quick.sketch --output=exports/quick --formats=png --scales=${SCALE:-1} >/dev/null; find exports/quick -name '*.png'; fi
