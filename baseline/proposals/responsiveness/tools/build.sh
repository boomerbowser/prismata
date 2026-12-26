#!/bin/zsh
# Draws the proposal: zsh tools/build.sh. The baseline's builder is read as it is and never written;
# its ten documents and record are not touched.
set -e
cd "${0:A:h}/.."; ST=/Applications/Sketch.app/Contents/Resources/sketchtool/bin/sketchtool
node tools/data.mjs >/dev/null
cat ../../PrismataBaseline.sketchplugin/Contents/Sketch/build.js src/responsiveness.js > Responsiveness.sketchplugin/Contents/Sketch/build.js
rm -f build-log.json
out=$($ST run Responsiveness.sketchplugin build --without-activating 2>&1) || true
if [[ "$out" == *SyntaxError* || "$out" == *"does not contain"* ]]; then print -r -- "FAILED $out"; exit 1; fi
for i in {1..600}; do [ -f build-log.json ] && grep -q '"saved"\|"error"' build-log.json && break; sleep 1; done
node -e 'const l=JSON.parse(require("fs").readFileSync("build-log.json"));console.log(l.ok?"ok":"FAILED",l.error||"",l.warnings.length?JSON.stringify(l.warnings.slice(0,5)):"",l.steps.join(" | "))'
v=${V:-1}; rm -rf exports/v$v; $ST export artboards Responsiveness.sketch --output=exports/v$v --formats=png --scales=1 --use-id-for-name=NO >/dev/null; find exports/v$v -name "*.png" | sort
