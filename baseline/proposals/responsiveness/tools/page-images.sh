#!/bin/zsh
# Copies one build's exports into artifact/img for the companion page, at most 2000 wide.
#   V=8 zsh tools/page-images.sh
set -e
cd "$(dirname "$0")/.."
mkdir -p artifact/img
for pair in "Spacing by relationship:rel" "Room:room" "Arrangements:arr" "More arrangements:more" "When text grows:grow"; do
  b="${pair%%:*}"; k="${pair##*:}"
  for d in Comfortable:c Compact:k; do for m in Light:l Dark:d; do
    sips -Z 2000 "exports/v${V}/$b / ${d%%:*} / ${m%%:*}.png" --out "artifact/img/$k-${d##*:}${m##*:}.png" >/dev/null
  done; done
done
ls artifact/img | wc -l
