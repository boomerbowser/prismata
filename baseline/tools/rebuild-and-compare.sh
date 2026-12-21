#!/bin/zsh
# Rebuild documents and compare each with the build before it (component model plan, approved
# 16 December 2026, with CM-2A).
#
# A change to the builder or the record makes every document stale, so every one is rebuilt.
# Each rebuild is compared, value for value with object ids aside, with the committed build
# (tools/compare-builds.mjs):
#   same       the committed build is put back and its stamp is verified against the new builder
#              and record (CM-2A: nothing new is committed for a document that did not change);
#   different  the rebuild stays, and every difference is written to <run>/<document>.diff.txt.
#              A difference that no ruling explains stops the work and goes to Meridian.
#
#   zsh tools/rebuild-and-compare.sh                 every document
#   zsh tools/rebuild-and-compare.sh "04 Actions and inputs" …
# Exit 0 when every document is the same, 1 when any differs or fails to build.
set -u
ROOT=${0:A:h:h}
cd "$ROOT"
RUN=${RUN_DIR:-$(mktemp -d "${TMPDIR:-/tmp}/pr-rebuild-XXXXXX")}
mkdir -p "$RUN"
DOCS=("$@")
if [ ${#DOCS[@]} -eq 0 ]; then
  DOCS=("${(@f)$(node -e "const s=require('fs').readFileSync('PrismataBaseline.sketchplugin/Contents/Sketch/build.js','utf8');const m=s.match(/file: '([^']+)'/g);console.log(m.map(x=>x.slice(7,-1)).join('\n'))")}")
fi
STATUS=0
for D in "${DOCS[@]}"; do
  F="Prismata Baseline/$D.sketch"
  # "before" is the committed build, never the working tree: a rebuild left by an earlier run
  # that differed must not become the build the next run is compared with
  if ! git diff --quiet HEAD -- "$F"; then echo "$D: the document differs from the committed build; commit or restore it first"; STATUS=1; continue; fi
  git show "HEAD:baseline/$F" > "$RUN/$D.before.sketch"
  H=$(node tools/build-stamp.mjs hashes)
  if ! zsh tools/build-folder.sh "$D" >"$RUN/$D.build.txt" 2>&1; then echo "$D: build FAILED ($RUN/$D.build.txt)"; STATUS=1; continue; fi
  OUT=$(node tools/compare-builds.mjs "$RUN/$D.before.sketch" "$F" --limit 100000)
  if [ $? -eq 0 ]; then
    N=$(print -r -- "$OUT" | tail -1 | sed -E 's/^SAME: ([0-9]+).*/\1/')
    cp "$F" "$RUN/$D.rebuild.sketch"
    cp "$RUN/$D.before.sketch" "$F"
    node tools/build-stamp.mjs verify "$D" ${=H} "$RUN/$D.rebuild.sketch" "$N" >/dev/null || STATUS=1
    echo "$D: same, $N values (committed build kept)"
  else
    print -r -- "$OUT" > "$RUN/$D.diff.txt"
    echo "$D: DIFFERENT, $(print -r -- "$OUT" | tail -1) ($RUN/$D.diff.txt)"
    STATUS=1
  fi
done
echo "run folder: $RUN"
exit $STATUS
